import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  timestamp, 
  date, 
  serial, 
  integer, 
  boolean, 
  index,
  check 
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { agencies } from "./agencies";
import { users } from "./auth";
import { clients } from "./clients";
import { workerCvs } from "./workers";
import { bookingRequests } from "./bookings";
import { 
  medicalStatusEnum, 
  wekalaStatusEnum, 
  visaStampingStatusEnum, 
  trackingStageEnum 
} from "./enums";

// ==========================================
// 1. DYNAMIC TRAINING STATUSES (حالات التدريب الديناميكية - العمود P)
// ==========================================

export const dynamicTrainingStatuses = pgTable("dynamic_training_statuses", {
  id: uuid("id").defaultRandom().primaryKey(),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "cascade" }), // لمكتب معين أو عام لدولة
  countryCode: varchar("country_code", { length: 10 }),                               // e.g. PH, ET, KE, UG...
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  orderIndex: integer("order_index").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 2. RECRUITMENT CONTRACTS (العقود والعمليات التشغيلية - أعمدة الإكسل A إلى V)
// خالي 100% من التكرار - يستند لبيانات العاملة والعميل عبر العلاقات فقط
// ==========================================

export const recruitmentContracts = pgTable("recruitment_contracts", {
  id: uuid("id").defaultRandom().primaryKey(),
  
  // العمود A: تسلسلي فريد
  serialNumber: serial("serial_number").notNull().unique(), // ترقيم تسلسلي تلقائي (1, 2, 3...)
  
  // الربط بالعميل والعاملة (Zero Redundancy: الاسم والهوية والجواز والجوالات تُقرأ من هنا)
  clientId: uuid("client_id").references(() => clients.id, { onDelete: "restrict" }).notNull(),
  workerCvId: uuid("worker_cv_id").references(() => workerCvs.id, { onDelete: "restrict" }).notNull().unique(), // العاملة لا ترتبط إلا بعقد واحد نشط
  
  // العمود D: تاريخ العقد (يبدأ منه احتساب مدة العقد B)
  contractDate: date("contract_date").notNull(),
  
  // العمود E: اسم الموظف المسؤول
  assignedEmployeeId: text("assigned_employee_id").references(() => users.id, { onDelete: "set null" }),
  
  // العمود F: وجهة الوصول / مدينة الوصول
  arrivalCity: varchar("arrival_city", { length: 100 }).notNull(), // Riyadh, Unaizah, Jeddah...
  
  // العمود H: رقم التأشيرة (10 أرقام فقط فريدة)
  visaNumber: varchar("visa_number", { length: 10 }).notNull().unique(),
  
  // العمود J: رقم عقد مساند ورقم التوسط
  intermediaryNumber: varchar("intermediary_number", { length: 50 }),   // رقم التوسط قبل توقيع العقد
  musanedContractNumber: varchar("musaned_contract_number", { length: 50 }).unique(), // رقم عقد مساند بعد التوقيع
  
  // العمود O: الفحص الطبي (حالات محددة تبدأ بغير محدد)
  medicalStatus: medicalStatusEnum("medical_status").default("unspecified").notNull(),
  
  // العمود P: التدريب (حالات ديناميكية يحددها الأدمن لكل مكتب/دولة)
  trainingStatusId: uuid("training_status_id").references(() => dynamicTrainingStatuses.id, { onDelete: "set null" }),
  
  // العمود Q: وكالة أو التفويض + رقم التفويض
  wekalaStatus: wekalaStatusEnum("wekala_status").default("unspecified").notNull(),
  wekalaNumber: varchar("wekala_number", { length: 50 }), // رقم التفويض أو رقم الوكالة
  
  // العمود R: ختم التأشيرة
  visaStampingStatus: visaStampingStatusEnum("visa_stamping_status").default("unspecified").notNull(),
  
  // الأعمدة S, T, U, V: الرحلة والوصول
  travelDate: date("travel_date"),
  arrivalDate: date("arrival_date"),
  arrivalTime: varchar("arrival_time", { length: 20 }), // e.g. 14:30
  arrivalAirport: varchar("arrival_airport", { length: 100 }), // e.g. RUH, ELQ...
  
  // رابط اختياري بطلب الحجز إن كان أصله من الموقع
  bookingRequestId: uuid("booking_request_id").references(() => bookingRequests.id, { onDelete: "set null" }).unique(),
  
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),

  // حالة الأرشفة والوصول النهائي للعاملة
  isArchived: boolean("is_archived").default(false).notNull(),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  archiveReason: varchar("archive_reason", { length: 255 }).default("worker_arrived"),
  arrivalConfirmedAt: timestamp("arrival_confirmed_at", { withTimezone: true })
}, (table) => [
  index("contracts_serial_idx").on(table.serialNumber),
  index("contracts_client_idx").on(table.clientId),
  index("contracts_worker_idx").on(table.workerCvId),
  index("contracts_visa_idx").on(table.visaNumber),
  index("contracts_medical_idx").on(table.medicalStatus),
  index("contracts_employee_idx").on(table.assignedEmployeeId),
  index("contracts_is_archived_idx").on(table.isArchived),
  // شرط صارم: رقم التأشيرة 10 أرقام بالضبط
  check("visa_number_digits_check", sql`${table.visaNumber} ~ '^[0-9]{10}$'`)
]);

