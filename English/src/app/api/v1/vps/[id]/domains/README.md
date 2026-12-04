# Domain Binding API (`/api/v1/vps/[id]/domains`)

Handles per-VPS custom domain configuration and reverse-proxy/TLS provisioning.

- `GET` — Lists active domain bindings for the authenticated user and target VPS.
- `POST` — Binds a domain to a VPS port (`nginx` or `caddy`), auto-installing missing reverse-proxy or Certbot packages.
- `DELETE` — Removes a domain binding by `?domainId=...`.
