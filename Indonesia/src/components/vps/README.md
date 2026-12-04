# Komponen Modular Dashboard VPS

Panel UI Tailwind modular yang dirender di dalam `VpsManager.tsx`:

- `InstallCatalogPanel.tsx` — Pencarian katalog stack/paket dan installer paket kustom.
- `DomainManagerPanel.tsx` — Panel pemasangan domain, pilihan reverse proxy (`Nginx` / `Caddy`), Auto-SSL, dan panduan DNS A-record.
- `WebDeployPanel.tsx` — Uploader bundle web frontend/backend dengan deteksi framework dan log provisioning dependensi otomatis.
