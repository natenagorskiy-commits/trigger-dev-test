# AI News Bot — Weekly to Telegram

This is a Trigger.dev automation that searches for AI news every Monday at 8 AM, summarizes it, and sends to Telegram.

## Use the trigger-builder skill

When working on this project, invoke `/trigger-builder` to follow the full workflow:
- Clarify requirements (already done: Mon 8 AM, Tavily search, Claude summary, Telegram delivery)
- Plan the TypeScript tasks
- Build and deploy

See `trigger-ref.md` for complete code examples and patterns.

## Quick start

1. **Telegram bot setup:**
   - Open Telegram → search `@BotFather` → `/newbot`
   - Name it (e.g. "Nate AI News") and get the token
   - Send it a message, then visit `https://api.telegram.org/bot{TOKEN}/getUpdates` to get your chat ID

2. **API keys:**
   - Tavily: https://tavily.com (free tier)
   - Anthropic: https://console.anthropic.com/account/keys
   - Add all to `.env`

3. **Create Trigger.dev project:**
   - https://cloud.trigger.dev
   - Create a new project
   - Copy the Project Ref and paste into `trigger.config.ts`

4. **Run locally:** `npx trigger.dev@latest dev`

5. **Deploy:** Push to GitHub and it auto-deploys via `.github/workflows/deploy.yml`
