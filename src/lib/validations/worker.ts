import { z } from "zod";

// ==========================================
// WORKER CONSTANTS & ENUMS
// ==========================================

export const NATIONALITIES = [
  { code: "PH", labelAr: "الفلبين", labelEn: "Philippines" },
  { code: "ID", labelAr: "إندونيسيا", labelEn: "Indonesia" },
  { code: "ET", labelAr: "إثيوبيا", labelEn: "Ethiopia" },
  { code: "KE", labelAr: "كينيا", labelEn: "Kenya" },
  { code: "UG", labelAr: "أوغندا", labelEn: "Uganda" },
  { code: "BI", labelAr: "بوروندي", labelEn: "Burundi" },
  { code: "LK", labelAr: "سريلانكا", labelEn: "Sri Lanka" },
] as const;

export const MARITAL_STATUSES = ["single", "married", "divorced", "widowed"] as const;
export const LANGUAGE_LEVELS = ["none", "basic", "good", "fluent"] as const;
export const PROFESSIONS = [
  "عاملة منزلية",
  "طباخة منزلية",
  "مربية أطفال",
  "سائق خاص",
  "ممرضة منزلية / رعاية كبار سن"
] as const;

// ==========================================
// WORK EXPERIENCE SUB-SCHEMA
// ==========================================

export const workExperienceItemSchema = z.object({
  country: z.string().min(2, "اسم الدولة مطلوب"),
  position: z.string().min(2, "المسمى الوظيفي مطلوب"),
  durationYears: z.coerce.number().min(0.5, "المدة يجب ألا تقل عن نصف سنة").max(30, "المدة غير منطقية"),
  notes: z.string().optional(),
});

export type WorkExperienceItem = z.infer<typeof workExperienceItemSchema>;

// ==========================================
// WORKER CV SUBMISSION SCHEMA (بوابة المكاتب الخارجية)
// ==========================================

export const workerCvSchema = z.object({
  // 1. البيانات الشخصية
  fullNameAr: z.string().optional(),
  fullNameEn: z.string().min(3, "يجب إدخال الاسم الكامل باللغة الإنجليزية كما في الجواز"),
  passportNumber: z
    .string()
    .min(6, "رقم الجواز يجب أن يكون 6 خانات على الأقل")
    .max(15, "رقم الجواز يجب ألا يتجاوز 15 خانة")
    .regex(/^[A-Z0-9]+$/i, "رقم الجواز يجب أن يحتوي على أحرف وأرقام إنجليزية فقط"),
  workerNationalId: z.string().max(30, "رقم الهوية غير صالح").optional().or(z.literal("")),
  dateOfBirth: z.string().optional(),
  // التحقق الصارم من العمر 21 - 55 وفق اشتراطات مساند ووزارة الموارد البشرية
  age: z.coerce
    .number()
    .int("العمر يجب أن يكون رقماً صحيحاً")
    .min(21, "عمر العاملة يجب ألا يقل عن 21 سنة وفق اشتراطات مساند")
    .max(55, "عمر العاملة يجب ألا يتجاوز 55 سنة وفق اشتراطات مساند"),
  
  cityOfOrigin: z.string().max(100).optional().or(z.literal("")),
  nationality: z.string().min(2, "يرجى اختيار جنسية العاملة"),
  gender: z.enum(["female", "male"]).default("female"),
  religion: z.string().min(2, "يرجى تحديد ديانة العاملة (مسلمة / غير مسلمة)"),
  maritalStatus: z.enum(MARITAL_STATUSES),
  numberOfKids: z.coerce.number().int().min(0).default(0),
  heightCm: z.coerce.number().min(120).max(210).optional().nullable(),
  weightKg: z.coerce.number().min(35).max(160).optional().nullable(),
  educationLevel: z.string().max(100).optional().or(z.literal("")),

  // 2. الوسائط الأربعة المرفوعة على Cloudflare R2
  personalPhotoUrl: z.string().url("رابط صورة الوجه المقربة غير صالح"),
  standingPhotoUrl: z.string().url("رابط صورة الوقوف بالطول الكامل غير صالح"),
  passportPhotoUrl: z.string().url("رابط صورة جواز السفر غير صالح"),
  videoUrl: z.string().url("رابط فيديو المهارات غير صالح").optional().or(z.literal("")),

  // 3. مستويات اللغات والمهارات
  arabicLevel: z.enum(LANGUAGE_LEVELS).default("none"),
  englishLevel: z.enum(LANGUAGE_LEVELS).default("basic"),

  skillCleaning: z.boolean().default(true),
  skillWashingIroning: z.boolean().default(true),
  skillCooking: z.boolean().default(false),
  skillDesireToLearnCooking: z.boolean().default(true),
  skillChildCare: z.boolean().default(false),
  skillInfantsCare: z.boolean().default(false),
  skillElderlyCare: z.boolean().default(false),
  skillSpecialNeedsCare: z.boolean().default(false),

  // 4. الخبرات العملية السابقة
  workExperience: z.array(workExperienceItemSchema).default([]),

  // 5. الحقول الإدارية والمالية
  profession: z.string().default("عاملة منزلية"),
  monthlySalary: z.string().default("1500.00"),
});

export type WorkerCvInput = z.infer<typeof workerCvSchema>;

// ==========================================
// ADMIN PRICING & REVIEW SCHEMA
// ==========================================

export const adminCvReviewSchema = z.object({
  workerCvId: z.string().uuid("معرف السيرة الذاتية غير صالح"),
  status: z.enum(["approved_ready", "published", "rejected", "archived"]),
  recruitmentPrice: z.coerce
    .number()
    .min(1000, "سعر الاستقدام يجب ألا يقل عن 1000 ر.س"),
  monthlySalary: z.coerce
    .number()
    .min(800, "الراتب الشهري يجب ألا يقل عن 800 ر.س"),
  profession: z.string().min(2, "المهنة مطلوبة"),
  adminNotes: z.string().optional(),
  isFeatured: z.boolean().default(false),
});

export type AdminCvReviewInput = z.infer<typeof adminCvReviewSchema>;
