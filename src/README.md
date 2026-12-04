# Next.js Source (`src/`)

Unified Next.js App Router + Tailwind CSS frontend and API route layer for AurVeZly Cloud.

- `app/` — App Router pages (`/`, `/login`, `/dashboard`, `/vps`, `/terms`, `/refund-policy`, `/privacy-policy`) and `/api/v1/*` route handlers.
- `components/` — React + Tailwind client components including `HomeClient`, `LoginClient`, `DashboardClient`, `VpsManager`, `VpsPageClient`, and `LegalPage`.
- `lib/` — Static catalog (`catalog.json`), i18n dictionary (`i18n.ts`), and in-memory auth/VPS stores (`auth-store.ts`, `vps-store.ts`).
