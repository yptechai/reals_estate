"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { Locale } from "@/shared/types";
import {
  getDictionary,
  LOCALE_COOKIE_NAME,
  isValidLocale,
  type TranslationDictionary,
} from "./index";

interface I18nContextValue {
  locale: Locale;
  dict: TranslationDictionary;
  setLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  initialLocale = "en",
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_COOKIE_NAME);
      if (isValidLocale(saved) && saved !== locale) {
        setLocaleState(saved);
        document.cookie = `${LOCALE_COOKIE_NAME}=${saved}; path=/; max-age=31536000; SameSite=Lax`;
      }
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    try {
      window.localStorage.setItem(LOCALE_COOKIE_NAME, next);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  return (
    <I18nContext.Provider value={{ locale, dict: getDictionary(locale), setLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return ctx;
}
