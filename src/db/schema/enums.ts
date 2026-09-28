import { pgEnum } from "drizzle-orm/pg-core";

// ==========================================
// USER & SYSTEM ENUMS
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

// ==========================================
// WORKER & BOOKING ENUMS
// ==========================================

export const cvStatusEnum = pgEnum("cv_status", [
  "draft",                   // مسودة لدى مكتب التعاقد
  "pending_admin_review",    // مرفوعة بانتظار تسعير ومراجعة الأدمن
  "approved_ready",          // معتمدة ومسعرة وجاهزة
  "published",               // معروضة في الموقع العام
  "reserved",                // محجوزة مؤقتاً لعميل
  "contracted",              // تم توقيع العقد رسمياً
  "archived",                // مؤرشفة
  "rejected"                 // مرفوضة مع ذكر السبب
]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "unassigned_new",          // طلب جديد في الصندوق المشترك
  "claimed",                 // مستلم من قبل موظف وجاري التواصل
  "contacted",               // تم التواصل بنجاح
  "converted_to_contract",   // تحول إلى عقد رسمي
  "cancelled"                // ملغي
]);

export const trackingStageEnum = pgEnum("tracking_stage", [
  "musaned_contract",
  "visa_issuance",
  "medical_check",
  "flight_booking",
  "delivery"
]);

// ==========================================
// EXCEL OPERATIONS ENUMS (Columns O, Q, R)
// ==========================================

export const medicalStatusEnum = pgEnum("medical_status", [
  "unspecified",   // 0- غير محدد (الافتراضي قبل التعديل)
  "no_gcc",        // 1- No gcc ما في موعد
  "need_payment",  // 2- Need payment حجز موعد بانتظار الدفع
  "new",           // 3- New الموعد موجود بانتظار الفحص
  "under_view",    // 4- Under view تحت الفحص
  "fit",           // 5- Fit لائق
  "unfit"          // 6- No fit غير لائق
]);

export const wekalaStatusEnum = pgEnum("wekala_status", [
  "unspecified",   // 0- غير محدد
  "need_wekala",   // المكتب يطلب وكالة
  "wekala_done"    // تم إنجاز الوكالة بواسطة الأدمن
]);

export const visaStampingStatusEnum = pgEnum("visa_stamping_status", [
  "unspecified",   // 0- غير محدد
  "pending",       // قيد الإجراء
  "visa_stamped",  // تم ختم التأشيرة
  "visa_rejected"  // تم الرفض
]);
