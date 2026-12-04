# VPS API Routes (`/api/v1/vps`)

Endpoints for managing user-owned VPS instances:

- `route.ts` — `GET` (lists VPS nodes, audit logs, domain bindings, and web deployments) and `POST` (adds a VPS node).
- `[id]/route.ts` — `PATCH` / `DELETE` single VPS node.
- `[id]/command/route.ts` — Executes SSH commands against a VPS node.
- `[id]/domains/route.ts` — `GET` / `POST` / `DELETE` domain bindings with auto-provisioned Nginx/Caddy & Certbot SSL.
- `[id]/deploy/route.ts` — `GET` / `POST` frontend/backend web upload and automated dependency setup.
