import { ar } from "./dictionaries/ar";
import { en } from "./dictionaries/en";
import { defaultLocale, type Locale } from "./config";

const dictionaries = {
  ar,
  en,
};

/**
 * دالة جلب القاموس المتوافقة 100% مع React Server Components
 * صفر استهلاك للذاكرة، وتدعم الـ Autocomplete الكامل في VSCode
 */
export function getDictionary(locale?: string) {
  if (locale === "en") return dictionaries.en;
  return dictionaries[defaultLocale];
}

export type { Dictionary } from "./dictionaries/ar";
