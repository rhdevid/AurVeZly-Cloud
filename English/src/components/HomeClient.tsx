'use client';

import { useMemo, useState } from 'react';
import catalog from '@/lib/catalog.json';

/** Cloud hosting/compute plan entry loaded from the static catalog. */
type Plan = {
  name: string;
  price: number;
  old?: number;
  tag: string;
  featured?: boolean;
  specs: [string, string][];
  note: string;
};

/** AI Gateway model pricing descriptor (per 1M input/output tokens in USD). */
type Model = {
  vendor: string;
  name: string;
  input: number;
  output: number;
  old_in: number;
  old_out: number;
  disc: string;
  ctx: string;
};

/** Typed view over the product catalog keyed by category slug (`vps`, `shared`, etc.). */
const products = catalog.PRODUCTS as unknown as Record<string, { label: string; plans: Plan[] }>;
const models = catalog.AI_MODELS as unknown as Model[];

/** Formats a numeric USD amount consistently for plan cards and token pricing. */
const money = (value: number) =>
  `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Distinct vendor filter tabs derived once at module load. */
const vendors = ['All', ...Array.from(new Set(models.map((m) => m.vendor)))];

/**
 * Interactive marketing storefront rendered on `/`.
 *
 * Handles category tab switching, AI model vendor filtering, and the plan
 * preview modal while keeping all catalog data statically bundled.
 */
export default function HomeClient() {
  const [category, setCategory] = useState('vps');
  const [vendor, setVendor] = useState('All');
  const [order, setOrder] = useState<Plan | null>(null);

  const visibleModels = useMemo(
    () => (vendor === 'All' ? models : models.filter((m) => m.vendor === vendor)),
    [vendor],
  );
  const selected = products[category];

  const faqs: [string, string][] = [
    ['How long does activation take?', 'On average under 60 seconds after payment is confirmed.'],
    [
      'Can I upgrade a plan?',
      'Yes. Upgrade options are available from the dashboard; prorated billing must be enabled in the billing system.',
    ],
    [
      'Which payment methods are supported?',
      'Payments are processed through Midtrans, supporting QRIS, e-wallets, and virtual accounts.',
    ],
    [
      'Are login and the dashboard connected to a backend?',
      'Yes. Signup, login, and sessions run on the Hono gateway and the Rust auth service backed by PostgreSQL.',
    ],
  ];

  return (
    <>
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
            <a href="#services">Services</a>
            <a href="#ai">AI Gateway</a>
            <a href="#why">Why us</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="nav-actions">
            <a className="button glass-button small" href="/login/">
              Sign in
            </a>
            <a className="button blue-button small" href="/login/">
              Get started
            </a>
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
          <a href="#services">Services</a>
          <a href="#ai">AI Gateway</a>
          <a href="#why">Why us</a>
          <a href="#faq">FAQ</a>
          <a href="/dashboard/">Dashboard</a>
        </nav>
      </header>

      <main>
        <section className="hero shell">
          <div className="hero-copy">
            <h1>
              Infrastructure that&apos;s
              <br />
              <span>ready when you need it.</span>
            </h1>
            <p>
              Compute, hosting, and AI APIs in one place. Pick the capacity that fits, manage it easily, pay in US
              dollars.
            </p>
            <div className="hero-actions">
              <a className="button blue-button" href="#services">
                View services
              </a>
              <a className="button glass-button" href="#ai">
                Explore AI models
              </a>
            </div>
            <div className="hero-metrics glass">
              <div>
                <b>99.98%</b>
                <span>90-day uptime</span>
              </div>
              <div>
                <b>&lt;60s</b>
                <span>average activation</span>
              </div>
              <div>
                <b>24/7</b>
                <span>technical support</span>
              </div>
            </div>
          </div>
          <aside className="glass node-panel">
            <div className="node-heading">
              <div>
                <span className="node-light" />
                All systems operational
              </div>
              <span className="node-region">Jakarta · ID-JKT-1</span>
            </div>
            <div className="node-lines">
              <p>
                <span>CPU</span>
                <b>Intel Xeon E5-2690 v4</b>
              </p>
              <p>
                <span>Memory</span>
                <b>DDR4 ECC</b>
              </p>
              <p>
                <span>Storage</span>
                <b>SSD</b>
              </p>
              <p>
                <span>Network</span>
                <b>Unlimited bandwidth</b>
              </p>
            </div>
            <div className="utilization">
              <div>
                <span>Node load</span>
                <b>18%</b>
              </div>
              <div className="meter">
                <i />
              </div>
              <small>Average usage over the last 24 hours</small>
            </div>
          </aside>
        </section>

        <section id="services" className="section shell">
          <div className="section-heading">
            <div>
              <h2>Choose a service</h2>
              <p>Clear pricing and capacity, no guesswork.</p>
            </div>
            <span className="section-index">01 / SERVICES</span>
          </div>
          <div className="tabs glass" role="tablist">
            {Object.entries(products).map(([key, item]) => (
              <button
                role="tab"
                aria-selected={category === key}
                className={category === key ? 'active' : ''}
                key={key}
                onClick={() => setCategory(key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {category === 'vps' && (
            <div className="hardware glass">
              <b>Intel Xeon E5-2690 v4</b>
              <span>2.6 GHz base · DDR4 ECC · SSD · Public IP</span>
            </div>
          )}
          <div className={`plans ${category === 'vps' ? 'plans-scroll' : ''}`}>
            {selected.plans.map((plan) => (
              <article className={`glass plan-card ${plan.featured ? 'featured' : ''}`} key={plan.name}>
                <div className="plan-head">
                  <h3>{plan.name}</h3>
                  {plan.old && <span className="sale">Best value</span>}
                </div>
                {plan.old && <del>{money(plan.old)}</del>}
                <div className="price">
                  {money(plan.price)}
                  <small>/ month</small>
                </div>
                <ul>
                  {plan.specs.map(([label, value]) => (
                    <li key={label}>
                      <span>{label}</span>
                      <b>{value}</b>
                    </li>
                  ))}
                </ul>
                <p className="plan-note">{plan.note}</p>
                <button className="button blue-button full" onClick={() => setOrder(plan)}>
                  Select plan
                </button>
              </article>
            ))}
          </div>
          {category === 'vps' && <p className="scroll-note">Swipe the cards to see other capacities</p>}
        </section>

        <section id="ai" className="section shell section-border">
          <div className="section-heading">
            <div>
              <h2>One API, many models</h2>
              <p>Priced per one million tokens. Input and output prices are shown separately.</p>
            </div>
            <span className="section-index">02 / AI GATEWAY</span>
          </div>
          <div className="vendor-strip">
            {vendors.map((name) => (
              <button key={name} className={vendor === name ? 'selected' : ''} onClick={() => setVendor(name)}>
                {name}
              </button>
            ))}
          </div>
          <div className="model-grid">
            {visibleModels.map((model) => (
              <article className="glass model-card" key={model.name}>
                <div className="model-vendor">
                  {model.vendor}
                  <span>{model.ctx}</span>
                </div>
                <h3>{model.name}</h3>
                <div className="model-prices">
                  <div>
                    <span>Input / 1M</span>
                    <b>{money(model.input)}</b>
                  </div>
                  <div>
                    <span>Output / 1M</span>
                    <b>{money(model.output)}</b>
                  </div>
                </div>
                <div className="model-bottom">
                  <span>Billed per usage</span>
                  <b>{model.disc} vs list price</b>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="why" className="section shell section-border">
          <div className="section-heading">
            <div>
              <h2>Focus on your work</h2>
              <p>The essentials for running services without friction.</p>
            </div>
            <span className="section-index">03 / PLATFORM</span>
          </div>
          <div className="feature-grid">
            <article className="glass feature">
              <span className="feature-mark">↗</span>
              <h3>Start without waiting</h3>
              <p>Service activation is designed to be fast once payment is confirmed.</p>
            </article>
            <article className="glass feature">
              <span className="feature-mark">▤</span>
              <h3>Control in one panel</h3>
              <p>Track services, usage, invoices, and API keys from the dashboard.</p>
            </article>
            <article className="glass feature">
              <span className="feature-mark">◷</span>
              <h3>Help when you need it</h3>
              <p>The technical team is available throughout the day to help with service issues.</p>
            </article>
          </div>
        </section>

        <section id="faq" className="section shell section-border">
          <div className="section-heading">
            <div>
              <h2>Frequently asked questions</h2>
              <p>Basics to know before choosing a service.</p>
            </div>
            <span className="section-index">04 / HELP</span>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details className="glass faq-item" key={q}>
                <summary>
                  {q}
                  <span>+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer-row">
          <div>
            <a className="brand" href="/">
              AurVeZly<span>Cloud</span>
            </a>
            <p>Cloud infrastructure for projects that keep moving.</p>
          </div>
          <div className="footer-links">
            <a href="#services">Services</a>
            <a href="#ai">AI Gateway</a>
            <a href="/terms/">Terms of Service</a>
            <a href="/refund-policy/">Refund Policy</a>
            <a href="/privacy-policy/">Privacy Policy</a>
            <a href="/login/">Sign in</a>
            <a href="/dashboard/">Dashboard</a>
          </div>
          <small>© 2026 AurVeZly Cloud · MIT</small>
        </div>
      </footer>

      {order && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOrder(null);
          }}
        >
          <section className="glass order-modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
            <button className="modal-close" onClick={() => setOrder(null)} aria-label="Close">
              ×
            </button>
            <h2 id="order-title">Plan selected</h2>
            <p>{order.name}</p>
            <strong>
              {money(order.price)} <small>/ month</small>
            </strong>
            <p className="demo-note">Checkout is not connected to a payment system yet.</p>
            <a className="button blue-button full" href="/login/">
              Continue to account
            </a>
          </section>
        </div>
      )}
    </>
  );
}
