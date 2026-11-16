"use server";

import { db } from "@/db";
import { systemSettings, SystemSettingsSelect, SystemSettingsInsert, bookingRequests } from "@/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export type SystemSettingsData = SystemSettingsSelect;

/**
 * جلب إعدادات النظام الحالية
 */
export async function getSystemSettingsAction(): Promise<{
  success: boolean;
  settings: SystemSettingsData;
  error?: string;
}> {
  try {
    try {
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS hero_banner_images jsonb DEFAULT '[]'::jsonb;`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS brand_theme varchar(50) DEFAULT 'teal';`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS brand_primary_color varchar(50) DEFAULT '#207281';`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS brand_heading_color varchar(50) DEFAULT '#0a2c3d';`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS brand_background_color varchar(50) DEFAULT '#ffffff';`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS brand_text_color varchar(50) DEFAULT '#212529';`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS is_tracking_enabled boolean DEFAULT true;`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS snapchat_pixel_id varchar(100);`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS tiktok_pixel_id varchar(100);`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS meta_pixel_id varchar(100);`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS google_tag_id varchar(100);`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS twitter_pixel_id varchar(100);`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS brand_font varchar(50) DEFAULT 'aktiv';`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS custom_font_url text;`
      );
      await db.execute(
        sql`ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS custom_font_name varchar(100);`
      );
    } catch {
      // Columns might already exist or handled
    }

    const [existing] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.id, "default"))
      .limit(1);

    if (existing) {
      return {
        success: true,
        settings: {
          ...existing,
          brandTheme: existing.brandTheme || "teal",
          brandFont: existing.brandFont || "aktiv",
          customFontUrl: existing.customFontUrl || null,
          customFontName: existing.customFontName || null,
          heroBannerImages: Array.isArray(existing.heroBannerImages)
            ? existing.heroBannerImages
            : [],
        },
      };
    }

    // إذا لم تكن موجودة، نقوم بإنشاء السجل الافتراضي
    const [created] = await db
      .insert(systemSettings)
      .values({ id: "default" })
      .returning();

    return {
      success: true,
      settings: {
        ...created,
        brandTheme: created.brandTheme || "teal",
        brandFont: created.brandFont || "aktiv",
        customFontUrl: created.customFontUrl || null,
        customFontName: created.customFontName || null,
        heroBannerImages: Array.isArray(created.heroBannerImages)
          ? created.heroBannerImages
          : [],
      },
    };
  } catch (error: any) {
    console.error("Failed to get system settings:", error);
    // إرجاع قيم افتراضية آمنة في حال أي تعذر مؤقت
    const fallbackSettings: SystemSettingsData = {
      id: "default",
      orderCooldownMinutes: 2,
      isOrderCooldownEnabled: true,
      maxActiveLeadsPerEmployee: 10,
      socialTwitter: "https://twitter.com/kafaa_rec",
      socialInstagram: "https://instagram.com/kafaa_rec",
      socialSnapchat: "https://snapchat.com/add/kafaa_rec",
      socialTiktok: "https://tiktok.com/@kafaa_rec",
      socialWhatsapp: "966532986666",
      socialFacebook: "https://facebook.com/kafaarec",
      socialLinkedin: "https://linkedin.com/company/kafaa-recruitment",
      socialYoutube: "https://youtube.com/@kafaa_rec",
      officeNameAr: "شركة كفاءة للإستقدام",
      officeNameEn: "Kafaa Recruitment Company",
      musanedLicenseNumber: "4027836",
      commercialRegistration: "1010000000",
      taxNumber: "300000000000003",
      contactPhone: "0163637171",
      contactEmail: "info@kafaa-recruitment.com",
      officeAddress: "طريق زامل السليم، عنيزة، منطقة القصيم، المملكة العربية السعودية",
      notifyOnNewBooking: true,
      notifyOnMusanedUpdate: true,
      soundAlertsEnabled: true,
      heroBannerImages: [],
      brandTheme: "teal",
      brandPrimaryColor: "#207281",
      brandHeadingColor: "#0a2c3d",
      brandBackgroundColor: "#ffffff",
      brandTextColor: "#212529",
      brandFont: "aktiv",
      customFontUrl: null,
      customFontName: null,
      isTrackingEnabled: true,
      snapchatPixelId: null,
      tiktokPixelId: null,
      metaPixelId: null,
      googleTagId: null,
      twitterPixelId: null,
      updatedAt: new Date(),
    };
    return { success: true, settings: fallbackSettings };
  }
}

