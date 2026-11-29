/**
 * Origin allowlisting and CORS for the public API surface.
 */

import { cors } from 'hono/cors';
import type { MiddlewareHandler } from 'hono';

import { DEFAULT_WEB_ORIGIN, type GatewayEnv } from '../config/env.js';
import { jsonError } from '../lib/response.js';

/**
 * Rejects requests whose `Origin` header is not the configured web origin and
 * applies credentialed CORS for the allowed origin.
 */
export const originGuard: MiddlewareHandler<{ Bindings: GatewayEnv }> = async (
  context,
  next,
) => {
  const expectedOrigin = context.env?.WEB_ORIGIN ?? DEFAULT_WEB_ORIGIN;
  const requestOrigin = context.req.header('Origin');

  if (requestOrigin && requestOrigin !== expectedOrigin) {
    return jsonError('Origin tidak diizinkan.', 403);
  }

  return cors({
    origin: expectedOrigin,
    credentials: true,
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
    maxAge: 600,
  })(context, next);
};
