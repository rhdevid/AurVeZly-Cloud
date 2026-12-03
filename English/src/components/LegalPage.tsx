'use client';

import type { ReactNode } from 'react';

/** Single numbered section rendered inside a static legal document. */
export type LegalSection = {
  id: string;
  title: string;
  body: ReactNode;
};

/** Full document payload consumed by {@link LegalPage}. */
export type LegalContent = {
  title: string;
  summary: string;
  sections: LegalSection[];
};

type LegalPageProps = {
  content: LegalContent;
  updated: string;
};

/**
 * Shared legal document shell with sticky table of contents, breadcrumb trail,
 * and consistent storefront chrome.
 */
export default function LegalPage({ content, updated }: LegalPageProps) {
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
          <nav className="nav-links" aria-label="Primary">
            <a href="/#services">Services</a>
            <a href="/#ai">AI Gateway</a>
            <a href="/login/">Sign in</a>
          </nav>
          <div className="nav-actions">
            <a className="button glass-button small" href="/">
              Back to home
            </a>
          </div>
        </div>
      </header>

      <main className="legal-shell">
        <div className="shell">
          <nav className="legal-crumbs" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span>{content.title}</span>
          </nav>

          <div className="legal-layout">
            <article className="legal-doc">
              <header className="legal-head">
                <h1>{content.title}</h1>
                <p className="legal-summary">{content.summary}</p>
                <p className="legal-updated">Last updated: {updated}</p>
              </header>

              <div className="legal-body">
                {content.sections.map((section) => (
                  <section key={section.id} id={section.id} className="legal-section">
                    <h2>{section.title}</h2>
                    {section.body}
                  </section>
                ))}
              </div>

              <footer className="legal-foot glass">
                <h2>Questions?</h2>
                <p>
                  Email us at rhdevofficial29@gmail.com. We reply on business days, usually within 24 hours.{' '}
                  <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a>
                </p>
              </footer>
            </article>

            <aside className="legal-toc glass" aria-label="Table of contents">
              <p className="legal-toc-title">Table of contents</p>
              <ol>
                {content.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.title}</a>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </div>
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
            <a href="/terms/">Terms of Service</a>
            <a href="/refund-policy/">Refund Policy</a>
            <a href="/privacy-policy/">Privacy Policy</a>
            <a href="/login/">Sign in</a>
          </div>
          <small>© 2026 AurVeZly Cloud · MIT</small>
        </div>
      </footer>
    </>
  );
}
