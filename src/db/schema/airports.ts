import { pgTable, uuid, varchar, boolean, text, timestamp, integer, index } from "drizzle-orm/pg-core";

// ==========================================
// AIRPORTS (مطارات الوصول والاستقبال المعتمدة)
// ==========================================

export const airports = pgTable("airports", {
  id: uuid("id").defaultRandom().primaryKey(),
  iataCode: varchar("iata_code", { length: 10 }).notNull().unique(), // e.g. ELQ, RUH, JED, DMM
  icaoCode: varchar("icao_code", { length: 10 }), // e.g. OEGS, OERK, OEJN
  nameAr: varchar("name_ar", { length: 255 }).notNull(), // مطار الأمير نايف بن عبدالعزيز الدولي بالقصيم
  nameEn: varchar("name_en", { length: 255 }).notNull(), // Prince Naif Bin Abdulaziz International Airport
  shortNameAr: varchar("name_short_ar", { length: 100 }), // مطار القصيم
  shortNameEn: varchar("name_short_en", { length: 100 }), // Gassim Airport
  cityNameAr: varchar("city_name_ar", { length: 100 }).notNull(), // القصيم / بريدة
  cityNameEn: varchar("city_name_en", { length: 100 }).notNull(), // Al-Qassim / Buraidah
  countryCode: varchar("country_code", { length: 10 }).default("SA").notNull(),
  countryNameAr: varchar("country_name_ar", { length: 100 }).default("المملكة العربية السعودية").notNull(),
  isInternational: boolean("is_international").default(true).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
  additionalPrice: integer("additional_price").default(0).notNull(), // رسوم المطار الإضافية بالريال السعودي (SAR)
  dotColor: varchar("dot_color", { length: 50 }).default("bg-[#207281]"),
  badgeBg: varchar("badge_bg", { length: 50 }).default("bg-[#f0f8f9]"),
  badgeText: varchar("badge_text", { length: 50 }).default("text-[#207281]"),
  badgeBorder: varchar("badge_border", { length: 50 }).default("border-[#207281]/30"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("airports_iata_code_idx").on(table.iataCode),
  index("airports_active_order_idx").on(table.isActive, table.displayOrder),
]);

export type Airport = typeof airports.$inferSelect;
export type NewAirport = typeof airports.$inferInsert;
