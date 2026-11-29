import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  timestamp, 
  index 
} from "drizzle-orm/pg-core";
import { clients } from "./clients";
import { workerCvs } from "./workers";
import { users } from "./auth";
import { bookingStatusEnum } from "./enums";

// ==========================================
// BOOKING REQUESTS (طلبات الحجز الأولية من الموقع)
// ==========================================

export const bookingRequests = pgTable("booking_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientId: uuid("client_id").references(() => clients.id, { onDelete: "restrict" }).notNull(), // مرتبط بسجل العميل الوحيد
  workerCvId: uuid("worker_cv_id").references(() => workerCvs.id, { onDelete: "restrict" }),
  
  // كود التتبع وحالة الحجز
  trackingCode: varchar("tracking_code", { length: 50 }).notNull().unique(), // e.g. KFR-ORD-2026-9481
  status: bookingStatusEnum("status").default("unassigned_new").notNull(),
  
  // نظام الاستلام الفوري للموظف (First-to-Claim)
  assignedEmployeeId: text("assigned_employee_id").references(() => users.id, { onDelete: "set null" }),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),
  reservedUntil: timestamp("reserved_until", { withTimezone: true }),
  expiredAt: timestamp("expired_at", { withTimezone: true }),
  cancellationReason: varchar("cancellation_reason", { length: 100 }),
  
  visaNumber: varchar("visa_number", { length: 10 }), // رقم التأشيرة المدخل في الحجز
  notes: text("notes"),                 // ملاحظات العميل عند الحجز
  internalNotes: text("internal_notes"), // ملاحظات الموظف الداخلية

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("booking_requests_client_idx").on(table.clientId),
  index("booking_requests_worker_idx").on(table.workerCvId),
  index("booking_requests_tracking_code_idx").on(table.trackingCode),
  index("booking_requests_status_idx").on(table.status),
  index("booking_requests_reserved_until_idx").on(table.reservedUntil)
]);
