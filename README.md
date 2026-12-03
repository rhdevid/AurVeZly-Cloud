# AuraVeZly Cloud

AuraVeZly Cloud is a bilingual-ready cloud services storefront and account dashboard. The repository contains the Next.js + Tailwind frontend, a Hono API gateway, a Rust/Axum authentication service, PostgreSQL schema/migrations, local development tooling, and a checked-in static production build in `dist/`.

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

`npm run build` creates the Next.js static export in `out/`; `npm run build:dist` copies the verified export into the versioned `dist/` directory. This repository intentionally commits `dist/` so the ready-built frontend is available directly on GitHub. Cloudflare Pages can serve `dist/` as static assets, but it cannot run the Hono/Rust services by itself; deploy those services separately and point `NEXT_PUBLIC_AUTH_API_URL` at the gateway's HTTPS URL before rebuilding the frontend.

## API contract

Base path: `/api/v1`

- `POST /auth/signup` — `{ "email", "name", "password" }`; returns user profile and sets an HttpOnly session cookie.
- `POST /auth/login` — `{ "email", "password" }`; returns generic invalid-credentials response, sets a new session cookie.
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

---

## Bahasa Indonesia

# AurVeZly Cloud

AuraVeZly Cloud adalah website frontend lengkap dan siap pakai untuk layanan penyedia infrastruktur cloud dan digital bernama VerZyx Cloud. Website ini menjual 5 layanan utama: VPS (Virtual Private Server), Shared Hosting, Minecraft Server Hosting, VDS (Virtual Dedicated Server), dan AI Token / API Gateway.

Spesifikasi Teknis:

- Gunakan HTML5, Vanilla JavaScript, dan Tailwind CSS (via CDN) dalam satu atau beberapa file yang terstruktur rapi, ringan, dan 100% responsif (mobile-first).
- Jangan gunakan backend dulu (frontend-only), tetapi buat seluruh elemen interaktif berfungsi secara dinamis menggunakan JavaScript.

Desain UI/UX & Estetika:

