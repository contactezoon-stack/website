import { z } from "zod";

// ==========================================
// EXCEL OPERATIONS UPDATE SCHEMA (COLUMNS A - V)
// ==========================================

export const updateOperationalContractSchema = z.object({
  contractId: z.string().uuid("معرف العقد غير صالح"),

  // العمود J: رقم عقد مساند ورقم التوسط
  intermediaryNumber: z.string().max(50).optional().or(z.literal("")),
  musanedContractNumber: z.string().max(50).optional().or(z.literal("")),

  // العمود O: الفحص الطبي (6 حالات محددة)
  medicalStatus: z.enum([
    "no_gcc",
    "need_payment",
    "new",
    "under_view",
    "fit",
    "unfit"
  ]).optional(),

  // العمود P: حالة التدريب الديناميكية
  dynamicTrainingStatusId: z.string().uuid().optional().nullable(),

  // العمود Q: الوكالة / التفويض
  wekalaStatus: z.enum(["need_wekala", "wekala_done"]).optional().nullable(),
  wekalaNumber: z.string().max(50).optional().or(z.literal("")),

  // العمود R: ختم التأشيرة
  visaStampingStatus: z.enum(["pending", "visa_stamped", "visa_rejected"]).optional().nullable(),
  visaStampedDate: z.string().optional().or(z.literal("")),

  // الأعمدة S, T, U, V: بيانات السفر والرحلة والوصول
  flightDate: z.string().optional().or(z.literal("")),
  flightTime: z.string().optional().or(z.literal("")),
  arrivalAirport: z.string().max(100).optional().or(z.literal("")),
  ticketNumber: z.string().max(50).optional().or(z.literal("")),

  // ملاحظات داخلية
  notes: z.string().optional().or(z.literal("")),
});

export type UpdateOperationalContractInput = z.infer<typeof updateOperationalContractSchema>;

// ==========================================
// DYNAMIC TRAINING STATUS MANAGEMENT
// ==========================================

export const createTrainingStatusSchema = z.object({
  agencyId: z.string().uuid().optional().nullable(),
  countryCode: z.string().length(2, "كود الدولة يتكون من حرفين (مثال: PH, ET)"),
  nameAr: z.string().min(2, "الاسم بالعربية مطلوب"),
  nameEn: z.string().min(2, "الاسم بالإنجليزية مطلوب"),
  orderIndex: z.coerce.number().int().default(0),
});

export type CreateTrainingStatusInput = z.infer<typeof createTrainingStatusSchema>;
