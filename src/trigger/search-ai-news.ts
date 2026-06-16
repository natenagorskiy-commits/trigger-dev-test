import { task, logger } from "@trigger.dev/sdk/v3";

interface TavilyResult {
  title: string;
  description: string;
  url: string;
}

interface TavilyResponse {
  results: TavilyResult[];
}

export const searchAiNews = task({
  id: "search-ai-news",
  run: async () => {
    logger.log("Searching for AI news...");

    const tavilyKey = process.env.TAVILY_API_KEY;
    if (!tavilyKey) throw new Error("TAVILY_API_KEY is not set");

    const res = await fetch("https://api.tavily.com/search", {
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

    if (!res.ok) throw new Error(`Tavily error: ${res.statusText}`);
    const data = (await res.json()) as TavilyResponse;
    const articles = data.results;

    if (!articles || articles.length === 0) {
      throw new Error("No news articles found");
    }

    logger.log(`✅ Found ${articles.length} articles`);
    return articles;
  },
});
