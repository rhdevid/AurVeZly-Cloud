/**
 * Gateway readiness endpoint.
 */

import type { Hono } from 'hono';

import type { GatewayEnv } from '../config/env.js';

/**
 * Registers `GET /health`, used by load balancers and uptime checks.
 *
 * @param app Hono instance receiving the route.
 */
export function registerHealthRoute(app: Hono<{ Bindings: GatewayEnv }>): void {
  app.get('/health', (context) =>
    context.json({ status: 'ok', service: 'aurvezly-gateway' }),
  );
}
