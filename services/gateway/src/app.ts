import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { bodyLimit } from 'hono/body-limit';

export type GatewayEnv = {
  AUTH_SERVICE_URL?: string;
  WEB_ORIGIN?: string;
  RATE_LIMIT_MAX?: string;
  RATE_LIMIT_WINDOW_MS?: string;
};

type WindowState = { startedAt: number; count: number };
const windows = new Map<string, WindowState>();
const AUTH_PATHS = new Set(['/auth/signup', '/auth/login', '/auth/me', '/auth/logout']);

function jsonError(message: string, status: 400 | 403 | 429 | 502) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function rateAllowed(key: string, now: number, limit: number, windowMs: number): boolean {
  if (windows.size > 10_000) {
    for (const [id, entry] of windows) if (now - entry.startedAt > windowMs) windows.delete(id);
    if (windows.size > 10_000) windows.clear();
  }
  const current = windows.get(key);
  if (!current || now - current.startedAt >= windowMs) {
    windows.set(key, { startedAt: now, count: 1 });
    return true;
  }
  current.count += 1;
  return current.count <= limit;
}

export function createApp(fetcher: typeof fetch = fetch) {
  const app = new Hono<{ Bindings: GatewayEnv }>();

  app.use('*', async (c, next) => {
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    c.header('Cache-Control', 'no-store');
    await next();
  });

  app.use('/api/*', async (c, next) => {
    const expected = c.env.WEB_ORIGIN ?? 'http://localhost:3000';
    const origin = c.req.header('Origin');
    if (origin && origin !== expected) return jsonError('Origin tidak diizinkan.', 403);
    await cors({ origin: expected, credentials: true, allowMethods: ['GET', 'POST', 'OPTIONS'], allowHeaders: ['Content-Type'], maxAge: 600 })(c, next);
  });

  app.get('/health', (c) => c.json({ status: 'ok', service: 'aurvezly-gateway' }));
  app.use('/api/v1/auth/*', bodyLimit({ maxSize: 16 * 1024 }));
  app.all('/api/v1/auth/*', async (c) => {
    const path = new URL(c.req.url).pathname.replace('/api/v1', '');
    if (!AUTH_PATHS.has(path)) return jsonError('Route tidak ditemukan.', 400);

    if (path === '/auth/login' || path === '/auth/signup') {
      const clientIp = c.req.header('CF-Connecting-IP') ?? c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ?? 'unknown';
      const limit = Math.max(1, Number(c.env.RATE_LIMIT_MAX ?? 10));
      const windowMs = Math.max(1_000, Number(c.env.RATE_LIMIT_WINDOW_MS ?? 60_000));
      if (!rateAllowed(`${path}:${clientIp}`, Date.now(), limit, windowMs)) return jsonError('Terlalu banyak percobaan. Coba lagi sebentar.', 429);
    }

    const upstream = c.env.AUTH_SERVICE_URL ?? 'http://127.0.0.1:8081';
    const url = new URL(path, upstream);
    const headers = new Headers();
    for (const name of ['content-type', 'cookie', 'accept']) {
      const value = c.req.header(name);
      if (value) headers.set(name, value);
    }
    let body: ArrayBuffer | undefined;
    if (c.req.method !== 'GET' && c.req.method !== 'HEAD') body = await c.req.raw.arrayBuffer();
    try {
      const response = await fetcher(url, { method: c.req.method, headers, body, redirect: 'error', signal: AbortSignal.timeout(5_000) });
      const outHeaders = new Headers();
      for (const name of ['content-type', 'set-cookie', 'www-authenticate']) {
        const value = response.headers.get(name);
        if (value) outHeaders.set(name, value);
      }
      outHeaders.set('Cache-Control', 'no-store');
      return new Response(response.body, { status: response.status, headers: outHeaders });
    } catch {
      return jsonError('Layanan autentikasi sementara tidak tersedia.', 502);
    }
  });
  return app;
}
