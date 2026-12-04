# AurVeZly Cloud

[English](#english) · [Bahasa Indonesia](#bahasa-indonesia)

---

<a id="english"></a>

## English

**AurVeZly Cloud** is a cloud infrastructure storefront, account dashboard, and unified **VPS Manager** built with Next.js App Router and Tailwind CSS, covering VPS, Shared Hosting, Minecraft Hosting, VDS, and an AI Token Gateway.

### Implementation Status

| Feature Area | Status | Notes |
|---|---|---|
| Marketing Storefront & Catalog | Ready | `src/app/page.tsx` + `src/lib/catalog.json` |
| Legal Pages (`/terms`, `/refund-policy`, `/privacy-policy`) | Ready | Server Components using `src/components/LegalPage.tsx` |
| Auth (`/api/v1/auth/*` + `/login`) | Ready | Next.js API routes (`scrypt` + SHA-256 `HttpOnly` session cookies) & external gateway/Rust service support |
| Unified VPS Manager (`/vps` & `/dashboard`) | Ready | Manage VPS nodes, SSH command console, and Pterodactyl theme editor |
| Searchable Stack & Custom Package Installer | Ready | Search 20+ presets (aaPanel, Pterodactyl, Node.js, Go, Python, PostgreSQL, Docker, Nginx, Caddy, Certbot, etc.) or install any custom package name |
| Domain & Auto-SSL Binding | Ready | Point domains to any VPS port with Nginx or Caddy, auto-provisioning missing proxy/Certbot packages + DNS A-record guide |
| Web Upload & Auto-Deploy (Frontend / Backend) | Ready | Upload frontend/backend bundles and auto-install missing VPS runtimes/dependencies (Node.js, PM2, Go, Python, Rust, PHP, Docker, Nginx, Certbot) |
| Billing & Usage Summaries | Demo / UI Only | Illustrative placeholders; no live payment collection |

### Architecture

```text
Browser (Next.js App Router + Tailwind CSS)
        │  Same-origin /api/v1/* (HttpOnly session cookie)
        ▼
Next.js Standalone Server (port 3000)
        ├── /api/v1/auth/*           ── Account signup, login, session, logout
        ├── /api/v1/vps/*            ── VPS CRUD, SSH command execution
        ├── /api/v1/vps/[id]/domains ── Domain binding + Nginx/Caddy/Certbot auto-setup
        ├── /api/v1/vps/[id]/deploy  ── Web bundle upload + missing dependency installer
        ├── /api/v1/install          ── Searchable catalog & custom package installer
        └── /api/v1/pterodactyl/[id] ── Pterodactyl HTML/CSS customization

Microservices (containerized / optional standalone deployment):
├── services/gateway/                ── Public Hono API Gateway (origin guard, rate limit)
├── services/auth-rust/              ── Private Rust + Axum + SQLx auth service (PostgreSQL 16)
└── services/vps-manage/             ── Go VPS Manager service (SSH, AES-256-GCM, SQLite/Postgres)
```

### Repository Structure

```text
.
├── src/                         # Unified Next.js App Router + Tailwind CSS frontend & API
│   ├── app/                     # Routes: /, /login, /dashboard, /vps, /terms, /refund-policy, /privacy-policy, /api/v1/*
│   ├── components/              # UI components including VpsManager & modular vps/ panels
│   └── lib/                     # Catalog JSON, i18n copy, auth-store, and vps-store
├── services/
│   ├── gateway/                 # Public Hono API gateway (Node.js + TypeScript)
│   ├── auth-rust/               # Private authentication service (Rust + Axum + SQLx)
│   └── vps-manage/              # Unified Go VPS Manager service (moved from legacy root /cmd & /internal)
├── English/                     # Standalone English edition (synced Next.js + Tailwind + services)
├── Indonesia/                   # Standalone Indonesian edition (synced Next.js + Tailwind + services)
├── scripts/                     # Build helper scripts (copy-export.mjs)
├── .github/workflows/ci.yml     # CI pipeline for Next.js, gateway, and services
├── docker-compose.yml           # Local stack: PostgreSQL 16 + auth-rust + gateway
├── SECURITY.md                  # Security architecture and vulnerability reporting policy
├── AGENTS.md                    # Engineering conventions for coding agents
└── LICENSE                      # MIT License
```

### Getting Started Locally

```bash
npm ci
npm run dev
```

Open `http://localhost:3000/` in your browser. Visit `/login/` to create an account, `/dashboard/` for the workspace, or `/vps/` for the dedicated VPS Manager console.

### Verification & Build Commands

```bash
# Next.js Application
npm run dev            # Start dev server on 0.0.0.0:3000
npm run typecheck      # Run strict TypeScript check (tsc --noEmit)
npm run build          # Production standalone build into .next/

# Gateway (Hono)
npm --prefix services/gateway run typecheck
npm --prefix services/gateway test

# Auth Service (Rust)
cargo fmt    --manifest-path services/auth-rust/Cargo.toml -- --check
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings

# VPS Manager (Go)
go test ./services/vps-manage/...
```

### API Reference

Base path: `/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/signup` | Create account + `Set-Cookie` |
| `POST` | `/auth/login` | Sign in + `Set-Cookie` |
| `GET` | `/auth/me` | Verify active session |
| `POST` | `/auth/logout` | Revoke session & clear cookie |
| `GET` / `POST` | `/vps` | List VPS nodes, audit logs, domains, deployments / add VPS |
| `PATCH` / `DELETE` | `/vps/[id]` | Update or delete a VPS node |
| `POST` | `/vps/[id]/command` | Execute SSH command on VPS |
| `GET` / `POST` / `DELETE` | `/vps/[id]/domains` | Bind or remove custom domain with Nginx/Caddy + Auto-SSL |
| `GET` / `POST` | `/vps/[id]/deploy` | Upload frontend/backend web bundle & auto-install missing deps |
| `GET` / `POST` | `/install` | Search stack catalog (`?q=`) or install preset/custom package |
| `GET` / `POST` | `/pterodactyl/[id]` | Read or save Pterodactyl custom HTML/CSS |
| `GET` | `/health` | Health status |

### Security & License

- See [SECURITY.md](SECURITY.md) for the security model and vulnerability reporting.
- Licensed under MIT — see [LICENSE](LICENSE).

---

<a id="bahasa-indonesia"></a>

## Bahasa Indonesia

**AurVeZly Cloud** adalah storefront infrastruktur cloud, dasbor akun, dan **VPS Manager** terpadu berbasis Next.js App Router dan Tailwind CSS yang mencakup layanan VPS, Shared Hosting, Minecraft Hosting, VDS, dan AI Token Gateway.

### Status Implementasi

| Area Fitur | Status | Catatan |
|---|---|---|
| Storefront & Katalog Layanan | Siap | `src/app/page.tsx` + `src/lib/catalog.json` |
| Halaman Legal (`/terms`, `/refund-policy`, `/privacy-policy`) | Siap | Server Component menggunakan `src/components/LegalPage.tsx` |
| Autentikasi (`/api/v1/auth/*` + `/login`) | Siap | Rute API Next.js (`scrypt` + cookie `HttpOnly` SHA-256) & dukungan gateway/Rust |
| VPS Manager Terpadu (`/vps` & `/dashboard`) | Siap | Kelola node VPS, konsol perintah SSH, dan editor tema Pterodactyl |
| Pencarian & Install Paket Bebas | Siap | Cari 20+ preset (aaPanel, Pterodactyl, Node.js, Go, Python, PostgreSQL, Docker, Nginx, Caddy, Certbot, dll.) atau install nama paket kustom apa pun |
| Pasang Domain & Auto-SSL | Siap | Hubungkan domain ke port VPS dengan Nginx atau Caddy, otomatis menginstal proxy/Certbot yang belum terpasang + panduan DNS A-record |
| Upload & Auto-Deploy Web (Frontend / Backend) | Siap | Upload bundle web frontend/backend lalu sistem otomatis menyiapkan & menginstal dependensi yang belum ada di VPS (Node.js, PM2, Go, Python, Rust, PHP, Docker, Nginx, Certbot) |
| Ringkasan Tagihan & Pemakaian | Demo / UI Saja | Data ilustratif; tidak ada penagihan pembayaran nyata |

### Struktur Repositori

```text
.
├── src/                         # Frontend & API terpadu Next.js App Router + Tailwind CSS
│   ├── app/                     # Rute: /, /login, /dashboard, /vps, /terms, /refund-policy, /privacy-policy, /api/v1/*
│   ├── components/              # Komponen UI termasuk VpsManager & panel modular vps/
│   └── lib/                     # Data katalog JSON, kamus i18n, auth-store, dan vps-store
├── services/
│   ├── gateway/                 # Gateway API publik Hono (Node.js + TypeScript)
│   ├── auth-rust/               # Layanan autentikasi privat (Rust + Axum + SQLx)
│   └── vps-manage/              # Layanan Go VPS Manager terpadu (hasil migrasi dari /cmd & /internal)
├── English/                     # Edisi mandiri Bahasa Inggris (tersinkronisasi)
├── Indonesia/                   # Edisi mandiri Bahasa Indonesia (tersinkronisasi)
├── scripts/                     # Skrip bantu build (copy-export.mjs)
├── .github/workflows/ci.yml     # Pipeline CI
├── docker-compose.yml           # Stack lokal: PostgreSQL 16 + auth-rust + gateway
├── SECURITY.md                  # Kebijakan keamanan dan pelaporan kerentanan
├── AGENTS.md                    # Aturan kerja rekayasa untuk agen coding
└── LICENSE                      # Lisensi MIT
```

### Menjalankan Secara Lokal

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000/` di browser. Akses `/login/` untuk mendaftar atau masuk, `/dashboard/` untuk dasbor utama, atau `/vps/` untuk konsol VPS Manager lengkap.

### Referensi API

Path dasar: `/api/v1`

| Metode | Endpoint | Keterangan |
|---|---|---|
| `POST` | `/auth/signup` | Daftar akun baru + `Set-Cookie` |
| `POST` | `/auth/login` | Masuk akun + `Set-Cookie` |
| `GET` | `/auth/me` | Verifikasi sesi aktif |
| `POST` | `/auth/logout` | Cabut sesi & hapus cookie |
| `GET` / `POST` | `/vps` | Ambil daftar VPS, audit log, domain, deployment / tambah VPS |
| `PATCH` / `DELETE` | `/vps/[id]` | Ubah atau hapus node VPS |
| `POST` | `/vps/[id]/command` | Jalankan perintah SSH pada VPS |
| `GET` / `POST` / `DELETE` | `/vps/[id]/domains` | Pasang atau hapus domain dengan Nginx/Caddy + Auto-SSL |
| `GET` / `POST` | `/vps/[id]/deploy` | Upload web frontend/backend & auto-install dependensi VPS yang kurang |
| `GET` / `POST` | `/install` | Cari katalog paket (`?q=`) atau install preset/paket kustom |
| `GET` / `POST` | `/pterodactyl/[id]` | Baca atau simpan HTML/CSS kustom Pterodactyl |
| `GET` | `/health` | Status kesehatan layanan |

### Keamanan & Lisensi

- Lihat [SECURITY.md](SECURITY.md) untuk detail model keamanan.
- Berlisensi MIT — lihat [LICENSE](LICENSE).