- Tema: Modern Dark Mode ala Vercel, Linear, atau Cloudflare (latar belakang gelap #09090B / #0F172A dengan aksen gradien cyan/biru elektrik dan ungu).
- Gaya Visual: Glassmorphism halus pada kartu produk, border tipis transparan (border-white/10), tipografi berkarakter (Google Fonts), skala ukuran berani; HINDARI default generik (Inter/Roboto/Arial/system) kecuali memang diminta.

## Struktur Repositori

```text
.
├── src/                          # Next.js App Router
│   ├── app/                      # routes: /, /login, /dashboard
│   ├── components/               # client components
│   └── lib/catalog.json          # service and AI model catalog data
├── services/
│   ├── gateway/                  # Hono API gateway
│   │   ├── src/config/env.ts     # configuration and constants
│   │   ├── src/lib/              # pure helpers (rate limit, responses)
│   │   ├── src/middleware/       # security headers, origin guard, rate limit
│   │   ├── src/routes/           # health, auth proxy
│   │   └── test/                 # node:test suites
│   └── auth-rust/                # Rust Axum auth service
│       ├── src/config.rs         # configuration from the environment
│       ├── src/security.rs       # Argon2id + session tokens
│       ├── src/validation.rs     # input validation
│       ├── src/db/               # user and session queries
│       ├── src/routes/           # auth and health handlers
│       └── migrations/           # PostgreSQL schema
├── dist/                         # committed frontend build output
├── .vscode/                      # settings, tasks, launch, extensions
├── .github/workflows/ci.yml      # CI: frontend + gateway + rust
└── AGENTS.md                     # working rules for coding agents
```

---

## Menjalankan Secara Lokal

### 1. Siapkan lingkungan

```bash
cp .env.example .env
```

Isi `POSTGRES_PASSWORD` dan `SESSION_SECRET` dengan nilai acak panjang. **Jangan pernah commit `.env`.**

### 2. Mulai PostgreSQL + Rust + Gateway

```bash
docker compose up --build -d
docker compose ps
```

- Kesehatan gateway: `http://localhost:8787/health`
- Kesehatan Rust (hanya internal): `http://auth:8081/healthz`

### 3. Mulai frontend

```bash
npm ci
NEXT_PUBLIC_AUTH_API_URL=http://localhost:8787/api/v1 npm run dev
```

Buka `http://localhost:3000/login/` → **Buat akun** → periksa dasbor → keluar.

---

## Perintah Utama

```bash
# Frontend
npm run dev            # server pengembangan
npm run typecheck      # pemeriksaan TypeScript ketat
npm run build          # ekspor statis ke out/
npm run build:dist     # build + salin ke dist/

# Gateway
npm --prefix services/gateway run typecheck
npm --prefix services/gateway test

# Layanan auth Rust
cargo fmt    --manifest-path services/auth-rust/Cargo.toml
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings
cargo build --release --manifest-path services/auth-rust/Cargo.toml
# output: services/auth-rust/target/release/aurvezly-auth
```

---

## Halaman Hukum

Tiga halaman hukum statis dipublikasikan untuk verifikasi pembayaran (Midtrans/QRIS):

- `/terms/` — Syarat & Ketentuan: penggunaan yang dapat diterima, aktivitas terlarang, pembayaran, penangguhan, SLA, kewajiban.
- `/refund-policy/` — Kebijakan Refund: kelayakan, pengecualian, langkah pengajuan, jendela pembayaran 3–7 hari kerja.
- `/privacy-policy/` — Kebijakan Privasi: data yang dikumpulkan, tujuan, keamanan, pemroses pihak ketiga, hak pengguna.

Ketiganya adalah Komponen Server yang dirender melalui `src/components/LegalPage.tsx`, berbagi token desain kaca/ambient situs, dan ditautkan dari footer pemasaran. Semuanya statis, sehingga bekerja dengan `output: 'export'` dan Cloudflare Pages tanpa runtime apa pun.

---

## API

Jalur dasar: `/api/v1`

| Metode | Jalur | Badan | Hasil |
|---|---|---|---|
| `POST` | `/auth/signup` | `{ email, name, password }` | `201` + profil + cookie sesi |
| `POST` | `/auth/login` | `{ email, password }` | `200` + profil + cookie sesi |
| `GET` | `/auth/me` | — | `200` profil, atau `401` |
| `POST` | `/auth/logout` | — | `200`, cookie dihapus |
| `GET` | `/health` | — | `200` status gateway |

**Keamanan yang sudah ada**

- Password di-hash dengan **Argon2id** menggunakan salt acak.
- Database hanya menyimpan **digest SHA-256** dari token sesi — bukan token itu sendiri.
- Cookie adalah `HttpOnly`, `SameSite=Lax`, `Secure` dalam produksi, dengan masa aktif 12 jam.
- Kesalahan login selalu generik, sehingga tidak dapat digunakan untuk mencari email yang terdaftar.
- Validasi ukuran input, `bodyLimit` 16 KB, dan batas rate per IP.
- Semua SQL menggunakan parameter binding (SQLx) tanpa interpolasi string.
- Header respons `no-store`, `nosniff`, dan `X-Frame-Options: DENY`.

---

## Artefak Build

- `dist/` — ekspor statis Next.js (HTML, potongan JS, CSS). Di-commit sehingga dapat digunakan segera.
- Binary Rust **tidak di-commit** karena spesifik arsitektur host. Build sendiri:
  ```bash
  cargo build --release --manifest-path services/auth-rust/Cargo.toml
  # output: services/auth-rust/target/release/aurvezly-auth
  ```

Cloudflare Pages dapat menyajikan `dist/` sebagai aset statis, tetapi **tidak dapat** menjalankan Hono atau Rust.
Deploy kedua layanan tersebut secara terpisah, lalu arahkan `NEXT_PUBLIC_AUTH_API_URL` ke URL HTTPS gateway sebelum membangun ulang frontend.

---

## Variabel Lingkungan

Lihat `.env.example`. Singkatnya:

| Variabel | Digunakan oleh | Deskripsi |
|---|---|---|
| `DATABASE_URL` | Rust | String koneksi PostgreSQL |
| `COOKIE_SECURE` | Rust | `true` dalam produksi (HTTPS diperlukan) |
| `SESSION_TTL_HOURS` | Rust | Masa aktif sesi, default 12, maks 168 |
| `AUTH_SERVICE_URL` | Gateway | URL layanan Rust internal |
| `WEB_ORIGIN` | Gateway | Origin browser yang diizinkan |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MS` | Gateway | Batas percobaan auth |
| `NEXT_PUBLIC_AUTH_API_URL` | Frontend | URL dasar API publik |

---

## VS Code

Buka root repositori di VS Code. Berikut sudah disediakan:

- `.vscode/extensions.json` — ekstensi yang direkomendasikan (rust-analyzer, Prettier, Tailwind, Docker)
- `.vscode/settings.json` — format saat menyimpan, pemformat per bahasa
- `.vscode/tasks.json` — tugas build/test/typecheck untuk setiap bagian
- `.vscode/launch.json` — konfigurasi debug untuk Next.js, gateway, dan Rust

`AGENTS.md` mendokumentasikan aturan kerja untuk agen coding (gaya kode, keamanan, disiplin commit).

---

## Lisensi

MIT — lihat [LICENSE](LICENSE).
