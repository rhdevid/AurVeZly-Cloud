# Agent instructions — AurVeZly Cloud

## Project layout
- `src/`: Next.js App Router frontend; static export is required for the Pages frontend.
- `services/gateway/`: public Hono API gateway, Node.js.
- `services/auth-rust/`: private Rust/Axum auth service and SQLx PostgreSQL migrations.
- `dist/`: committed generated static frontend build. Regenerate with `npm run build:dist` after frontend changes.
- Payments, invoices, server provisioning, and AI consumption are out of scope until separately requested.

## Required checks
- Frontend: `npm run typecheck`, `npm run build`, `npm run build:dist`.
- Gateway: `npm --prefix services/gateway test` and `npm --prefix services/gateway run typecheck`.
- Rust: `cargo fmt --manifest-path services/auth-rust/Cargo.toml -- --check`, `cargo test --manifest-path services/auth-rust/Cargo.toml`.
- Full-stack: `docker compose up --build -d`, then signup/login/me/logout integration checks against `http://localhost:8787`.

## Security constraints
- Never commit `.env`, credentials, tokens, private keys, real customer data, or session contents.
- Use Argon2id for password hashing, parameterized SQL, generic login errors, HttpOnly/SameSite cookies, secure production cookies, origin allowlisting, bounded request bodies, and auth rate limiting.
- Never expose the Rust service publicly; only the gateway is public.
- Frontend localStorage may cache display data only; it is not authentication proof. Ask `/auth/me` to validate server-side session.
- Do not add payment collection or claim the demo billing/service values are real.

## Git discipline
- Make a commit after each meaningful, reviewable implementation milestone and push it to `main` immediately as requested by the repository owner.
- Do not create empty/fake commits. Never force-push.
