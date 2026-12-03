/**
 * Gateway behaviour tests: routing, origin allowlisting, rate limiting, and
 * upstream failure handling.
 *
 * Run with `npm test` (Node's built-in test runner through tsx).
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

import { createApp } from '../src/app.js';
import { resetRateLimiter } from '../src/lib/rate-limit.js';

/** Origin used by the test client. */
const TEST_ORIGIN = 'http://localhost:3000';

/**
 * Builds a stub upstream that echoes a user payload with a session cookie.
 */
function stubUpstream(): typeof fetch {
  return (async () =>
    new Response(JSON.stringify({ id: 'u1', email: 'a@b.co', name: 'A' }), {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'set-cookie': 'avz_session=abc; Path=/; HttpOnly',
      },
    })) as unknown as typeof fetch;
}

describe('gateway', () => {
  beforeEach(() => {
    resetRateLimiter();
  });

  it('reports health', async () => {
    const response = await createApp().request('/health');
    assert.equal(response.status, 200);
    const body = (await response.json()) as { status: string };
    assert.equal(body.status, 'ok');
  });

  it('rejects a foreign origin', async () => {
    const response = await createApp().request('/api/v1/auth/me', {
      headers: { Origin: 'https://evil.example' },
    });
    assert.equal(response.status, 403);
  });

  it('rejects an unknown auth route', async () => {
    const response = await createApp().request('/api/v1/auth/unknown', {
      headers: { Origin: TEST_ORIGIN },
    });
    assert.equal(response.status, 404);
  });

  it('forwards an allowed auth route and preserves the cookie', async () => {
    const response = await createApp(stubUpstream()).request('/api/v1/auth/me', {
      headers: { Origin: TEST_ORIGIN },
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('set-cookie') ?? '', /avz_session=/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });

  it('returns 502 when the upstream is unreachable', async () => {
    const failing = (async () => {
      throw new Error('connection refused');
    }) as unknown as typeof fetch;

    const response = await createApp(failing).request('/api/v1/auth/login', {
      method: 'POST',
      headers: { Origin: TEST_ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a@b.co', password: 'x' }),
    });
    assert.equal(response.status, 502);
  });

  it('rate limits repeated login attempts', async () => {
    const app = createApp(stubUpstream());
    const attempt = () =>
      app.request('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          Origin: TEST_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.7',
        },
        body: JSON.stringify({ email: 'a@b.co', password: 'x' }),
      });

    for (let index = 0; index < 10; index += 1) {
      assert.equal((await attempt()).status, 200);
    }
    assert.equal((await attempt()).status, 429);
  });
});
