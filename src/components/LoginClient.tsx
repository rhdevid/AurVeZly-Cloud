'use client';

import { FormEvent, useEffect, useState } from 'react';

/** Authenticated user payload returned by `/auth/me`, `/auth/login`, and `/auth/signup`. */
type AuthUser = { id: string; email: string; name: string };
type Mode = 'login' | 'signup';

/** Public Hono gateway base URL; strips trailing slash to prevent double-slash paths. */
const API = (process.env.NEXT_PUBLIC_AUTH_API_URL || 'http://localhost:8787/api/v1').replace(/\/$/, '');

/**
 * Client authentication screen for `/login/`.
 *
 * Checks for an active HttpOnly session on mount, then submits credentials
 * directly to the Hono gateway with `credentials: 'include'`.
 */
export default function LoginClient() {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  // Redirect immediately if the browser already carries a valid session cookie.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/auth/me`, { credentials: 'include', cache: 'no-store', signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<AuthUser>) : null))
      .then((user) => {
        if (user) window.location.replace('/dashboard/');
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  /** Submits login or signup credentials to the gateway and caches display-only profile data. */
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch(`${API}/auth/${mode === 'signup' ? 'signup' : 'login'}`, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'signup'
            ? { name: name.trim(), email: email.trim(), password }
            : { email: email.trim(), password },
        ),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; email?: string; name?: string };
      if (!response.ok) throw new Error(data.error || 'The request could not be processed.');
      if (!data.email) throw new Error('The authentication response was not valid.');
      localStorage.setItem(
        'aurvezly.profile.v1',
        JSON.stringify({ email: data.email, name: data.name || data.email.split('@')[0] }),
      );
      window.location.assign('/dashboard/');
    } catch (cause) {
      setError(
        cause instanceof TypeError
          ? 'The API is unavailable. Make sure the Hono gateway and Rust auth service are running.'
          : cause instanceof Error
            ? cause.message
            : 'Something went wrong.',
      );
    } finally {
      setBusy(false);
    }
  }

  /** Switches between sign-in and account-creation modes while clearing stale errors. */
  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
  };

  return (
    <main className="auth-screen">
      <div className="ambient" aria-hidden="true">
        <span className="a1" />
        <span className="a2" />
      </div>
      <div className="auth-topbar">
        <a className="brand auth-brand" href="/">
          AurVeZly<span>Cloud</span>
        </a>
      </div>
      <section className="glass auth-card">
        <h1>{mode === 'signup' ? 'Create an account' : 'Sign in to your account'}</h1>
        <p>Manage services, invoices, and API keys from one place.</p>
        <div className="auth-mode" role="tablist" aria-label="Authentication type">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'active' : ''}
            onClick={() => switchMode('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => switchMode('signup')}
          >
            Create account
          </button>
        </div>
        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Name
              <input
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={1}
                maxLength={80}
                required
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email
            <input
              autoComplete="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
              placeholder="name@email.com"
            />
          </label>
          <label>
            Password
            <div className="password-wrap">
              <input
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'signup' ? 12 : 1}
                maxLength={128}
                required
                placeholder={mode === 'signup' ? 'At least 12 characters' : 'Account password'}
              />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide' : 'Show'}>
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button blue-button full" type="submit" disabled={busy}>
            {busy ? 'Processing…' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <div className="auth-bottom">
          <a href="/">Back to the home page</a>
          <span>Secure session · HttpOnly cookie</span>
        </div>
      </section>
      <p className="auth-disclaimer">Accounts require a configured AurVeZly backend service.</p>
    </main>
  );
}
