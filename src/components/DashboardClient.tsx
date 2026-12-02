'use client';

import { useEffect, useState } from 'react';

type User = { email: string; name: string; at: number };

const KEY = 'aurvezly.session.v1';

const pages = [
  ['overview', 'Ringkasan', '▦'],
  ['servers', 'Server', '▤'],
  ['keys', 'API key', '⌘'],
  ['billing', 'Tagihan', '▧'],
  ['profile', 'Profil', '◉'],
] as const;

type Page = (typeof pages)[number][0];

const subtitles: Record<Page, string> = {
  overview: 'Status layanan dan aktivitas akun.',
  servers: 'Layanan komputasi kamu.',
  keys: 'Akses AI Gateway.',
  billing: 'Riwayat pembayaran dan invoice.',
  profile: 'Informasi akun demo.',
};

const demoRows: [string, string, string, string][] = [
  ['web-prod-01', 'VPS 4C / 8G', '103.24.11.8', 'running'],
  ['mc-community', 'Minecraft Pro', '103.24.11.19', 'running'],
  ['worker-ai', 'VPS 2C / 4G', '103.24.11.27', 'reboot'],
];

const demoInvoices: [string, string, string][] = [
  ['INV-DEMO-1128', '28 Nov 2026', 'Rp 579.000'],
  ['INV-DEMO-1028', '28 Oct 2026', 'Rp 579.000'],
  ['INV-DEMO-0928', '28 Sep 2026', 'Rp 445.000'],
];

const usageBars = [33, 50, 42, 60, 48, 73, 59, 39, 67, 82, 54, 46, 72, 57, 38, 64, 49, 77, 58, 42, 66, 53, 36, 62];

