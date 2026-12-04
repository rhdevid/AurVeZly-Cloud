'use client';

import { useEffect, useState } from 'react';
import VpsManager from '@/components/VpsManager';

/** Authenticated user profile returned by `/auth/me/`. */
type User = { id?: string; email: string; name: string };

const PROFILE_KEY = 'aurvezly.profile.v1';
const LEGACY_KEY = 'aurvezly.session.v1';
const API = (process.env.NEXT_PUBLIC_AUTH_API_URL || '/api/v1').replace(/\/$/, '');

/** Sidebar navigation tabs rendered in the workspace shell. */
const pages = [
  ['overview', 'Overview', '▦'],
  ['servers', 'Servers', '▤'],
  ['keys', 'API keys', '⌘'],
  ['billing', 'Billing', '▧'],
  ['profile', 'Profile', '◉'],
] as const;

type Page = (typeof pages)[number][0];

/** Contextual subtitle shown below the active section heading. */
const subtitles: Record<Page, string> = {
  overview: 'Service status and account activity.',
  servers: 'Manage VPS nodes, SSH commands, and panel installations.',
  keys: 'AI Gateway access.',
  billing: 'Payment history and invoices.',
  profile: 'Demo account information.',
};

/** Illustrative invoice rows until billing APIs are wired. */
const demoInvoices: [string, string, string][] = [
  ['INV-DEMO-1128', '28 Nov 2026', '$579.00'],
  ['INV-DEMO-1028', '28 Oct 2026', '$579.00'],
  ['INV-DEMO-0928', '28 Sep 2026', '$445.00'],
];

/** Sample 24-interval token consumption bars (percentage heights). */
const usageBars = [33, 50, 42, 60, 48, 73, 59, 39, 67, 82, 54, 46, 72, 57, 38, 64, 49, 77, 58, 42, 66, 53, 36, 62];

/**
 * Interactive account workspace dashboard for `/dashboard/`.
 *
 * Displays illustrative compute, API key, and billing panels with a responsive
 * drawer sidebar and transient toast feedback for unlinked backend actions.
 */
