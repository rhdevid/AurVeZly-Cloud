import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../src/app.js';

const env = { WEB_ORIGIN: 'https://cloud.example', AUTH_SERVICE_URL: 'http://auth.internal:8081', RATE_LIMIT_MAX: '2', RATE_LIMIT_WINDOW_MS: '60000' };

test('health reports gateway readiness', async () => {
  const app = createApp();
  const res = await app.request('/health', {}, env);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('rejects cross-origin browser calls', async () => {
  const app = createApp();
  const res = await app.request('/api/v1/auth/login', { method: 'POST', headers: { Origin: 'https://evil.invalid', 'Content-Type': 'application/json' }, body: '{}' }, env);
  assert.equal(res.status, 403);
});

test('proxies credentials and cookie safely to private auth upstream', async () => {
  let target = '';
  const app = createApp(async (input, init) => {
    target = String(input);
    assert.equal(init?.method, 'POST');
    assert.equal(new Headers(init?.headers).get('cookie'), undefined);
    return Response.json({ id: 'u1', email: 'user@example.com' }, { status: 201, headers: { 'Set-Cookie': 'avz_session=opaque; HttpOnly; SameSite=Lax; Path=/' } });
  });
  const res = await app.request('/api/v1/auth/signup', { method: 'POST', headers: { Origin: env.WEB_ORIGIN, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'user@example.com', name: 'User', password: 'a-long-password' }) }, env);
  assert.equal(res.status, 201);
  assert.equal(target, 'http://auth.internal:8081/auth/signup');
  assert.match(res.headers.get('set-cookie') ?? '', /HttpOnly/);
  assert.deepEqual(await res.json(), { id: 'u1', email: 'user@example.com' });
});

test('rate limits repeated auth attempts by client IP', async () => {
  const app = createApp(async () => Response.json({ ok: true }));
  const make = () => app.request('/api/v1/auth/login', { method: 'POST', headers: { Origin: env.WEB_ORIGIN, 'CF-Connecting-IP': '198.51.100.77', 'Content-Type': 'application/json' }, body: '{}' }, env);
  assert.equal((await make()).status, 200);
  assert.equal((await make()).status, 200);
  assert.equal((await make()).status, 429);
});

test('does not expose network errors from private auth service', async () => {
  const app = createApp(async () => { throw new Error('internal hostname leaked'); });
  const res = await app.request('/api/v1/auth/me', { headers: { Origin: env.WEB_ORIGIN } }, env);
  assert.equal(res.status, 502);
  assert.doesNotMatch(await res.text(), /internal hostname/);
});
