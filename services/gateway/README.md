# Hono API Gateway (`services/gateway`)

Public TypeScript + Hono reverse proxy sitting in front of the private Rust auth service.

## Responsibilities

- Enforces `Origin` checks for credentialed requests (`WEB_ORIGIN`).
- Applies security headers, 16 KB body size limits, and per-IP rate limiting.
- Proxies `/api/v1/auth/*` to `AUTH_SERVICE_URL` and exposes `/health`.

## Commands

```bash
npm run typecheck
npm test
npm run dev
```
