# API Domain Binding (`/api/v1/vps/[id]/domains`)

Mengelola konfigurasi domain kustom per-VPS serta provisioning reverse proxy dan SSL otomatis.

- `GET` — Menampilkan daftar domain yang terhubung pada VPS milik pengguna.
- `POST` — Menghubungkan domain ke port VPS (`nginx` atau `caddy`) dan menginstal paket proxy/Certbot yang belum ada secara otomatis.
- `DELETE` — Menghapus binding domain berdasarkan parameter `?domainId=...`.
