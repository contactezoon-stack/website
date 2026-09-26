import { 
  pgTable, 
  uuid, 
  text, 
  varchar, 
  boolean, 
  timestamp, 
  jsonb, 
  index 
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { userRoleEnum } from "./enums";

// ==========================================
// NOTIFICATIONS ENTITY (نظام الإشعارات اللحظية لجميع الأدوار)
// ==========================================

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  
  // المستلم: إما مستخدم محدد (userId) أو إشعار جماعي لدور كامل (targetRole)
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  targetRole: userRoleEnum("target_role"), // مثال: إشعار جماعي لكافة موظفي المبيعات employee عند حجز جديد
  
  // محتوى الإشعار
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 50 }).notNull(), // NEW_BOOKING, CV_UPLOADED, CV_APPROVED, STAGE_UPDATED...
  
  // الرابط التوجيهي عند النقر
  link: varchar("link", { length: 500 }), // e.g. /employee/bookings?id=...
  
  // بيانات مساعدة
  metadata: jsonb("metadata").$type<{
    bookingId?: string;
    workerId?: string;
    contractId?: string;
    agencyId?: string;
  }>(),
  
  // حالة القراءة
  isRead: boolean("is_read").default(false).notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("notifications_user_read_idx").on(table.userId, table.isRead),
  index("notifications_role_read_idx").on(table.targetRole, table.isRead),
  index("notifications_created_at_idx").on(table.createdAt)
]);
