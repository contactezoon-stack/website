// ==========================================
// I18N CONFIGURATION & LOCALE DEFINITIONS
// إعدادات اللغات والاتجاهات
// ==========================================

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

export const localeDirections: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  en: "ltr",
};

export const localeNames: Record<Locale, string> = {
  ar: "العربية",
  en: "English",
};

export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}
