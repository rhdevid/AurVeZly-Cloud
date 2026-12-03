'use client';

import { useMemo, useState } from 'react';
import catalog from '@/lib/catalog.json';

type Plan = { name: string; price: number; old?: number; tag: string; featured?: boolean; specs: [string, string][]; note: string };
type Model = { vendor: string; name: string; input: number; output: number; old_in: number; old_out: number; disc: string; ctx: string };

const products = catalog.PRODUCTS as unknown as Record<string, { label: string; plans: Plan[] }>;
const models = catalog.AI_MODELS as unknown as Model[];

const money = (value: number) => `Rp ${value.toLocaleString('id-ID')}`;

const vendors = ['All', ...Array.from(new Set(models.map((m) => m.vendor)))];

export default function HomeClient() {
  const [category, setCategory] = useState('vps');
  const [vendor, setVendor] = useState('All');
  const [order, setOrder] = useState<Plan | null>(null);

  const visibleModels = useMemo(() => (vendor === 'All' ? models : models.filter((m) => m.vendor === vendor)), [vendor]);
  const selected = products[category];

  const faqs: [string, string][] = [
    ['Berapa lama proses aktivasi?', 'Rata-rata di bawah 60 detik setelah pembayaran terkonfirmasi.'],
    ['Bisa upgrade paket?', 'Bisa. Opsi upgrade tersedia di dashboard; penagihan prorata harus diaktifkan di sistem billing.'],
    ['Metode pembayaran apa saja yang didukung?', 'Pembayaran diproses melalui Midtrans, mendukung QRIS, e-wallet, dan Virtual Account.'],
    ['Apakah login dan dashboard sudah terhubung ke backend?', 'Sudah. Signup, login, dan sesi berjalan di gateway Hono dan layanan auth Rust dengan database PostgreSQL.'],
  ];

  return (
    <>
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>
      <header className="topbar">
        <div className="shell nav-row">
          <a className="brand" href="/">AurVeZly<span>Cloud</span></a>
          <nav className="nav-links">
            <a href="#services">Layanan</a>
            <a href="#ai">AI Gateway</a>
            <a href="#why">Keunggulan</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="nav-actions">
            <a className="button glass-button small" href="/login/">Masuk</a>
            <a className="button blue-button small" href="/login/">Mulai</a>
            <button
              className="mobile-menu-btn"
              aria-label="Buka menu"
              onClick={() => document.querySelector('.mobile-nav')?.classList.toggle('open')}
            >
              ☰
            </button>
          </div>
        </div>
        <nav className="mobile-nav">
          <a href="#services">Layanan</a>
          <a href="#ai">AI Gateway</a>
          <a href="#why">Keunggulan</a>
          <a href="#faq">FAQ</a>
          <a href="/dashboard/">Dashboard</a>
        </nav>
      </header>

      <main>
        <section className="hero shell">
          <div className="hero-copy">
            <h1>Infrastruktur yang<br /><span>siap saat kamu butuh.</span></h1>
            <p>Komputasi, hosting, dan API AI dalam satu tempat. Pilih kapasitas yang pas, kelola dengan mudah, bayar pakai Rupiah.</p>
            <div className="hero-actions">
              <a className="button blue-button" href="#services">Lihat layanan</a>
              <a className="button glass-button" href="#ai">Jelajahi model AI</a>
            </div>
            <div className="hero-metrics glass">
              <div><b>99,98%</b><span>uptime 90 hari</span></div>
              <div><b>&lt;60 dtk</b><span>rata-rata aktivasi</span></div>
              <div><b>24/7</b><span>dukungan teknis</span></div>
            </div>
          </div>
          <aside className="glass node-panel">
            <div className="node-heading">
              <div><span className="node-light" />Semua sistem normal</div>
              <span className="node-region">Jakarta · ID-JKT-1</span>
            </div>
            <div className="node-lines">
              <p><span>CPU</span><b>Intel Xeon E5-2690 v4</b></p>
              <p><span>Memori</span><b>DDR4 ECC</b></p>
              <p><span>Penyimpanan</span><b>SSD</b></p>
              <p><span>Jaringan</span><b>Bandwidth tanpa batas</b></p>
            </div>
            <div className="utilization">
              <div><span>Beban node</span><b>18%</b></div>
              <div className="meter"><i /></div>
              <small>Rata-rata pemakaian 24 jam terakhir</small>
            </div>
          </aside>
        </section>

        <section id="services" className="section shell">
          <div className="section-heading">
            <div><h2>Pilih layanan</h2><p>Harga dan kapasitas jelas, tanpa tebak-tebakan.</p></div>
            <span className="section-index">01 / LAYANAN</span>
          </div>
          <div className="tabs glass" role="tablist">
            {Object.entries(products).map(([key, item]) => (
              <button role="tab" aria-selected={category === key} className={category === key ? 'active' : ''} key={key} onClick={() => setCategory(key)}>{item.label}</button>
            ))}
          </div>
          {category === 'vps' && <div className="hardware glass"><b>Intel Xeon E5-2690 v4</b><span>2,6 GHz base · DDR4 ECC · SSD · IP Publik</span></div>}
          <div className={`plans ${category === 'vps' ? 'plans-scroll' : ''}`}>
            {selected.plans.map((plan) => (
              <article className={`glass plan-card ${plan.featured ? 'featured' : ''}`} key={plan.name}>
                <div className="plan-head"><h3>{plan.name}</h3>{plan.old && <span className="sale">Paling hemat</span>}</div>
                {plan.old && <del>{money(plan.old)}</del>}
                <div className="price">{money(plan.price)}<small>/ bulan</small></div>
                <ul>{plan.specs.map(([label, value]) => <li key={label}><span>{label}</span><b>{value}</b></li>)}</ul>
                <p className="plan-note">{plan.note}</p>
                <button className="button blue-button full" onClick={() => setOrder(plan)}>Pilih paket</button>
              </article>
            ))}
          </div>
          {category === 'vps' && <p className="scroll-note">Geser kartu untuk melihat kapasitas lain</p>}
        </section>

        <section id="ai" className="section shell section-border">
          <div className="section-heading">
            <div><h2>Satu API, banyak model</h2><p>Harga per satu juta token. Harga input dan output ditampilkan terpisah.</p></div>
            <span className="section-index">02 / AI GATEWAY</span>
          </div>
          <div className="vendor-strip">
            {vendors.map((name) => <button key={name} className={vendor === name ? 'selected' : ''} onClick={() => setVendor(name)}>{name}</button>)}
          </div>
          <div className="model-grid">
            {visibleModels.map((model) => (
              <article className="glass model-card" key={model.name}>
                <div className="model-vendor">{model.vendor}<span>{model.ctx}</span></div>
                <h3>{model.name}</h3>
                <div className="model-prices">
                  <div><span>Input / 1J</span><b>{money(model.input)}</b></div>
                  <div><span>Output / 1J</span><b>{money(model.output)}</b></div>
                </div>
                <div className="model-bottom"><span>Ditagih per pemakaian</span><b>{model.disc} dari harga resmi</b></div>
              </article>
            ))}
          </div>
        </section>

        <section id="why" className="section shell section-border">
          <div className="section-heading">
            <div><h2>Fokus ke pekerjaanmu</h2><p>Hal-hal penting agar layanan berjalan tanpa hambatan.</p></div>
            <span className="section-index">03 / PLATFORM</span>
          </div>
          <div className="feature-grid">
            <article className="glass feature"><span className="feature-mark">↗</span><h3>Mulai tanpa menunggu</h3><p>Aktivasi layanan dirancang cepat begitu pembayaran terkonfirmasi.</p></article>
            <article className="glass feature"><span className="feature-mark">▤</span><h3>Kendali dalam satu panel</h3><p>Pantau layanan, pemakaian, invoice, dan API key dari dashboard.</p></article>
            <article className="glass feature"><span className="feature-mark">◷</span><h3>Bantuan saat dibutuhkan</h3><p>Tim teknis siap membantu sepanjang hari untuk kendala layanan.</p></article>
          </div>
        </section>

        <section id="faq" className="section shell section-border">
          <div className="section-heading">
            <div><h2>Pertanyaan yang sering muncul</h2><p>Hal dasar sebelum memilih layanan.</p></div>
            <span className="section-index">04 / BANTUAN</span>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details className="glass faq-item" key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer-row">
          <div><a className="brand" href="/">AurVeZly<span>Cloud</span></a><p>Infrastruktur cloud untuk proyek yang terus berjalan.</p></div>
          <div className="footer-links">
            <a href="#services">Layanan</a>
            <a href="#ai">AI Gateway</a>
            <a href="/terms/">Syarat & Ketentuan</a>
            <a href="/refund-policy/">Kebijakan Refund</a>
            <a href="/privacy-policy/">Kebijakan Privasi</a>
            <a href="/login/">Masuk</a>
            <a href="/dashboard/">Dashboard</a>
          </div>
          <small>© 2026 AurVeZly Cloud · MIT</small>
        </div>
      </footer>

      {order && (
        <div className="modal-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setOrder(null); }}>
          <section className="glass order-modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
            <button className="modal-close" onClick={() => setOrder(null)} aria-label="Tutup">×</button>
            <h2 id="order-title">Paket dipilih</h2>
            <p>{order.name}</p>
            <strong>{money(order.price)} <small>/ bulan</small></strong>
            <p className="demo-note">Checkout belum terhubung ke sistem pembayaran.</p>
            <a className="button blue-button full" href="/login/">Lanjut ke akun</a>
          </section>
        </div>
      )}
    </>
  );
}
