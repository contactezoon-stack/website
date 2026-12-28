import type { WorkerCV, WorkerSkills } from "@/types/worker";
import { resolveNationality, canonicalizeNationality } from "@/lib/utils/nationality";
import { canonicalizeProfession, matchesProfession, OTHER_PROFESSIONS } from "@/lib/utils/profession";

// A worker as Saned sends her, turned into the site's own shape. Where her CV is silent the site stays silent too:
// nothing here is guessed.

/** One CV from GET /api/site/v1/cvs. Any fact may be null. */
export interface SanedCv {
  code: string;
  type: "recruitment" | "rental";
  name: string | null;
  status: "available" | "held";
  nationality: string;
  nationality_name: string;
  profession: string;
  gender: "female" | "male";
  age: number | null;
  religion: string | null;
  marital_status: string | null;
  children: number | string | null;
  education: string | null;
  experience_years: number | null;
  experience: string | null;
  about: string | null;
  experience_countries: { country: string | null; years: number | null }[];
  languages: string[];
  skills: string[];
  height: number | string | null;
  weight: number | string | null;
  monthly_salary: number | null;
  price: number | null;
  photo: string | null;
  photo_full: string | null;
  video: string | null;
  added_at: string;
}

/** The site's own prices per country (/admin/countries). */
export interface CountryPrices {
  code: string;
  priceMuslim: number | null;
  priceNonMuslim: number | null;
  defaultPrice: number | null;
  defaultSalary: number | null;
}

/** Shown when a CV has no picture. */
export const NO_PHOTO = "/workers/no-photo.svg";

const SKILLS: [Exclude<keyof WorkerSkills, "desireToLearnCooking">, RegExp][] = [
  ["infantsCare", /رضيع|رضع|مواليد|مولود|infant|newborn/i],
  ["childCare", /طفل|طفال|child|baby/i],
  ["elderlyCare", /كبار|مسن|elder/i],
  ["specialNeedsCare", /احتياجات|إعاقة|اعاقة|special needs|disab/i],
  ["cooking", /طبخ|طهي|طهو|cook/i],
  ["washingIroning", /غسيل|غسل|كوي|كواء|(^|\s|و)كي(\s|$)|laundry|wash|iron/i],
  ["cleaning", /نظيف|نظاف|clean/i],
];

const PROFESSION_EN: Record<string, string> = { cook: "Cook", nanny: "Nanny", elderly_care: "Elderly Care", domestic_worker: "Domestic Worker", ...Object.fromEntries(OTHER_PROFESSIONS.map((p) => [p.id, p.nameEn])) };

const positive = (v: unknown) => {
  const n = Number(v);
  return v !== null && v !== "" && Number.isFinite(n) && n > 0 ? n : null;
};

function maritalOf(text: string | null): WorkerCV["maritalStatus"] {
  const s = (text ?? "").replace(/[\u064B-\u0652]/g, "");
  if (/طلق|divorc/i.test(s)) return "divorced";
  if (/رمل|widow/i.test(s)) return "widowed";
  if (/متزوج|married/i.test(s)) return "married";
  if (/عزب|عازب|single/i.test(s)) return "single";
  return "unknown";
}

function religionOf(text: string | null): WorkerCV["religion"] {
  if (!text) return "unknown";
  return /غير|non/i.test(text) ? "non_muslim" : /مسلم|muslim/i.test(text) ? "muslim" : "non_muslim";
}

function countryOf(cv: SanedCv) {
  const known = resolveNationality(cv.nationality);
  if (known.code !== "other") return { id: known.canonicalId as string, code: known.code as string, ar: known.nameAr, en: known.nameEn, flag: known.flagPath, emoji: known.flag };
  const code = cv.nationality.toUpperCase();
  const isCode = /^[A-Z]{2}$/.test(code);
  return {
    id: code.toLowerCase(),
    code: code.toLowerCase(),
    ar: cv.nationality_name,
    en: (isCode && new Intl.DisplayNames(["en"], { type: "region", fallback: "none" }).of(code)) || cv.nationality_name,
    flag: "",
    emoji: isCode ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "",
  };
}

function priceOf(cv: SanedCv, religion: WorkerCV["religion"], country: CountryPrices | undefined) {
  const own = religion === "muslim" ? country?.priceMuslim : religion === "non_muslim" ? country?.priceNonMuslim : null;
  return positive(own) ?? positive(country?.defaultPrice ?? null) ?? positive(cv.price) ?? 0;
}

