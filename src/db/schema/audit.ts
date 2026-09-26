import { 
  pgTable, 
  uuid, 
  text, 
  varchar, 
  jsonb, 
  timestamp, 
  index 
} from "drizzle-orm/pg-core";
import { users } from "./auth";

// ==========================================
// SYSTEM AUDIT LOGS (سجل التدقيق والمراقبة)
// ==========================================

export const systemAuditLogs = pgTable("system_audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entity_type", { length: 50 }).notNull(),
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
