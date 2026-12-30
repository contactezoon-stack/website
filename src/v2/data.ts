import type { WorkerCV } from "@/types/worker";
import type { PublicPricingPackage } from "@/types/country";
import { getPublicPricingPackagesAction } from "@/lib/actions/countries";
import { getPublicWorkersAction, getWorkerByIdAction } from "@/lib/actions/workers";
import { getSystemSettingsAction } from "@/lib/actions/settings";
import { getPublicSupportStaffAction } from "@/lib/actions/users-admin";
import { sanedCvs, sanedLinked } from "@/lib/saned/client";
import { mapSanedCv, NO_PHOTO, type SanedCv } from "@/lib/saned/map";
import { OTHER_PROFESSIONS } from "@/lib/utils/profession";
import {
  RENTAL_PERIODS, REQUEST_AGES, REQUEST_EXPERIENCE, REQUEST_NATIONALITIES, REQUEST_PROFESSIONS, REQUEST_RELIGIONS,
} from "@/lib/validations/saned-request";
import { resolveNationality } from "@/lib/utils/nationality";
import { DEFAULT_RECRUITMENT_COUNTRIES } from "@/data/default-countries";
import { EN } from "./en";
import { TITLES, TITLES_EN } from "./meta";

export type Lang = "ar" | "en";
const say = (lang: Lang, value: string) => (lang === "en" ? EN[value.trim()] ?? value : value);

const JOBS: Record<string, string> = {
  domestic_worker: "عاملة منزلية",
  nanny: "مربية أطفال",
  cook: "طباخة منزلية",
  elderly_care: "رعاية كبار سن",
  ...Object.fromEntries(OTHER_PROFESSIONS.map((item) => [item.id, item.nameAr])),
};
const MARITAL: Record<string, [woman: string, man: string]> = {
  single: ["عزباء", "أعزب"], married: ["متزوجة", "متزوج"], divorced: ["مطلقة", "مطلق"], widowed: ["أرملة", "أرمل"],
};
const RELIGION: Record<string, [woman: string, man: string]> = {
  muslim: ["مسلمة", "مسلم"], non_muslim: ["غير مسلمة", "غير مسلم"],
};
const PLACEHOLDER_CR = "1010000000";
const PAGE_SIZE = 100;
const MAX_PAGES = 5;

const digits = (value: string) => value.replace(/\D/g, "");
const amount = (value: string | number) => Number(String(value).replace(/[^\d.]/g, "")) || 0;
const days = (value?: string) => (value ?? "").replace(/[^\d–-]/g, "").replace("-", "–");
const https = (value?: string | null) => (value && /^(https:\/\/|\/(?!\/))/.test(value) ? value : "");

/** Only these CV fields reach the browser; passport and agency data never do. */
function toWorker(cv: WorkerCV, lang: Lang) {
  const en = lang === "en";
  const t = (value: string) => say(lang, value);
  const country = resolveNationality(cv.nationality || cv.nationalityEn);
  const history = cv.workExperience ?? [];
  const man = cv.gender === "male" ? 1 : 0;
  return {
    id: cv.id,
    code: cv.referenceCode,
    nm: (en && cv.fullNameEn) || cv.fullNameAr,
    en_: cv.fullNameEn ?? "",
    c: country.code === "other" ? cv.nationality : country.code.toUpperCase(),
    nat: (en && cv.nationalityEn) || cv.nationalityAr,
    flag: country.code !== "other" && country.flagPath.startsWith("/") ? country.flagPath : https(cv.flag),
    photo: cv.personalPhotoUrl === NO_PHOTO ? "" : https(cv.personalPhotoUrl),
    full: https(cv.standingPhotoUrl),
    video: https(cv.videoUrl),
    age: cv.age,
    man,
    // null: the CV does not say, so the page stays silent instead of claiming "no experience"
    exp: cv.saned ? { has_gcc_exp: 1, first_timer: 0, unknown: null }[cv.experienceType] : history.length ? 1 : 0,
    yrs: (cv.saned && cv.experienceYears) || history.reduce((sum, item) => sum + (Number(item.durationYears) || 0), 0),
    expText: cv.saned?.experienceText ?? "",
    // rel, mar and job are the filter values, Arabic in both languages; relT and marT are what the visitor reads
    rel: RELIGION[cv.religion]?.[0] ?? "",
    relT: t(RELIGION[cv.religion]?.[man] ?? ""),
    mar: MARITAL[cv.maritalStatus]?.[0] ?? "",
    marT: t(MARITAL[cv.maritalStatus]?.[man] ?? ""),
    kids: cv.saned ? cv.saned.children : cv.numberOfKids ?? 0,
    langs: cv.saned?.languages.map(t) ?? null,
    more: (cv.saned?.otherSkills ?? []).map(t),
    job: JOBS[cv.profession] ?? JOBS.domestic_worker,
    jobT: (en && cv.professionEn) || (JOBS[cv.professionAr] ?? cv.professionAr),
    edu: t((en && cv.educationLevelEn) || cv.educationLevelAr),
    city: t((en && cv.cityOfOriginEn) || cv.cityOfOriginAr),
    h: cv.heightCm ?? 0,
    wt: cv.weightKg ?? 0,
    ar: cv.arabicLevel ?? "none",
    en: cv.englishLevel ?? "none",
    sk: Object.fromEntries(Object.entries({
      "تنظيف": cv.skills.cleaning ? 1 : 0,
      "غسيل وكي": cv.skills.washingIroning ? 1 : 0,
      "رعاية أطفال": cv.skills.childCare ? 1 : 0,
      "طبخ": cv.skills.cooking ? 1 : 0,
      "رعاية رضّع": cv.skills.infantsCare ? 1 : 0,
      "رعاية كبار سن": cv.skills.elderlyCare ? 1 : 0,
      ...(cv.skills.specialNeedsCare ? { "احتياجات خاصة": 1 } : {}),
    }).map(([name, has]) => [t(name), has])),
    hist: history.map((item) => [
      t((en && item.country) || item.countryAr || item.country || ""),
      t((en && item.position) || item.positionAr || item.position || ""),
      Number(item.durationYears) || 0,
    ] as const),
    price: cv.recruitmentPrice,
    salary: cv.monthlySalary,
    days: days(cv.musanedDurationDays),
    feat: cv.isFeatured ? 1 : 0,
    open: cv.status === "published" ? 1 : 0,
    t: Date.parse(cv.createdAt) || 0,
  };
}

