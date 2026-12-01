'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LANG, LANG_STORAGE_KEY, interpolate, messages, type Lang } from '@/lib/i18n';

/** Shape of the language context consumed by every client component. */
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
 * Provides the active language to the whole client tree.
 *
 * The preference lives in localStorage so a visitor can switch language before
 * signing in, and it survives navigation between the marketing site, the auth
 * screens, and the dashboard. English is the default until a choice is stored.
 */
export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  // Restore the stored preference after mount so server and client markup match.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'en' || stored === 'id') setLangState(stored);
    } catch {
      /* Storage can be blocked; the default language still works. */
    }
  }, []);

  // Keep the document language attribute in sync for accessibility and SEO.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  /** Persists the new language and updates the context value. */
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
    (key: string, values?: Record<string, string>) => interpolate(messages[lang][key] ?? messages.en[key] ?? key, values),
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** Reads the language context; throws when used outside the provider. */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
