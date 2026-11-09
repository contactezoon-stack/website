/**
 * Shared nationality resolution utility for all 6 approved recruitment countries.
 * Replaces duplicated string.includes() detection logic across workers.ts, track.ts, operations.ts.
 */

export interface NationalityMeta {
  code: "ph" | "id" | "lk" | "et" | "ke" | "ug" | "sd" | "other";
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
    matchers: ["phil", "فلبين"],
    meta: {
      code: "ph",
      nameAr: "الفلبين",
      nameEn: "Philippines",
      flag: "🇵🇭",
      flagPath: "/flags/ph.svg",
    },
  },
  {
    matchers: ["indo", "إندونيسيا", "اندونيسيا"],
    meta: {
      code: "id",
      nameAr: "إندونيسيا",
      nameEn: "Indonesia",
      flag: "🇮🇩",
      flagPath: "/flags/id.svg",
    },
  },
  {
    matchers: ["sri", "lanka", "سيرلانكا", "سريلانكا"],
    meta: {
      code: "lk",
      nameAr: "سيرلانكا",
      nameEn: "Sri Lanka",
      flag: "🇱🇰",
      flagPath: "/flags/lk.svg",
    },
  },
  {
    matchers: ["ethiop", "إثيوبيا", "اثيوبيا"],
    meta: {
      code: "et",
      nameAr: "إثيوبيا",
      nameEn: "Ethiopia",
      flag: "🇪🇹",
      flagPath: "/flags/et.svg",
    },
  },
  {
    matchers: ["keny", "كينيا"],
    meta: {
      code: "ke",
      nameAr: "كينيا",
      nameEn: "Kenya",
      flag: "🇰🇪",
      flagPath: "/flags/ke.svg",
    },
  },
  {
    matchers: ["ugan", "أوغندا", "اوغندا"],
    meta: {
      code: "ug",
      nameAr: "أوغندا",
      nameEn: "Uganda",
      flag: "🇺🇬",
      flagPath: "/flags/ug.svg",
    },
  },
  {
    matchers: ["suda", "سودان", "السودان"],
    meta: {
      code: "sd",
      nameAr: "السودان",
      nameEn: "Sudan",
      flag: "🇸🇩",
      flagPath: "https://flagcdn.com/w80/sd.png",
    },
  },
];

const FALLBACK: NationalityMeta = {
  code: "other",
  nameAr: "أخرى",
  nameEn: "Other",
  flag: "🌍",
  flagPath: "/flags/ph.svg",
};

/**
 * Resolve nationality metadata from a raw nationality string.
 * Handles both Arabic and English input, plus country code abbreviations.
 *
 * @example
 * resolveNationality("الفلبين") → { code: "ph", nameAr: "الفلبين", ... }
 * resolveNationality("philippines") → { code: "ph", nameAr: "الفلبين", ... }
 */
export function resolveNationality(raw: string): NationalityMeta {
  const n = (raw || "").toLowerCase().trim();
  if (!n) return FALLBACK;

  for (const { matchers, meta } of NATIONALITY_MAP) {
    if (matchers.some((m) => n.includes(m.toLowerCase()))) {
      return meta;
    }
  }

  return { ...FALLBACK, nameAr: raw, nameEn: raw };
}

/**
 * Resolve by catalog filter code (e.g. "ph", "philippines", "id", "indonesia")
 * Used in catalog filter matching logic.
 */
export function resolveNationalityByCode(
  code: string
): NationalityMeta | null {
  const c = (code || "").toLowerCase().trim();
  if (!c || c === "all") return null;

  for (const { matchers, meta } of NATIONALITY_MAP) {
    if (meta.code === c || matchers.some((m) => m.toLowerCase() === c)) {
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
