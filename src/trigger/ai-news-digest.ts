import { schedules, logger } from "@trigger.dev/sdk/v3";
import Anthropic from "@anthropic-ai/sdk";

interface TavilyResult {
  title: string;
  description: string;
  url: string;
}

interface TavilyResponse {
  results: TavilyResult[];
}

export const aiNewsDigest = schedules.task({
  id: "ai-news-digest",
  cron: "0 8 * * 1", // Every Monday at 8 AM UTC
  run: async () => {
    logger.log("Starting AI News Digest...");

    // 1. Validate env vars
    const tavilyKey = process.env.TAVILY_API_KEY;
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
    const telegramChatId = process.env.TELEGRAM_CHAT_ID;

    if (!tavilyKey) throw new Error("TAVILY_API_KEY is not set");
    if (!anthropicKey) throw new Error("ANTHROPIC_API_KEY is not set");
    if (!telegramToken) throw new Error("TELEGRAM_BOT_TOKEN is not set");
    if (!telegramChatId) throw new Error("TELEGRAM_CHAT_ID is not set");

    // 2. Search for AI news with Tavily
    logger.log("Searching for AI news...");
    const tavilyRes = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: tavilyKey,
        query:
          "AI news this week: new models releases updates Claude GPT Gemini announcements 2025",
        max_results: 10,
        include_answer: false,
        search_depth: "advanced",
      }),
    });

    if (!tavilyRes.ok) throw new Error(`Tavily error: ${tavilyRes.statusText}`);
    const tavilyData = (await tavilyRes.json()) as TavilyResponse;
    const results = tavilyData.results;

    if (!results || results.length === 0) {
      logger.warn("No news found");
      return { success: false };
    }

    logger.log(`Found ${results.length} articles`);

    // 3. Format for Claude
    const context = results
      .map(
        (r, i) => `${i + 1}. ${r.title}\n   ${r.description}\n   ${r.url}`
      )
      .join("\n\n");

    // 4. Summarize with Claude
    logger.log("Summarizing with Claude...");
    const anthropic = new Anthropic({ apiKey: anthropicKey });

    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      messages: [
        {
          role: "user",
          content: `You are an AI news curator. Summarize these AI news items into a clean 5-8 bullet digest. Be direct. Focus on new models, features, releases, and major announcements.

${context}

Format: bullet points only, each 1-2 sentences max.`,
        },
      ],
    });

    const summary =
      message.content[0].type === "text" ? message.content[0].text : "";

    // 5. Send to Telegram
    logger.log("Sending to Telegram...");
    const text = `🤖 *AI News — Monday Digest*\n\n${summary}\n\n— Coach Next Level AI Monitor`;

    const tgRes = await fetch(
      `https://api.telegram.org/bot${telegramToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text,
          parse_mode: "Markdown",
        }),
      }
    );

    if (!tgRes.ok) throw new Error(`Telegram error: ${tgRes.statusText}`);

    logger.log("✅ Message sent to Telegram!");
    return { success: true, articles: results.length };
  },
});
