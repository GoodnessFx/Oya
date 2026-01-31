# Oya - WhatsApp AI Assistant

Production-ready WhatsApp AI Assistant built with Node.js, TypeScript, Claude API, and PostgreSQL.

## Features
- **WhatsApp Integration**: Handles text messages via WhatsApp Cloud API.
- **AI Powered**: Uses Anthropic's Claude 3.5 Sonnet for intelligent responses.
- **Production Ready**: 
  - Queue-based processing (BullMQ + Redis)
  - Rate limiting & Tier-based subscriptions
  - Structured Logging (Winston) & Error Tracking (Sentry)
  - Prometheus Metrics
- **Scalable**: Built to handle high concurrency with worker threads.
- **Billing**: Stripe integration for subscription management.

## Tech Stack
- **Runtime**: Node.js + Express
- **Language**: TypeScript
- **Database**: PostgreSQL (Supabase/Railway)
- **Cache/Queue**: Redis (Upstash/Railway)
- **AI**: Anthropic Claude API
- **Deployment**: Railway.app

## Prerequisites
- Node.js >= 18
- PostgreSQL
- Redis
- WhatsApp Business Account (Meta Developers)
- Anthropic API Key
- Stripe Account

## Setup

1. **Clone & Install**
   ```bash
   git clone <repo>
   cd oya
   npm install
   ```

2. **Environment Variables**
   Copy `.env.example` to `.env` and fill in the values.
   ```bash
   cp .env.example .env
   ```

3. **Database Migration**
   Run the SQL migrations to setup the schema.
   ```bash
   npm run migrate
   ```

4. **Run Locally**
   Start the development server (API + Worker).
   ```bash
   npm run dev
   ```

   *Note: For local development, use Ngrok to expose your localhost:3000 to the internet for WhatsApp Webhooks.*

## Documentation
- Features: [FEATURES.md](file:///c:/Users/Admin/Desktop/Oya/docs/FEATURES.md)
- Install & Setup: [INSTALL.md](file:///c:/Users/Admin/Desktop/Oya/docs/INSTALL.md)
- Admin Guide: [ADMIN.md](file:///c:/Users/Admin/Desktop/Oya/docs/ADMIN.md)
- Subscriptions & Billing: [SUBSCRIPTIONS.md](file:///c:/Users/Admin/Desktop/Oya/docs/SUBSCRIPTIONS.md)
- API Overview: [API.md](file:///c:/Users/Admin/Desktop/Oya/docs/API.md)
- OpenAPI Spec: [openapi.yaml](file:///c:/Users/Admin/Desktop/Oya/docs/openapi.yaml)
- One-pager: [ONEPAGER.md](file:///c:/Users/Admin/Desktop/Oya/docs/ONEPAGER.md)
- Parity plan: [MOLT_PARITY_AND_PLUS.md](file:///c:/Users/Admin/Desktop/Oya/docs/MOLT_PARITY_AND_PLUS.md)
- Local Mode: [LOCAL_MODE.md](file:///c:/Users/Admin/Desktop/Oya/docs/LOCAL_MODE.md)
## Architecture

```mermaid
graph LR
    User(WhatsApp User) --> WA[WhatsApp Cloud API]
    WA --> Webhook[Express Webhook]
    Webhook --> Queue[BullMQ Redis]
    Queue --> Worker[Worker Process]
    Worker --> DB[(PostgreSQL)]
    Worker --> Claude[Claude API]
    Worker --> Stripe[Stripe]
```

## Deployment (Railway)

1. **Push to GitHub**
2. **Connect Railway**
   - Import repo in Railway.
   - Add PostgreSQL and Redis plugins.
   - Set environment variables in Railway dashboard.
3. **Deploy**
   - Railway will automatically build and start the service using `npm run migrate && npm start`.

## API Documentation

### Webhook
- `GET /webhook`: Verification challenge from Meta.
- `POST /webhook`: Receives messages.

### Stripe
- `POST /stripe-webhook`: Handles subscription events.

### Monitoring
- `GET /metrics`: Prometheus metrics.
- `GET /health`: Health check.

## License
ISC
