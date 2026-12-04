# API Upload & Auto-Deploy Web (`/api/v1/vps/[id]/deploy`)

Mengelola upload bundle web frontend maupun backend (`multipart/form-data` atau JSON) dan instalasi dependensi VPS otomatis.

- `GET` — Menampilkan daftar deployment web untuk VPS terkait.
- `POST` — Mendeteksi stack/framework dari file yang diupload, menginstal runtime yang belum tersedia di VPS (Node.js, PM2, Go, Python, Rust, PHP, Docker, Nginx, Certbot), serta menghubungkan domain jika diisi.
