/**
 * Shared nationality resolution utility for all 6 approved recruitment countries.
 * Replaces duplicated string.includes() detection logic across workers.ts, track.ts, operations.ts.
 */

export interface NationalityMeta {
  code: "ph" | "id" | "lk" | "et" | "ke" | "ug" | "sd" | "in" | "bd" | "other";
  canonicalId: "philippines" | "indonesia" | "srilanka" | "ethiopia" | "kenya" | "uganda" | "sudan" | "india" | "bangladesh" | "other";
  nameAr: string;
  nameEn: string;
  flag: string; // emoji
  flagPath: string; // /flags/{code}.svg
}

const NATIONALITY_MAP: Array<{
  matchers: string[];
  meta: NationalityMeta;
}> = [
  {
    matchers: ["phil", "ph", "فلبين", "فلبينية", "الفلبين", "الفلبينية", "filipino"],
    meta: {
      code: "ph",
      canonicalId: "philippines",
      nameAr: "الفلبين",
      nameEn: "Philippines",
      flag: "🇵🇭",
      flagPath: "/flags/ph.svg",
    },
  },
  {
    matchers: ["indo", "id", "إندونيس", "اندونيس", "إندونيسيا", "اندونيسيا", "إندونيسية", "اندونيسية", "indonesian"],
    meta: {
      code: "id",
      canonicalId: "indonesia",
      nameAr: "إندونيسيا",
      nameEn: "Indonesia",
      flag: "🇮🇩",
      flagPath: "/flags/id.svg",
    },
  },
  {
    matchers: ["sri", "lanka", "lk", "سيرلانك", "سريلانك", "سيرلانكا", "سريلانكا", "سيرلانكية", "سريلانكية"],
    meta: {
      code: "lk",
      canonicalId: "srilanka",
      nameAr: "سريلانكا",
      nameEn: "Sri Lanka",
      flag: "🇱🇰",
      flagPath: "/flags/lk.svg",
    },
  },
  {
    matchers: ["ethiop", "et", "إثيوبي", "اثيوبي", "إثيوبيا", "اثيوبيا", "إثيوبية", "اثيوبية", "ethiopian"],
    meta: {
      code: "et",
      canonicalId: "ethiopia",
      nameAr: "إثيوبيا",
      nameEn: "Ethiopia",
      flag: "🇪🇹",
      flagPath: "/flags/et.svg",
    },
  },
  {
    matchers: ["keny", "ke", "كيني", "كينيا", "كينية", "الكينية", "kenyan"],
    meta: {
      code: "ke",
      canonicalId: "kenya",
      nameAr: "كينيا",
      nameEn: "Kenya",
      flag: "🇰🇪",
      flagPath: "/flags/ke.svg",
    },
  },
  {
    matchers: ["ugan", "ug", "أوغند", "اوغند", "أوغندا", "اوغندا", "أوغندية", "اوغندية", "الأوغندية", "ugandan"],
    meta: {
      code: "ug",
      canonicalId: "uganda",
      nameAr: "أوغندا",
      nameEn: "Uganda",
      flag: "🇺🇬",
      flagPath: "/flags/ug.svg",
    },
  },
  {
    matchers: ["suda", "sd", "سودان", "السودان", "سودانية", "السودانية", "sudanese"],
    meta: {
      code: "sd",
      canonicalId: "sudan",
      nameAr: "السودان",
      nameEn: "Sudan",
      flag: "🇸🇩",
      flagPath: "https://flagcdn.com/w80/sd.png",
    },
  },
  {
    matchers: ["india", "in", "هند", "الهند", "هندية", "الهندية", "indian"],
    meta: {
      code: "in",
      canonicalId: "india",
      nameAr: "الهند",
      nameEn: "India",
      flag: "🇮🇳",
      flagPath: "https://flagcdn.com/w80/in.png",
    },
  },
  {
    matchers: ["bangla", "bd", "بنغلاديش", "بنجلاديش", "بنغلاديشية", "بنجلاديشية", "bangladeshi"],
    meta: {
      code: "bd",
      canonicalId: "bangladesh",
      nameAr: "بنغلاديش",
      nameEn: "Bangladesh",
      flag: "🇧🇩",
      flagPath: "https://flagcdn.com/w80/bd.png",
    },
  },
];

const FALLBACK: NationalityMeta = {
  code: "other",
  canonicalId: "other",
  nameAr: "أخرى",
  nameEn: "Other",
  flag: "🌍",
  flagPath: "/flags/ph.svg",
};

/**
 * Resolve nationality metadata from a raw nationality string.
 * Handles both Arabic and English input, plus country code abbreviations.
 */
export function resolveNationality(raw: string): NationalityMeta {
  const n = (raw || "").toLowerCase().trim();
  if (!n) return FALLBACK;

  for (const { matchers, meta } of NATIONALITY_MAP) {
    if (
      meta.code === n ||
      meta.canonicalId === n ||
      matchers.some((m) => {
        const ml = m.toLowerCase();
        if (ml === n) return true;
        if (n.length >= 3 && ml.length >= 3 && (n.includes(ml) || ml.includes(n))) return true;
        return false;
      })
    ) {
      return meta;
    }
  }

  return { ...FALLBACK, nameAr: raw, nameEn: raw };
}

/**
 * Return the canonical catalog nationality ID (e.g. "philippines", "indonesia", "all")
 * Used by URL query parameters, catalog filters, and page links.
 */
export function canonicalizeNationality(raw?: string | null): string {
  if (!raw) return "all";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === "all") return "all";
  const meta = resolveNationality(trimmed);
  if (meta.code !== "other" && meta.canonicalId) {
    return meta.canonicalId;
  }
  return trimmed.toLowerCase();
}

/**
 * Resolve by catalog filter code (e.g. "ph", "philippines", "id", "indonesia", "فلبينية", "الفلبين")
 * Used in catalog filter matching logic.
 */
export function resolveNationalityByCode(
  code: string
): NationalityMeta | null {
  const c = (code || "").toLowerCase().trim();
  if (!c || c === "all") return null;

  for (const { matchers, meta } of NATIONALITY_MAP) {
    if (
      meta.code === c ||
      meta.canonicalId === c ||
      matchers.some((m) => m.toLowerCase() === c || c.includes(m.toLowerCase()))
    ) {
      return meta;
    }
  }
  return null;
}

/**
 * Check if a worker's raw nationality string matches a given filter code.
 * Used for catalog client-side filtering as fallback.
 */
export function nationalityMatchesFilter(
  workerNationality: string,
  filterCode: string
): boolean {
  if (!filterCode || filterCode === "all") return true;
  const resolved = resolveNationality(workerNationality);
  const target = resolveNationalityByCode(filterCode);
  if (!target) return false;
  return resolved.code === target.code;
}
