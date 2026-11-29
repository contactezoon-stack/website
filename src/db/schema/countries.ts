import { pgTable, uuid, varchar, boolean, text, timestamp, integer, index } from "drizzle-orm/pg-core";

// ==========================================
// RECRUITMENT COUNTRIES (دول ومسارات الاستقدام المعتمدة)
// ==========================================

export const recruitmentCountries = pgTable("recruitment_countries", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 10 }).notNull().unique(), // e.g. PH, ET, KE, UG, ID, LK, BI, BD, IN...
  nameAr: varchar("name_ar", { length: 100 }).notNull(), // الفلبين
  nameEn: varchar("name_en", { length: 100 }).notNull(), // Philippines
  nationalityAr: varchar("nationality_ar", { length: 100 }).notNull(), // فلبينية
  nationalityEn: varchar("nationality_en", { length: 100 }).notNull(), // Filipino
  flagEmoji: varchar("flag_emoji", { length: 20 }).default("🌐"), // 🇵🇭
  flagUrl: text("flag_url"), // e.g. https://flagcdn.com/w80/ph.png
  phonePrefix: varchar("phone_prefix", { length: 20 }).notNull().default("+"), // +63
  defaultSalary: integer("default_salary").notNull().default(1500),
  defaultPrice: integer("default_price").notNull().default(13500),
  priceMuslim: integer("price_muslim"),
  priceNonMuslim: integer("price_non_muslim"),
  currency: varchar("currency", { length: 20 }).notNull().default("SAR"),
  visaProcessingDays: varchar("visa_processing_days", { length: 50 }).default("30 - 45 يوم"),
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("recruitment_countries_code_idx").on(table.code),
  index("recruitment_countries_active_idx").on(table.isActive, table.displayOrder),
]);

export type RecruitmentCountry = typeof recruitmentCountries.$inferSelect;
export type NewRecruitmentCountry = typeof recruitmentCountries.$inferInsert;
