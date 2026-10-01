import { pgTable, uuid, varchar, boolean, text, timestamp } from "drizzle-orm/pg-core";

// ==========================================
// OVERSEAS RECRUITMENT AGENCIES (مكاتب التعاقد الخارجية)
// ==========================================

export const agencies = pgTable("agencies", {
  id: uuid("id").defaultRandom().primaryKey(),
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(),       // Philippines, Ethiopia, Kenya, Uganda...
  countryCode: varchar("country_code", { length: 10 }).notNull(), // PH, ET, KE, UG...
  contactPerson: varchar("contact_person", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  licenseNumber: varchar("license_number", { length: 100 }),
  isVerified: boolean("is_verified").default(false).notNull(),
  isBlocked: boolean("is_blocked").default(false).notNull(),
  blockReason: text("block_reason"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});
