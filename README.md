# AurVeZly Cloud

[English](#english) · [Bahasa Indonesia](#bahasa-indonesia)

---

<a id="english"></a>

## English

**AurVeZly Cloud** is a cloud infrastructure storefront and account dashboard covering VPS, Shared Hosting, Minecraft Hosting, VDS, and a unified AI Token Gateway.

### Implementation Status

| Feature Area | Status | Notes |
|---|---|---|
| Marketing Storefront & Catalog | Ready | Static Next.js export (`src/app/page.tsx` + `src/lib/catalog.json`) |
| Legal Pages (`/terms`, `/refund-policy`, `/privacy-policy`) | Ready | Static Server Components using `src/components/LegalPage.tsx` |
| Signup, Login, Session Check (`/auth/me`), Logout | Implemented (Backend) | Runs through the Hono gateway → Rust Axum service → PostgreSQL 16 |
| Billing, Invoices, Server Provisioning, AI Usage | Demo / UI Only | Dashboard values and action buttons are illustrative placeholders |

### Architecture

```text
Browser (Next.js static export)
        │  HTTPS + HttpOnly session cookie
        ▼
Hono Gateway (public, port 8787)
        │  internal Docker network
        ▼
Rust Axum Auth Service (private, port 8081) ── SQLx ── PostgreSQL 16
```

- **Strict trust boundary:** The browser only communicates with the Hono gateway.
- **Gateway responsibilities:** Enforces `Origin` checks, 16 KB body size limit, per-IP rate limiting on signup/login, security headers, and strict path allowlisting.
- **Auth service responsibilities:** Owns Argon2id password hashing, SHA-256 session token digests, parameterized SQLx queries, and `HttpOnly` cookie issuance. It is never exposed publicly.

### Repository Structure

```text
.
├── src/                         # Primary English Next.js App Router frontend
│   ├── app/                     # Routes: /, /login, /dashboard, /terms, /refund-policy, /privacy-policy
│   ├── components/              # Client UI components
│   └── lib/                     # Catalog JSON and i18n message dictionary
├── services/
│   ├── gateway/                 # Public Hono API gateway (Node.js + TypeScript)
│   └── auth-rust/               # Private authentication service (Rust + Axum + SQLx)
├── English/                     # Standalone English edition (frontend + services)
├── Indonesia/                   # Standalone Indonesian edition (frontend + services)
├── scripts/                     # Build helper scripts (e.g. copy-export.mjs)
├── .github/workflows/ci.yml     # CI pipeline for Next.js, Hono gateway, and Rust auth
├── docker-compose.yml           # Local stack: PostgreSQL 16 + auth-rust + gateway
├── SECURITY.md                  # Security architecture and vulnerability reporting policy
├── AGENTS.md                    # Engineering conventions for coding agents
└── LICENSE                      # MIT License
```

### Getting Started Locally

#### 1. Configure Environment Variables

```bash
cp .env.example .env
```

Set a strong random `POSTGRES_PASSWORD` in `.env` (for example via `openssl rand -hex 32`). Never commit `.env`.

#### 2. Start PostgreSQL, Rust Auth Service, and Hono Gateway

```bash
docker compose up --build -d
docker compose ps
```

- Public gateway health check: `http://localhost:8787/health`
- Internal Rust health check (Docker network only): `http://auth:8081/healthz`

#### 3. Run the Next.js Frontend

```bash
npm ci
NEXT_PUBLIC_AUTH_API_URL=http://localhost:8787/api/v1 npm run dev
```

Open `http://localhost:3000/` in your browser. Visit `/login/` to create an account or sign in when the backend stack is running.

### Verification & Build Commands

```bash
# Frontend (Next.js)
npm run dev            # Start local dev server on 0.0.0.0:3000
npm run typecheck      # Run strict TypeScript typecheck
npm run build          # Build static export into out/
npm run build:dist     # Build static export and copy to dist/

# Gateway (Hono)
npm --prefix services/gateway run typecheck
npm --prefix services/gateway test

# Auth Service (Rust)
cargo fmt    --manifest-path services/auth-rust/Cargo.toml -- --check
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings
cargo build  --manifest-path services/auth-rust/Cargo.toml
```

### API Reference

Base path: `/api/v1`

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| `POST` | `/auth/signup` | `{ email, name, password }` | `201` user profile + `Set-Cookie` |
| `POST` | `/auth/login` | `{ email, password }` | `200` user profile + `Set-Cookie` |
| `GET` | `/auth/me` | — | `200` user profile, or `401` |
| `POST` | `/auth/logout` | — | `200`, session revoked & cookie cleared |
| `GET` | `/health` | — | `200` gateway status |

### Environment Variables

See `.env.example` for the full list:

| Variable | Service | Description |
|---|---|---|
| `DATABASE_URL` | Rust Auth | PostgreSQL connection string |
| `COOKIE_SECURE` | Rust Auth | Set `true` in production (requires HTTPS); `false` for local HTTP |
| `SESSION_TTL_HOURS` | Rust Auth | Session lifetime in hours (default `12`, max `168`) |
| `DB_POOL_SIZE` | Rust Auth | Maximum PostgreSQL pool connections (default `10`) |
| `PORT` | Rust Auth | Internal Rust listener port (default `8081`) |
| `RUST_LOG` | Rust Auth | Log filter level (default `info`) |
| `AUTH_SERVICE_URL` | Gateway | Internal URL of the Rust auth service |
| `WEB_ORIGIN` | Gateway | Allowed browser `Origin` for credentialed requests |
| `GATEWAY_PORT` | Gateway | Gateway container port (default `8787`) |
| `GATEWAY_BIND` | Gateway | Host bind IP in Docker Compose (default `127.0.0.1`) |
| `RATE_LIMIT_MAX` | Gateway | Max signup/login requests per window per IP (default `10`) |
| `RATE_LIMIT_WINDOW_MS` | Gateway | Rate-limit window duration in ms (default `60000`) |
| `NEXT_PUBLIC_AUTH_API_URL` | Frontend | Public HTTPS base URL of the Hono gateway (`/api/v1`) |

### Deployment Notes

- The frontend builds as a static export (`out/`), suitable for any static host such as Cloudflare Pages, Nginx, or S3.
- Static hosts cannot execute Node.js or Rust services. Deploy `services/gateway/` and `services/auth-rust/` separately in containers, then rebuild the frontend with `NEXT_PUBLIC_AUTH_API_URL` pointing to your public gateway URL.

### Security

See [SECURITY.md](SECURITY.md) for the security model and responsible vulnerability disclosure instructions.

### License

MIT — see [LICENSE](LICENSE).

---

<a id="bahasa-indonesia"></a>

## Bahasa Indonesia

**AurVeZly Cloud** adalah storefront infrastruktur cloud dan dasbor akun yang mencakup layanan VPS, Shared Hosting, Minecraft Hosting, VDS, serta AI Token Gateway terpadu.

### Status Implementasi

| Area Fitur | Status | Catatan |
|---|---|---|
| Storefront & Katalog Layanan | Siap | Ekspor statis Next.js (`src/app/page.tsx` + `src/lib/catalog.json`) |
| Halaman Legal (`/terms`, `/refund-policy`, `/privacy-policy`) | Siap | Server Component statis menggunakan `src/components/LegalPage.tsx` |
| Daftar, Masuk, Cek Sesi (`/auth/me`), Keluar | Berjalan (Backend) | Melalui gateway Hono → layanan auth Rust Axum → PostgreSQL 16 |
| Penagihan, Invoice, Provisioning Server, Pemakaian AI | Demo / UI Saja | Angka dan tombol aksi di dasbor bersifat ilustratif |

### Arsitektur

```text
Browser (Ekspor statis Next.js)
        │  HTTPS + cookie sesi HttpOnly
        ▼
Gateway Hono (publik, port 8787)
        │  jaringan internal Docker
        ▼
Layanan Auth Rust Axum (privat, port 8081) ── SQLx ── PostgreSQL 16
```

- **Batas kepercayaan yang tegas:** Browser hanya berkomunikasi dengan gateway Hono.
- **Tanggung jawab gateway:** Memvalidasi header `Origin`, membatasi ukuran body hingga 16 KB, menerapkan rate limiting per IP pada signup/login, menyisipkan header keamanan, dan membatasi jalur proxy secara ketat.
- **Tanggung jawab layanan auth:** Menangani hashing kata sandi dengan Argon2id, menyimpan digest SHA-256 token sesi di PostgreSQL, menjalankan query SQLx terparameterisasi, serta menerbitkan cookie `HttpOnly`. Layanan ini tidak pernah diekspos ke publik.

### Struktur Repositori

```text
.
├── src/                         # Frontend utama Next.js App Router (Bahasa Inggris)
│   ├── app/                     # Rute: /, /login, /dashboard, /terms, /refund-policy, /privacy-policy
│   ├── components/              # Komponen antarmuka klien
│   └── lib/                     # Data katalog JSON dan kamus teks i18n
├── services/
│   ├── gateway/                 # Gateway API publik Hono (Node.js + TypeScript)
│   └── auth-rust/               # Layanan autentikasi privat (Rust + Axum + SQLx)
├── English/                     # Edisi mandiri Bahasa Inggris (frontend + layanan)
├── Indonesia/                   # Edisi mandiri Bahasa Indonesia (frontend + layanan)
├── scripts/                     # Skrip bantu build (mis. copy-export.mjs)
├── .github/workflows/ci.yml     # Pipeline CI untuk Next.js, gateway Hono, dan auth Rust
├── docker-compose.yml           # Stack lokal: PostgreSQL 16 + auth-rust + gateway
├── SECURITY.md                  # Kebijakan keamanan dan pelaporan kerentanan
├── AGENTS.md                    # Aturan kerja rekayasa untuk agen coding
└── LICENSE                      # Lisensi MIT
```

### Menjalankan Secara Lokal

#### 1. Siapkan Variabel Lingkungan

```bash
cp .env.example .env
```

Isi `POSTGRES_PASSWORD` di `.env` dengan nilai acak yang kuat (misalnya melalui `openssl rand -hex 32`). Jangan pernah commit file `.env`.

#### 2. Jalankan PostgreSQL, Layanan Auth Rust, dan Gateway Hono

```bash
docker compose up --build -d
docker compose ps
```

- Health check gateway publik: `http://localhost:8787/health`
- Health check internal Rust (khusus jaringan Docker): `http://auth:8081/healthz`

#### 3. Jalankan Frontend Next.js

```bash
npm ci
NEXT_PUBLIC_AUTH_API_URL=http://localhost:8787/api/v1 npm run dev
```

Buka `http://localhost:3000/` di browser. Buka `/login/` untuk membuat akun atau masuk saat stack backend sedang berjalan.

### Perintah Verifikasi & Build

```bash
# Frontend (Next.js)
npm run dev            # Menjalankan server pengembangan lokal di 0.0.0.0:3000
npm run typecheck      # Pemeriksaan TypeScript ketat
npm run build          # Membuat ekspor statis ke folder out/
npm run build:dist     # Membuat ekspor statis lalu menyalin ke dist/

# Gateway (Hono)
npm --prefix services/gateway run typecheck
npm --prefix services/gateway test

# Layanan Auth (Rust)
cargo fmt    --manifest-path services/auth-rust/Cargo.toml -- --check
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings
cargo build  --manifest-path services/auth-rust/Cargo.toml
```

### Referensi API

Path dasar: `/api/v1`

| Metode | Endpoint | Body Permintaan | Respons |
|---|---|---|---|
| `POST` | `/auth/signup` | `{ email, name, password }` | `201` profil pengguna + `Set-Cookie` |
| `POST` | `/auth/login` | `{ email, password }` | `200` profil pengguna + `Set-Cookie` |
| `GET` | `/auth/me` | — | `200` profil pengguna, atau `401` |
| `POST` | `/auth/logout` | — | `200`, sesi dicabut & cookie dihapus |
| `GET` | `/health` | — | `200` status gateway |

### Variabel Lingkungan

Lihat `.env.example` untuk daftar lengkap:

| Variabel | Layanan | Keterangan |
|---|---|---|
| `DATABASE_URL` | Rust Auth | String koneksi PostgreSQL |
| `COOKIE_SECURE` | Rust Auth | Set `true` di produksi (wajib HTTPS); `false` untuk HTTP lokal |
| `SESSION_TTL_HOURS` | Rust Auth | Masa berlaku sesi dalam jam (default `12`, maks `168`) |
| `DB_POOL_SIZE` | Rust Auth | Jumlah maksimal koneksi pool PostgreSQL (default `10`) |
| `PORT` | Rust Auth | Port listener internal Rust (default `8081`) |
| `RUST_LOG` | Rust Auth | Level filter log (default `info`) |
| `AUTH_SERVICE_URL` | Gateway | URL internal layanan auth Rust |
| `WEB_ORIGIN` | Gateway | `Origin` browser yang diizinkan untuk permintaan berkredensial |
| `GATEWAY_PORT` | Gateway | Port kontainer gateway (default `8787`) |
| `GATEWAY_BIND` | Gateway | IP bind host di Docker Compose (default `127.0.0.1`) |
| `RATE_LIMIT_MAX` | Gateway | Maksimal percobaan signup/login per window per IP (default `10`) |
| `RATE_LIMIT_WINDOW_MS` | Gateway | Durasi window rate-limit dalam ms (default `60000`) |
| `NEXT_PUBLIC_AUTH_API_URL` | Frontend | URL dasar HTTPS publik gateway Hono (`/api/v1`) |

### Catatan Deployment

- Frontend dibangun sebagai ekspor statis (`out/`), sehingga cocok untuk hosting statis seperti Cloudflare Pages, Nginx, atau S3.
- Hosting statis tidak dapat menjalankan layanan Node.js maupun Rust. Deploy `services/gateway/` dan `services/auth-rust/` secara terpisah menggunakan kontainer, lalu build ulang frontend dengan `NEXT_PUBLIC_AUTH_API_URL` mengarah ke URL publik gateway Anda.

### Keamanan

Lihat [SECURITY.md](SECURITY.md) untuk detail model keamanan dan panduan pelaporan kerentanan secara bertanggung jawab.

### Lisensi

MIT — lihat [LICENSE](LICENSE).