/** A worker the office rents out. Her price is agreed by phone, so none is shown. */
function toRental(cv: SanedCv, lang: Lang) {
  return { ...toWorker(mapSanedCv(cv, []), lang), all: cv.skills.map((skill) => say(lang, skill)), about: cv.about ?? "" };
}

function toCountry(item: PublicPricingPackage, index: number, lang: Lang) {
  const meta = resolveNationality(item.code);
  return {
    c: item.code,
    id: meta.code === "other" ? item.id : meta.canonicalId,
    n: lang === "en" ? item.countryEn || item.countryAr : item.countryAr,
    ar: item.countryAr,
    en: item.countryEn,
    pm: amount(item.priceMuslim ?? item.price),
    pn: amount(item.priceNonMuslim ?? item.price),
    s: amount(item.salary),
    d: days(item.duration),
    sk: lang === "en" ? item.popularSkillEn || item.popularSkill : item.popularSkill,
    flag: meta.code !== "other" && meta.flagPath.startsWith("/") ? meta.flagPath : https(item.flag),
    f: index === 0 ? 1 : 0,
  };
}

/** The six countries and prices the classic design shows while the dashboard's price list is empty. */
const FALLBACK_SKILLS: Record<string, [ar: string, en: string]> = {
  PH: ["اللغة الإنجليزية ورعاية الأطفال", "English and childcare"],
  ET: ["سرعة الوصول وتكلفة اقتصادية", "Fast arrival, low cost"],
  KE: ["اللغة الإنجليزية والنشاط العالي", "English and high energy"],
  UG: ["التكلفة الاقتصادية وسرعة الإنجاز", "Low cost, quick process"],
  ID: ["الطبخ الخليجي والتنظيف الشامل", "Gulf cooking and full cleaning"],
  LK: ["الخبرة والهدوء ورعاية المسنين", "Experienced, calm, elderly care"],
};

function fallbackCountries(lang: Lang) {
  return DEFAULT_RECRUITMENT_COUNTRIES.filter((item) => item.code in FALLBACK_SKILLS).map((item, index) => {
    const meta = resolveNationality(item.code);
    return {
      c: item.code, id: meta.canonicalId, n: lang === "en" ? item.nameEn : item.nameAr, ar: item.nameAr, en: item.nameEn,
      pm: item.priceMuslim ?? item.defaultPrice, pn: item.priceNonMuslim ?? item.defaultPrice,
      s: item.defaultSalary, d: days(item.visaProcessingDays), sk: FALLBACK_SKILLS[item.code][lang === "en" ? 1 : 0],
      flag: meta.flagPath, f: index === 0 ? 1 : 0,
    };
  });
}

