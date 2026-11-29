/**
 * Hono gateway composition root.
 *
 * The gateway is the only publicly reachable service. It validates browser
 * origins, rate limits credential endpoints, and forwards auth traffic to the
 * private Rust service. It never touches the database directly.
 */

import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';

import { MAX_AUTH_BODY_BYTES, type GatewayEnv } from './config/env.js';
import { securityHeaders } from './middleware/security-headers.js';
import { originGuard } from './middleware/origin-guard.js';
import { rateLimit } from './middleware/rate-limit.js';
import { registerAuthProxy } from './routes/auth-proxy.js';
import { registerHealthRoute } from './routes/health.js';

/**
 * Builds the fully wired gateway application.
 *
 * @param fetcher Injectable fetch implementation so tests can stub the upstream
 *   auth service without opening a socket.
 * @returns A Hono app ready to be served.
 */
export function createApp(fetcher: typeof fetch = fetch): Hono<{ Bindings: GatewayEnv }> {
  const app = new Hono<{ Bindings: GatewayEnv }>();

  app.use('*', securityHeaders);
  app.use('/api/*', originGuard);

  registerHealthRoute(app);

  app.use('/api/v1/auth/*', bodyLimit({ maxSize: MAX_AUTH_BODY_BYTES }));
  app.use('/api/v1/auth/*', rateLimit);
  registerAuthProxy(app, fetcher);

  return app;
}
