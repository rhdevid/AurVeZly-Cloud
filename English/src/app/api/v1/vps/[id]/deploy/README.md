# Web App Upload & Auto-Deploy API (`/api/v1/vps/[id]/deploy`)

Handles frontend and backend bundle uploads (`multipart/form-data` or JSON) and automatic VPS dependency provisioning.

- `GET` — Lists web deployments for the target VPS.
- `POST` — Inspects the uploaded app type/framework, auto-installs missing runtimes (Node.js, PM2, Go, Python, Rust, PHP, Docker, Nginx, Certbot), and optionally binds a custom domain.
