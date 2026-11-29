import { 
  pgTable, 
  text, 
  timestamp, 
  boolean, 
  varchar, 
  uuid, 
  jsonb,
  index 
} from "drizzle-orm/pg-core";
import { userRoleEnum } from "./enums";
import { agencies } from "./agencies";

// ==========================================
// BETTER-AUTH CORE TABLES (USERS & SESSIONS)
// ==========================================

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  role: userRoleEnum("role").default("client").notNull(),
  // Live Neon column is varchar(20); keep schema aligned and validate before writes.
  phone: varchar("phone", { length: 20 }),
  whatsapp: varchar("whatsapp", { length: 50 }),
  nameEn: varchar("name_en", { length: 100 }),
  jobTitle: varchar("job_title", { length: 100 }).default("خدمة العملاء والمبيعات"),
  showInSupport: boolean("show_in_support").default(false).notNull(),
  nationalId: varchar("national_id", { length: 20 }),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "set null" }),
  isActive: boolean("is_active").default(true).notNull(),
  permissions: jsonb("permissions"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index("users_email_idx").on(table.email),
  index("users_role_idx").on(table.role),
  index("users_phone_idx").on(table.phone),
  index("users_whatsapp_idx").on(table.whatsapp)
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
