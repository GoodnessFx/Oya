# Oya — WhatsApp Business Operator

Oya is your always-on WhatsApp staff member. It answers fast, keeps context, and helps you run sales and support without hiring a big team.

## What You Get
- Instant replies on WhatsApp using official Cloud API
- Smart answers powered by Claude, tuned to your business tone
- Handles text and files (images, audio, video, documents)
- Remembers conversations so replies stay consistent
- Tracks usage and costs so you know what you spend
- Designed for scale: thousands of users with background workers

## Why It’s Better
- Fast: webhook responds under 5s, heavy work moves to queues
- Reliable: retries, dead-letter, health checks, metrics
- Secure: Meta signature verification, data sanitization, safe DB queries
- Insightful: per-user usage, tokens, and cost analytics

## For Founders
- Daily WhatsApp summary of messages, tokens, and costs
- Admin endpoints to view users and queue health
- Business profiles with custom prompt and hours

## Plans
- Free: starter usage
- Pro: higher monthly limits
- Business: unlimited and tailored features

## Start
- Add WhatsApp, Stripe, Claude keys to .env
- Run migrations, start the server, and set webhooks
- Use admin token to access /admin endpoints