/**
 * تحديث إعدادات النظام
 */
export async function updateSystemSettingsAction(
  data: Partial<SystemSettingsInsert>
): Promise<{
  success: boolean;
  settings?: SystemSettingsData;
  message?: string;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يمتلك صلاحية تعديل الإعدادات العامة" };
    }

    const { id, updatedAt, ...updatePayload } = data;

    const [updated] = await db
      .insert(systemSettings)
      .values({
        id: "default",
        ...updatePayload,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: systemSettings.id,
        set: {
          ...updatePayload,
          updatedAt: new Date(),
        },
      })
      .returning();

    revalidatePath("/admin/settings");
    revalidatePath("/admin/bookings");
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/workers");
    revalidatePath("/offer");
    revalidatePath("/contact");
    revalidatePath("/about");
    revalidatePath("/packages");
    revalidatePath("/procedures");
    revalidatePath("/track");

    return {
      success: true,
      settings: updated,
      message: "تم حفظ وتطبيق الإعدادات بنجاح!",
    };
  } catch (error: any) {
    console.error("Failed to update system settings:", error);
    return {
      success: false,
      error: error?.message || "حدث خطأ أثناء حفظ الإعدادات",
    };
  }
}

/**
 * فحص حالة سكون الموظف الحالية المتبقية بالثواني
 */
export async function checkEmployeeCooldownAction(employeeId?: string): Promise<{
  inCooldown: boolean;
  remainingSeconds: number;
  cooldownMinutes: number;
  lastClaimedAt?: string;
}> {
  try {
    const session = await getCurrentSession();
    const targetUserId = employeeId || session?.id;

    if (!targetUserId) {
      return { inCooldown: false, remainingSeconds: 0, cooldownMinutes: 0 };
    }

    const [settings] = await db
      .select({
        cooldownMinutes: systemSettings.orderCooldownMinutes,
        isEnabled: systemSettings.isOrderCooldownEnabled,
      })
      .from(systemSettings)
      .where(eq(systemSettings.id, "default"))
      .limit(1);

    if (!settings || !settings.isEnabled || settings.cooldownMinutes <= 0) {
      return { inCooldown: false, remainingSeconds: 0, cooldownMinutes: 0 };
    }

    // جلب آخر طلب قام الموظف باستلامه
    const [lastBooking] = await db
      .select({ claimedAt: bookingRequests.claimedAt })
      .from(bookingRequests)
      .where(eq(bookingRequests.assignedEmployeeId, targetUserId))
      .orderBy(desc(bookingRequests.claimedAt))
      .limit(1);

    if (!lastBooking?.claimedAt) {
      return {
        inCooldown: false,
        remainingSeconds: 0,
        cooldownMinutes: settings.cooldownMinutes,
      };
    }

    const diffMs = Date.now() - new Date(lastBooking.claimedAt).getTime();
    const cooldownMs = settings.cooldownMinutes * 60 * 1000;

    if (diffMs < cooldownMs) {
      const remainingSeconds = Math.ceil((cooldownMs - diffMs) / 1000);
      return {
        inCooldown: true,
        remainingSeconds,
        cooldownMinutes: settings.cooldownMinutes,
        lastClaimedAt: lastBooking.claimedAt.toISOString(),
      };
    }

    return {
      inCooldown: false,
      remainingSeconds: 0,
      cooldownMinutes: settings.cooldownMinutes,
      lastClaimedAt: lastBooking.claimedAt.toISOString(),
    };
  } catch (error) {
    console.error("checkEmployeeCooldownAction error:", error);
    return { inCooldown: false, remainingSeconds: 0, cooldownMinutes: 0 };
  }
}
