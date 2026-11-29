import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  timestamp, 
  boolean, 
  integer,
  index
} from "drizzle-orm/pg-core";
import { users } from "./auth";

// ==========================================
// 1. ADS & MARKETING CAMPAIGN LANDING PAGES
// ==========================================

export const campaignLandingPages = pgTable("campaign_landing_pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(), // e.g. snap-offer, ramadan-special
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }).notNull(),
  headlineAr: text("headline_ar").notNull(),
  headlineEn: text("headline_en"),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  targetNationality: varchar("target_nationality", { length: 100 }),
  
  // Tracking Pixels
  snapchatPixelId: varchar("snapchat_pixel_id", { length: 100 }),
  tiktokPixelId: varchar("tiktok_pixel_id", { length: 100 }),
  metaPixelId: varchar("meta_pixel_id", { length: 100 }),
  googleAnalyticsId: varchar("google_analytics_id", { length: 100 }),

  countdownEndsAt: timestamp("countdown_ends_at", { withTimezone: true }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 2. GOOGLE REVIEWS CACHE (Fast SSR)
// ==========================================

export const googleReviewsCache = pgTable("google_reviews_cache", {
  id: varchar("id", { length: 255 }).primaryKey(),
  authorName: varchar("author_name", { length: 255 }).notNull(),
  authorPhotoUrl: text("author_photo_url"),
  rating: integer("rating").notNull(),
  textAr: text("text_ar"),
  textOriginal: text("text_original").notNull(),
  relativeTimeDescription: varchar("relative_time_description", { length: 100 }),
  reviewTimestamp: timestamp("review_timestamp", { withTimezone: true }),
  isDisplayed: boolean("is_displayed").default(true).notNull(),
  syncedAt: timestamp("synced_at", { withTimezone: true }).defaultNow().notNull()
});

// ==========================================
// 3. CAMPAIGN LEADS (طلبات واستفسارات الحملات الإعلانية)
// ==========================================

export const campaignLeads = pgTable("campaign_leads", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 25 }).notNull(),
  targetNationality: varchar("target_nationality", { length: 100 }),
  profession: varchar("profession", { length: 100 }),
  city: varchar("city", { length: 100 }),
  notes: text("notes"),
  campaignSlug: varchar("campaign_slug", { length: 100 }).default("offer"),
  trackingCode: varchar("tracking_code", { length: 50 }),
  assignedEmployeeId: text("assigned_employee_id").references(() => users.id, { onDelete: "set null" }),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),
  internalNotes: text("internal_notes"),
  status: varchar("status", { length: 50 }).default("new").notNull(), // new, claimed, contacted, converted, cancelled, deleted
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
