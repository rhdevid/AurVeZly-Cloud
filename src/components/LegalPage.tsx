import type { ReactNode } from 'react';

/**
 * Shared chrome for every legal document page.
 *
 * Legal pages are long-form reading surfaces, so they intentionally reuse the
 * marketing site's glass/ambient language while keeping the body column narrow
 * (`max-w-4xl`) for comfortable line lengths. The component is a Server
 * Component: no client state is needed, which keeps the static export small.
 */
export type LegalSection = {
  /** Anchor id used by the in-page table of contents. */
  id: string;
  /** Section heading rendered as an <h2>. */
  title: string;
  /** Paragraphs and lists that make up the section body. */
  body: ReactNode;
};

type LegalPageProps = {
  /** Document title, also used as the page <h1>. */
  title: string;
  /** One-sentence summary shown under the title. */
  summary: string;
  /** Human-readable revision date, e.g. "November 2026". */
  updated: string;
  /** Ordered sections rendered in the document body. */
  sections: LegalSection[];
};

/**
 * Renders a legal document with a sticky table of contents on large screens
 * and a plain stacked layout on mobile.
 */
export default function LegalPage({ title, summary, updated, sections }: LegalPageProps) {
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
            <a href="/">Beranda</a><span aria-hidden="true">/</span><span>{title}</span>
          </nav>

          <div className="legal-layout">
            <article className="legal-doc">
              <header className="legal-head">
                <h1>{title}</h1>
                <p className="legal-summary">{summary}</p>
                <p className="legal-updated">Terakhir diperbarui: {updated}</p>
              </header>

              <div className="legal-body">
                {sections.map((section) => (
                  <section key={section.id} id={section.id} className="legal-section">
                    <h2>{section.title}</h2>
                    {section.body}
                  </section>
                ))}
              </div>

              <footer className="legal-foot glass">
                <h2>Ada pertanyaan?</h2>
                <p>
                  Kirim email ke <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a>.
                  Kami membalas pada hari kerja, umumnya dalam 1×24 jam.
                </p>
              </footer>
            </article>

            <aside className="legal-toc glass" aria-label="Daftar isi">
              <p className="legal-toc-title">Daftar isi</p>
              <ol>
                {sections.map((section) => (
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
            <a href="/terms/">Syarat &amp; Ketentuan</a>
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
