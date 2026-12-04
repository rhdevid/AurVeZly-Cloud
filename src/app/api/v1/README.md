# API v1 Endpoints

Next.js Route Handlers under `/api/v1/*`:

- `health/` — Service health check.
- `auth/` — `signup`, `login`, `me`, and `logout` session endpoints.
- `vps/` — VPS node CRUD, SSH command execution, domain + SSL binding (`/vps/[id]/domains/`), and web upload auto-deploy (`/vps/[id]/deploy/`).
- `install/` — Searchable stack catalog (`?q=`) and preset/custom package installer.
- `pterodactyl/` — Pterodactyl HTML/CSS theme customization.
