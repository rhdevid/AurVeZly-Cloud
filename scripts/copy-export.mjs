import { cp, mkdir, rm } from 'node:fs/promises';

/**
 * Copies the Next.js static export (`out/`) into `dist/` so static hosts can
 * serve a clean, self-contained artifact directory.
 */
async function syncStaticExport(): Promise<void> {
  await rm('dist', { recursive: true, force: true });
  await mkdir('dist', { recursive: true });
  await cp('out', 'dist', { recursive: true });
  console.log('Static frontend copied from out/ to dist/.');
}

await syncStaticExport();
