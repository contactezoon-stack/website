import {
  pgTable,
  varchar,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";

// ==========================================
// SYSTEM SETTINGS & OPERATIONAL CONFIGURATION
// جدول الإعدادات العامة وقواعد العمل وسكون الموظفين
// ==========================================

export const systemSettings = pgTable("system_settings", {
  id: varchar("id", { length: 50 }).primaryKey().default("default"),

  // 1. قواعد توزيع واستقبال الطلبات (Cooldown & Lead Distribution)
  orderCooldownMinutes: integer("order_cooldown_minutes").default(2).notNull(), // فترة سكون الموظف بالدقائق
  isOrderCooldownEnabled: boolean("is_order_cooldown_enabled").default(true).notNull(),
  maxActiveLeadsPerEmployee: integer("max_active_leads_per_employee").default(10).notNull(),

  // 2. روابط صفحات التواصل الاجتماعي (Social Media Links)
  socialTwitter: varchar("social_twitter", { length: 500 }).default("https://twitter.com/kafaa_rec"),
  socialInstagram: varchar("social_instagram", { length: 500 }).default("https://instagram.com/kafaa_rec"),
  socialSnapchat: varchar("social_snapchat", { length: 500 }).default("https://snapchat.com/add/kafaa_rec"),
  socialTiktok: varchar("social_tiktok", { length: 500 }).default("https://tiktok.com/@kafaa_rec"),
  socialWhatsapp: varchar("social_whatsapp", { length: 500 }).default("966532986666"),
  socialFacebook: varchar("social_facebook", { length: 500 }).default("https://facebook.com/kafaarec"),
  socialLinkedin: varchar("social_linkedin", { length: 500 }).default("https://linkedin.com/company/kafaa-recruitment"),
  socialYoutube: varchar("social_youtube", { length: 500 }).default("https://youtube.com/@kafaa_rec"),

  // 3. معلومات المكتب الرسمية
  officeNameAr: varchar("office_name_ar", { length: 255 }).default("شركة كفاءة للإستقدام").notNull(),
  officeNameEn: varchar("office_name_en", { length: 255 }).default("Kafaa Recruitment Company"),
  musanedLicenseNumber: varchar("musaned_license_number", { length: 100 }).default("4027836").notNull(),
  commercialRegistration: varchar("commercial_registration", { length: 100 }).default("1010000000"),
  taxNumber: varchar("tax_number", { length: 100 }).default("300000000000003"),
  contactPhone: varchar("contact_phone", { length: 50 }).default("0163637171"),
  contactEmail: varchar("contact_email", { length: 255 }).default("info@kafaa-recruitment.com"),
  officeAddress: text("office_address").default("طريق زامل السليم، عنيزة، منطقة القصيم، المملكة العربية السعودية"),

  // 4. خيارات الإشعارات والتنبيهات
  notifyOnNewBooking: boolean("notify_on_new_booking").default(true).notNull(),
  notifyOnMusanedUpdate: boolean("notify_on_musaned_update").default(true).notNull(),
  soundAlertsEnabled: boolean("sound_alerts_enabled").default(true).notNull(),

  // 5. صور واجهة الهيرو الرئيسية (Hero Slider Banners)
  heroBannerImages: jsonb("hero_banner_images").$type<string[]>().default([]),

  // 6. ثيم وهوية ألوان الموقع المخصصة (Custom Brand Identity & Live Colors)
  brandTheme: varchar("brand_theme", { length: 50 }).default("teal").notNull(), // "teal" | "navy" | "emerald" | "burgundy" | "custom"
  brandPrimaryColor: varchar("brand_primary_color", { length: 50 }).default("#207281").notNull(),
  brandHeadingColor: varchar("brand_heading_color", { length: 50 }).default("#0a2c3d").notNull(),
  brandBackgroundColor: varchar("brand_background_color", { length: 50 }).default("#ffffff").notNull(),
  brandTextColor: varchar("brand_text_color", { length: 50 }).default("#212529").notNull(),
  brandFont: varchar("brand_font", { length: 50 }).default("aktiv").notNull(), // "aktiv" | "ibm" | "tajawal" | "cairo" | "almarai" | "bigvesta" | "custom"
  customFontUrl: text("custom_font_url"),
  customFontName: varchar("custom_font_name", { length: 100 }),

  // 7. البكسلات الإعلانية والتتبع (Advertising & Tracking Pixels)
  isTrackingEnabled: boolean("is_tracking_enabled").default(true).notNull(),
  snapchatPixelId: varchar("snapchat_pixel_id", { length: 100 }),
  tiktokPixelId: varchar("tiktok_pixel_id", { length: 100 }),
  metaPixelId: varchar("meta_pixel_id", { length: 100 }),
  googleTagId: varchar("google_tag_id", { length: 100 }),
  twitterPixelId: varchar("twitter_pixel_id", { length: 100 }),

  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type SystemSettingsSelect = typeof systemSettings.$inferSelect;
export type SystemSettingsInsert = typeof systemSettings.$inferInsert;
