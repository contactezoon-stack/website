import { z } from "zod";
import { normalizeDigits } from "@/lib/utils/digits";

export { normalizeDigits };

const optionalNormalizedString = () =>
  z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((val) => (val ? normalizeDigits(val) : ""));

// ==========================================
// CLIENT BOOKING SCHEMA (GUEST CHECKOUT)
// ==========================================

export const clientBookingSchema = z.object({
  workerCvId: z.string().uuid("معرف العاملة غير صالح"),
  
  fullName: z
    .string()
    .min(3, "يجب إدخال الاسم الثلاثي على الأقل")
    .max(150, "الاسم طويل جداً"),

  // رقم الهوية الوطنية أو الإقامة (10 أرقام تبدأ بـ 1 أو 2)
  nationalId: z
    .string()
    .transform((val) => normalizeDigits(val))
    .pipe(
      z.string().regex(/^[12]\d{9}$/, "رقم الهوية الوطنية أو الإقامة يجب أن يتكون من 10 أرقام ويبدأ بـ 1 أو 2")
    ),

  // تاريخ الميلاد بالهجري (اختياري للتحقق من مساند، مثال: 1405/06/15)
  hijriBirthDate: optionalNormalizedString().refine(
    (val) => !val || /^1[34]\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|30)$/.test(val),
    "تاريخ الميلاد الهجري يجب أن يكون بالصيغة YYYY/MM/DD (مثال: 1405/06/15)"
  ),

  // رقم الجوال الأساسي (سعودي أو دولي مع رمز الدولة)
  primaryPhone: z
    .string()
    .transform((val) => normalizeDigits(val))
    .pipe(
      z.string().refine((val) => {
        const clean = val.replace(/\D/g, "");
        return clean.length >= 8 && clean.length <= 15;
      }, "رقم الجوال يجب أن يكون رقماً صحيحاً (بين 8 إلى 15 رقماً)")
    ),

  // رقم جوال إضافي اختياري
  secondaryPhone: optionalNormalizedString().refine((val) => {
    if (!val) return true;
    const clean = val.replace(/\D/g, "");
    return clean.length >= 8 && clean.length <= 15;
  }, "رقم الجوال الإضافي يجب أن يكون رقماً صحيحاً"),

  // البريد الإلكتروني (اختياري)
  email: z.string().email("البريد الإلكتروني غير صالح").optional().or(z.literal("")),

  // رقم التأشيرة (10 أرقام مساند)
  visaNumber: z
    .string()
    .transform((val) => normalizeDigits(val))
    .pipe(
      z.string().regex(/^\d{10}$/, "رقم التأشيرة يجب أن يتكون من 10 أرقام مساند")
    ),

  // مدينة الوصول
  arrivalCity: z.string().min(2, "يرجى تحديد مدينة الوصول (مثال: الرياض، القصيم، جدة)"),

  // ملاحظات العميل
  notes: z.string().max(500, "الملاحظة يجب ألا تتجاوز 500 حرف").optional().or(z.literal("")),
});

export type ClientBookingInput = z.infer<typeof clientBookingSchema>;

// ==========================================
// TRACKING ORDER SCHEMA
// ==========================================

export const trackingQuerySchema = z.object({
  query: z
    .string()
    .min(5, "يرجى إدخال رقم الهوية (10 أرقام) أو كود الطلب")
    .trim(),
});

export type TrackingQueryInput = z.infer<typeof trackingQuerySchema>;

// ==========================================
// FAST PUBLIC BOOKING MODAL SCHEMA
// ==========================================

export const publicBookingSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(3, "الاسم يجب ألا يقل عن 3 أحرف")
    .refine((val) => !/^\d+$/.test(val), "اسم العميل يجب أن يحتوي على أحرف وليس أرقام فقط"),
  clientPhone: z
    .string()
    .transform((val) => normalizeDigits(val))
    .pipe(
      z.string().refine((val) => {
        const clean = val.replace(/\D/g, "");
        return clean.length >= 8 && clean.length <= 15;
      }, "رقم الجوال يجب أن يتكون من 8 إلى 15 رقماً صحيحاً")
    ),
  secondaryPhone: optionalNormalizedString().refine((val) => {
    if (!val) return true;
    const clean = val.replace(/\D/g, "");
    return clean.length >= 8 && clean.length <= 15;
  }, "رقم الجوال الإضافي يجب أن يتكون من 8 إلى 15 رقماً"),
  clientIdNumber: optionalNormalizedString().refine((val) => {
    if (!val) return true;
    return /^[12]\d{9}$/.test(val);
  }, "رقم الهوية / الإقامة يجب أن يتكون من 10 أرقام ويبدأ بـ 1 للمواطن أو 2 للمقيم (أرقام فقط)"),
  hijriBirthDate: optionalNormalizedString(),
  visaNumber: optionalNormalizedString().refine((val) => {
    if (!val) return true;
    return /^19\d{8}$/.test(val);
  }, "رقم التأشيرة يجب أن يتكون من 10 أرقام مساند ويبدأ بـ 19 (مثال: 1901234567)"),
  clientCity: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),
  workerCvId: z.string().min(1, "معرف العاملة مطلوب"),
  /** The customer agreed that the office uses these to contact them. Needed when the site is linked with Saned. */
  consent: z.boolean().optional(),
  notes: z.string().optional().or(z.literal("")),
});

export type CreateBookingPublicInput = z.infer<typeof publicBookingSchema>;

