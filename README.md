# AurVeZly Cloud

Cloud storefront and account dashboard: VPS, Shared Hosting, Minecraft Hosting, VDS, and an AI Token Gateway.

The repository contains **three parts that actually run**:

| Part | Technology | Role |
|---|---|---|
| `src/` | Next.js 15 (App Router) + Tailwind CSS | Frontend, statically exported to `dist/` |
| `services/gateway/` | Hono (Node.js) | Public API: origin validation, rate limiting, auth proxy |
| `services/auth-rust/` | Rust + Axum + SQLx | Private authentication: Argon2id, PostgreSQL sessions |

> **Feature status:** signup, login, session inspection (`/auth/me`), and logout **genuinely work** against PostgreSQL.
> Payments, invoices, server provisioning, and AI usage are **not implemented yet** — the numbers shown in the dashboard are illustrative.

---

## Architecture

```text
Browser (Next.js static export)
        │  HTTPS + HttpOnly session cookie
        ▼
Hono gateway  ── public, port 8787
        │  private Docker network
        ▼
Rust Axum auth service ── SQLx ── PostgreSQL 16
```

The browser may **only** talk to the gateway. The gateway validates `Origin`, rate-limits login attempts per IP,
and forwards only auth routes to Rust. Rust owns password hashing, user/session persistence, and cookie issuance.
The Rust service is **never** exposed publicly.

---

## Repository layout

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

## Running locally

### 1. Prepare the environment

```bash
cp .env.example .env
```

Fill `POSTGRES_PASSWORD` and `SESSION_SECRET` with long random values. **Never commit `.env`.**

### 2. Start PostgreSQL + Rust + Gateway

```bash
docker compose up --build -d
docker compose ps
```

- Gateway health: `http://localhost:8787/health`
- Rust health (internal only): `http://auth:8081/healthz`

### 3. Start the frontend

```bash
npm ci
NEXT_PUBLIC_AUTH_API_URL=http://localhost:8787/api/v1 npm run dev
```

Open `http://localhost:3000/login/` → **Create account** → check the dashboard → sign out.

---

## Key commands

```bash
# Frontend
npm run dev            # development server
npm run typecheck      # strict TypeScript check
npm run build          # static export into out/
npm run build:dist     # build + copy into dist/

# Gateway
npm --prefix services/gateway run typecheck
npm --prefix services/gateway test

# Rust auth service
cargo fmt    --manifest-path services/auth-rust/Cargo.toml
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings
cargo build --release --manifest-path services/auth-rust/Cargo.toml
```

---

## Legal pages

Three static legal documents are published for payment-gateway verification (Midtrans/QRIS):

- `/terms/` — Terms of Service: acceptable use, prohibited activity, billing, suspension, SLA, liability.
- `/refund-policy/` — Refund Policy: eligibility, exclusions, submission steps, 3–7 business day payout window.
- `/privacy-policy/` — Privacy Policy: collected data, purpose, security, third-party processors, user rights.

All three are Server Components rendered through `src/components/LegalPage.tsx`, share the site's glass/ambient
design tokens, and are linked from the marketing footer. They are fully static, so they work with
`output: 'export'` and Cloudflare Pages without any runtime.

## API

Base path: `/api/v1`

| Method | Path | Body | Result |
|---|---|---|---|
| `POST` | `/auth/signup` | `{ email, name, password }` | `201` + profile + session cookie |
| `POST` | `/auth/login` | `{ email, password }` | `200` + profile + session cookie |
| `GET` | `/auth/me` | — | `200` profile, or `401` |
| `POST` | `/auth/logout` | — | `200`, cookie cleared |
| `GET` | `/health` | — | `200` gateway status |

**Security already in place**

- Passwords are hashed with **Argon2id** using a random salt.
- The database stores only a **SHA-256 digest** of the session token — never the token itself.
- Cookies are `HttpOnly`, `SameSite=Lax`, `Secure` in production, with a 12-hour lifetime.
- Login errors are always generic, so they cannot be used to enumerate registered emails.
- Input size validation, a 16 KB `bodyLimit`, and a per-IP rate limit.
- All SQL is parameterized (SQLx) with no string interpolation.
- `no-store`, `nosniff`, and `X-Frame-Options: DENY` response headers.

---

## Build artifacts

- `dist/` — the Next.js static export (HTML, JS chunks, CSS). Committed so it can be used immediately.
- The Rust binary is **not** committed because it is host-architecture specific. Build it yourself:
  ```bash
  cargo build --release --manifest-path services/auth-rust/Cargo.toml
  # output: services/auth-rust/target/release/aurvezly-auth
  ```