export default function DashboardClient() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('overview');
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(KEY) || 'null') as User | null;
      if (!cached) { window.location.replace('/login/'); return; }
      setUser(cached);
    } catch {
      window.location.replace('/login/');
    }
  }, []);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const logout = () => {
    localStorage.removeItem(KEY);
    window.location.assign('/login/');
  };

  if (!user) return <main className="loading-screen">Membuka dashboard…</main>;

  const initials = user.name.slice(0, 2).toUpperCase();
  const activeLabel = pages.find((p) => p[0] === page)?.[1] ?? 'Ringkasan';

  return (
    <main className="dashboard-screen min-h-screen">
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>
      {menu && <button className="dashboard-scrim" aria-label="Tutup navigasi" onClick={() => setMenu(false)} />}

      <aside className={`dashboard-sidebar glass ${menu ? 'drawer-open' : ''}`}>
        <div className="sidebar-brand-row">
          <a href="/" className="brand">AurVeZly<span>Cloud</span></a>
          <button className="sidebar-x" onClick={() => setMenu(false)} aria-label="Tutup menu">×</button>
        </div>
        <p className="sidebar-caption">RUANG KERJA</p>
        <nav className="sidebar-nav">
          {pages.map(([id, label, icon]) => (
            <button key={id} className={`sidebar-link ${page === id ? 'is-active' : ''}`} onClick={() => { setPage(id); setMenu(false); }}>
              <span>{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-card">
            <span className="user-avatar">{initials}</span>
            <span><b>{user.name}</b><small>{user.email}</small></span>
          </div>
          <button className="sidebar-logout" onClick={logout}>Keluar dari demo</button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-top glass">
          <button className="dashboard-menu" onClick={() => setMenu(true)} aria-label="Buka navigasi">☰</button>
          <div><h1>{activeLabel}</h1><p>{subtitles[page]}</p></div>
          <div className="top-user">
            <span>{initials}</span><b>{user.name}</b>
          </div>
        </header>

        <div className="dashboard-content">
          {page === 'overview' && (
            <>
              <div className="welcome-line">
                <div><h2>Halo, {user.name}</h2><p>Ini ringkasan ruang kerja demo kamu.</p></div>
                <a className="button blue-button" href="/#services">Tambah layanan</a>
              </div>
              <section className="metric-grid">
                <article className="glass metric"><span>Server aktif</span><b>3</b><small>2 VPS · 1 Minecraft</small></article>
                <article className="glass metric"><span>Saldo demo</span><b>Rp 250.000</b><small>Nilai contoh, bukan saldo nyata</small></article>
                <article className="glass metric"><span>Pemakaian AI</span><b>1.24M</b><small>token bulan ini</small></article>
                <article className="glass metric"><span>Uptime</span><b>99.98%</b><small>90 hari terakhir</small></article>
              </section>
              <div className="dashboard-columns">
                <section className="glass dashboard-panel">
                  <div className="panel-title"><h3>Layanan kamu</h3><button onClick={() => setPage('servers')}>Lihat semua</button></div>
                  <div className="service-row"><span className="service-symbol">V</span><div><b>web-prod-01</b><small>VPS 4C / 8G · Jakarta</small></div><span className="service-state">Berjalan</span></div>
                  <div className="service-row"><span className="service-symbol">M</span><div><b>mc-community</b><small>Minecraft Pro · Jakarta</small></div><span className="service-state">Berjalan</span></div>
                  <div className="service-row"><span className="service-symbol">V</span><div><b>worker-ai</b><small>VPS 2C / 4G · Jakarta</small></div><span className="service-state paused">Perlu reboot</span></div>
                </section>
                <section className="glass dashboard-panel">
                  <div className="panel-title"><h3>Pemakaian AI</h3><span>30 hari</span></div>
                  <div className="usage-chart" aria-label="Grafik pemakaian demo">
                    {usageBars.map((v, i) => <i key={i} style={{ height: `${v}%` }} />)}
                  </div>
                  <div className="chart-foot"><span>Total pemakaian</span><b>1,24 juta token</b></div>
                </section>
              </div>
            </>
          )}

          {page === 'servers' && (
            <section className="glass dashboard-panel">
              <div className="panel-title">
                <h3>Daftar server</h3>
                <button className="button blue-button small" onClick={() => notify('Demo: provisioning belum terhubung.')}>Server baru</button>
              </div>
              {demoRows.map((r) => (
                <div className="data-row" key={r[0]}>
                  <b>{r[0]}</b><span>{r[1]}</span><code>{r[2]}</code>
                  <span>{r[3] === 'running' ? 'Berjalan' : 'Perlu reboot'}</span>
                  <button onClick={() => notify('Demo: pengelolaan server belum terhubung.')}>Kelola</button>
                </div>
              ))}
            </section>
          )}

          {page === 'keys' && (
            <section className="glass dashboard-panel">
              <div className="panel-title">
                <h3>API key demo</h3>
                <button className="button blue-button small" onClick={() => notify('Demo: pembuatan API key belum terhubung.')}>Buat key</button>
              </div>
              <div className="key-entry"><b>production</b><code>sk-demo-••••••••••••4f2a</code><span>Contoh saja</span></div>
              <div className="key-entry"><b>testing</b><code>sk-demo-••••••••••••9c71</code><span>Contoh saja</span></div>
              <p className="quiet-note">Key palsu untuk tampilan demo — tidak dapat dipakai untuk request.</p>
            </section>
          )}

          {page === 'billing' && (
            <section className="glass dashboard-panel">
              <div className="panel-title"><h3>Riwayat tagihan demo</h3><span>Contoh tampilan</span></div>
              {demoInvoices.map((r) => (
                <div className="data-row" key={r[0]}>
                  <code>{r[0]}</code><span>{r[1]}</span><b>{r[2]}</b><span className="service-state">Lunas demo</span>
                </div>
              ))}
            </section>
          )}

          {page === 'profile' && (
            <section className="glass dashboard-panel profile-box">
              <div className="panel-title"><h3>Profil akun demo</h3></div>
              <label>Nama<input defaultValue={user.name} /></label>
              <label>Email<input type="email" defaultValue={user.email} /></label>
              <label>Nomor WhatsApp<input placeholder="Belum diisi" /></label>
              <button className="button blue-button" onClick={() => notify('Profil demo diperbarui di tampilan saja.')}>Simpan tampilan</button>
            </section>
          )}

          <p className="demo-warning">Dashboard demo — data server, saldo, invoice, serta API key bukan data akun sungguhan dan belum memiliki backend.</p>
        </div>
      </div>

      {toast && <div className="toast-message" role="status">{toast}</div>}
    </main>
  );
}
