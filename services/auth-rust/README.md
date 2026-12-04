# Rust Auth Service (`services/auth-rust`)

Private Axum + SQLx authentication service backed by PostgreSQL 16.

## Responsibilities

- Argon2id password hashing and verification.
- SHA-256 session token digests stored in `auth_sessions`.
- `HttpOnly` session cookie issuance (`avz_session`).
- SQL migrations in `migrations/`.

## Key Environment Variables

- `DATABASE_URL` — PostgreSQL connection string.
- `DB_SSL_MODE` — SSL mode (`prefer`, `require`, `disable`).
- `COOKIE_SECURE` — Set `true` over HTTPS.
- `SESSION_TTL_HOURS` — Session lifetime in hours (`1..=168`).
- `DB_POOL_SIZE` — Maximum SQLx pool size.
