'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';

/** Cached display profile; never used as proof of authentication. */
type User = { email: string; name: string; at: number };

/** localStorage key holding the display-only profile cache. */
const KEY = 'aurvezly.session.v1';

/** Sidebar navigation entries: id, translation key, and glyph. */
const pages = [
  ['overview', 'dash.overview', '▦'],
  ['servers', 'dash.servers', '▤'],
  ['keys', 'dash.keys', '⌘'],
  ['billing', 'dash.billing', '▧'],
  ['profile', 'dash.profile', '◉'],
] as const;

type Page = (typeof pages)[number][0];

/** Translation keys for the one-line description under each page title. */
const subtitles: Record<Page, string> = {
  overview: 'dash.subOverview',
  servers: 'dash.subServers',
  keys: 'dash.subKeys',
  billing: 'dash.subBilling',
  profile: 'dash.subProfile',
};

/** Sample server rows used by the demo tables. */
const demoRows: [string, string, string, string][] = [
  ['web-prod-01', 'VPS 4C / 8G', '103.24.11.8', 'running'],
  ['mc-community', 'Minecraft Pro', '103.24.11.19', 'running'],
  ['worker-ai', 'VPS 2C / 4G', '103.24.11.27', 'reboot'],
];

/** Sample invoice rows used by the demo billing table. */
const demoInvoices: [string, string, string][] = [
  ['INV-DEMO-1128', '28 Nov 2026', 'Rp 579.000'],
  ['INV-DEMO-1028', '28 Oct 2026', 'Rp 579.000'],
  ['INV-DEMO-0928', '28 Sep 2026', 'Rp 445.000'],
];

/** Bar heights for the illustrative AI usage chart. */
const usageBars = [33, 50, 42, 60, 48, 73, 59, 39, 67, 82, 54, 46, 72, 57, 38, 64, 49, 77, 58, 42, 66, 53, 36, 62];

