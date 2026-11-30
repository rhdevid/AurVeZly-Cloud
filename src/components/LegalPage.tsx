'use client';

import type { ReactNode } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import type { Lang } from '@/lib/i18n';

/**
 * One section of a legal document.
 *
 * `id` is language-independent so in-page anchors keep working when the visitor
 * switches language mid-read.
 */
export type LegalSection = {
  /** Anchor id used by the in-page table of contents. */
  id: string;
  /** Section heading rendered as an <h2>. */
  title: string;
  /** Paragraphs and lists that make up the section body. */
  body: ReactNode;
};

/** Per-language copy of a legal document. */
export type LegalContent = {
  /** Document title, also used as the page <h1>. */
  title: string;
  /** One-sentence summary shown under the title. */
  summary: string;
  /** Ordered sections rendered in the document body. */
  sections: LegalSection[];
};

type LegalPageProps = {
  /** Document copy for each supported language. */
  content: Record<Lang, LegalContent>;
  /** Human-readable revision date, e.g. "November 2026". */
  updated: string;
};

/**
 * Renders a legal document with a sticky table of contents on large screens
 * and a plain stacked layout on mobile.
 *
 * This is a Client Component because the document must re-render instantly when
 * the visitor changes language from the navbar dropdown. All copy is still
 * statically exported, so Cloudflare Pages serves plain HTML.
 */
export default function LegalPage({ content, updated }: LegalPageProps) {
  const { lang, t } = useLanguage();
  const doc = content[lang] ?? content.en;

  return (
    <>
      <div className="ambient" aria-hidden="true"><span className="a1" /><span className="a2" /></div>

      <header className="topbar">
        <div className="shell nav-row">
          <a className="brand" href="/">AurVeZly<span>Cloud</span></a>
          <nav className="nav-links" aria-label="Primary">
            <a href="/#services">{t('nav.services')}</a>
            <a href="/#ai">{t('nav.ai')}</a>
            <a href="/login/">{t('nav.signIn')}</a>
          </nav>
          <div className="nav-actions">
            <LanguageSwitcher />
            <a className="button glass-button small" href="/">{t('nav.backHome')}</a>
          </div>
        </div>
      </header>

      <main className="legal-shell">
        <div className="shell">
          <nav className="legal-crumbs" aria-label="Breadcrumb">
            <a href="/">{t('legal.home')}</a><span aria-hidden="true">/</span><span>{doc.title}</span>
          </nav>

          <div className="legal-layout">
            <article className="legal-doc">
              <header className="legal-head">
                <h1>{doc.title}</h1>
                <p className="legal-summary">{doc.summary}</p>
                <p className="legal-updated">{t('legal.updated', { date: updated })}</p>
              </header>

              <div className="legal-body">
                {doc.sections.map((section) => (
                  <section key={section.id} id={section.id} className="legal-section">
                    <h2>{section.title}</h2>
                    {section.body}
                  </section>
                ))}
              </div>

              <footer className="legal-foot glass">
                <h2>{t('legal.questions')}</h2>
                <p>
                  {t('legal.questionsBody', { email: 'rhdevofficial29@gmail.com' })}{' '}
                  <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a>
                </p>
              </footer>
            </article>

            <aside className="legal-toc glass" aria-label={t('legal.toc')}>
              <p className="legal-toc-title">{t('legal.toc')}</p>
              <ol>
                {doc.sections.map((section) => (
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
            <p>{t('foot.tagline')}</p>
          </div>
          <div className="footer-links">
            <a href="/terms/">{t('foot.terms')}</a>
            <a href="/refund-policy/">{t('foot.refund')}</a>
            <a href="/privacy-policy/">{t('foot.privacy')}</a>
            <a href="/login/">{t('nav.signIn')}</a>
          </div>
          <small>{t('foot.rights')}</small>
        </div>
      </footer>
    </>
  );
}
