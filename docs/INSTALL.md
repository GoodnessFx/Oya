# Install & Setup

## Prerequisites
- Node.js 18+
- PostgreSQL (Railway or Supabase)
- Redis (Railway or Upstash)
- WhatsApp Business Cloud API account
- Anthropic API key
- Stripe account (for subscriptions)

## 1) Clone and Install
```bash
git clone <your repo>
cd Oya
npm install
```

## 2) Environment Variables
Copy `.env.example` to `.env` and set values:
- App: NODE_ENV, PORT, APP_URL, LOG_LEVEL
- WhatsApp: WHATSAPP_PHONE_ID, WHATSAPP_TOKEN, WHATSAPP_WEBHOOK_VERIFY_TOKEN, WHATSAPP_APP_SECRET, WHATSAPP_API_VERSION
- Anthropic: ANTHROPIC_API_KEY
- DB/Cache: DATABASE_URL, REDIS_URL
- Stripe: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
- Monitoring: SENTRY_DSN (optional), AXIOM_TOKEN (optional)
- Security: JWT_SECRET, ENCRYPTION_KEY

## 3) Migrations
```bash
npm run migrate
```

## 4) WhatsApp Webhook Setup
In Meta Developers:
- Set callback URL: `https://<your-domain>/webhook`
- Set verify token: match `WHATSAPP_WEBHOOK_VERIFY_TOKEN`
- Ensure `WHATSAPP_APP_SECRET` is the app secret used for signature verification.

## 5) Stripe Webhook
- Set endpoint: `https://<your-domain>/stripe-webhook`
- Set signing secret: `STRIPE_WEBHOOK_SECRET`
- Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

## 6) Run Locally
```bash
npm run dev
```
Expose locally (for testing webhooks) via ngrok:
```bash
ngrok http 3000
```
Use the ngrok HTTPS URL for WhatsApp and Stripe webhooks.

## 7) Deploy on Railway
- Add PostgreSQL and Redis services
- Set env vars in Railway
- Deploy with `railway.json` start command (`npm run migrate && npm start`)

## Verify Health
- Health: `GET /health`
- Metrics: `GET /metrics`