export default function DashboardClient() {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('overview');
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');

  // Redirect to the login page when no cached profile exists.
  useEffect(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(KEY) || 'null') as User | null;
      if (!cached) { window.location.replace('/login/'); return; }
      setUser(cached);
    } catch {
      window.location.replace('/login/');
    }
  }, []);

  /** Shows a transient status message. */
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  /** Clears the cached profile and returns to the login page. */
  const logout = () => {
    localStorage.removeItem(KEY);
    window.location.assign('/login/');
  };

  if (!user) return <main className="loading-screen">{t('dash.opening')}</main>;

  const initials = user.name.slice(0, 2).toUpperCase();
  const activeLabel = t(pages.find((p) => p[0] === page)?.[1] ?? 'dash.overview');

  return (
    <main className="dashboard-screen min-h-screen">
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>
      {menu && <button className="dashboard-scrim" aria-label="Close navigation" onClick={() => setMenu(false)} />}

      <aside className={`dashboard-sidebar glass ${menu ? 'drawer-open' : ''}`}>
        <div className="sidebar-brand-row">
          <a href="/" className="brand">AurVeZly<span>Cloud</span></a>
          <button className="sidebar-x" onClick={() => setMenu(false)} aria-label="Close menu">×</button>
        </div>
        <p className="sidebar-caption">{t('dash.workspace')}</p>
        <nav className="sidebar-nav">
          {pages.map(([id, key, icon]) => (
            <button key={id} className={`sidebar-link ${page === id ? 'is-active' : ''}`} onClick={() => { setPage(id); setMenu(false); }}>
              <span>{icon}</span>{t(key)}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-card">
            <span className="user-avatar">{initials}</span>
            <span><b>{user.name}</b><small>{user.email}</small></span>
          </div>
          <button className="sidebar-logout" onClick={logout}>{t('dash.signOut')}</button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-top glass">
          <button className="dashboard-menu" onClick={() => setMenu(true)} aria-label="Open navigation">☰</button>
          <div><h1>{activeLabel}</h1><p>{t(subtitles[page])}</p></div>
          <div className="top-user">
            <LanguageSwitcher compact />
            <span>{initials}</span><b>{user.name}</b>
          </div>
        </header>

        <div className="dashboard-content">
          {page === 'overview' && (
            <>
              <div className="welcome-line">
                <div><h2>{t('dash.hello', { name: user.name })}</h2><p>{t('dash.summary')}</p></div>
                <a className="button blue-button" href="/#services">{t('dash.addService')}</a>
              </div>
              <section className="metric-grid">
                <article className="glass metric"><span>{t('dash.activeServers')}</span><b>3</b><small>{t('dash.activeServersNote')}</small></article>
                <article className="glass metric"><span>{t('dash.balance')}</span><b>Rp 250.000</b><small>{t('dash.balanceNote')}</small></article>
                <article className="glass metric"><span>{t('dash.aiUsage')}</span><b>1.24M</b><small>{t('dash.aiUsageNote')}</small></article>
                <article className="glass metric"><span>{t('dash.uptime')}</span><b>99.98%</b><small>{t('dash.uptimeNote')}</small></article>
              </section>
              <div className="dashboard-columns">
                <section className="glass dashboard-panel">
                  <div className="panel-title"><h3>{t('dash.yourServices')}</h3><button onClick={() => setPage('servers')}>{t('dash.viewAll')}</button></div>
                  <div className="service-row"><span className="service-symbol">V</span><div><b>web-prod-01</b><small>VPS 4C / 8G · Jakarta</small></div><span className="service-state">{t('dash.running')}</span></div>
                  <div className="service-row"><span className="service-symbol">M</span><div><b>mc-community</b><small>Minecraft Pro · Jakarta</small></div><span className="service-state">{t('dash.running')}</span></div>
                  <div className="service-row"><span className="service-symbol">V</span><div><b>worker-ai</b><small>VPS 2C / 4G · Jakarta</small></div><span className="service-state paused">{t('dash.needsReboot')}</span></div>
                </section>
                <section className="glass dashboard-panel">
                  <div className="panel-title"><h3>{t('dash.aiUsageTitle')}</h3><span>{t('dash.days30')}</span></div>
                  <div className="usage-chart" aria-label="Demo usage chart">
                    {usageBars.map((v, i) => <i key={i} style={{ height: `${v}%` }} />)}
                  </div>
                  <div className="chart-foot"><span>{t('dash.totalUsage')}</span><b>{t('dash.totalUsageValue')}</b></div>
                </section>
              </div>
            </>
          )}

          {page === 'servers' && (
            <section className="glass dashboard-panel">
              <div className="panel-title">
                <h3>{t('dash.serverList')}</h3>
                <button className="button blue-button small" onClick={() => notify(t('dash.toastProvision'))}>{t('dash.newServer')}</button>
              </div>
              {demoRows.map((r) => (
                <div className="data-row" key={r[0]}>
                  <b>{r[0]}</b><span>{r[1]}</span><code>{r[2]}</code>
                  <span>{r[3] === 'running' ? t('dash.running') : t('dash.needsReboot')}</span>
                  <button onClick={() => notify(t('dash.toastManage'))}>{t('dash.manage')}</button>
                </div>
              ))}
            </section>
          )}

          {page === 'keys' && (
            <section className="glass dashboard-panel">
              <div className="panel-title">
                <h3>{t('dash.apiKeys')}</h3>
                <button className="button blue-button small" onClick={() => notify(t('dash.toastKey'))}>{t('dash.createKey')}</button>
              </div>
              <div className="key-entry"><b>production</b><code>sk-demo-••••••••••••4f2a</code><span>{t('dash.sampleOnly')}</span></div>
              <div className="key-entry"><b>testing</b><code>sk-demo-••••••••••••9c71</code><span>{t('dash.sampleOnly')}</span></div>
              <p className="quiet-note">{t('dash.fakeKeys')}</p>
            </section>
          )}

          {page === 'billing' && (
            <section className="glass dashboard-panel">
              <div className="panel-title"><h3>{t('dash.billingHistory')}</h3><span>{t('dash.sampleLayout')}</span></div>
              {demoInvoices.map((r) => (
                <div className="data-row" key={r[0]}>
                  <code>{r[0]}</code><span>{r[1]}</span><b>{r[2]}</b><span className="service-state">{t('dash.demoPaid')}</span>
                </div>
              ))}
            </section>
          )}

          {page === 'profile' && (
            <section className="glass dashboard-panel profile-box">
              <div className="panel-title"><h3>{t('dash.profileTitle')}</h3></div>
              <label>{t('dash.name')}<input defaultValue={user.name} /></label>
              <label>{t('dash.email')}<input type="email" defaultValue={user.email} /></label>
              <label>{t('dash.whatsapp')}<input placeholder={t('dash.notSet')} /></label>
              <button className="button blue-button" onClick={() => notify(t('dash.toastProfile'))}>{t('dash.saveView')}</button>
            </section>
          )}

          <p className="demo-warning">{t('dash.demoWarning')}</p>
        </div>
      </div>

      {toast && <div className="toast-message" role="status">{toast}</div>}
    </main>
  );
}
