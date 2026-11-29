import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('out', 'dist', { recursive: true });
console.log('Static frontend copied from out/ to committed dist/.');
