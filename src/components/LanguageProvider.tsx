'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LANG, LANG_STORAGE_KEY, interpolate, messages, type Lang } from '@/lib/i18n';

/** Shape of the language context consumed by client components. */
type LanguageContextValue = {
  /** Active language code. */
  lang: Lang;
  /** Switches the active language and persists the choice. */
  setLang: (next: Lang) => void;
  /** Translates a catalogue key, optionally filling `{placeholder}` tokens. */
  t: (key: string, values?: Record<string, string>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Provides the active language to the client component tree.
 *
 * The preference lives in localStorage so a visitor can retain their selection
 * across navigation between the storefront, auth screens, and dashboard.
 * English is the default until a stored preference overrides it.
 */
export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  // Restore the stored preference after mount so server and client markup match.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'en') setLangState(stored);
    } catch {
      /* Storage can be blocked; the default language still works. */
    }
  }, []);

  // Keep the document language attribute in sync for accessibility and SEO.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  /** Persists the selected language and updates the React context value. */
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      /* Ignore storage failures; the in-memory value is still applied. */
    }
  }, []);

  /** Looks up a key in the active catalogue and interpolates placeholders. */
  const t = useCallback(
    (key: string, values?: Record<string, string>) => interpolate(messages[lang][key] ?? key, values),
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/**
 * Reads the active language context.
 *
 * @throws Error when invoked outside a mounted {@link LanguageProvider}.
 */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
