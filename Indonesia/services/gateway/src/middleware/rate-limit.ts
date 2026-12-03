/**
 * Per-IP rate limiting for credential endpoints.
 */

import type { MiddlewareHandler } from 'hono';

import {
  DEFAULT_RATE_LIMIT_MAX,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
  RATE_LIMITED_PATHS,
  type GatewayEnv,
} from '../config/env.js';
import { isRequestAllowed } from '../lib/rate-limit.js';
import { jsonError } from '../lib/response.js';

/**
 * Resolves the client IP from Cloudflare or proxy headers.
 *
 * @param headers Incoming request headers.
 * @returns Best-effort client IP, or `unknown` when no header is present.
 */
function resolveClientIp(headers: Headers): string {
  const cloudflareIp = headers.get('CF-Connecting-IP');
  if (cloudflareIp) return cloudflareIp;

  const forwarded = headers.get('X-Forwarded-For');
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown';

  return 'unknown';
}

/**
 * Blocks credential endpoints once the per-IP allowance is exhausted.
 */
export const rateLimit: MiddlewareHandler<{ Bindings: GatewayEnv }> = async (
  context,
  next,
) => {
  const path = new URL(context.req.url).pathname.replace('/api/v1', '');
  if (!RATE_LIMITED_PATHS.has(path)) return next();

  const limit = Math.max(1, Number(context.env?.RATE_LIMIT_MAX ?? DEFAULT_RATE_LIMIT_MAX));
  const windowMs = Math.max(
    1_000,
    Number(context.env?.RATE_LIMIT_WINDOW_MS ?? DEFAULT_RATE_LIMIT_WINDOW_MS),
  );
  const clientIp = resolveClientIp(context.req.raw.headers);

  if (!isRequestAllowed(`${path}:${clientIp}`, Date.now(), limit, windowMs)) {
    return jsonError('Terlalu banyak percobaan. Coba lagi sebentar.', 429);
  }

  return next();
};
