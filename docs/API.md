# API Overview

See the OpenAPI spec in [openapi.yaml](file:///c:/Users/Admin/Desktop/Oya/docs/openapi.yaml).

## Endpoints
- `GET /webhook` — Meta verification challenge
- `POST /webhook` — WhatsApp events (signature verified)
- `POST /stripe-webhook` — Stripe events (raw body required)
- `GET /metrics` — Prometheus metrics
- `GET /health` — Health check
- `GET /admin/users` — Admin users (JWT)
- `GET /admin/queues` — Queue stats (JWT)

## Auth
- Admin endpoints require Bearer token signed with `JWT_SECRET`.

