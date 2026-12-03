/**
 * Gateway entrypoint: serves the Hono app on the configured port.
 */

import { serve } from '@hono/node-server';

import { createApp } from './app.js';

/** Default port used when `PORT` is not provided. */
const DEFAULT_PORT = 8787;

/** Resolved listening port. */
const port = Number(process.env.PORT ?? DEFAULT_PORT);

/** Wired gateway application. */
const app = createApp();

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`AurVeZly gateway listening on http://localhost:${info.port}`);
});
