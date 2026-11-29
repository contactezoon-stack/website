export interface BrandFontOption {
  id: "aktiv" | "ibm" | "tajawal" | "cairo" | "almarai" | "bigvesta" | "custom";
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  fontFamily: string;
  googleFontUrl?: string;
  isLocal?: boolean;
  badge?: string;
}

export const BRAND_FONTS_LIST: BrandFontOption[] = [
  {
    id: "aktiv",
    nameAr: "أكتيف جروتسك (Aktiv Grotesk)",
    nameEn: "Aktiv Grotesk",
    descriptionAr: "الخط الرسمي الافتراضي لكفاءة — فخم، متزن ومواكب لأحدث معايير الهوية العالمية",
    fontFamily: "'Aktiv Grotesk', var(--font-aktiv), sans-serif",
    isLocal: true,
    badge: "الخط المعتمد",
  },
  {
    id: "ibm",
    nameAr: "آي بي إم بليكس (IBM Plex Sans Arabic)",
    nameEn: "IBM Plex Sans Arabic",
    descriptionAr: "خط تقني رسمي عالي المقروئية والوضوح — معتمد في بوابات المنصات الحكومية الكبرى",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap",
    badge: "رسمي وتقني",
  },
  {
    id: "tajawal",
    nameAr: "تجوّال (Tajawal)",
    nameEn: "Tajawal",
    descriptionAr: "خط عربي عصري ذو انحناءات هندسية ناعمة — مريح جداً للقراءة على شاشات الجوال",
    fontFamily: "'Tajawal', sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap",
    badge: "عصري وناعم",
  },
  {
    id: "cairo",
    nameAr: "القاهرة (Cairo)",
    nameEn: "Cairo",
    descriptionAr: "خط تسويقي ذو حضور قوي وعريض — ممتاز للعناوين البارزة وإبراز تفاصيل الباقات",
    fontFamily: "'Cairo', sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap",
    badge: "عريض وجذاب",
  },
  {
    id: "almarai",
    nameAr: "المراعي (Almarai)",
    nameEn: "Almarai",
    descriptionAr: "خط صحفي أنيق ورصين — يتميز بنقاء فائق وتوازن هندسي فريد في النصوص الطويلة",
    fontFamily: "'Almarai', sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&display=swap",
    badge: "أنيق ومتزن",
  },
  {
    id: "bigvesta",
    nameAr: "بيج فيستا (BigVesta Arabic)",
    nameEn: "BigVesta Arabic",
    descriptionAr: "خط كفاءة السابق الأصلي — طابع تقليدي معتمد للوثائق الرسمية",
    fontFamily: "'BigVesta', var(--font-bigvesta), sans-serif",
    isLocal: true,
    badge: "كلاسيكي",
  },
];

/**
 * استخراج كائن الخط بناءً على المعرف
 */
export function getBrandFontById(fontId?: string | null): BrandFontOption {
  const found = BRAND_FONTS_LIST.find((f) => f.id === fontId);
  return found || BRAND_FONTS_LIST[0]; // الافتراضي Aktiv Grotesk
}

/**
 * توليد سلسلة fontFamily المناسبة للحقن في CSS
 */
export function resolveFontFamilyCss(fontId?: string | null, customFontUrl?: string | null): string {
  if (fontId === "custom" && customFontUrl) {
    return "'KafaaCustomFont', 'Aktiv Grotesk', var(--font-aktiv), sans-serif";
  }
  const font = getBrandFontById(fontId);
  return font.fontFamily;
}
