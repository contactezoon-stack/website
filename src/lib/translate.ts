// ==========================================
// INSTANT TRANSLATION ENGINE & GLOSSARY
// محرك الترجمة الفورية وقاموس مصطلحات مساند
// ==========================================

export interface TranslationParams {
  text: string;
  from?: "ar" | "en" | "auto";
  to: "ar" | "en";
}

// 1. قاموس مصطلحات الاستقدام ومساند المعتمدة (لضمان دقة المصطلحات الرسمية)
const RECRUITMENT_GLOSSARY: Record<string, { en: string; ar: string }> = {
  // المهن
  "عاملة منزلية": { en: "Housemaid", ar: "عاملة منزلية" },
  "خادمة منزلية": { en: "Housemaid", ar: "عاملة منزلية" },
  "طباخة منزلية": { en: "Home Cook", ar: "طباخة منزلية" },
  "طباخ منزلي": { en: "Home Cook", ar: "طباخ منزلي" },
  "سائق خاص": { en: "Private Driver", ar: "سائق خاص" },
  "مربية أطفال": { en: "Nanny / Babysitter", ar: "مربية أطفال" },
  "ممرضة منزلية": { en: "Home Nurse", ar: "ممرضة منزلية" },
  "عامل منزلي": { en: "Houseboy", ar: "عامل منزلي" },
  "حارس منزلي": { en: "Home Guard", ar: "حارس منزلي" },

  // الدول
  "الفلبين": { en: "Philippines", ar: "الفلبين" },
  "إندونيسيا": { en: "Indonesia", ar: "إندونيسيا" },
  "اثيوبيا": { en: "Ethiopia", ar: "إثيوبيا" },
  "إثيوبيا": { en: "Ethiopia", ar: "إثيوبيا" },
  "كينيا": { en: "Kenya", ar: "كينيا" },
  "أوغندا": { en: "Uganda", ar: "أوغندا" },
  "سيرلانكا": { en: "Sri Lanka", ar: "سريلانكا" },
  "سريلانكا": { en: "Sri Lanka", ar: "سريلانكا" },

  // الحالات الاجتماعية
  "أعزب": { en: "Single", ar: "أعزب" },
  "عزباء": { en: "Single", ar: "عزباء" },
  "متزوج": { en: "Married", ar: "متزوج" },
  "متزوجة": { en: "Married", ar: "متزوجة" },
  "مطلق": { en: "Divorced", ar: "مطلق" },
  "مطلقة": { en: "Divorced", ar: "مطلقة" },
  "أرمل": { en: "Widowed", ar: "أرمل" },
  "أرملة": { en: "Widowed", ar: "أرملة" },

  // الديانة
  "مسلم": { en: "Muslim", ar: "مسلم" },
  "مسلمة": { en: "Muslim", ar: "مسلمة" },
  "غير مسلم": { en: "Non-Muslim", ar: "غير مسلم" },
  "غير مسلمة": { en: "Non-Muslim", ar: "غير مسلمة" },
  "مسيحي": { en: "Christian", ar: "مسيحي" },
  "مسيحية": { en: "Christian", ar: "مسيحية" },

  // المهارات
  "تنظيف المنزل": { en: "Home Cleaning", ar: "تنظيف المنزل" },
  "غسيل وكوي الملابس": { en: "Washing & Ironing", ar: "غسيل وكوي الملابس" },
  "الطبخ": { en: "Cooking", ar: "الطبخ" },
  "المساعدة في الطبخ": { en: "Help in Cooking", ar: "المساعدة في الطبخ" },
  "رعاية الأطفال": { en: "Childcare", ar: "رعاية الأطفال" },
  "العناية بالأطفال": { en: "Childcare", ar: "رعاية الأطفال" },
  "رعاية كبار السن": { en: "Elderly Care", ar: "رعاية كبار السن" },
  "العناية بكبار السن": { en: "Elderly Care", ar: "رعاية كبار السن" },
  "العناية بذوي الاحتياجات": { en: "Special Needs Care", ar: "العناية بذوي الاحتياجات" },
  "الاهتمام بالرضع": { en: "Infants Care", ar: "الاهتمام بالرضع" },
};

// كاش في الذاكرة لتفادي التكرار وتسريع الاستجابة
const memoryCache = new Map<string, string>();

/**
 * دالة الترجمة الفورية المركزية
 */
export async function translateText({
  text,
  from = "auto",
  to,
}: TranslationParams): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  // 1. فحص الكاش المسبق
  const cacheKey = `${from}_${to}_${trimmed.toLowerCase()}`;
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey)!;
  }

  // 2. فحص القاموس المعتمد لمساند إن كان النص كلمة أو مصطلح متطابق
  const lowerTrimmed = trimmed.toLowerCase();
  for (const [key, val] of Object.entries(RECRUITMENT_GLOSSARY)) {
    if (to === "en" && key.toLowerCase() === lowerTrimmed) {
      memoryCache.set(cacheKey, val.en);
      return val.en;
    }
    if (to === "ar" && val.en.toLowerCase() === lowerTrimmed) {
      memoryCache.set(cacheKey, val.ar);
      return val.ar;
    }
  }

  // 3. المحرك الأساسي: Google Translate API المجاني السريع
  try {
    const sl = from === "auto" ? "auto" : from;
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${to}&dt=t&q=${encodeURIComponent(
      trimmed
    )}`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
      next: { revalidate: 3600 },
    });

    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json) && Array.isArray(json[0])) {
        const translated = json[0]
          .map((chunk: unknown) =>
            Array.isArray(chunk) && typeof chunk[0] === "string" ? chunk[0] : ""
          )
          .join("");

        if (translated) {
          memoryCache.set(cacheKey, translated.trim());
          return translated.trim();
        }
      }
    }
  } catch (err) {
    console.warn("Google Translate free engine notice, falling back:", err);
  }

  // 4. المحرك البديل (Fallback): MyMemory API المجاني
  try {
    const langpair = `${from === "auto" ? "ar" : from}|${to}`;
    const fallbackUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      trimmed
    )}&langpair=${langpair}`;

    const res = await fetch(fallbackUrl, { method: "GET" });
    if (res.ok) {
      const data = await res.json();
      if (data?.responseData?.translatedText) {
        const translated = data.responseData.translatedText;
        memoryCache.set(cacheKey, translated);
        return translated;
      }
    }
  } catch (err) {
    console.error("MyMemory fallback error:", err);
  }

  return trimmed;
}
