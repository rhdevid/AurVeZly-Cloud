# Security Policy

## Supported Versions

Security fixes are applied to the latest state of the `main` branch.

| Component | Path | Status |
|---|---|---|
| Next.js Static Frontend | `src/` | Supported |
| Hono Public API Gateway | `services/gateway/` | Supported |
| Rust Axum Auth Service | `services/auth-rust/` | Supported |

---

## Security Architecture

AurVeZly Cloud separates public traffic from credential and database operations across three trust boundaries:

1. **Browser / Static Frontend (`src/`)**
   - Statically exported via Next.js (`output: 'export'`).
   - Communicates exclusively with the public Hono gateway over HTTPS using `credentials: 'include'`.
   - Never holds database credentials, signing keys, or raw session tokens in JavaScript.
   - `localStorage` is used only for non-sensitive UI display caching and never as proof of authentication.

2. **Public API Gateway (`services/gateway/`)**
   - Enforces `Origin` validation on `/api/*` routes via `originGuard`.
   - Enforces a 16 KB request body limit (`MAX_AUTH_BODY_BYTES`) and per-IP fixed-window rate limiting on `/api/v1/auth/signup` and `/api/v1/auth/login`.
   - Applies strict response headers: `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Content-Security-Policy`.
   - Forwards only explicitly allowlisted auth endpoints (`/auth/signup`, `/auth/login`, `/auth/me`, `/auth/logout`) to the private Rust auth service.

3. **Private Auth Service (`services/auth-rust/`) & PostgreSQL**
   - Bound to an internal Docker network (`internal: true`) and never exposed directly to the public internet.
   - Hashes passwords with **Argon2id** using per-password random salts.
   - Generates cryptographically random session tokens and stores only their **SHA-256** digest in PostgreSQL.
   - Issues `HttpOnly`, `SameSite=Lax` cookies (`Secure` enabled by default in production).
   - Uses parameterized SQLx queries everywhere to prevent SQL injection.
   - Returns generic `401 Unauthorized` error messages on login failures to prevent account enumeration.

---

## Reporting a Vulnerability

If you discover a security vulnerability in AurVeZly Cloud, please report it responsibly **without** opening a public GitHub issue or disclosing exploit details publicly.

- **Email:** [rhdevofficial29@gmail.com](mailto:rhdevofficial29@gmail.com)
- **Subject:** `Security Vulnerability Report — AurVeZly Cloud`
- **Response target:** Initial acknowledgment within **48 hours** on business days.

Please include in your report:

1. A clear description of the vulnerability and affected component (`src/`, `services/gateway/`, or `services/auth-rust/`).
2. Steps to reproduce or a minimal proof-of-concept.
3. Potential impact and any suggested remediation if known.

We will coordinate remediation and disclosure with you before any public advisory is published.
