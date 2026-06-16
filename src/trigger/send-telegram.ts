import { task, logger } from "@trigger.dev/sdk/v3";

export const sendTelegram = task({
  id: "send-telegram",
  run: async (summary: string) => {
    logger.log("Sending to Telegram...");

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
    if (!chatId) throw new Error("TELEGRAM_CHAT_ID is not set");

    const text = `🤖 *AI News — Monday Digest*\n\n${summary}\n\n— Coach Next Level AI Monitor`;

    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "Markdown",
        }),
      }
    );

    if (!res.ok) throw new Error(`Telegram error: ${res.statusText}`);

    logger.log("✅ Message sent to Telegram!");
    return { success: true };
  },
});
