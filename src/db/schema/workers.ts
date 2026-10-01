import { 
  pgTable, 
  text, 
  timestamp, 
  boolean, 
  integer, 
  numeric, 
  jsonb, 
  uuid, 
  index, 
  varchar,
  date,
  check
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { agencies } from "./agencies";
import { users } from "./auth";
import { cvStatusEnum, maritalStatusEnum, languageLevelEnum } from "./enums";

// ==========================================
// WORKER CVS (السير الذاتية - مصدر وحيد لبيانات وجواز وهوية العاملة)
// ==========================================

export const workerCvs = pgTable("worker_cvs", {
  id: uuid("id").defaultRandom().primaryKey(),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "restrict" }).notNull(),
  uploadedByUserId: text("uploaded_by_user_id").references(() => users.id, { onDelete: "set null" }),
  
  // المعرف الداخلي وحالة السيرة
  referenceCode: varchar("reference_code", { length: 50 }).notNull().unique(), // e.g. KFR-PH-7185
  status: cvStatusEnum("status").default("pending_admin_review").notNull(),

  // البيانات الشخصية (المصدر الوحيد - لا تكرار في جداول أخرى)
  fullNameAr: varchar("full_name_ar", { length: 255 }),
  fullNameEn: varchar("full_name_en", { length: 255 }).notNull(),
  passportNumber: varchar("passport_number", { length: 50 }).notNull().unique(), // رقم الجواز فريد يمنع تكرار العاملة
  workerNationalId: varchar("worker_national_id", { length: 50 }),               // رقم الهوية أو الحدود
  dateOfBirth: date("date_of_birth"),
  age: integer("age").notNull(),
  cityOfOrigin: varchar("city_of_origin", { length: 100 }),
  nationality: varchar("nationality", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 20 }).default("female").notNull(),
  religion: varchar("religion", { length: 50 }).notNull(),
  maritalStatus: maritalStatusEnum("marital_status").notNull(),
  numberOfKids: integer("number_of_kids").default(0).notNull(),
  heightCm: integer("height_cm"),
  weightKg: integer("weight_kg"),
  educationLevel: varchar("education_level", { length: 100 }),

  // الوسائط الأربعة في Cloudflare R2 (المصدر الوحيد للصور والفيديو)
  personalPhotoUrl: text("personal_photo_url").notNull(),   // صورة الوجه (الوحيدة الإلزامية)
  standingPhotoUrl: text("standing_photo_url"),             // صورة الوقوف (اختياري)
  passportPhotoUrl: text("passport_photo_url"),             // صورة الجواز (اختياري)
  videoUrl: text("video_url"),                              // فيديو المهارات (اختياري)
  generatedCvPdfUrl: text("generated_cv_pdf_url"),          // ملف السيرة الذاتية PDF المعتمد

  // مستويات اللغات
  arabicLevel: languageLevelEnum("arabic_level").default("none").notNull(),
  englishLevel: languageLevelEnum("english_level").default("basic").notNull(),

  // مصفوفة المهارات (Boolean Flags)
  skillChildCare: boolean("skill_child_care").default(false).notNull(),
  skillElderlyCare: boolean("skill_elderly_care").default(false).notNull(),
  skillCooking: boolean("skill_cooking").default(false).notNull(),
  skillDesireToLearnCooking: boolean("skill_desire_to_learn_cooking").default(true).notNull(),
  skillCleaning: boolean("skill_cleaning").default(true).notNull(),
  skillWashingIroning: boolean("skill_washing_ironing").default(true).notNull(),
  skillInfantsCare: boolean("skill_infants_care").default(false).notNull(),
  skillSpecialNeedsCare: boolean("skill_special_needs_care").default(false).notNull(),

  // الخبرات العملية السابقة (JSONB منظم)
  workExperience: jsonb("work_experience").$type<Array<{
    country: string;
    position: string;
    durationYears: number;
    notes?: string;
  }>>().default([]).notNull(),

  // تحكم وإسناد الأدمن
  profession: varchar("profession", { length: 100 }), // عاملة منزلية, طباخة, مربية...
  recruitmentPrice: numeric("recruitment_price", { precision: 10, scale: 2 }), // سعر الاستقدام الإجمالي
  monthlySalary: numeric("monthly_salary", { precision: 10, scale: 2 }).default("1500.00").notNull(),
  adminNotes: text("admin_notes"),
  reviewedByUserId: text("reviewed_by_user_id").references(() => users.id, { onDelete: "set null" }),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  publishedAt: timestamp("published_at", { withTimezone: true }),

  isFeatured: boolean("is_featured").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("worker_cvs_status_idx").on(table.status),
  index("worker_cvs_nationality_idx").on(table.nationality),
  index("worker_cvs_passport_idx").on(table.passportNumber),
  index("worker_cvs_agency_idx").on(table.agencyId),
  // فهارس الفلترة اللحظية فائقة السرعة للكتالوج
  index("worker_catalog_filter_idx").on(
    table.status,
    table.nationality,
    table.religion,
    table.age
  ),
  // شرط صارم: عمر العاملة بين 21 و 55 سنة وفق متطلبات وزارة الموارد البشرية
  check("worker_age_range_check", sql`${table.age} >= 21 AND ${table.age} <= 55`)
]);
