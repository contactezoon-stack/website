/**
 * Canonical profession resolution utility for domestic worker recruitment.
 * Normalizes between database Arabic strings (e.g. "عاملة منزلية ورعاية أطفال", "طباخة وعاملة منزلية"),
 * URL slugs (e.g. "domestic_worker", "cook", "nanny", "elderly_care", "housemaid"), and English terms.
 */

export type CanonicalProfessionId = "domestic_worker" | "nanny" | "cook" | "elderly_care";

export interface ProfessionMeta {
  id: CanonicalProfessionId;
  nameAr: string;
  nameEn: string;
  keywords: string[];
}

export const PROFESSIONS_META: Record<CanonicalProfessionId, ProfessionMeta> = {
  domestic_worker: {
    id: "domestic_worker",
    nameAr: "عاملة منزلية",
    nameEn: "Domestic Worker",
    keywords: ["عاملة", "منزلية", "خادمة", "نظافة", "تنظيف", "domestic", "housemaid", "maid", "cleaner"],
  },
  nanny: {
    id: "nanny",
    nameAr: "مربية أطفال",
    nameEn: "Nanny / Babysitter",
    keywords: ["مربية", "أطفال", "اطفال", "رضع", "بيبي", "حضانة", "nanny", "babysitter", "child"],
  },
  cook: {
    id: "cook",
    nameAr: "طباخة منزلية",
    nameEn: "Cook",
    keywords: ["طباخ", "طباخة", "طاه", "طاهية", "طبخ", "cook", "chef", "cooking"],
  },
  elderly_care: {
    id: "elderly_care",
    nameAr: "رعاية كبار سن",
    nameEn: "Elderly Care",
    keywords: ["كبار السن", "كبار سن", "مسن", "مسنين", "رعاية", "تمريض", "elderly", "caregiver"],
  },
};

/**
 * Resolves any raw profession string or slug into its primary canonical ID.
 */
export function canonicalizeProfession(raw?: string | null): CanonicalProfessionId {
  if (!raw) return "domestic_worker";
  const clean = raw.toLowerCase().trim();

  // Cook matchers
  if (
    clean === "cook" ||
    clean === "chef" ||
    clean.includes("طباخ") ||
    clean.includes("طاه") ||
    clean.includes("طبخ")
  ) {
    return "cook";
  }

  // Nanny / Babysitter matchers
  if (
    clean === "nanny" ||
    clean === "babysitter" ||
    clean === "childcare" ||
    clean === "child_care" ||
    clean.includes("مرب") ||
    clean.includes("أطفال") ||
    clean.includes("اطفال") ||
    clean.includes("رضع")
  ) {
    return "nanny";
  }

  // Elderly care matchers
  if (
    clean === "elderly_care" ||
    clean === "elderly" ||
    clean === "caregiver" ||
    clean.includes("كبار") ||
    clean.includes("مسن") ||
    clean.includes("تمريض")
  ) {
    return "elderly_care";
  }

  // Domestic worker / Housemaid
  return "domestic_worker";
}

/**
 * Checks whether a candidate matches a target profession filter.
 * Accurately supports multi-skill roles like "طباخة وعاملة منزلية" or "عاملة منزلية ورعاية أطفال".
 */
export function matchesProfession(
  worker: {
    profession?: string | null;
    professionAr?: string | null;
    professionEn?: string | null;
    skills?: {
      cooking?: boolean | null;
      childCare?: boolean | null;
      infantsCare?: boolean | null;
      elderlyCare?: boolean | null;
      cleaning?: boolean | null;
    } | null;
  },
  targetProfId?: string | null
): boolean {
  if (!targetProfId || targetProfId === "all") return true;

  const target = canonicalizeProfession(targetProfId);
  const text = `${worker.profession || ""} ${worker.professionAr || ""} ${worker.professionEn || ""}`.toLowerCase();

  switch (target) {
    case "cook":
      return (
        worker.profession === "cook" ||
        text.includes("طباخ") ||
        text.includes("طاه") ||
        text.includes("طبخ") ||
        text.includes("cook") ||
        text.includes("chef") ||
        Boolean(worker.skills?.cooking)
      );

    case "nanny":
      return (
        worker.profession === "nanny" ||
        text.includes("مرب") ||
        text.includes("أطفال") ||
        text.includes("اطفال") ||
        text.includes("رضع") ||
        text.includes("nanny") ||
        text.includes("babysitter") ||
        Boolean(worker.skills?.childCare || worker.skills?.infantsCare)
      );

    case "elderly_care":
      return (
        worker.profession === "elderly_care" ||
        text.includes("كبار") ||
        text.includes("مسن") ||
        text.includes("elderly") ||
        text.includes("caregiver") ||
        Boolean(worker.skills?.elderlyCare)
      );

    case "domestic_worker":
      return (
        worker.profession === "domestic_worker" ||
        text.includes("عاملة") ||
        text.includes("منزل") ||
        text.includes("خادم") ||
        text.includes("نظاف") ||
        text.includes("تنظيف") ||
        text.includes("domestic") ||
        text.includes("housemaid") ||
        text.includes("maid") ||
        text.includes("cleaner") ||
        Boolean(worker.skills?.cleaning) ||
        // A domestic helper who doesn't specify another primary category is always a domestic worker
        (!text.includes("طباخ") && !text.includes("مرب") && !text.includes("كبار"))
      );

    default:
      return true;
  }
}

