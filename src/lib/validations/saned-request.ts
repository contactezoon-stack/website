import { z } from "zod";
import { NATIONALITIES_LIST, PROFESSIONS_LIST } from "@/data/workers-data";
import { normalizeDigits } from "@/lib/utils/digits";
import { resolveNationality } from "@/lib/utils/nationality";
import { OTHER_PROFESSIONS } from "@/lib/utils/profession";
import { saudiMobile } from "@/lib/saned/map";

// What the customer sends without choosing one of the recruitment CVs: a special request, or a rental.

export const REQUEST_NATIONALITIES = NATIONALITIES_LIST.filter((n) => n.id !== "all").map((n) => ({ code: resolveNationality(n.id).code.toUpperCase(), nameAr: n.nameAr, nameEn: n.nameEn }));
export const REQUEST_PROFESSIONS = [...PROFESSIONS_LIST.filter((p) => p.id !== "all"), ...OTHER_PROFESSIONS].map((p) => ({ id: p.id as string, nameAr: p.nameAr, nameEn: p.nameEn }));
export const REQUEST_RELIGIONS = [
  { id: "muslim", nameAr: "الإسلام", nameEn: "Muslim" },
  { id: "non_muslim", nameAr: "غير الإسلام", nameEn: "Non-Muslim" },
];
export const REQUEST_EXPERIENCE = [
  { id: "experienced", nameAr: "لديها خبرة سابقة", nameEn: "With experience" },
  { id: "new", nameAr: "بدون خبرة", nameEn: "Without experience" },
];
export const REQUEST_AGES = ["21-29", "30-39", "40+"];
export const RENTAL_PERIODS = [
  { id: "monthly", nameAr: "شهر", nameEn: "Months" },
  { id: "daily", nameAr: "يوم", nameEn: "Days" },
  { id: "hourly", nameAr: "ساعة", nameEn: "Hours" },
];

const oneOf = (ids: string[]) =>
  z
    .string()
    .nullish()
    .transform((v) => (v && ids.includes(v) ? v : null));

export const sanedRequestSchema = z
  .object({
    type: z.enum(["recruitment", "rental"]),
    /** One of the rental workers; empty in a special request. */
    cvCode: z.string().regex(/^[A-Za-z0-9]{4,12}$/).nullish(),
    nationality: oneOf(REQUEST_NATIONALITIES.map((n) => n.code)),
    profession: oneOf(REQUEST_PROFESSIONS.map((p) => p.id)),
    religion: oneOf(REQUEST_RELIGIONS.map((r) => r.id)),
    age: oneOf(REQUEST_AGES),
    experience: oneOf(REQUEST_EXPERIENCE.map((e) => e.id)),
    rentalStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "اختر تاريخاً صحيحاً").or(z.literal("")).nullish(),
    rentalPeriod: oneOf(RENTAL_PERIODS.map((p) => p.id)),
    rentalQuantity: z
      .string()
      .nullish()
      .transform((v) => (v?.trim() ? Number(normalizeDigits(v)) : null))
      .pipe(z.number("اكتب المدة رقماً").int("اكتب المدة رقماً صحيحاً").min(1, "اكتب المدة رقماً").max(1000, "المدة أطول من المسموح").nullable()),
    name: z.string().trim().min(3, "الاسم يجب ألا يقل عن 3 أحرف").max(80, "الاسم أطول من المسموح").refine((v) => !/^\d+$/.test(v), "اكتب اسمك بالأحرف"),
    phone: z
      .string()
      .transform((v) => saudiMobile(normalizeDigits(v)))
      .refine((v): v is string => v !== null, "رقم الجوال 10 أرقام يبدأ بـ 05"),
    city: z.string().trim().max(60, "اسم المدينة أطول من المسموح").nullish(),
    notes: z.string().trim().max(700, "الملاحظات أطول من المسموح").nullish(),
    consent: z.literal(true, "يرجى الموافقة على استخدام بياناتك للتواصل معك"),
  })
  .refine((d) => d.type !== "recruitment" || !d.cvCode, "اختر العاملة من صفحة السير الذاتية")
  .refine((d) => d.cvCode || d.nationality || d.profession || d.religion || d.age || d.experience || d.notes, "اختر مواصفة واحدة على الأقل أو اكتب طلبك");

export type SanedRequestInput = z.input<typeof sanedRequestSchema>;
export type SanedRequestData = z.output<typeof sanedRequestSchema>;

/** What Saned has no field for goes in the message, under a heading staff see at once. */
export function requestMessage(d: Pick<SanedRequestData, "cvCode" | "religion" | "age" | "experience" | "notes">): string | null {
  const name = (list: { id: string; nameAr: string }[], id: string | null) => list.find((x) => x.id === id)?.nameAr;
  return (
    [
      !d.cvCode && "طلب خاص من الموقع",
      d.religion && `الديانة: ${name(REQUEST_RELIGIONS, d.religion)}`,
      d.age && `العمر: ${d.age === "40+" ? "40 فأكثر" : `من ${d.age.replace("-", " إلى ")}`}`,
      d.experience && `الخبرة: ${name(REQUEST_EXPERIENCE, d.experience)}`,
      d.notes,
    ]
      .filter(Boolean)
      .join("\n") || null
  );
}
