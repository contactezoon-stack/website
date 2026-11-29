"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { defaultLocale, type Locale, localeDirections } from "./config";
import { ar, type Dictionary } from "./dictionaries/ar";
import { en } from "./dictionaries/en";

interface I18nContextType {
  locale: Locale;
  language: Locale;
  direction: "rtl" | "ltr";
  t: Dictionary;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextType | null>(null);

const dictionaries: Record<Locale, Dictionary> = {
  ar,
  en,
};

export function I18nProvider({
  children,
  initialLocale = defaultLocale,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // Sync from cookie or localStorage on initial client mount if different
  useEffect(() => {
    try {
      const match = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/);
      const cookieLocale = match ? (match[1] as Locale) : null;
      const localLocale = (localStorage.getItem("NEXT_LOCALE") as Locale) || null;
      const target = (localLocale || cookieLocale) as Locale | null;
      if (target && (target === "ar" || target === "en") && target !== locale) {
        const id = window.setTimeout(() => {
          setLocaleState(target);
          document.documentElement.lang = target;
          document.documentElement.dir = localeDirections[target];
        }, 0);
        return () => window.clearTimeout(id);
      }
    } catch {}
  }, [locale]);

  const direction = localeDirections[locale];
  const t = dictionaries[locale];

  function setLocale(newLocale: Locale) {
    setLocaleState(newLocale);
    document.documentElement.lang = newLocale;
    document.documentElement.dir = localeDirections[newLocale];
    try {
      localStorage.setItem("NEXT_LOCALE", newLocale);
    } catch {}
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
  }

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
  }, [locale, direction]);

  return (
    <I18nContext.Provider value={{ locale, language: locale, direction, t, setLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    // Fallback to default Arabic if rendered outside provider
    return {
      locale: defaultLocale,
      language: defaultLocale,
      direction: localeDirections[defaultLocale],
      t: ar,
      setLocale: () => {},
    };
  }
  return context;
}
