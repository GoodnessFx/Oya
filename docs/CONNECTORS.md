# Connectors (Telegram, Slack)

## Telegram
- Set TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in .env
- Set webhook:
  - POST https://api.telegram.org/bot<token>/setWebhook with:
    - url: https://your-domain/telegram-webhook
    - secret_token: TELEGRAM_WEBHOOK_SECRET

## Slack
- Set SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET in .env
- Create Slack app, enable Events API, subscribe to message events
- Set Request URL to https://your-domain/slack/events
- Use Bot Token for chat.postMessage

## Notes
- Both connectors respond by calling the AI provider and posting messages back
- WhatsApp remains the primary business channel; connectors add reach