export function mapSanedCv(cv: SanedCv, countries: CountryPrices[]): WorkerCV {
  const country = countryOf(cv);
  const prices = countries.find((c) => c.code.toLowerCase() === country.code);
  const religion = religionOf(cv.religion);
  const profession = canonicalizeProfession(cv.profession);
  const professionAr = cv.profession || "عاملة منزلية";
  const professionEn = PROFESSION_EN[profession];

  const skills: WorkerSkills = { childCare: false, elderlyCare: false, cooking: false, desireToLearnCooking: false, cleaning: false, washingIroning: false, infantsCare: false, specialNeedsCare: false };
  const otherSkills: string[] = [];
  for (const text of cv.skills) {
    const found = SKILLS.filter(([, words]) => words.test(text));
    for (const [key] of found) skills[key] = true;
    if (!found.length) otherSkills.push(text);
  }

  const workExperience = cv.experience_countries
    .filter((e) => e.country)
    .map((e) => ({ country: e.country!, countryAr: e.country!, position: professionEn, positionAr: professionAr, durationYears: positive(e.years) ?? 0 }));
  const years = positive(cv.experience_years);
  const worked = workExperience.length > 0 || years !== null || Boolean(cv.experience);
  const children = cv.children === null || cv.children === "" || !Number.isFinite(Number(cv.children)) ? null : Number(cv.children);

  return {
    id: cv.code,
    referenceCode: cv.code,
    fullNameAr: cv.name || professionAr,
    fullNameEn: cv.name || professionEn,
    passportNumber: "",
    age: cv.age ?? 0,
    nationality: country.id,
    nationalityAr: country.ar,
    nationalityEn: country.en,
    flag: country.flag,
    flagEmoji: country.emoji,
    cityOfOriginAr: "",
    cityOfOriginEn: "",
    gender: cv.gender,
    religion,
    maritalStatus: maritalOf(cv.marital_status),
    numberOfKids: children ?? 0,
    heightCm: positive(cv.height) ?? undefined,
    weightKg: positive(cv.weight) ?? undefined,
    educationLevelAr: cv.education ?? "",
    educationLevelEn: cv.education ?? "",
    profession,
    professionAr,
    professionEn,
    personalPhotoUrl: cv.photo ?? cv.photo_full ?? NO_PHOTO,
    standingPhotoUrl: cv.photo_full ?? undefined,
    videoUrl: cv.video ?? undefined,
    arabicLevel: "none",
    englishLevel: "none",
    skills,
    experienceType: worked ? "has_gcc_exp" : cv.experience_years === 0 ? "first_timer" : "unknown",
    experienceYears: years ?? 0,
    workExperience,
    monthlySalary: positive(cv.monthly_salary) ?? positive(prices?.defaultSalary ?? null) ?? 0,
    recruitmentPrice: priceOf(cv, religion, prices),
    musanedDurationDays: "30 - 45 يوم",
    status: cv.status === "held" ? "reserved" : "published",
    medicalFit: false,
    createdAt: cv.added_at,
    saned: { children, languages: cv.languages, otherSkills, experienceText: cv.experience },
  };
}

export interface SanedFilters {
  searchQuery?: string;
  nationality?: string;
  profession?: string;
  gender?: string;
  religion?: string;
  experience?: string;
  maritalStatus?: string;
  ageRange?: string;
}

const set = (v?: string) => (v && v !== "all" ? v : null);

/** The catalogue's filters, the same way the page itself applies them. */
export function filterWorkers(workers: WorkerCV[], f: SanedFilters = {}): WorkerCV[] {
  const q = f.searchQuery?.trim().toLowerCase();
  const nationality = set(f.nationality);
  const ages = { "21-29": [21, 29], "30-39": [30, 39], "40+": [40, 200] }[f.ageRange ?? ""];
  return workers.filter(
    (w) =>
      (!q || [w.fullNameAr, w.fullNameEn, w.referenceCode, w.nationalityAr, w.nationalityEn, w.professionAr, w.professionEn].some((t) => t.toLowerCase().includes(q))) &&
      (!nationality || canonicalizeNationality(w.nationality) === canonicalizeNationality(nationality)) &&
      matchesProfession(w, f.profession) &&
      (!set(f.gender) || w.gender === f.gender) &&
      (!set(f.religion) || w.religion === f.religion) &&
      (!set(f.experience) || w.experienceType === f.experience) &&
      (!set(f.maritalStatus) || w.maritalStatus === f.maritalStatus) &&
      (!ages || (w.age >= ages[0] && w.age <= ages[1])),
  );
}

/** «0501234567», «+966 50…», «٠٥…» → «05…», or null when it isn't a Saudi mobile. */
export function saudiMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, "").replace(/^00/, "").replace(/^966/, "").replace(/^0?5/, "05");
  return /^05\d{8}$/.test(digits) ? digits : null;
}

/** What the customer added, as one message for the office. The ID and birth date are never sent. */
export function bookingMessage(input: { notes?: string; secondaryPhone?: string; visaNumber?: string }): string | null {
  return (
    [input.visaNumber && `رقم التأشيرة: ${input.visaNumber}`, input.secondaryPhone && `جوال إضافي: ${input.secondaryPhone}`, input.notes?.trim()]
      .filter(Boolean)
      .join("\n")
      .slice(0, 1000) || null
  );
}

const MALE_MARITAL: Partial<Record<string, string>> = { single: "أعزب", married: "متزوج", divorced: "مطلق", widowed: "أرمل" };

/** The site's own words are for women; a driver or another man from Saned gets his. */
export const maleMaritalAr = (worker: Pick<WorkerCV, "gender" | "maritalStatus" | "saned">) => (worker.saned && worker.gender === "male" ? MALE_MARITAL[worker.maritalStatus] : undefined);