async function publishedWorkers() {
  const first = await getPublicWorkersAction({ status: "published", sortBy: "featured", limit: PAGE_SIZE, page: 1 });
  const pages = Math.min(first.totalPages, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
      getPublicWorkersAction({ status: "published", sortBy: "featured", limit: PAGE_SIZE, page: index + 2 })),
  );
  const cvs = [first, ...rest].flatMap((result) => result.workers);
  // Saned's list also carries workers held for another customer
  return { cvs, total: sanedLinked() ? cvs.filter((cv) => cv.status === "published").length : first.total };
}

export async function getContact() {
  const settings = (await getSystemSettingsAction().catch(() => null))?.settings;
  const phone = settings?.contactPhone?.trim() || "0163637171";
  const whatsapp = digits(settings?.socialWhatsapp || "") || "966532986666";
  const cr = settings?.commercialRegistration?.trim();
  return {
    settings,
    phone,
    whatsapp,
    whatsappLocal: whatsapp.startsWith("966") ? `0${whatsapp.slice(3)}` : whatsapp,
    email: settings?.contactEmail?.trim() || "info@kafaa-recruitment.com",
    license: settings?.musanedLicenseNumber?.trim() || "4027836",
    // the dashboard default is a placeholder, so keep the real registration until it is edited
    cr: cr && cr !== PLACEHOLDER_CR ? cr : "1131317540",
    // the seeded default misnames the street; the markup carries the address shown on Google Maps
    address: /^طريق زامل السليم/.test(settings?.officeAddress?.trim() ?? "") ? "" : settings?.officeAddress?.trim() || "",
    x: https(settings?.socialTwitter),
    instagram: https(settings?.socialInstagram),
    tiktok: https(settings?.socialTiktok),
    snapchat: https(settings?.socialSnapchat),
    hero: (settings?.heroBannerImages ?? []).map((url) => https(url)).filter(Boolean),
  };
}

export type Contact = Awaited<ReturnType<typeof getContact>>;

/** Everything the page script needs, read from the same actions the classic design uses. */
export async function getSiteData(contact: Contact, lang: Lang, workerId?: string) {
  const pick = (item: { nameAr: string; nameEn: string }) => (lang === "en" ? item.nameEn : item.nameAr);
  const linked = sanedLinked();
  const [packages, published, single, rentals, staff] = await Promise.all([
    getPublicPricingPackagesAction(),
    publishedWorkers(),
    // throws when Saned cannot be reached; the list below may still have her
    workerId ? getWorkerByIdAction(workerId).catch(() => undefined) : null,
    linked ? sanedCvs("rental") : [],
    getPublicSupportStaffAction().catch(() => []),
  ]);
  const cvs = published.cvs;
  const requested = single === undefined
    ? cvs.find((cv) => [cv.id, cv.referenceCode].includes(workerId ?? "")) ?? null
    : single;
  if (requested && !cvs.some((cv) => cv.id === requested.id)) cvs.push(requested);
  return {
    requested,
    data: {
      lang,
      countries: packages.length ? packages.map((item, index) => toCountry(item, index, lang)) : fallbackCountries(lang),
      workers: cvs.map((cv) => toWorker(cv, lang)),
      linked,
      rentals: rentals.map((cv) => toRental(cv, lang)),
      jobs: OTHER_PROFESSIONS.map((item) => ({ id: item.id, name: item.nameAr })),
      staff: staff.map((rep) => ({ name: rep.name, role: say(lang, rep.role), phone: rep.phone, shown: rep.displayPhone, wa: digits(rep.whatsapp) })),
      request: linked
        ? {
            nationality: REQUEST_NATIONALITIES.map((item) => [item.code, pick(item)]),
            profession: REQUEST_PROFESSIONS.map((item) => [item.id, pick(item)]),
            religion: REQUEST_RELIGIONS.map((item) => [item.id, pick(item)]),
            age: REQUEST_AGES.map((item) => [item, lang === "en" ? item.replace("40+", "40 or over").replace("-", " to ") : item === "40+" ? "40 فأكثر" : `من ${item.replace("-", " إلى ")}`]),
            experience: REQUEST_EXPERIENCE.map((item) => [item.id, pick(item)]),
            rentalPeriod: RENTAL_PERIODS.map((item) => [item.id, pick(item)]),
          }
        : null,
      total: published.total,
      titles: lang === "en" ? TITLES_EN : TITLES,
      settings: {
        phone: contact.phone,
        whatsapp: contact.whatsapp,
        whatsappLocal: contact.whatsappLocal,
        email: contact.email,
        license: contact.license,
        hero: contact.hero,
      },
    },
  };
}

export type SiteData = Awaited<ReturnType<typeof getSiteData>>["data"];
