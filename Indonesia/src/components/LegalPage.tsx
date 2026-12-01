'use client';

import type { ReactNode } from 'react';

export type LegalSection = {
  id: string;
  title: string;
  body: ReactNode;
};

export type LegalContent = {
  title: string;
  summary: string;
  sections: LegalSection[];
};

type LegalPageProps = {
  content: LegalContent;
  updated: string;
};

export default function LegalPage({ content, updated }: LegalPageProps) {
  return (
    <>
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>

      <header className="topbar">
        <div className="shell nav-row">
          <a className="brand" href="/">AurVeZly<span>Cloud</span></a>
          <nav className="nav-links" aria-label="Primary">
            <a href="/#services">Layanan</a>
            <a href="/#ai">AI Gateway</a>
            <a href="/login/">Masuk</a>
          </nav>
          <div className="nav-actions">
            <a className="button glass-button small" href="/">Kembali ke beranda</a>
          </div>
        </div>
      </header>

      <main className="legal-shell">
        <div className="shell">
          <nav className="legal-crumbs" aria-label="Breadcrumb">
            <a href="/">Beranda</a><span aria-hidden="true">/</span><span>{content.title}</span>
          </nav>

          <div className="legal-layout">
            <article className="legal-doc">
              <header className="legal-head">
                <h1>{content.title}</h1>
                <p className="legal-summary">{content.summary}</p>
                <p className="legal-updated">Terakhir diperbarui: {updated}</p>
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
                <h2>Pertanyaan?</h2>
                <p>
                  Kirim email ke rhdevofficial29@gmail.com. Kami membalas pada hari kerja, umumnya dalam 24 jam.{' '}
                  <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a>
                </p>
              </footer>
            </article>

            <aside className="legal-toc glass" aria-label="Daftar isi">
              <p className="legal-toc-title">Daftar isi</p>
              <ol>
                {content.sections.map((section) => (
                  <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
                ))}
              </ol>
            </aside>
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="shell footer-row">
          <div>
            <a className="brand" href="/">AurVeZly<span>Cloud</span></a>
            <p>Infrastruktur cloud untuk proyek yang terus berjalan.</p>
          </div>
          <div className="footer-links">
            <a href="/terms/">Syarat & Ketentuan</a>
            <a href="/refund-policy/">Kebijakan Refund</a>
            <a href="/privacy-policy/">Kebijakan Privasi</a>
            <a href="/login/">Masuk</a>
          </div>
          <small>© 2026 AurVeZly Cloud · MIT</small>
        </div>
      </footer>
    </>
  );
}
