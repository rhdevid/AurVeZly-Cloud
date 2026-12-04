# VPS Manage Service (`services/vps-manage`)

Go backend service for managing VPS nodes, encrypted SSH credentials, panel installations, and Pterodactyl customizations.

## Structure

- `cmd/vpsmgr/` — HTTP server entrypoint (`PORT`, default `8080`) exposing JSON APIs and `/healthz`.
- `internal/auth/` — Session cookie, login, registration, and 2FA verification handlers.
- `internal/crypto/` — AES-256-GCM encryption helpers keyed by `VPS_MASTER_KEY`.
- `internal/database/` — SQLite database initialization (`users`, `vps`, `sessions`, `audit_logs`).
- `internal/installer/` — 1-click panel definitions (`aaPanel`, `Pterodactyl`, `Node.js`, `Docker`, `Nginx`).
- `internal/models/` — Domain structs for `VPS`, `User`, `AuditLog`, and `Session`.
- `internal/security/` — Password hashing (Argon2id/bcrypt), rate limiter, and audit logger.
- `internal/ssh/` — SSH connection pool and remote command/script execution.
- `internal/vps/` — CRUD, SSH command, and Pterodactyl editor HTTP JSON handlers.
- `Dockerfile` — Multi-stage Alpine container build for the Go binary.

## Environment Variables

- `PORT` — HTTP listener port (default `8080`).
- `VPS_MASTER_KEY` — 32-byte encryption key for stored VPS SSH credentials.

## Frontend Integration

All standalone `.html` templates previously under `/web` have been unified into the Next.js + Tailwind CSS ecosystem (`/src/components/VpsManager.tsx`, `/dashboard/`, and `/vps/`).
