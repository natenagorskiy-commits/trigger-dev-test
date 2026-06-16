import { task, logger } from "@trigger.dev/sdk/v3";
import Anthropic from "@anthropic-ai/sdk";

interface Article {
  title: string;
  description: string;
  url: string;
}

export const summarizeNews = task({
  id: "summarize-news",
  run: async (articles: Article[]) => {
    logger.log("Summarizing news with Claude...");

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) throw new Error("ANTHROPIC_API_KEY is not set");

    const context = articles
      .map((a, i) => `${i + 1}. ${a.title}\n   ${a.description}\n   ${a.url}`)
      .join("\n\n");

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

    logger.log("✅ Summary complete");
    return summary;
  },
});
