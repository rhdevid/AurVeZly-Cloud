'use client';

import { useMemo, useState } from 'react';
import catalog from '@/lib/catalog.json';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';

/** A purchasable plan rendered inside the pricing grid. */
type Plan = { name: string; price: number; old?: number; tag: string; featured?: boolean; specs: [string, string][]; note: string };
/** A single AI model entry from the gateway catalog. */
type Model = { vendor: string; name: string; input: number; output: number; old_in: number; old_out: number; disc: string; ctx: string };

const products = catalog.PRODUCTS as unknown as Record<string, { label: string; plans: Plan[] }>;
const models = catalog.AI_MODELS as unknown as Model[];

/** Formats a numeric amount as an Indonesian Rupiah string. */
const money = (value: number) => `Rp ${value.toLocaleString('id-ID')}`;

/** Vendor filter options, prefixed with an "All" entry. */
const vendors = ['All', ...Array.from(new Set(models.map((m) => m.vendor)))];

export default function HomeClient() {
  const { t } = useLanguage();
  const [category, setCategory] = useState('vps');
  const [vendor, setVendor] = useState('All');
  const [order, setOrder] = useState<Plan | null>(null);

  /** Models narrowed by the active vendor filter. */
  const visibleModels = useMemo(() => (vendor === 'All' ? models : models.filter((m) => m.vendor === vendor)), [vendor]);
  const selected = products[category];

  /** FAQ entries, translated through the active catalogue. */
  const faqs: [string, string][] = [
    [t('faq.q1'), t('faq.a1')],
    [t('faq.q2'), t('faq.a2')],
    [t('faq.q3'), t('faq.a3')],
    [t('faq.q4'), t('faq.a4')],
  ];

  return (
    <>
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>
      <header className="topbar">
        <div className="shell nav-row">
          <a className="brand" href="/">AurVeZly<span>Cloud</span></a>
          <nav className="nav-links">
            <a href="#services">{t('nav.services')}</a>
            <a href="#ai">{t('nav.ai')}</a>
            <a href="#why">{t('nav.why')}</a>
            <a href="#faq">{t('nav.faq')}</a>
          </nav>
          <div className="nav-actions">
            <LanguageSwitcher />
            <a className="button glass-button small" href="/login/">{t('nav.signIn')}</a>
            <a className="button blue-button small" href="/login/">{t('nav.getStarted')}</a>
            <button
              className="mobile-menu-btn"
              aria-label="Open menu"
              onClick={() => document.querySelector('.mobile-nav')?.classList.toggle('open')}
            >
              ☰
            </button>
          </div>
        </div>
        <nav className="mobile-nav">
          <a href="#services">{t('nav.services')}</a>
          <a href="#ai">{t('nav.ai')}</a>
          <a href="#why">{t('nav.why')}</a>
          <a href="#faq">{t('nav.faq')}</a>
          <a href="/dashboard/">{t('nav.dashboard')}</a>
        </nav>
      </header>

      <main>
        <section className="hero shell">
          <div className="hero-copy">
            <h1>{t('hero.titleA')}<br /><span>{t('hero.titleB')}</span></h1>
            <p>{t('hero.lede')}</p>
            <div className="hero-actions">
              <a className="button blue-button" href="#services">{t('hero.viewServices')}</a>
              <a className="button glass-button" href="#ai">{t('hero.exploreAi')}</a>
            </div>
            <div className="hero-metrics glass">
              <div><b>{t('hero.uptime')}</b><span>{t('hero.uptimeLabel')}</span></div>
              <div><b>{t('hero.activation')}</b><span>{t('hero.activationLabel')}</span></div>
              <div><b>{t('hero.support')}</b><span>{t('hero.supportLabel')}</span></div>
            </div>
          </div>
          <aside className="glass node-panel">
            <div className="node-heading">
              <div><span className="node-light" />{t('node.status')}</div>
              <span className="node-region">{t('node.region')}</span>
            </div>
            <div className="node-lines">
              <p><span>{t('node.cpu')}</span><b>Intel Xeon E5-2690 v4</b></p>
              <p><span>{t('node.memory')}</span><b>DDR4 ECC</b></p>
              <p><span>{t('node.storage')}</span><b>SSD</b></p>
              <p><span>{t('node.network')}</span><b>{t('node.networkValue')}</b></p>
            </div>
            <div className="utilization">
              <div><span>{t('node.load')}</span><b>18%</b></div>
              <div className="meter"><i /></div>
              <small>{t('node.avg')}</small>
            </div>
          </aside>
        </section>

        <section id="services" className="section shell">
          <div className="section-heading">
            <div><h2>{t('svc.heading')}</h2><p>{t('svc.sub')}</p></div>
            <span className="section-index">{t('svc.index')}</span>
          </div>
          <div className="tabs glass" role="tablist">
            {Object.entries(products).map(([key, item]) => (
              <button role="tab" aria-selected={category === key} className={category === key ? 'active' : ''} key={key} onClick={() => setCategory(key)}>{item.label}</button>
            ))}
          </div>
          {category === 'vps' && <div className="hardware glass"><b>Intel Xeon E5-2690 v4</b><span>{t('svc.hardware')}</span></div>}
          <div className={`plans ${category === 'vps' ? 'plans-scroll' : ''}`}>
            {selected.plans.map((plan) => (
              <article className={`glass plan-card ${plan.featured ? 'featured' : ''}`} key={plan.name}>
                <div className="plan-head"><h3>{plan.name}</h3>{plan.old && <span className="sale">{t('svc.bestValue')}</span>}</div>
                {plan.old && <del>{money(plan.old)}</del>}
                <div className="price">{money(plan.price)}<small>{t('svc.perMonth')}</small></div>
                <ul>{plan.specs.map(([label, value]) => <li key={label}><span>{label}</span><b>{value}</b></li>)}</ul>
                <p className="plan-note">{plan.note}</p>
                <button className="button blue-button full" onClick={() => setOrder(plan)}>{t('svc.select')}</button>
              </article>
            ))}
          </div>
          {category === 'vps' && <p className="scroll-note">{t('svc.swipe')}</p>}
        </section>

        <section id="ai" className="section shell section-border">
          <div className="section-heading">
            <div><h2>{t('ai.heading')}</h2><p>{t('ai.sub')}</p></div>
            <span className="section-index">{t('ai.index')}</span>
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
                  <div><span>{t('ai.input')}</span><b>{money(model.input)}</b></div>
                  <div><span>{t('ai.output')}</span><b>{money(model.output)}</b></div>
                </div>
                <div className="model-bottom"><span>{t('ai.billed')}</span><b>{model.disc} {t('ai.vsList')}</b></div>
              </article>
            ))}
          </div>
        </section>

        <section id="why" className="section shell section-border">
          <div className="section-heading">
            <div><h2>{t('why.heading')}</h2><p>{t('why.sub')}</p></div>
            <span className="section-index">{t('why.index')}</span>
          </div>
          <div className="feature-grid">
            <article className="glass feature"><span className="feature-mark">↗</span><h3>{t('why.f1t')}</h3><p>{t('why.f1d')}</p></article>
            <article className="glass feature"><span className="feature-mark">▤</span><h3>{t('why.f2t')}</h3><p>{t('why.f2d')}</p></article>
            <article className="glass feature"><span className="feature-mark">◷</span><h3>{t('why.f3t')}</h3><p>{t('why.f3d')}</p></article>
          </div>
        </section>

        <section id="faq" className="section shell section-border">
          <div className="section-heading">
            <div><h2>{t('faq.heading')}</h2><p>{t('faq.sub')}</p></div>
            <span className="section-index">{t('faq.index')}</span>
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
          <div><a className="brand" href="/">AurVeZly<span>Cloud</span></a><p>{t('foot.tagline')}</p></div>
          <div className="footer-links">
            <a href="#services">{t('nav.services')}</a>
            <a href="#ai">{t('nav.ai')}</a>
            <a href="/terms/">{t('foot.terms')}</a>
            <a href="/refund-policy/">{t('foot.refund')}</a>
            <a href="/privacy-policy/">{t('foot.privacy')}</a>
            <a href="/login/">{t('nav.signIn')}</a>
            <a href="/dashboard/">{t('nav.dashboard')}</a>
          </div>
          <small>{t('foot.rights')}</small>
        </div>
      </footer>

      {order && (
        <div className="modal-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setOrder(null); }}>
          <section className="glass order-modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
            <button className="modal-close" onClick={() => setOrder(null)} aria-label={t('modal.close')}>×</button>
            <h2 id="order-title">{t('modal.title')}</h2>
            <p>{order.name}</p>
            <strong>{money(order.price)} <small>{t('svc.perMonth')}</small></strong>
            <p className="demo-note">{t('modal.note')}</p>
            <a className="button blue-button full" href="/login/">{t('modal.continue')}</a>
          </section>
        </div>
      )}
    </>
  );
}
