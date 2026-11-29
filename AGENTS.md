# Agent instructions — AurVeZly Cloud

Working rules for any coding agent that touches this repository.

## Project map

| Path | Contents |
|---|---|
| `src/` | Next.js App Router. Static export is mandatory (`output: 'export'`). |
| `services/gateway/` | Public Hono API. One responsibility per file. |
| `services/auth-rust/` | Axum + SQLx. Modules: `config`, `security`, `validation`, `db`, `routes`. |
| `dist/` | Committed frontend build. Regenerate with `npm run build:dist`. |
| `.github/workflows/ci.yml` | CI must be green before merging. |

## Code style

- **English comments.** Doc-comment every function and public item; add a short comment for any variable whose intent is not obvious.
- **Do not comment every line.** Comments explain *why*, never restate *what* the code already says.
- One file = one responsibility. A file over ~200 lines usually needs splitting.
- Rust: `rustfmt` and `clippy -D warnings` must be clean.
- TypeScript: `strict: true`; relative imports use the `.js` extension (NodeNext).
- Descriptive variable names; avoid abbreviations except well-known ones (`db`, `id`, `url`).

## Required checks before committing

```bash
npm run typecheck && npm run build
npm --prefix services/gateway run typecheck && npm --prefix services/gateway test
cargo fmt --manifest-path services/auth-rust/Cargo.toml -- --check
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings
```

## Security constraints

- Never commit `.env`, credentials, tokens, private keys, or customer data.
- Passwords: Argon2id. Sessions: store only the SHA-256 digest of the token.
- SQL is always parameterized. Never interpolate strings into a query.
- Login errors must stay generic to prevent account enumeration.
- The Rust service must never be exposed publicly; only the gateway is public.
- The frontend may cache display data in localStorage, but **never** as proof of authentication — always call `/auth/me`.
- Do not add payment collection or present demo billing figures as real data.

## Git discipline

- One commit per meaningful, reviewable milestone.
- **Never** create empty or fake commits just to inflate the commit count.
- Never `force-push` to `main`.
- Message format: `type(scope): summary` — e.g. `feat(auth): add session rotation`.
