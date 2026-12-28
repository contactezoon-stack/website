import type { WorkerCV } from "@/types/worker";
import type { PublicPricingPackage } from "@/types/country";
import { getPublicPricingPackagesAction } from "@/lib/actions/countries";
import { getPublicWorkersAction, getWorkerByIdAction } from "@/lib/actions/workers";
import { getSystemSettingsAction } from "@/lib/actions/settings";
import { resolveNationality } from "@/lib/utils/nationality";
import { TITLES } from "./meta";

const JOBS: Record<string, string> = {
  domestic_worker: "عاملة منزلية",
  nanny: "مربية أطفال",
  cook: "طباخة منزلية",
  elderly_care: "رعاية كبار سن",
};
const MARITAL = { single: "عزباء", married: "متزوجة", divorced: "مطلقة", widowed: "أرملة" } as const;
const PLACEHOLDER_CR = "1010000000";
const PAGE_SIZE = 100;
const MAX_PAGES = 5;

const digits = (value: string) => value.replace(/\D/g, "");
const amount = (value: string | number) => Number(String(value).replace(/[^\d.]/g, "")) || 0;
const days = (value?: string) => (value ?? "").replace(/[^\d–-]/g, "").replace("-", "–");
const https = (value?: string | null) => (value && /^(https:\/\/|\/(?!\/))/.test(value) ? value : "");

/** Only these CV fields reach the browser; passport and agency data never do. */
function toWorker(cv: WorkerCV) {
  const country = resolveNationality(cv.nationality || cv.nationalityEn);
  const history = cv.workExperience ?? [];
  return {
    id: cv.id,
    code: cv.referenceCode,
    nm: cv.fullNameAr,
    en_: cv.fullNameEn ?? "",
    c: country.code === "other" ? cv.nationality : country.code.toUpperCase(),
    nat: cv.nationalityAr,
    flag: country.code !== "other" && country.flagPath.startsWith("/") ? country.flagPath : https(cv.flag),
    photo: https(cv.personalPhotoUrl),
    full: https(cv.standingPhotoUrl),
    video: https(cv.videoUrl),
    age: cv.age,
    exp: history.length ? 1 : 0,
    yrs: history.reduce((sum, item) => sum + (Number(item.durationYears) || 0), 0),
    rel: cv.religion === "muslim" ? "مسلمة" : "غير مسلمة",
    mar: MARITAL[cv.maritalStatus] ?? "—",
    kids: cv.numberOfKids ?? 0,
    job: JOBS[cv.profession] ?? JOBS.domestic_worker,
    jobT: JOBS[cv.professionAr] ?? cv.professionAr,
    edu: cv.educationLevelAr,
    city: cv.cityOfOriginAr,
    h: cv.heightCm ?? 0,
    wt: cv.weightKg ?? 0,
    ar: cv.arabicLevel ?? "none",
    en: cv.englishLevel ?? "none",
    sk: {
      "تنظيف": cv.skills.cleaning ? 1 : 0,
      "غسيل وكي": cv.skills.washingIroning ? 1 : 0,
      "رعاية أطفال": cv.skills.childCare ? 1 : 0,
      "طبخ": cv.skills.cooking ? 1 : 0,
      "رعاية رضّع": cv.skills.infantsCare ? 1 : 0,
      "رعاية كبار سن": cv.skills.elderlyCare ? 1 : 0,
      ...(cv.skills.specialNeedsCare ? { "احتياجات خاصة": 1 } : {}),
    },
    hist: history.map((item) => [
      item.countryAr || item.country || "",
      item.positionAr || item.position || "",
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

function toCountry(item: PublicPricingPackage, index: number) {
  const meta = resolveNationality(item.code);
  return {
    c: item.code,
    id: meta.code === "other" ? item.id : meta.canonicalId,
    n: item.countryAr,
    en: item.countryEn,
    pm: amount(item.priceMuslim ?? item.price),
    pn: amount(item.priceNonMuslim ?? item.price),
    s: amount(item.salary),
    d: days(item.duration),
    sk: item.popularSkill,
    flag: meta.code !== "other" && meta.flagPath.startsWith("/") ? meta.flagPath : https(item.flag),
    f: index === 0 ? 1 : 0,
  };
}

async function publishedWorkers() {
  const first = await getPublicWorkersAction({ status: "published", sortBy: "featured", limit: PAGE_SIZE, page: 1 });
  const pages = Math.min(first.totalPages, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
      getPublicWorkersAction({ status: "published", sortBy: "featured", limit: PAGE_SIZE, page: index + 2 })),
  );
  return { cvs: [first, ...rest].flatMap((result) => result.workers), total: first.total };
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
    address: settings?.officeAddress?.trim() || "",
    x: https(settings?.socialTwitter),
    instagram: https(settings?.socialInstagram),
    tiktok: https(settings?.socialTiktok),
    snapchat: https(settings?.socialSnapchat),
    hero: (settings?.heroBannerImages ?? []).map((url) => https(url)).filter(Boolean),
  };
}

export type Contact = Awaited<ReturnType<typeof getContact>>;

/** Everything the page script needs, read from the same actions the classic design uses. */
export async function getSiteData(contact: Contact, workerId?: string) {
  const [packages, published, requested] = await Promise.all([
    getPublicPricingPackagesAction(),
    publishedWorkers(),
    workerId ? getWorkerByIdAction(workerId) : null,
  ]);
  const cvs = published.cvs;
  if (requested && !cvs.some((cv) => cv.id === requested.id)) cvs.push(requested);
  return {
    requested,
    data: {
      countries: packages.map(toCountry),
      workers: cvs.map(toWorker),
      total: published.total,
      titles: TITLES,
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
