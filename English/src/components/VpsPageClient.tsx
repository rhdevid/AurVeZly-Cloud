'use client';

import { useEffect, useState } from 'react';
import VpsManager from '@/components/VpsManager';

type User = { id?: string; email: string; name: string };
const API = (process.env.NEXT_PUBLIC_AUTH_API_URL || '/api/v1').replace(/\/$/, '');

export default function VpsPageClient({ locale = 'en' }: { locale?: 'en' | 'id' }) {
  const [user, setUser] = useState<User | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/auth/me/`, { credentials: 'include', cache: 'no-store', signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<User>) : null))
      .then((activeUser) => {
        if (!activeUser?.email) {
          window.location.replace('/login/');
          return;
        }
        setUser(activeUser);
      })
      .catch((cause) => {
        if (cause instanceof Error && cause.name === 'AbortError') return;
        window.location.replace('/login/');
      });
    return () => controller.abort();
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  if (!user) {
    return (
      <main className="loading-screen">
        {locale === 'id' ? 'Membuka VPS Manager…' : 'Opening VPS Manager…'}
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="ambient" aria-hidden="true">
        <span className="a1" />
        <span className="a2" />
      </div>
      <header className="topbar">
        <div className="shell nav-row">
          <a className="brand" href="/">
            AurVeZly<span>Cloud</span>
          </a>
          <nav className="nav-links">
            <a href="/dashboard/">{locale === 'id' ? 'Dashboard' : 'Dashboard'}</a>
            <a href="/vps/" className="text-white">
              VPS Manager
            </a>
            <a href="/">{locale === 'id' ? 'Beranda' : 'Storefront'}</a>
          </nav>
          <div className="nav-actions">
            <a className="button glass-button small" href="/dashboard/">
              {locale === 'id' ? 'Kembali ke Dashboard' : 'Back to Dashboard'}
            </a>
          </div>
        </div>
      </header>
      <main className="shell py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-100">VPS Manager</h1>
            <p className="mt-1 text-sm text-slate-400">
              {locale === 'id'
                ? 'Kelola server VPS, eksekusi SSH, instalasi panel, dan kustomisasi Pterodactyl.'
                : 'Manage VPS nodes, SSH commands, 1-click panel installations, and Pterodactyl styling.'}
            </p>
          </div>
          <span className="font-mono text-xs text-sky-300">{user.email}</span>
        </div>
        <VpsManager locale={locale} apiBase={API} onNotify={notify} />
      </main>
      {toast && (
        <div className="toast-message" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
