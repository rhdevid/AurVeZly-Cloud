'use client';

import { FormEvent, useEffect, useState } from 'react';

type AuthUser = { id: string; email: string; name: string };
type Mode = 'login' | 'signup';

const API = (process.env.NEXT_PUBLIC_AUTH_API_URL || 'http://localhost:8787/api/v1').replace(/\/$/, '');

export default function LoginClient() {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/auth/me`, { credentials: 'include', cache: 'no-store', signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<AuthUser>) : null))
      .then((user) => { if (user) window.location.replace('/dashboard/'); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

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
      if (!response.ok) throw new Error(data.error || 'Permintaan tidak dapat diproses.');
      if (!data.email) throw new Error('Respons autentikasi tidak valid.');
      localStorage.setItem('aurvezly.profile.v1', JSON.stringify({ email: data.email, name: data.name || data.email.split('@')[0] }));
      window.location.assign('/dashboard/');
    } catch (cause) {
      setError(
        cause instanceof TypeError
          ? 'API tidak tersedia. Pastikan gateway Hono dan layanan auth Rust berjalan.'
          : cause instanceof Error
            ? cause.message
            : 'Terjadi kesalahan.',
      );
    } finally {
      setBusy(false);
    }
  }

  const switchMode = (next: Mode) => { setMode(next); setError(''); };

  return (
    <main className="auth-screen">
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>
      <div className="auth-topbar">
        <a className="brand auth-brand" href="/">AurVeZly<span>Cloud</span></a>
      </div>
      <section className="glass auth-card">
        <h1>{mode === 'signup' ? 'Buat akun' : 'Masuk ke akun'}</h1>
        <p>Kelola layanan, invoice, dan API key dari satu tempat.</p>
        <div className="auth-mode" role="tablist" aria-label="Authentication type">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Masuk</button>
          <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Buat akun</button>
        </div>
        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>Nama<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} minLength={1} maxLength={80} required placeholder="Nama kamu" /></label>
          )}
          <label>Email<input autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} required placeholder="nama@email.com" /></label>
          <label>
            Kata sandi
            <div className="password-wrap">
              <input
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'signup' ? 12 : 1}
                maxLength={128}
                required
                placeholder={mode === 'signup' ? 'Minimal 12 karakter' : 'Kata sandi akun'}
              />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan' : 'Lihat'}>{show ? 'Sembunyikan' : 'Lihat'}</button>
            </div>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button blue-button full" type="submit" disabled={busy}>
            {busy ? 'Memproses…' : mode === 'signup' ? 'Buat akun' : 'Masuk'}
          </button>
        </form>
        <div className="auth-bottom"><a href="/">Kembali ke beranda</a><span>Sesi aman · cookie HttpOnly</span></div>
      </section>
      <p className="auth-disclaimer">Akun memerlukan layanan backend AurVeZly yang terkonfigurasi.</p>
    </main>
  );
}
