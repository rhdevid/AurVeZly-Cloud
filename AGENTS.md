# Agent instructions — AurVeZly Cloud

Aturan kerja untuk coding agent yang menyentuh repo ini.

## Peta project

| Path | Isi |
|---|---|
| `src/` | Next.js App Router. Wajib static export (`output: 'export'`). |
| `services/gateway/` | Hono API publik. Satu tanggung jawab per file. |
| `services/auth-rust/` | Axum + SQLx. Modul: `config`, `security`, `validation`, `db`, `routes`. |
| `dist/` | Build frontend yang di-commit. Regenerate dengan `npm run build:dist`. |
| `.github/workflows/ci.yml` | CI wajib hijau sebelum merge. |

## Gaya kode

- **Komentar bahasa Inggris.** Doc-comment di setiap fungsi/publik item, komentar singkat untuk variabel yang tidak jelas maksudnya.
- **Jangan komentari setiap baris.** Komentar menjelaskan *mengapa*, bukan mengulang *apa*.
- Satu file = satu tanggung jawab. File > 200 baris biasanya perlu dipecah.
- Rust: `rustfmt` + `clippy -D warnings` wajib bersih.
- TypeScript: `strict: true`, import relatif pakai ekstensi `.js` (NodeNext).
- Nama variabel deskriptif; hindari singkatan kecuali yang lazim (`db`, `id`, `url`).

## Pemeriksaan wajib sebelum commit

```bash
npm run typecheck && npm run build
npm --prefix services/gateway run typecheck && npm --prefix services/gateway test
cargo fmt --manifest-path services/auth-rust/Cargo.toml -- --check
cargo clippy --manifest-path services/auth-rust/Cargo.toml --all-targets -- -D warnings
```

## Batasan keamanan

- Jangan pernah commit `.env`, kredensial, token, private key, atau data pelanggan.
- Password: Argon2id. Sesi: simpan hanya SHA-256 digest token.
- SQL selalu parameterized. Tidak ada string interpolation ke query.
- Error login harus generik (cegah enumerasi akun).
- Service Rust tidak boleh diekspos publik; hanya gateway.
- Frontend boleh cache data tampilan di localStorage, tapi **bukan** sebagai bukti autentikasi — selalu panggil `/auth/me`.
- Jangan menambahkan pengumpulan pembayaran atau mengklaim angka billing demo sebagai data nyata.

## Disiplin Git

- Satu commit per milestone yang bermakna dan bisa di-review.
- **Jangan** membuat commit kosong/palsu demi menambah jumlah commit.
- Jangan pernah `force-push` ke `main`.
- Format pesan: `type(scope): ringkasan` — mis. `feat(auth): add session rotation`.
