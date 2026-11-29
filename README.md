# AurVeZly Cloud

Platform cloud storefront + dashboard akun: VPS, Shared Hosting, Minecraft Hosting, VDS, dan AI Token Gateway.

Repo ini berisi **tiga bagian yang benar-benar jalan**:

| Bagian | Teknologi | Peran |
|---|---|---|
| `src/` | Next.js 15 (App Router) + Tailwind CSS | Frontend, di-export statis ke `dist/` |
| `services/gateway/` | Hono (Node.js) | API publik: validasi origin, rate limit, proxy auth |
| `services/auth-rust/` | Rust + Axum + SQLx | Autentikasi privat: Argon2id, sesi PostgreSQL |

> **Status fitur:** signup, login, cek sesi (`/auth/me`), dan logout **sudah berfungsi sungguhan** dengan PostgreSQL.
> Pembayaran, invoice, provisioning server, dan pemakaian AI **belum diimplementasikan** — angka di dashboard masih ilustratif.

---

## Arsitektur

```text
Browser (Next.js static export)
        │  HTTPS + HttpOnly session cookie
        ▼
Hono gateway  ── publik, port 8787
        │  jaringan Docker privat
        ▼
Rust Axum auth service ── SQLx ── PostgreSQL 16
```

Browser **hanya** boleh bicara ke gateway. Gateway memvalidasi `Origin`, membatasi percobaan login per IP,
lalu meneruskan hanya route auth ke Rust. Rust memegang hashing password, penyimpanan user/sesi, dan penerbitan cookie.
Service Rust **tidak pernah** diekspos ke publik.

---

## Struktur repository

```text
.
├── src/                          # Next.js App Router
│   ├── app/                      # route: /, /login, /dashboard
│   ├── components/               # komponen client
│   └── lib/catalog.json          # data katalog layanan & model AI
├── services/
│   ├── gateway/                  # Hono API gateway
│   │   ├── src/config/env.ts     # konfigurasi & konstanta
│   │   ├── src/lib/              # helper murni (rate limit, response)
│   │   ├── src/middleware/       # security headers, origin guard, rate limit
│   │   ├── src/routes/           # health, auth proxy
│   │   └── test/                 # test node:test
│   └── auth-rust/                # Rust Axum auth service
│       ├── src/config.rs         # konfigurasi dari environment
│       ├── src/security.rs       # Argon2id + token sesi
│       ├── src/validation.rs     # validasi input
│       ├── src/db/               # query users & sessions
│       ├── src/routes/           # handler auth & health
│       └── migrations/           # skema PostgreSQL
├── dist/                         # hasil build frontend (di-commit)
├── .vscode/                      # settings, tasks, launch, extensions
├── .github/workflows/ci.yml      # CI: frontend + gateway + rust
└── AGENTS.md                     # aturan kerja untuk coding agent
```

---

## Menjalankan lokal

### 1. Siapkan environment

```bash
cp .env.example .env
```

Isi `POSTGRES_PASSWORD` dan `SESSION_SECRET` dengan nilai acak panjang. **Jangan commit `.env`.**

### 2. Jalankan PostgreSQL + Rust + Gateway

```bash
docker compose up --build -d
docker compose ps
```

- Gateway health: `http://localhost:8787/health`
- Rust health (internal saja): `http://auth:8081/healthz`

### 3. Jalankan frontend

```bash
npm ci
NEXT_PUBLIC_AUTH_API_URL=http://localhost:8787/api/v1 npm run dev
```

Buka `http://localhost:3000/login/` → **Buat akun** → cek dashboard → logout.

---

## Perintah penting

```bash
# Frontend
npm run dev            # dev server
npm run typecheck      # TypeScript strict check
npm run build          # static export ke out/
npm run build:dist     # build + salin ke dist/

# Gateway
npm --prefix services/gateway run typecheck
npm --prefix services/gateway test

# Rust auth service
cargo fmt   --manifest-path services/auth-rust/Cargo.toml
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings
cargo build --release --manifest-path services/auth-rust/Cargo.toml
```

---

## API

Base path: `/api/v1`

| Method | Path | Body | Hasil |
|---|---|---|---|
| `POST` | `/auth/signup` | `{ email, name, password }` | `201` + profil + cookie sesi |
| `POST` | `/auth/login` | `{ email, password }` | `200` + profil + cookie sesi |
| `GET` | `/auth/me` | — | `200` profil, atau `401` |
| `POST` | `/auth/logout` | — | `200`, cookie dihapus |
| `GET` | `/health` | — | `200` status gateway |

**Keamanan yang sudah diterapkan**

- Password di-hash **Argon2id** dengan salt acak.
- Database hanya menyimpan **SHA-256 digest** token sesi — bukan token aslinya.
- Cookie `HttpOnly`, `SameSite=Lax`, `Secure` di produksi, umur 12 jam.
- Pesan error login selalu generik (tidak bisa dipakai menebak email terdaftar).
- Validasi ukuran input, `bodyLimit` 16 KB, rate limit per IP.
- Query SQL selalu parameterized (SQLx), tanpa string interpolation.
- Header `no-store`, `nosniff`, `X-Frame-Options: DENY`.

---

## Build artifact

- `dist/` — hasil export statis Next.js (HTML, chunk JS, CSS). Sudah di-commit agar bisa langsung dipakai.
- Binary Rust **tidak** di-commit karena spesifik arsitektur host. Build sendiri:
  ```bash
  cargo build --release --manifest-path services/auth-rust/Cargo.toml
  # hasil: services/auth-rust/target/release/aurvezly-auth
  ```

Cloudflare Pages bisa menyajikan `dist/` sebagai aset statis, tetapi **tidak bisa** menjalankan Hono/Rust.
Deploy kedua service itu terpisah, lalu arahkan `NEXT_PUBLIC_AUTH_API_URL` ke URL HTTPS gateway sebelum rebuild frontend.

---

## Environment variables

Lihat `.env.example`. Ringkasnya:

| Variabel | Dipakai | Keterangan |
|---|---|---|
| `DATABASE_URL` | Rust | Koneksi PostgreSQL |
| `COOKIE_SECURE` | Rust | `true` di produksi (wajib HTTPS) |
| `SESSION_TTL_HOURS` | Rust | Umur sesi, default 12, maks 168 |
| `AUTH_SERVICE_URL` | Gateway | URL internal Rust |
| `WEB_ORIGIN` | Gateway | Origin browser yang diizinkan |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MS` | Gateway | Batas percobaan auth |
| `NEXT_PUBLIC_AUTH_API_URL` | Frontend | Base URL API publik |

---

## VS Code

Buka root repo di VS Code. Sudah tersedia:

- `.vscode/extensions.json` — rekomendasi ekstensi (rust-analyzer, Prettier, Tailwind, Docker)
- `.vscode/settings.json` — format on save, formatter per bahasa
- `.vscode/tasks.json` — task build/test/typecheck semua bagian
- `.vscode/launch.json` — debug Next.js, gateway, dan Rust

`AGENTS.md` berisi aturan kerja untuk coding agent (gaya kode, keamanan, disiplin commit).

---

## Lisensi

MIT — lihat [LICENSE](LICENSE).
