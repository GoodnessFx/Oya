# Subscriptions & Billing

## Tiers
- `free`: 50 messages/month
- `pro`: 500 messages/month
- `business`: unlimited

Configured in [constants.ts](file:///c:/Users/Admin/Desktop/Oya/src/config/constants.ts).

## Stripe Integration
- Webhook endpoint: `POST /stripe-webhook`
- Handled events:
  - `checkout.session.completed`: upgrades user tier
  - `customer.subscription.updated`: status changes; downgrades on overdue/canceled
  - `customer.subscription.deleted`: downgrades to free

## Price Mapping
Map Stripe price IDs to tiers via product metadata or a simple table. Current implementation defaults to `pro` on checkout completion; extend `subscriptionService` to read price metadata.

## Graceful Downgrade
On `past_due`, `canceled`, or `unpaid` statuses, user tier resets to `free` and messages_limit updated accordingly.

## Usage Tracking
- Per-message token usage and cost recorded in `usage_analytics`.
- Costs computed from Claude input/output token rates in config.

## Commands
- View latest users: `GET /admin/users` (JWT)
- View queue depths: `GET /admin/queues` (JWT)

