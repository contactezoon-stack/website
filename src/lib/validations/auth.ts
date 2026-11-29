import { z } from "zod";

// ==========================================
// LOGIN SCHEMAS
// ==========================================

export const loginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صالح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 خانات على الأقل"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ==========================================
// AGENCY REGISTRATION SCHEMA
// ==========================================

export const agencyRegistrationSchema = z.object({
  agencyNameAr: z.string().min(3, "اسم المكتب باللغة العربية مطلوب"),
  agencyNameEn: z.string().min(3, "اسم المكتب باللغة الإنجليزية مطلوب"),
  countryCode: z.string().length(2, "كود الدولة المكون من حرفين (مثال: PH, ET)"),
  licenseNumber: z.string().min(3, "رقم الترخيص الخارجي مطلوب"),
  contactPerson: z.string().min(3, "اسم مسؤول التواصل مطلوب"),
  email: z.string().email("البريد الإلكتروني غير صالح"),
  phone: z.string().min(8, "رقم الهاتف الدولي مطلوب"),
  password: z.string().min(8, "كلمة المرور يجب أن تكون 8 خانات على الأقل"),
});

export type AgencyRegistrationInput = z.infer<typeof agencyRegistrationSchema>;
