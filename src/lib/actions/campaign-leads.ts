"use server";

import { randomInt } from "node:crypto";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { db } from "@/db";
import { campaignLeads, notifications } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { extractDigits, normalizeDigits } from "@/lib/utils/digits";

export interface SubmitCampaignLeadInput {
  fullName: string;
  phone: string;
  targetNationality?: string;
  profession?: string;
  city?: string;
  notes?: string;
  campaignSlug?: string;
}

export async function submitCampaignLeadAction(
  input: SubmitCampaignLeadInput,
): Promise<{
  success: boolean;
  leadId?: string;
  trackingCode?: string;
  message?: string;
  error?: string;
}> {
  try {
    const rate = await enforceRateLimit({ namespace: "campaign_lead", limit: 10, windowMs: 60_000 });
    if (!rate.allowed) return { success: false, error: "يرجى إعادة المحاولة لاحقًا" };

    const cleanName = input.fullName?.trim();
    const normalizedPhoneRaw = normalizeDigits(input.phone || "").replace(/\s+/g, "");
    const phoneDigits = extractDigits(normalizedPhoneRaw);

    if (!cleanName || cleanName.length < 3) {
      return {
        success: false,
        error: "يرجى كتابة الاسم الثلاثي أو الكامل للتسجيل",
      };
    }

    if (!phoneDigits || phoneDigits.length < 8 || phoneDigits.length > 15) {
      return {
        success: false,
        error: "يرجى كتابة رقم جوال صحيح للتواصل (مثال: 05XXXXXXXX)",
      };
    }

    const cleanPhone = normalizedPhoneRaw.startsWith("+")
      ? `+${phoneDigits}`
      : phoneDigits;

    const slug = input.campaignSlug?.trim() || "offer";
    const isContactInquiry = slug === "home-contact" || slug === "contact-page";
    const year = new Date().getUTCFullYear();
    const suffix = randomInt(1000, 9999);
    const trackingCode = isContactInquiry
      ? `KFR-INQ-${year}-${suffix}`
      : `KFR-CAM-${year}-${suffix}`;

    const [inserted] = await db
      .insert(campaignLeads)
      .values({
        fullName: cleanName,
        phone: cleanPhone,
        targetNationality: input.targetNationality?.trim() || "غير محدد",
        profession: input.profession?.trim() || "عاملة منزلية",
        city: normalizeDigits(input.city || "") || input.city?.trim() || "غير محدد",
        notes: input.notes?.trim() || null,
        campaignSlug: slug,
        trackingCode,
        status: "new",
      })
      .returning({ id: campaignLeads.id, trackingCode: campaignLeads.trackingCode });

    const finalCode = inserted?.trackingCode || trackingCode;

    try {
      const notifTitle = isContactInquiry
        ? `📩 استفسار جديد من نموذج الموقع: ${cleanName}`
        : "🎯 عميل جديد من حملة الإعلانات";
      const notifMsg = isContactInquiry
        ? `العميل (${cleanName} - ${cleanPhone}) أرسل استفساراً جديداً: ${input.notes || "طلب استقدام"}. كود المتابعة: ${finalCode}`
        : `العميل (${cleanName} - ${cleanPhone}) مهتم باستقدام [${input.targetNationality || "عام"}] عبر صفحة الإعلانات. كود الطلب: ${finalCode}`;

      await db.insert(notifications).values({
        targetRole: "employee",
        title: notifTitle,
        message: notifMsg,
        type: isContactInquiry ? "WEBSITE_INQUIRY" : "CAMPAIGN_LEAD",
        link: `/admin/bookings`,
      });
    } catch (notifErr) {
      console.debug(
        "Failed to create employee notification for lead:",
        notifErr,
      );
    }

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    revalidatePath("/offer");

    return {
      success: true,
      leadId: inserted?.id,
      trackingCode: finalCode,
      message:
        "تم استلام طلبكم بنجاح! سيتواصل معكم مستشار الاستقدام فوراً لإنهاء الإجراءات.",
    };
  } catch (error: unknown) {
    console.error("submitCampaignLeadAction error:", error);
    return {
      success: false,
      error: "حدث خطأ مؤقت أثناء إرسال الطلب. يرجى المحاولة أو التواصل المباشر عبر الواتساب.",
    };
  }
}