Cloudflare Pages can serve `dist/` as static assets, but it **cannot** run Hono or Rust.
Deploy those two services separately, then point `NEXT_PUBLIC_AUTH_API_URL` at the gateway's HTTPS URL before rebuilding the frontend.

---

## Environment variables

See `.env.example`. In short:

| Variable | Used by | Description |
|---|---|---|
| `DATABASE_URL` | Rust | PostgreSQL connection string |
| `COOKIE_SECURE` | Rust | `true` in production (HTTPS required) |
| `SESSION_TTL_HOURS` | Rust | Session lifetime, default 12, max 168 |
| `AUTH_SERVICE_URL` | Gateway | Internal Rust service URL |
| `WEB_ORIGIN` | Gateway | Allowed browser origin |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MS` | Gateway | Auth attempt limits |
| `NEXT_PUBLIC_AUTH_API_URL` | Frontend | Public API base URL |

---

## VS Code

Open the repository root in VS Code. The following are already provided:

- `.vscode/extensions.json` — recommended extensions (rust-analyzer, Prettier, Tailwind, Docker)
- `.vscode/settings.json` — format on save, per-language formatters
- `.vscode/tasks.json` — build/test/typecheck tasks for every part
- `.vscode/launch.json` — debug configurations for Next.js, the gateway, and Rust

`AGENTS.md` documents the working rules for coding agents (code style, security, commit discipline).

---

## License

MIT — see [LICENSE](LICENSE).

---

## Bahasa Indonesia

# AurVeZly Cloud

Toko depan cloud dan dasbor akun: VPS, Shared Hosting, Minecraft Hosting, VDS, dan AI Token Gateway.

Repositori ini berisi **tiga bagian yang benar-benar berjalan**:

| Bagian | Teknologi | Peran |
|---|---|---|
| `src/` | Next.js 15 (App Router) + Tailwind CSS | Frontend, diekspor statis ke `dist/` |
| `services/gateway/` | Hono (Node.js) | API publik: validasi origin, rate limiting, proxy auth |
| `services/auth-rust/` | Rust + Axum + SQLx | Autentikasi pribadi: Argon2id, sesi PostgreSQL |

> **Status fitur:** signup, login, pemeriksaan sesi (`/auth/me`), dan logout **benar-benar berjalan** terhadap PostgreSQL.
> Pembayaran, invoice, provisioning server, dan penggunaan AI **belum diimplementasikan** — angka yang ditampilkan di dasbor bersifat ilustratif.

---

## Arsitektur

```text
Browser (Next.js static export)
        │  HTTPS + HttpOnly session cookie
        ▼
Hono gateway  ── publik, port 8787
        │  jaringan Docker pribadi
        ▼
Rust Axum auth service ── SQLx ── PostgreSQL 16
```

Browser **hanya boleh** berbicara dengan gateway. Gateway memvalidasi `Origin`, membatasi rate percobaan login per IP, dan hanya meneruskan rute auth ke Rust. Rust memiliki hashing password, persistensi pengguna/sesi, dan penerbitan cookie. Layanan Rust **tidak pernah** diekspos secara publik.

---

## Tata Letak Repositori

```text
.
├── src/                          # Next.js App Router
│   ├── app/                      # rute: /, /login, /dashboard
│   ├── components/               # komponen klien
│   └── lib/catalog.json          # data katalog layanan dan model AI
├── services/
│   ├── gateway/                  # Gateway API Hono
│   │   ├── src/config/env.ts     # konfigurasi dan konstanta
│   │   ├── src/lib/              # helper murni (rate limit, respons)
│   │   ├── src/middleware/       # header keamanan, origin guard, rate limit
│   │   ├── src/routes/           # kesehatan, proxy auth
│   │   └── test/                 # suites node:test
│   └── auth-rust/                # Layanan auth Rust Axum
│       ├── src/config.rs         # konfigurasi dari lingkungan
│       ├── src/security.rs       # Argon2id + token sesi
│       ├── src/validation.rs     # validasi input
│       ├── src/db/               # kueri pengguna dan sesi
│       ├── src/routes/           # handler auth dan kesehatan
│       └── migrations/           # skema PostgreSQL
├── dist/                         # output build frontend yang di-commit
├── .vscode/                      # pengaturan, tugas, peluncuran, ekstensi
├── .github/workflows/ci.yml      # CI: frontend + gateway + rust
└── AGENTS.md                     # aturan kerja untuk agen coding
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
```

---

## Halaman Hukum

Tiga dokumen hukum statis dipublikasikan untuk verifikasi gateway pembayaran (Midtrans/QRIS):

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
- Database hanya menyimpan **digest SHA-256** dari token sesi — tidak pernah token itu sendiri.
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
