import { 
  pgTable, 
  uuid, 
  varchar, 
  numeric, 
  integer, 
  boolean, 
  index 
} from "drizzle-orm/pg-core";

// ==========================================
// RECRUITMENT PRICING & SALARY MATRIX (مصفوفة تسعير الدول والمهن المعتمدة)
// ==========================================

export const recruitmentPricingMatrix = pgTable("recruitment_pricing_matrix", {
  id: uuid("id").defaultRandom().primaryKey(),
  countryCode: varchar("country_code", { length: 10 }).notNull(), // PH, ET, KE, UG...
  profession: varchar("profession", { length: 100 }).notNull(),   // عاملة منزلية، طباخة...
  defaultPrice: numeric("default_price", { precision: 10, scale: 2 }).notNull(),
  defaultSalary: numeric("default_salary", { precision: 10, scale: 2 }).notNull(),
  estimatedDays: integer("estimated_days").default(45).notNull(), // مدة الوصول التقديرية باليوم
  isActive: boolean("is_active").default(true).notNull()
}, (table) => [
  index("pricing_country_profession_idx").on(table.countryCode, table.profession)
]);