export default function DashboardClient() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('overview');
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');

  // Verify the HttpOnly session cookie with `/auth/me/` before rendering the workspace.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/auth/me/`, { credentials: 'include', cache: 'no-store', signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<User>) : null))
      .then((activeUser) => {
        if (!activeUser?.email) {
          window.location.replace('/login/');
          return;
        }
        const profile = {
          id: activeUser.id,
          email: activeUser.email,
          name: activeUser.name || activeUser.email.split('@')[0],
        };
        setUser(profile);
        try {
          localStorage.setItem(PROFILE_KEY, JSON.stringify({ email: profile.email, name: profile.name }));
        } catch {
          // Ignore storage errors; session cookie remains authoritative.
        }
      })
      .catch((cause) => {
        if (cause instanceof Error && cause.name === 'AbortError') return;
        window.location.replace('/login/');
      });
    return () => controller.abort();
  }, []);

  /** Shows a temporary status toast that auto-dismisses after 2.4 seconds. */
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  /** Revokes the session cookie and returns the user to `/login/`. */
  const logout = async () => {
    try {
      await fetch(`${API}/auth/logout/`, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
      });
    } catch {
      // Proceed to clear local cache and redirect even if the request fails.
    }
    try {
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      // Ignore storage errors.
    }
    window.location.assign('/login/');
  };

  if (!user) return <main className="loading-screen">Opening dashboard…</main>;

  const initials = user.name.slice(0, 2).toUpperCase();
  const activeLabel = pages.find((p) => p[0] === page)?.[1] ?? 'Overview';

  return (
    <main className="dashboard-screen min-h-screen">
      <div className="ambient" aria-hidden="true">
        <span className="a1" />
        <span className="a2" />
      </div>
      {menu && <button className="dashboard-scrim" aria-label="Close navigation" onClick={() => setMenu(false)} />}

      <aside className={`dashboard-sidebar glass ${menu ? 'drawer-open' : ''}`}>
        <div className="sidebar-brand-row">
          <a href="/" className="brand">
            AurVeZly<span>Cloud</span>
          </a>
          <button className="sidebar-x" onClick={() => setMenu(false)} aria-label="Close menu">
            ×
          </button>
        </div>
        <p className="sidebar-caption">WORKSPACE</p>
        <nav className="sidebar-nav">
          {pages.map(([id, label, icon]) => (
            <button
              key={id}
              className={`sidebar-link ${page === id ? 'is-active' : ''}`}
              onClick={() => {
                setPage(id);
                setMenu(false);
              }}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-card">
            <span className="user-avatar">{initials}</span>
            <span>
              <b>{user.name}</b>
              <small>{user.email}</small>
            </span>
          </div>
          <button className="sidebar-logout" onClick={logout}>
            Sign out of demo
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-top glass">
          <button className="dashboard-menu" onClick={() => setMenu(true)} aria-label="Open navigation">
            ☰
          </button>
          <div>
            <h1>{activeLabel}</h1>
            <p>{subtitles[page]}</p>
          </div>
          <div className="top-user">
            <span>{initials}</span>
            <b>{user.name}</b>
          </div>
        </header>

        <div className="dashboard-content">
          {page === 'overview' && (
            <>
              <div className="welcome-line">
                <div>
                  <h2>Hello, {user.name}</h2>
                  <p>This is a summary of your demo workspace.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="button glass-button small" onClick={() => setPage('servers')}>
                    Manage VPS
                  </button>
                  <a className="button blue-button small" href="/vps/">
                    Open VPS Console
                  </a>
                </div>
              </div>
              <section className="metric-grid">
                <article className="glass metric">
                  <span>Active servers</span>
                  <b>3</b>
                  <small>2 VPS · 1 Minecraft</small>
                </article>
                <article className="glass metric">
                  <span>Demo balance</span>
                  <b>$250.00</b>
                  <small>Sample value, not a real balance</small>
                </article>
                <article className="glass metric">
                  <span>AI usage</span>
                  <b>1.24M</b>
                  <small>tokens this month</small>
                </article>
                <article className="glass metric">
                  <span>Uptime</span>
                  <b>99.98%</b>
                  <small>last 90 days</small>
                </article>
              </section>
              <div className="dashboard-columns">
                <section className="glass dashboard-panel">
                  <div className="panel-title">
                    <h3>Your services</h3>
                    <button onClick={() => setPage('servers')}>View all</button>
                  </div>
                  <div className="service-row">
                    <span className="service-symbol">V</span>
                    <div>
                      <b>web-prod-01</b>
                      <small>VPS 4C / 8G · Jakarta</small>
                    </div>
                    <span className="service-state">Running</span>
                  </div>
                  <div className="service-row">
                    <span className="service-symbol">M</span>
                    <div>
                      <b>mc-community</b>
                      <small>Minecraft Pro · Jakarta</small>
                    </div>
                    <span className="service-state">Running</span>
                  </div>
                  <div className="service-row">
                    <span className="service-symbol">V</span>
                    <div>
                      <b>worker-ai</b>
                      <small>VPS 2C / 4G · Jakarta</small>
                    </div>
                    <span className="service-state paused">Needs reboot</span>
                  </div>
                </section>
                <section className="glass dashboard-panel">
                  <div className="panel-title">
                    <h3>AI usage</h3>
                    <span>30 days</span>
                  </div>
                  <div className="usage-chart" aria-label="Demo usage chart">
                    {usageBars.map((v, i) => (
                      <i key={i} style={{ height: `${v}%` }} />
                    ))}
                  </div>
                  <div className="chart-foot">
                    <span>Total usage</span>
                    <b>1.24 million tokens</b>
                  </div>
                </section>
              </div>
            </>
          )}

          {page === 'servers' && <VpsManager locale="en" apiBase={API} onNotify={notify} />}

          {page === 'keys' && (
            <section className="glass dashboard-panel">
              <div className="panel-title">
                <h3>Demo API keys</h3>
                <button
                  className="button blue-button small"
                  onClick={() => notify('Demo: API key creation is not connected yet.')}
                >
                  Create key
                </button>
              </div>
              <div className="key-entry">
                <b>production</b>
                <code>sk-demo-••••••••••••4f2a</code>
                <span>Sample only</span>
              </div>
              <div className="key-entry">
                <b>testing</b>
                <code>sk-demo-••••••••••••9c71</code>
                <span>Sample only</span>
              </div>
              <p className="quiet-note">Fake keys for the demo layout — they cannot be used for requests.</p>
            </section>
          )}

          {page === 'billing' && (
            <section className="glass dashboard-panel">
              <div className="panel-title">
                <h3>Demo billing history</h3>
                <span>Sample layout</span>
              </div>
              {demoInvoices.map((r) => (
                <div className="data-row" key={r[0]}>
                  <code>{r[0]}</code>
                  <span>{r[1]}</span>
                  <b>{r[2]}</b>
                  <span className="service-state">Demo paid</span>
                </div>
              ))}
            </section>
          )}

          {page === 'profile' && (
            <section className="glass dashboard-panel profile-box">
              <div className="panel-title">
                <h3>Demo account profile</h3>
              </div>
              <label>
                Name
                <input defaultValue={user.name} />
              </label>
              <label>
                Email
                <input type="email" defaultValue={user.email} />
              </label>
              <label>
                WhatsApp number
                <input placeholder="Not set" />
              </label>
              <button className="button blue-button" onClick={() => notify('Demo profile updated in the view only.')}>
                Save view
              </button>
            </section>
          )}

          <p className="demo-warning">
            Demo dashboard — server, balance, invoice, and API key data are not real account data and have no backend.
          </p>
        </div>
      </div>

      {toast && (
        <div className="toast-message" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