// ==========================================
// 3. LIVE ORDER TRACKING EVENTS (مراحل تتبع الطلب الخمسة)
// ==========================================

export const orderTrackingEvents = pgTable("order_tracking_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id").references(() => recruitmentContracts.id, { onDelete: "cascade" }).notNull(),
  stage: trackingStageEnum("stage").notNull(),
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }).notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  
  isCompleted: boolean("is_completed").default(false).notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  updatedByUserId: text("updated_by_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("order_tracking_contract_idx").on(table.contractId)
]);

// ==========================================
// 4. CONTRACT DOCUMENTS & ATTACHMENTS (أرشفة الوثائق الرسمية لكل عقد)
// ==========================================

export const contractDocuments = pgTable("contract_documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id").references(() => recruitmentContracts.id, { onDelete: "cascade" }).notNull(),
  documentType: varchar("document_type", { length: 50 }).notNull(), // visa, flight_ticket, medical_slip, musaned_pdf, wekala
  fileUrl: text("file_url").notNull(),                              // الرابط في Cloudflare R2
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileSize: integer("file_size"),                                   // الحجم بالبايت
  uploadedByUserId: text("uploaded_by_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("contract_documents_contract_idx").on(table.contractId),
  index("contract_documents_type_idx").on(table.documentType)
]);

// ==========================================
// 5. CONTRACT STATUS HISTORY (سجل تتبع تواريخ الحالات وحساب المدد بدقة)
// ==========================================

export const contractStatusHistory = pgTable("contract_status_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id").references(() => recruitmentContracts.id, { onDelete: "cascade" }).notNull(),
  statusCategory: varchar("status_category", { length: 50 }).notNull(), // medical, wekala, visa_stamping, overall
  fromStatus: varchar("from_status", { length: 50 }),
  toStatus: varchar("to_status", { length: 50 }).notNull(),
  changedByUserId: text("changed_by_user_id").references(() => users.id, { onDelete: "set null" }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("contract_history_contract_idx").on(table.contractId),
  index("contract_history_category_idx").on(table.statusCategory),
  index("contract_history_created_at_idx").on(table.createdAt)
]);

// ==========================================
// 6. CONTRACT CRM NOTES & LOGS (ملاحظات وسجل تواصل الموظفين مع العميل)
// ==========================================

export const contractCrmNotes = pgTable("contract_crm_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id").references(() => recruitmentContracts.id, { onDelete: "cascade" }).notNull(),
  authorUserId: text("author_user_id").references(() => users.id, { onDelete: "set null" }).notNull(),
  noteText: text("note_text").notNull(),
  noteType: varchar("note_type", { length: 30 }).default("general").notNull(), // general, call_log, reminder, preference
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("contract_notes_contract_idx").on(table.contractId),
  index("contract_notes_author_idx").on(table.authorUserId)
]);
