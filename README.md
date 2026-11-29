# AurVeZly Cloud

VPS, shared hosting, Minecraft hosting, VDS, and AI API catalog. Built with Next.js App Router and Tailwind CSS v4; exported as static files for Cloudflare Pages.

## Requirements
- Node.js 20.9+
- npm

## Develop
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
The static export is written to `out/`. Routes: `/`, `/login/`, `/dashboard/`.

Cloudflare Pages settings: build command `npm run build`, output directory `out`.

> Login and dashboard are frontend demo screens only. They use browser localStorage and are not real authentication or connected to billing, server provisioning, or an AI API backend.

## License
MIT. See [LICENSE](./LICENSE).

### Checks

```bash
npm run typecheck
npm run build
```
