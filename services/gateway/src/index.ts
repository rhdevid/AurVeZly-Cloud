import { serve } from '@hono/node-server';
import { createApp } from './app.js';

const port = Number(process.env.GATEWAY_PORT ?? 8787);
const app = createApp();
const server = serve({ fetch: app.fetch, port, hostname: '0.0.0.0' });
console.log(`AurVeZly Hono gateway listening on :${port}`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
