# Backend Services

This directory contains all backend microservices for AurVeZly Cloud:

- `gateway/` — Public Hono API gateway (TypeScript + Node.js) enforcing origin checks, security headers, body limits, and rate limiting.
- `auth-rust/` — Private Rust + Axum + SQLx authentication service backed by PostgreSQL 16 (Argon2id password hashing + SHA-256 session tokens).
- `vps-manage/` — Go VPS Manager service providing SSH command execution, AES-256-GCM credential encryption, 1-click panel installation, and Pterodactyl customization APIs.
