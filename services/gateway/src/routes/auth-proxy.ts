/**
 * Authenticated reverse proxy from the public gateway to the private Rust
 * auth service.
 */

import type { Hono } from 'hono';

import {
  ALLOWED_AUTH_PATHS,
  DEFAULT_AUTH_SERVICE_URL,
  UPSTREAM_TIMEOUT_MS,
  type GatewayEnv,
} from '../config/env.js';
import { jsonError } from '../lib/response.js';

/** Request headers forwarded verbatim to the auth service. */
const FORWARDED_REQUEST_HEADERS = ['content-type', 'cookie', 'accept'] as const;

/** Response headers copied back to the browser. */
const FORWARDED_RESPONSE_HEADERS = ['content-type', 'set-cookie', 'www-authenticate'] as const;

/**
 * Registers the `/api/v1/auth/*` proxy route.
 *
 * @param app Hono instance receiving the route.
 * @param fetcher Injectable fetch implementation, replaced in tests.
 */
export function registerAuthProxy(
  app: Hono<{ Bindings: GatewayEnv }>,
  fetcher: typeof fetch = fetch,
): void {
  app.all('/api/v1/auth/*', async (context) => {
    const path = new URL(context.req.url).pathname.replace('/api/v1', '');
    if (!ALLOWED_AUTH_PATHS.has(path)) {
      return jsonError('Route not found.', 404);
    }

    const upstreamBase = context.env?.AUTH_SERVICE_URL ?? DEFAULT_AUTH_SERVICE_URL;
    const upstreamUrl = new URL(path, upstreamBase);

    const requestHeaders = new Headers();
    for (const name of FORWARDED_REQUEST_HEADERS) {
      const value = context.req.header(name);
      if (value) requestHeaders.set(name, value);
    }

    const method = context.req.method;
    const body =
      method === 'GET' || method === 'HEAD'
        ? undefined
        : await context.req.raw.arrayBuffer();

    try {
      const upstreamResponse = await fetcher(upstreamUrl, {
        method,
        headers: requestHeaders,
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      const responseHeaders = new Headers();
      for (const name of FORWARDED_RESPONSE_HEADERS) {
        const value = upstreamResponse.headers.get(name);
        if (value) responseHeaders.set(name, value);
      }
      responseHeaders.set('Cache-Control', 'no-store');

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        headers: responseHeaders,
      });
    } catch {
      return jsonError('The authentication service is temporarily unavailable.', 502);
    }
  });
}
