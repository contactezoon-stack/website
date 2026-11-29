# Database Schema Specification (Neon DB + Drizzle ORM)

> **Engine:** PostgreSQL 16+ (Serverless Neon DB)  
> **ORM:** Drizzle ORM with TypeScript  
> **Auth Engine:** Better-Auth (with multi-role RBAC)  
> **Strict Business Scope:** Pure Domestic Recruitment (استقدام فقط) — No rentals, no installments, no transfer of service (تنازل).

---

## 1. Architectural ER Diagram

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : has
    USERS ||--o{ ACCOUNTS : has
    USERS ||--o{ BOOKING_REQUESTS : creates
    USERS ||--o{ WORKER_CVS : "uploaded by / reviewed by"
    AGENCIES ||--o{ USERS : employs
    AGENCIES ||--o{ WORKER_CVS : provides
    WORKER_CVS ||--o{ BOOKING_REQUESTS : reserved_in
    BOOKING_REQUESTS ||--o{ ORDER_TRACKING_EVENTS : tracks
    CAMPAIGN_LANDING_PAGES ||--o{ WORKER_CVS : features
    USERS ||--o{ SYSTEM_AUDIT_LOGS : performs
```

---

## 2. Core User Roles & Permissions Matrix

| Role | Database Identifier | Description & Access Rights |
| :--- | :--- | :--- |
| **Client** | `client` | Public/Registered user. Browses published CVs, submits booking requests, tracks order status via National ID/Tracking Code. |
| **Employee** | `employee` | Company staff. Manages assigned bookings, contacts clients, updates tracking milestones, writes internal CRM notes. |
| **Agency** | `external_agency` | Overseas recruitment office. Uploads maid CVs, personal photos, standing photos, passport scans, interview videos, and raw bio-data. |
| **Admin** | `admin` | System superuser. Reviews raw CVs, assigns profession, prices, nationality, religion, publishes to public catalog, manages landing pages, Google integrations, and staff. |

---

## 3. Complete Drizzle ORM Schema Implementation (`schema.ts`)

```typescript
import { 
  pgTable, 
  text, 
  timestamp, 
  boolean, 
  integer, 
  numeric, 
  pgEnum, 
  jsonb, 
  uuid, 
  index, 
  varchar 
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ==========================================
// 1. ENUMS
// ==========================================

export const userRoleEnum = pgEnum("user_role", [
  "client",
  "employee",
  "external_agency",
  "admin"
]);

export const maritalStatusEnum = pgEnum("marital_status", [
  "single",
  "married",
  "divorced",
  "widowed"
]);

export const languageLevelEnum = pgEnum("language_level", [
  "none",
  "basic",
  "good",
  "fluent"
]);

export const cvStatusEnum = pgEnum("cv_status", [
  "draft",                   // Agency drafted but not submitted
  "pending_admin_review",    // Uploaded by agency, awaiting admin pricing & approval
  "approved_ready",          // Admin approved and priced, ready to be published
  "published",               // Live on public catalog
  "reserved",                // Temporarily held / booked by client
  "contracted",              // Musaned contract finalized
  "archived",                // Deprecated or removed from catalog
  "rejected"                 // Rejected by admin with feedback
]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "unassigned_new",          // New request in shared pool, waiting for employee claim
  "claimed",                 // Claimed by an employee, contacting in progress
  "contacted",               // Staff reached out to customer via WhatsApp/Call
  "musaned_contract_issued", // Contract prepared on Musaned
  "visa_issued",             // Visa processing completed
  "medical_cleared",         // Medical fitness test verified
  "flight_booked",           // Flight ticket and arrival date confirmed
  "arrived",                 // Worker landed in KSA
  "delivered",               // Delivered to sponsor
  "cancelled"                // Request cancelled
]);

export const trackingStageEnum = pgEnum("tracking_stage", [
  "musaned_contract",
  "visa_issuance",
  "medical_check",
  "flight_booking",
  "delivery"
]);

// Excel Operational Board Enums (Columns O, Q, R)
export const medicalStatusEnum = pgEnum("medical_status", [
  "no_gcc",        // 1- No gcc ما في موعد
  "need_payment",   // 2- Need payment حجز موعد بانتظار الدفع
  "new",           // 3- New الموعد موجود بانتظار الفحص
  "under_view",     // 4- Under view تحت الفحص
  "fit",           // 5- Fit لائق
  "unfit"          // 6- No fit غير لائق
]);

export const wekalaStatusEnum = pgEnum("wekala_status", [
  "need_wekala",   // المكتب يطلب وكالة
  "wekala_done"    // تم إنجاز الوكالة بواسطة الأدمن
]);

export const visaStampingStatusEnum = pgEnum("visa_stamping_status", [
  "pending",       // قيد الإجراء
  "visa_stamped",  // تم ختم التأشيرة
  "visa_rejected"  // تم الرفض
]);

// ==========================================
// 2. BETTER-AUTH CORE TABLES
// ==========================================

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  role: userRoleEnum("role").default("client").notNull(),
  phone: varchar("phone", { length: 20 }),
  nationalId: varchar("national_id", { length: 20 }),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "set null" }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("users_email_idx").on(table.email),
  index("users_role_idx").on(table.role),
  index("users_phone_idx").on(table.phone)
]);

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 3. OVERSEAS RECRUITMENT AGENCIES
// ==========================================

export const agencies = pgTable("agencies", {
  id: uuid("id").defaultRandom().primaryKey(),
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(), // Philippines, Ethiopia, Kenya, Uganda, etc.
  countryCode: varchar("country_code", { length: 10 }).notNull(), // PH, ET, KE, UG...
  contactPerson: varchar("contact_person", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  licenseNumber: varchar("license_number", { length: 100 }),
  isVerified: boolean("is_verified").default(false).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 4. WORKER CVS & PROFILE SPECIFICATION
// ==========================================

export const workerCvs = pgTable("worker_cvs", {
  id: uuid("id").defaultRandom().primaryKey(),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "restrict" }).notNull(),
  uploadedByUserId: text("uploaded_by_user_id").references(() => users.id, { onDelete: "set null" }).notNull(),
  
  // System Internal Reference
  referenceCode: varchar("reference_code", { length: 50 }).notNull().unique(), // e.g. KFR-PH-7185
  status: cvStatusEnum("status").default("pending_admin_review").notNull(),

  // Personal Info (Uploaded by Agency)
  fullNameAr: varchar("full_name_ar", { length: 255 }),
  fullNameEn: varchar("full_name_en", { length: 255 }).notNull(),
  passportNumber: varchar("passport_number", { length: 50 }).notNull(),
  dateOfBirth: timestamp("date_of_birth", { mode: "date" }),
  age: integer("age").notNull(),
  cityOfOrigin: varchar("city_of_origin", { length: 100 }),
  nationality: varchar("nationality", { length: 100 }).notNull(), // Philippines, Kenya, Ethiopia, etc.
  gender: varchar("gender", { length: 20 }).default("female").notNull(),
  religion: varchar("religion", { length: 50 }).notNull(), // Muslim, Non-Muslim, Christian
  maritalStatus: maritalStatusEnum("marital_status").notNull(),
  numberOfKids: integer("number_of_kids").default(0).notNull(),
  heightCm: integer("height_cm"),
  weightKg: integer("weight_kg"),
  educationLevel: varchar("education_level", { length: 100 }), // Primary, High School, College, etc.

  // Media Assets (Stored in Cloudflare R2)
  personalPhotoUrl: text("personal_photo_url").notNull(),   // Headshot / Close-up
  standingPhotoUrl: text("standing_photo_url").notNull(),   // Full body standing
  passportPhotoUrl: text("passport_photo_url").notNull(),   // Passport page scan
  videoUrl: text("video_url"),                              // Worker interview/skills video
  generatedCvPdfUrl: text("generated_cv_pdf_url"),          // Auto-generated PDF branded with company visual identity

  // Language Proficiencies
  arabicLevel: languageLevelEnum("arabic_level").default("none").notNull(),
  englishLevel: languageLevelEnum("english_level").default("basic").notNull(),

  // Skills Matrix (Booleans)
  skillChildCare: boolean("skill_child_care").default(false).notNull(),
  skillElderlyCare: boolean("skill_elderly_care").default(false).notNull(),
  skillCooking: boolean("skill_cooking").default(false).notNull(),
  skillDesireToLearnCooking: boolean("skill_desire_to_learn_cooking").default(true).notNull(),
  skillCleaning: boolean("skill_cleaning").default(true).notNull(),
  skillWashingIroning: boolean("skill_washing_ironing").default(true).notNull(),
  skillInfantsCare: boolean("skill_infants_care").default(false).notNull(),
  skillSpecialNeedsCare: boolean("skill_special_needs_care").default(false).notNull(),

  // Previous Employment History (Structured JSON)
  // Structure: [{ country: "KSA", position: "Housekeeper", durationYears: 2, notes: "Good conduct" }]
  workExperience: jsonb("work_experience").$type<Array<{
    country: string;
    position: string;
    durationYears: number;
    notes?: string;
  }>>().default([]).notNull(),

  // Admin Review & Pricing Controls (Populated ONLY by Admin)
  profession: varchar("profession", { length: 100 }), // عاملة منزلية, طباخة, مربية...
  recruitmentPrice: numeric("recruitment_price", { precision: 10, scale: 2 }), // Price in SAR for recruitment
  monthlySalary: numeric("monthly_salary", { precision: 10, scale: 2 }).default("1500.00").notNull(),
  adminNotes: text("admin_notes"),
  reviewedByUserId: text("reviewed_by_user_id").references(() => users.id, { onDelete: "set null" }),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  publishedAt: timestamp("published_at", { withTimezone: true }),

  // SEO & Display
  isFeatured: boolean("is_featured").default(false).notNull(),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("worker_cvs_status_idx").on(table.status),
  index("worker_cvs_nationality_idx").on(table.nationality),
  index("worker_cvs_religion_idx").on(table.religion),
  index("worker_cvs_profession_idx").on(table.profession),
  index("worker_cvs_passport_idx").on(table.passportNumber),
  index("worker_cvs_agency_idx").on(table.agencyId)
]);

// ==========================================
// 5. BOOKING REQUESTS (Matching Client Screenshot)
// ==========================================

export const bookingRequests = pgTable("booking_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  workerCvId: uuid("worker_cv_id").references(() => workerCvs.id, { onDelete: "restrict" }).notNull(),
  clientUserId: text("client_user_id").references(() => users.id, { onDelete: "set null" }),
  
  // Fields exact to the requested booking form:
  fullName: varchar("full_name", { length: 255 }).notNull(),           // الاسم الكامل
  mobileNumber: varchar("mobile_number", { length: 30 }).notNull(),      // رقم الجوال (9665xxxxxxxx)
  nationalId: varchar("national_id", { length: 30 }).notNull(),          // الرقم الوطني / الإقامة
  email: varchar("email", { length: 255 }).notNull(),                    // البريد الإلكتروني
  notes: text("notes"),                                                  // ملاحظة

  // Internal CRM & Order Handling (First-to-Claim Workflow)
  status: bookingStatusEnum("status").default("unassigned_new").notNull(),
  trackingCode: varchar("tracking_code", { length: 50 }).notNull().unique(), // e.g. KFR-ORD-2026-9481
  assignedEmployeeId: text("assigned_employee_id").references(() => users.id, { onDelete: "set null" }),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),                // Timestamp when employee claimed the lead
  internalNotes: text("internal_notes"),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("booking_requests_worker_idx").on(table.workerCvId),
  index("booking_requests_mobile_idx").on(table.mobileNumber),
  index("booking_requests_national_id_idx").on(table.nationalId),
  index("booking_requests_tracking_code_idx").on(table.trackingCode),
  index("booking_requests_status_idx").on(table.status)
]);

// ==========================================
// 6. LIVE ORDER TRACKING TIMELINE
// ==========================================

export const orderTrackingEvents = pgTable("order_tracking_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  bookingRequestId: uuid("booking_request_id").references(() => bookingRequests.id, { onDelete: "cascade" }).notNull(),
  stage: trackingStageEnum("stage").notNull(),
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }).notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  
  // Specific milestone details
  musanedContractNumber: varchar("musaned_contract_number", { length: 100 }),
  visaNumber: varchar("visa_number", { length: 100 }),
  flightNumber: varchar("flight_number", { length: 100 }),
  airline: varchar("airline", { length: 100 }),
  expectedArrivalDate: timestamp("expected_arrival_date", { withTimezone: true }),
  
  isCompleted: boolean("is_completed").default(false).notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  updatedByUserId: text("updated_by_user_id").references(() => users.id, { onDelete: "set null" }),
// ==========================================
// 6.2 DYNAMIC TRAINING STATUSES (Column P - Configurable per Country/Agency)
// ==========================================

export const dynamicTrainingStatuses = pgTable("dynamic_training_statuses", {
  id: uuid("id").defaultRandom().primaryKey(),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "cascade" }), // Specific agency or null for global country default
  countryCode: varchar("country_code", { length: 10 }),                               // e.g. PH, ET, KE, UG...
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  orderIndex: integer("order_index").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 6.3 RECRUITMENT CONTRACTS (Excel Operational Board - Columns A to V)
// ==========================================

export const recruitmentContracts = pgTable("recruitment_contracts", {
  id: uuid("id").defaultRandom().primaryKey(),
  
  // Column A: تسلسلي
  serialNumber: integer("serial_number").notNull().unique(), // Auto-assigned sequential integer (1, 2, 3...)
  
  // Column C: اسم المكتب وجنسية المكتب
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "restrict" }).notNull(),
  
  // Column D: تاريخ العقد
  contractDate: timestamp("contract_date", { mode: "date" }).notNull(),
  
  // Column E: اسم الموظف
  assignedEmployeeId: text("assigned_employee_id").references(() => users.id, { onDelete: "set null" }),
  
  // Column F: وجهة الوصول / مدينة الوصول
  arrivalCity: varchar("arrival_city", { length: 100 }).notNull(), // Riyadh, Unaizah, Jeddah...
  
  // Column G: اسم العميل
  clientName: varchar("client_name", { length: 255 }).notNull(),
  
  // Column H: رقم التأشيرة (10 أرقام فقط)
  visaNumber: varchar("visa_number", { length: 10 }).notNull(),
  
  // Column I: هوية العميل وتاريخ ميلاده بالهجري
  clientNationalId: varchar("client_national_id", { length: 10 }).notNull(),
  clientHijriBirthDate: varchar("client_hijri_birth_date", { length: 30 }), // e.g. 1405/08/12هـ
  
  // Column J: رقم عقد مساند ورقم التوسط
  intermediaryNumber: varchar("intermediary_number", { length: 50 }),   // رقم التوسط قبل توقيع العقد
  musanedContractNumber: varchar("musaned_contract_number", { length: 50 }), // رقم عقد مساند بعد التوقيع
  
  // Column K: أرقام الجوال (إجباري + اختياري)
  primaryPhone: varchar("primary_phone", { length: 20 }).notNull(),    // إجباري
  secondaryPhone: varchar("secondary_phone", { length: 20 }),          // اختياري
  
  // Column L: اسم العاملة (اختيار من السير الذاتية)
  workerCvId: uuid("worker_cv_id").references(() => workerCvs.id, { onDelete: "restrict" }).notNull(),
  
  // Column M: رقم الجواز (مسحوب تلقائياً من الـ CV)
  passportNumber: varchar("passport_number", { length: 50 }).notNull(),
  
  // Column N: هوية العاملة (مسحوبة تلقائياً من الـ CV)
  workerNationalId: varchar("worker_national_id", { length: 50 }),
  
  // Column O: الفحص الطبي (6 حالات محددة)
  medicalStatus: medicalStatusEnum("medical_status").default("no_gcc").notNull(),
  
  // Column P: التدريب (حالات ديناميكية يحددها الأدمن لكل مكتب/دولة)
  trainingStatusId: uuid("training_status_id").references(() => dynamicTrainingStatuses.id, { onDelete: "set null" }),
  
  // Column Q: وكالة أو التفويض + رقم التفويض
  wekalaStatus: wekalaStatusEnum("wekala_status").default("need_wekala").notNull(),
  wekalaNumber: varchar("wekala_number", { length: 50 }), // رقم التفويض أو رقم الوكالة
  
  // Column R: ختم التأشيرة
  visaStampingStatus: visaStampingStatusEnum("visa_stamping_status").default("pending").notNull(),
  
  // Column S: تاريخ السفر
  travelDate: timestamp("travel_date", { mode: "date" }),
  
  // Column T: تاريخ الوصول إلى الوجهة
  arrivalDate: timestamp("arrival_date", { mode: "date" }),
  
  // Column U: الساعة كم سيتم الوصول
  arrivalTime: varchar("arrival_time", { length: 20 }), // e.g. 14:30
  
  // Column V: مطار الوصول
  arrivalAirport: varchar("arrival_airport", { length: 100 }), // e.g. RUH, ELQ...
  
  // Optional link to initial booking request if originated from the website
  bookingRequestId: uuid("booking_request_id").references(() => bookingRequests.id, { onDelete: "set null" }),
  
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("contracts_serial_idx").on(table.serialNumber),
  index("contracts_agency_idx").on(table.agencyId),
  index("contracts_visa_idx").on(table.visaNumber),
  index("contracts_client_id_idx").on(table.clientNationalId),
  index("contracts_worker_idx").on(table.workerCvId),
  index("contracts_medical_idx").on(table.medicalStatus),
  index("contracts_employee_idx").on(table.assignedEmployeeId)
]);

// ==========================================
// 7. ADS & MARKETING CAMPAIGN LANDING PAGES
// ==========================================

export const campaignLandingPages = pgTable("campaign_landing_pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(), // e.g. snap-offer, ramadan-special
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }).notNull(),
  headlineAr: text("headline_ar").notNull(),
  headlineEn: text("headline_en"),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  targetNationality: varchar("target_nationality", { length: 100 }), // Filter worker catalog for this campaign
  
  // Tracking Pixels
  snapchatPixelId: varchar("snapchat_pixel_id", { length: 100 }),
  tiktokPixelId: varchar("tiktok_pixel_id", { length: 100 }),
  metaPixelId: varchar("meta_pixel_id", { length: 100 }),
  googleAnalyticsId: varchar("google_analytics_id", { length: 100 }),

  countdownEndsAt: timestamp("countdown_ends_at", { withTimezone: true }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 8. GOOGLE REVIEWS CACHE (Fast SSR & No API Quota Exhaustion)
// ==========================================

export const googleReviewsCache = pgTable("google_reviews_cache", {
  id: varchar("id", { length: 255 }).primaryKey(), // Google review ID
  authorName: varchar("author_name", { length: 255 }).notNull(),
  authorPhotoUrl: text("author_photo_url"),
  rating: integer("rating").notNull(), // 1 - 5
  textAr: text("text_ar"),
  textOriginal: text("text_original").notNull(),
  relativeTimeDescription: varchar("relative_time_description", { length: 100 }),
  reviewTimestamp: timestamp("review_timestamp", { withTimezone: true }),
  isDisplayed: boolean("is_displayed").default(true).notNull(),
  syncedAt: timestamp("synced_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 9. SYSTEM AUDIT LOGS
// ==========================================

export const systemAuditLogs = pgTable("system_audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 100 }).notNull(), // e.g. CV_APPROVED, PRICE_CHANGED, STATUS_UPDATED
  entityType: varchar("entity_type", { length: 50 }).notNull(), // worker_cv, booking_request...
  entityId: varchar("entity_id", { length: 100 }).notNull(),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  ipAddress: varchar("ip_address", { length: 50 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("audit_entity_idx").on(table.entityType, table.entityId),
  index("audit_user_idx").on(table.userId)
]);

// ==========================================
// 10. DRIZZLE RELATIONS DEFINITIONS
// ==========================================

export const usersRelations = relations(users, ({ one, many }) => ({
  agency: one(agencies, {
    fields: [users.agencyId],
    references: [agencies.id],
  }),
  uploadedCvs: many(workerCvs, { relationName: "uploadedCvs" }),
  reviewedCvs: many(workerCvs, { relationName: "reviewedCvs" }),
  assignedBookings: many(bookingRequests, { relationName: "assignedBookings" }),
  clientBookings: many(bookingRequests, { relationName: "clientBookings" }),
  auditLogs: many(systemAuditLogs)
}));

export const agenciesRelations = relations(agencies, ({ many }) => ({
  users: many(users),
  cvs: many(workerCvs)
}));

export const workerCvsRelations = relations(workerCvs, ({ one, many }) => ({
  agency: one(agencies, {
    fields: [workerCvs.agencyId],
    references: [agencies.id],
  }),
  uploadedBy: one(users, {
    fields: [workerCvs.uploadedByUserId],
    references: [users.id],
    relationName: "uploadedCvs"
  }),
  reviewedBy: one(users, {
    fields: [workerCvs.reviewedByUserId],
    references: [users.id],
    relationName: "reviewedCvs"
  }),
  bookings: many(bookingRequests)
}));

export const bookingRequestsRelations = relations(bookingRequests, ({ one, many }) => ({
  worker: one(workerCvs, {
    fields: [bookingRequests.workerCvId],
    references: [workerCvs.id],
  }),
  clientUser: one(users, {
    fields: [bookingRequests.clientUserId],
    references: [users.id],
    relationName: "clientBookings"
  }),
  assignedEmployee: one(users, {
    fields: [bookingRequests.assignedEmployeeId],
    references: [users.id],
    relationName: "assignedBookings"
  }),
  trackingEvents: many(orderTrackingEvents)
}));

export const orderTrackingEventsRelations = relations(orderTrackingEvents, ({ one }) => ({
  bookingRequest: one(bookingRequests, {
    fields: [orderTrackingEvents.bookingRequestId],
    references: [bookingRequests.id],
  }),
  updatedBy: one(users, {
    fields: [orderTrackingEvents.updatedByUserId],
    references: [users.id],
  })
}));

export const dynamicTrainingStatusesRelations = relations(dynamicTrainingStatuses, ({ one, many }) => ({
  agency: one(agencies, {
    fields: [dynamicTrainingStatuses.agencyId],
    references: [agencies.id],
  }),
  contracts: many(recruitmentContracts)
}));

export const recruitmentContractsRelations = relations(recruitmentContracts, ({ one }) => ({
  agency: one(agencies, {
    fields: [recruitmentContracts.agencyId],
    references: [agencies.id],
  }),
  assignedEmployee: one(users, {
    fields: [recruitmentContracts.assignedEmployeeId],
    references: [users.id],
  }),
  worker: one(workerCvs, {
    fields: [recruitmentContracts.workerCvId],
    references: [workerCvs.id],
  }),
  trainingStatus: one(dynamicTrainingStatuses, {
    fields: [recruitmentContracts.trainingStatusId],
    references: [dynamicTrainingStatuses.id],
  }),
  bookingRequest: one(bookingRequests, {
    fields: [recruitmentContracts.bookingRequestId],
    references: [bookingRequests.id],
  })
}));

// ==========================================
// 11. ATOMIC CONCURRENCY PATTERN (FIRST-TO-CLAIM)
// ==========================================
/*
  To prevent race conditions when two employees click "Claim Booking" simultaneously,
  an atomic update with a strict conditional check is executed:

  export async function claimBookingAction(bookingId: string, employeeId: string) {
    const [claimed] = await db
      .update(bookingRequests)
      .set({
        assignedEmployeeId: employeeId,
        status: "claimed",
        claimedAt: new Date(),
        updatedAt: new Date()
      })
      .where(
        and(
          eq(bookingRequests.id, bookingId),
          isNull(bookingRequests.assignedEmployeeId) // Ensures atomic first-win lock
        )
      )
      .returning();

    if (!claimed) {
      throw new Error("ALREADY_CLAIMED_BY_ANOTHER_EMPLOYEE");
    }

    return claimed;
  }
*/
