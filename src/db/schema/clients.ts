import { 
  pgTable, 
  text, 
  timestamp, 
  varchar, 
  uuid, 
  index,
  check
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth";

// ==========================================
// CLIENTS ENTITY (العملاء - مصدر وحيد لمنع أي تكرار لبيانات العميل)
// ==========================================

export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }), // مرتبط بحساب إن وُجد
  fullName: varchar("full_name", { length: 255 }).notNull(),
  nationalId: varchar("national_id", { length: 10 }).unique(), // رقم الهوية/الإقامة 10 أرقام فريد عند التحقق
  hijriBirthDate: varchar("hijri_birth_date", { length: 30 }),           // تاريخ الميلاد بالهجري (مثال: 1405/08/12هـ)
  primaryPhone: varchar("primary_phone", { length: 20 }).notNull().unique(), // رقم الجوال الأساسي فريد
  secondaryPhone: varchar("secondary_phone", { length: 20 }),            // رقم جوال إضافي اختياري
  email: varchar("email", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("clients_national_id_idx").on(table.nationalId),
  index("clients_primary_phone_idx").on(table.primaryPhone),
  check("client_national_id_check", sql`${table.nationalId} IS NULL OR ${table.nationalId} ~ '^[0-9]{10}$'`) // 10 أرقام عند إدخاله
]);
