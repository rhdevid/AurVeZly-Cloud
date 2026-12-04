# AurVeZly Cloud — Standalone English Edition (`English/`)

Self-contained English edition of the AurVeZly Cloud Next.js + Tailwind CSS frontend and microservice definitions (`services/gateway/`, `services/auth-rust/`).

## Frontend & VPS Manager Features

- Marketing storefront (`/`), authentication (`/login/`), workspace dashboard (`/dashboard/`), and dedicated VPS Manager (`/vps/`).
- Searchable stack & package catalog plus arbitrary custom package installer (`/api/v1/install/`).
- Easy custom domain binding with Nginx/Caddy reverse-proxy and Certbot Auto-SSL (`/api/v1/vps/[id]/domains/`).
- Frontend & backend web bundle upload with automatic missing VPS dependency provisioning (`/api/v1/vps/[id]/deploy/`).
- SSH command console, Pterodactyl HTML/CSS editor, and audit logs.
- Legal pages (`/terms/`, `/refund-policy/`, `/privacy-policy/`).
