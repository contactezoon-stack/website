import { z } from "zod";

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
    .regex(/^[12]\d{9}$/, "رقم الهوية الوطنية أو الإقامة يجب أن يتكون من 10 أرقام ويبدأ بـ 1 أو 2"),

  // تاريخ الميلاد بالهجري (اختياري للتحقق من مساند، مثال: 1405/06/15)
  hijriBirthDate: z
    .string()
    .regex(/^1[34]\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|30)$/, "تاريخ الميلاد الهجري يجب أن يكون بالصيغة YYYY/MM/DD (مثال: 1405/06/15)")
    .optional()
    .or(z.literal("")),

  // رقم الجوال الأساسي (يبدأ بـ 05 أو 5 ومكون من 10 أرقام)
  primaryPhone: z
    .string()
    .refine((val) => {
      let clean = val.replace(/\s+/g, "").replace(/^[+]/, "");
      if (clean.startsWith("966")) clean = "0" + clean.slice(3);
      if (clean.startsWith("5") && clean.length === 9) clean = "0" + clean;
      return /^05\d{8}$/.test(clean);
    }, "رقم الجوال يجب أن يكون رقم سعودي صحيح يبدأ بـ 05 (10 أرقام)"),

  // رقم جوال إضافي اختياري
  secondaryPhone: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((val) => {
      if (!val) return true;
      let clean = val.replace(/\s+/g, "").replace(/^[+]/, "");
      if (clean.startsWith("966")) clean = "0" + clean.slice(3);
      if (clean.startsWith("5") && clean.length === 9) clean = "0" + clean;
      return /^05\d{8}$/.test(clean);
    }, "رقم الجوال الإضافي يجب أن يبدأ بـ 05"),

  // البريد الإلكتروني (اختياري)
  email: z.string().email("البريد الإلكتروني غير صالح").optional().or(z.literal("")),

  // رقم التأشيرة (10 أرقام مساند)
  visaNumber: z
    .string()
    .regex(/^\d{10}$/, "رقم التأشيرة يجب أن يتكون من 10 أرقام مساند"),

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
    .trim()
    .regex(/^05\d{8}$/, "رقم الجوال يجب أن يتكون من 10 أرقام ويبدأ بـ 05 (أرقام فقط بدون أحرف أو مسافات)"),
  secondaryPhone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => {
      if (!val) return true;
      return /^05\d{8}$/.test(val);
    }, "رقم الجوال الإضافي يجب أن يبدأ بـ 05 ويتكون من 10 أرقام"),
  clientIdNumber: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => {
      if (!val) return true;
      return /^[12]\d{9}$/.test(val);
    }, "رقم الهوية / الإقامة يجب أن يتكون من 10 أرقام ويبدأ بـ 1 للمواطن أو 2 للمقيم (أرقام فقط)"),
  hijriBirthDate: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),
  visaNumber: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => {
      if (!val) return true;
      return /^19\d{8}$/.test(val);
    }, "رقم التأشيرة يجب أن يتكون من 10 أرقام مساند ويبدأ بـ 19 (مثال: 1901234567)"),
  clientCity: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),
  workerCvId: z.string().min(1, "معرف العاملة مطلوب"),
  notes: z.string().optional().or(z.literal("")),
});

export type CreateBookingPublicInput = z.infer<typeof publicBookingSchema>;

