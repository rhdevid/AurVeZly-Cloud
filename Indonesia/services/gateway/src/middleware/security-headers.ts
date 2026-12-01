/**
 * Baseline security headers applied to every gateway response.
 */

import type { MiddlewareHandler } from 'hono';

/** Headers that harden the API against sniffing, framing, and caching. */
const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Cache-Control', 'no-store'],
];

/**
 * Attaches the baseline security headers to the outgoing response.
 */
export const securityHeaders: MiddlewareHandler = async (context, next) => {
  for (const [name, value] of SECURITY_HEADERS) {
    context.header(name, value);
  }
  await next();
};
