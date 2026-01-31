# Admin Dashboard (API)

Admin endpoints are protected with JWT (Authorization: Bearer).

## Generate Admin Token
Use the helper script to sign a token with `JWT_SECRET`.
```bash
node scripts/admin-token.js --subject admin@oya
```
Copy the token and use in your headers:
```
Authorization: Bearer <token>
```

## Endpoints
- `GET /admin/users`  
  Returns latest users with tier and usage.

- `GET /admin/queues`  
  Returns queue depths: messages, media, cleanup, dead letter.

## Usage Example (curl)
```bash
curl -H "Authorization: Bearer <token>" https://<your-domain>/admin/users
curl -H "Authorization: Bearer <token>" https://<your-domain>/admin/queues
```

## Notes
- JWT token currently validates signature only; roles can be added later (RBAC).
- For a UI, point a simple React dashboard to these endpoints and pass the Bearer token.

