"use server";

import { db } from "@/db";
import { systemSettings, SystemSettingsSelect, SystemSettingsInsert, bookingRequests } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { canManageInternalModule } from "@/lib/auth/roles";
import { recordSystemAudit } from "@/lib/audit";
import { validPixelId } from "@/lib/tracking/consent";
import { safeBrandColor, safeBrandFont } from "@/lib/security/theme";
import { publicDomain } from "@/lib/r2";
import { revalidatePath, revalidateTag } from "next/cache";
import { runPublicCachedQuery } from "@/lib/utils/cache";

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
    const existing = await runPublicCachedQuery(
      ["system-settings-default"],
      ["public-settings"],
      300,
      async () => {
        const [row] = await db
          .select()
          .from(systemSettings)
          .where(eq(systemSettings.id, "default"))
          .limit(1);
        return row ?? null;
      }
    );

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

  } catch {
    console.error("Failed to read system settings");
  }
  {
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
    const invalidPixel = [updatePayload.snapchatPixelId, updatePayload.tiktokPixelId, updatePayload.metaPixelId,
      updatePayload.googleTagId, updatePayload.twitterPixelId].some((value) => value && !validPixelId(value));
    const invalidColor = [updatePayload.brandPrimaryColor, updatePayload.brandHeadingColor, updatePayload.brandBackgroundColor,
      updatePayload.brandTextColor].some((value) => value !== undefined && !safeBrandColor(value));
    if (invalidPixel || invalidColor || (updatePayload.customFontUrl && !safeBrandFont(updatePayload.customFontUrl, publicDomain))) {
      return { success: false, error: "إعداد الهوية أو التتبع غير صالح" };
    }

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

    await recordSystemAudit({ userId: session.id, action: "settings.update", entityType: "settings", entityId: "default" });
    revalidateTag("public-settings", "max");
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
  } catch (error: unknown) {
    console.error("Failed to update system settings:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "حدث خطأ أثناء حفظ الإعدادات",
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
    const targetUserId = canManageInternalModule(session, "bookings", "canView")
      ? (session.role === "admin" ? employeeId || session.id : session.id) : null;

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
