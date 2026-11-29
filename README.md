# AurVeZly Cloud

AurVeZly Cloud is a bilingual-ready cloud services storefront and account dashboard. The repository contains the Next.js + Tailwind frontend, a Hono API gateway, a Rust/Axum authentication service, PostgreSQL schema/migrations, local development tooling, and a checked-in static production build in `dist/`.

> **Scope:** real email/password signup, login, session inspection and logout are implemented in the backend. Billing, payment, server provisioning, and live AI usage are intentionally not implemented yet. Never treat the dashboard's illustrative service/billing values as real customer records.

## Architecture

```text
Browser / Next.js static export
        │ HTTPS, HttpOnly session cookie
        ▼
Hono gateway (Node.js, public API)
        │ private Docker network
        ▼
Rust Axum auth service ── SQLx ── PostgreSQL
```

The browser must use the gateway origin (`NEXT_PUBLIC_AUTH_API_URL`). Hono validates browser origins, rate-limits auth attempts, and forwards only auth routes to Rust. Rust owns password hashing, user/session persistence, and session cookie issuance. The Rust service is not published outside the private Compose network.

## Requirements

- Node.js 20.9+ and npm
- Rust stable + Cargo (for native auth service builds)
- Docker Compose with PostgreSQL 16 (for a complete local stack)

## Quick start — complete local stack

1. Copy the sample environment and set a long random secret for local development:

   ```bash
   cp .env.example .env
   ```

2. Start PostgreSQL, Rust auth, and Hono gateway:

   ```bash
   docker compose up --build -d
   docker compose ps
   ```

3. In another terminal, run the frontend:

   ```bash
   npm ci
   NEXT_PUBLIC_AUTH_API_URL=http://localhost:8787/api/v1 npm run dev
   ```

4. Open `http://localhost:3000/login/`, choose **Buat akun**, register, then verify the dashboard and logout. Local HTTP sets a development cookie without the `Secure` flag; production always requires HTTPS.

The gateway health endpoint is `http://localhost:8787/health`. The internal Rust health endpoint is reachable only inside Compose at `http://auth:8081/healthz`.

## Environment variables

See `.env.example`. Never commit `.env`, a real `DATABASE_URL`, signing keys, or production credentials. Production requires a managed PostgreSQL instance with TLS, HTTPS for the gateway, explicit `WEB_ORIGIN` and `COOKIE_SECURE=true`, backups, monitoring, and secret-manager injection.

## Frontend development and static build

```bash
npm ci
npm run dev
npm run typecheck
npm run build
npm run build:dist
```

`npm run build` creates the Next.js static export in `out/`; `npm run build:dist` copies the verified export into the versioned `dist/` directory. This repository intentionally commits `dist/` so the ready-built frontend is available directly on GitHub. Cloudflare Pages can serve `dist/` as static assets, but it cannot run the Hono/Rust services by itself; deploy those services separately and point `NEXT_PUBLIC_AUTH_API_URL` at the public HTTPS Hono URL before rebuilding the frontend.

## API contract

Base path: `/api/v1`

- `POST /auth/signup` — `{ "email", "name", "password" }`; returns user profile and sets an HttpOnly session cookie.
- `POST /auth/login` — `{ "email", "password" }`; generic invalid-credentials response, sets a new session cookie.
- `GET /auth/me` — returns the current user or `401`.
- `POST /auth/logout` — revokes the current session and clears the cookie.
- `GET /health` — gateway readiness.

Passwords are Argon2id-hashed; the database stores only a SHA-256 digest of the random session token. Sessions expire after 12 hours. Auth inputs are size-limited and validated; database access uses SQLx parameter binding and PostgreSQL constraints. The gateway has a per-process IP rate limiter; for multiple gateway replicas, replace it with a shared Redis-backed limiter before public launch.

## Built artifact

- `dist/` — static frontend export (HTML, Next.js chunks, CSS, and route payloads).
- Native Rust binary: build using `cargo build --release --manifest-path services/auth-rust/Cargo.toml`; output is `services/auth-rust/target/release/aurvezly-auth` and is not committed because it is host/architecture-specific. The Rust service image is reproducibly built by Docker Compose.

## VS Code and agent notes

Open the repository root in VS Code. `.vscode/extensions.json`, `settings.json`, `tasks.json`, and `launch.json` provide recommended extensions and local tasks. `AGENTS.md` contains repository-specific coding, security, testing, and commit instructions for coding agents.

## License

MIT. See [LICENSE](LICENSE).
