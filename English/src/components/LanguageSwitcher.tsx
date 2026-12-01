'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGS } from '@/lib/i18n';
import { useLanguage } from '@/components/LanguageProvider';

/**
 * Compact language dropdown for the navbar.
 *
 * It is available to every visitor, including signed-out users, because the
 * language preference is stored client-side and never requires a session.
 */
export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Close the menu on outside click or Escape so it never traps the pointer.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const active = LANGS.find((item) => item.code === lang) ?? LANGS[0];

  return (
    <div className={`lang-switch ${compact ? 'lang-switch-compact' : ''}`} ref={wrapRef}>
      <button
        type="button"
        className="lang-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('nav.language')}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="lang-globe" aria-hidden="true">◎</span>
        <span className="lang-code">{active.short}</span>
        <span className="lang-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className="lang-menu" role="listbox" aria-label={t('nav.language')}>
          {LANGS.map((item) => (
            <li key={item.code}>
              <button
                type="button"
                role="option"
                aria-selected={item.code === lang}
                className={item.code === lang ? 'is-active' : ''}
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
              >
                <span>{item.label}</span>
                <b>{item.short}</b>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
