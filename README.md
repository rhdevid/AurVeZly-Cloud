# AuraVeZly Auth (ARM64 musl)

Rust/Axum authentication service untuk AuraVeZly Cloud, cross-compile via GitHub Actions untuk **aarch64-unknown-linux-musl**.

## Fitur
- Registrasi & login dengan email/password
- Password di-hash dengan **Argon2id**
- Sesi HTTP-only cookie (12 jam default)
- PostgreSQL backend (Support **Supabase**)
- Cross-compile otomatis ke ARM64 musl via GitHub Actions

## Persyaratan
- Rust toolchain (untuk build lokal)
- PostgreSQL database (disarankan **Supabase**)

## Variabel Lingkungan (`.env`)

| Variabel | Contoh | Keterangan |
|---|---|---|
| `DATABASE_URL` | `postgres://postgres:xxx@db.xxx.supabase.co:5432/postgres` | Koneksi Supabase PostgreSQL |
| `DB_SSL_MODE` | `require` | Wajib `require` untuk Supabase |
| `DB_POOL_SIZE` | `5` | Maks koneksi pool |
| `DB_ACQUIRE_TIMEOUT_SECS` | `5` | Timeout ambil koneksi |
| `PORT` | `8081` | Port HTTP auth service |
| `COOKIE_SECURE` | `true` | Wajib `true` di produksi (HTTPS) |
| `SESSION_TTL_HOURS` | `12` | Umur session (maks 168 jam) |
| `RUST_LOG` | `info` | Level log |

## Build untuk ARM64 (Tecno Spark 10c)

Setiap push ke branch `main` akan otomatis build via GitHub Actions dan buat **GitHub Release** dengan binary `aurvezly-auth` (ARM64 musl).

### Download binary terbaru
Buka halaman [Releases](https://github.com/rhdevid/compile-private-aurvezly/releases) dan unduh `aurvezly-auth`.

### Jalankan di HP Tecno Spark 10c (Termux / Linux ARM64)

```bash
# Unduh release terbaru
wget https://github.com/rhdevid/compile-private-aurvezly/releases/latest/download/aurvezly-auth

# Bikin executable
chmod +x aurvezly-auth

# Set environment variables
export DATABASE_URL="postgres://postgres:password@db.xxx.supabase.co:5432/postgres"
export DB_SSL_MODE="require"
export COOKIE_SECURE="true"
export SESSION_TTL_HOURS="12"

# Jalankan
./aurvezly-auth
```

Service akan listen di port **8081**.

## Setup Supabase (Cepat)

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **Settings → Database**, copy **Connection String** (URI)
3. Pastikan mode SSL diatur ke `require`
4. Isi `DATABASE_URL` di `.env`
5. Jalankan `./aurvezly-auth`, migrasi tabel otomatis dibuat saat startup

## Lisensi

MIT
