'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';

/** Authenticated user profile returned by the auth service. */
type AuthUser = { id: string; email: string; name: string };
/** Which form the visitor is currently filling in. */
type Mode = 'login' | 'signup';

/** Base URL of the Hono gateway; trailing slash removed so paths join cleanly. */
const API = (process.env.NEXT_PUBLIC_AUTH_API_URL || 'http://localhost:8787/api/v1').replace(/\/$/, '');

export default function LoginClient() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  // If a valid session cookie already exists, skip the form and go to the dashboard.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/auth/me`, { credentials: 'include', cache: 'no-store', signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<AuthUser>) : null))
      .then((user) => { if (user) window.location.replace('/dashboard/'); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  /** Submits the login or signup form and redirects on success. */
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
        body: JSON.stringify(mode === 'signup' ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; email?: string; name?: string };
      if (!response.ok) throw new Error(data.error || t('auth.errInvalid'));
      if (!data.email) throw new Error(t('auth.errInvalid'));
      // Cache name/email for display only. The dashboard always verifies the HttpOnly cookie via /auth/me.
      localStorage.setItem('aurvezly.profile.v1', JSON.stringify({ email: data.email, name: data.name || data.email.split('@')[0] }));
      window.location.assign('/dashboard/');
    } catch (cause) {
      setError(
        cause instanceof TypeError
          ? t('auth.errApi')
          : cause instanceof Error
            ? cause.message
            : t('auth.errGeneric'),
      );
    } finally {
      setBusy(false);
    }
  }

  /** Switches between the login and signup tabs and clears any stale error. */
  const switchMode = (next: Mode) => { setMode(next); setError(''); };

  return (
    <main className="auth-screen">
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>
      <div className="auth-topbar">
        <a className="brand auth-brand" href="/">AurVeZly<span>Cloud</span></a>
        <LanguageSwitcher compact />
      </div>
      <section className="glass auth-card">
        <h1>{mode === 'signup' ? t('auth.signUpTitle') : t('auth.signInTitle')}</h1>
        <p>{t('auth.sub')}</p>
        <div className="auth-mode" role="tablist" aria-label="Authentication type">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>{t('auth.tabSignIn')}</button>
          <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>{t('auth.tabSignUp')}</button>
        </div>
        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>{t('auth.name')}<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} minLength={1} maxLength={80} required placeholder={t('auth.phName')} /></label>
          )}
          <label>{t('auth.email')}<input autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} required placeholder={t('auth.phEmail')} /></label>
          <label>
            {t('auth.password')}
            <div className="password-wrap">
              <input
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'signup' ? 12 : 1}
                maxLength={128}
                required
                placeholder={mode === 'signup' ? t('auth.phPassSignUp') : t('auth.phPassLogin')}
              />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? t('auth.hide') : t('auth.show')}>{show ? t('auth.hide') : t('auth.show')}</button>
            </div>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button blue-button full" type="submit" disabled={busy}>
            {busy ? t('auth.processing') : mode === 'signup' ? t('auth.submitSignUp') : t('auth.submitSignIn')}
          </button>
        </form>
        <div className="auth-bottom"><a href="/">{t('auth.backHome')}</a><span>{t('auth.secure')}</span></div>
      </section>
      <p className="auth-disclaimer">{t('auth.disclaimer')}</p>
    </main>
  );
}
