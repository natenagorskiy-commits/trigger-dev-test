import { schedules, logger } from "@trigger.dev/sdk/v3";
import { searchAiNews } from "./search-ai-news.js";
import { summarizeNews } from "./summarize-news.js";
import { sendTelegram } from "./send-telegram.js";

export const aiNewsDigest = schedules.task({
  id: "ai-news-digest",
  cron: "0 8 * * 1", // Every Monday at 8 AM UTC
  run: async () => {
    logger.log("Starting AI News Digest...");

    // 1. Search for articles
    const articles = await searchAiNews.triggerAndWait();
    logger.log(`Step 1: Found ${articles.length} articles`);

    // 2. Summarize articles
    const summary = await summarizeNews.triggerAndWait(articles);
    logger.log("Step 2: Summary created");

    // 3. Send to Telegram
    await sendTelegram.triggerAndWait(summary);
    logger.log("Step 3: Sent to Telegram");

    return { success: true, articles: articles.length };
  },
});
