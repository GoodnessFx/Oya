# Oya Features (Simple Overview)

Oya is a WhatsApp business assistant that replies fast, stays on context, and helps you run sales and support on autopilot.

## What Oya Does for You
- Answers customers on WhatsApp using official Cloud API
- Understands context and gives helpful, short answers (Claude AI)
- Handles text and files (images, audio, video, docs) in the background
- Remembers the conversation so replies feel consistent
- Tracks usage and cost so you know what you spend
- Responds instantly (webhook returns in under 5 seconds)

## Why It Helps Businesses and Startups
- Never miss a message: queues and retries keep replies going
- Scale to thousands of users: workers process messages in parallel
- Save time: auto handle FAQs, basic sales and support questions
- Stay secure: signatures verified, data sanitized, safe DB queries
- Know your numbers: tokens, costs, and usage per user tracked

## For Founders and Teams
- Per-business profile and custom tone/prompt
- Easy admin endpoints to see users and queue health
- Health and metrics endpoints for uptime and latency
- Hooks ready for business hours and handoff to staff

## Built for Reliability
- Redis rate limits (global and per-user) to prevent abuse
- PostgreSQL with indexes for fast reads/writes
- BullMQ queues with retries and dead-letter for failures
- Prometheus metrics + structured logs (Winston); optional Sentry
- Graceful shutdowns and safe error handling

## Monetization Support
- Stripe subscription webhooks upgrade/downgrade users cleanly
- Tiers: free, pro, business with monthly limits
- Per-message cost tracking based on token usage

## What You Can Add Next (High-Impact)
- Team inbox, notes, labels for true ops workflows
- Lead qualification, follow-up reminders, abandoned chat recovery
- Local payments (Paystack/Flutterwave) and receipt automation
- Nigerian English/Pidgin tone presets and SMS fallback
- Daily founder summary, missed opportunities, and objection insights

## Moltbot vs Oya (What They Do, What We Do, What We Do Better)

### What Moltbot Does
- Runs locally on your device with privacy-first architecture
- Executes real automation tasks: shell commands, browser control, screen capture, device access
- Connects across many platforms: WhatsApp, Telegram, Discord, Slack, iMessage, and more
- Large skills marketplace (hundreds of community “skills”) and 50+ integrations
- Flexible AI backbone: Claude, GPT, or local models via Ollama
- Built-in security for sandboxed automation and access controls

### What Oya Does
- Focused on WhatsApp business operations using the official Cloud API
- Fast replies with Claude, context-aware conversations, and file handling (images/audio/video/docs)
- Built-in business systems: subscriptions (Stripe), tiers, rate limits, cost accounting
- Scale-optimized: queues, retries, dead-letter, metrics, health checks
- Business profiles and custom prompts per number; founder daily summaries
- Simple admin endpoints for visibility (users, queue depth)

### What Oya Does Better (More Useful for Businesses and Founders)
- Single-channel excellence: optimized for WhatsApp where customers already are
- Business outcomes first: sales/support workflows, limits, cost tracking, and subscriptions baked in
- Operates at scale: designed for thousands of users with non-blocking webhooks and workers
- Reliability over local complexity: cloud infra, retries, and DLQ prevent dropped conversations
- Faster go-to-market: minimal setup to receive WhatsApp messages and reply intelligently
- Founder intelligence: daily summaries and analytics help spot missed revenue and product signals

## Personal Assistant Mode (Local)
- Privacy-first: optional local mode keeps actions on your device
- Real automation: sandboxed commands, open URLs, extensible skills
- Multi-platform: roadmap to add Telegram/Slack/Discord connectors
- Skills marketplace style: simple skill interface to plug in tools
- Model choice: switch providers (Claude today; GPT/Ollama roadmap)
- Sandboxed security: allowed commands list, timeouts, and guardrails

See Local Mode setup: [LOCAL_MODE.md](file:///c:/Users/Admin/Desktop/Oya/docs/LOCAL_MODE.md)

## Skills and Connectors
- Use WhatsApp command `/skill <name> <json>` to run local skills
- Example: `browser.open` to open a URL on your device
- Skills loaded dynamically from `SKILLS_DIR`
- Roadmap connectors: Telegram and Slack using the same queue architecture
- Local models via Ollama supported for text responses
