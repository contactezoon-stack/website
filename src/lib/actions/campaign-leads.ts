"use server";

import { db } from "@/db";
import { campaignLeads, notifications, clients, bookingRequests, workerCvs } from "@/db/schema";
import { sql, eq, or, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";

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
    // 1. Auto-migrate table if needed
    try {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS campaign_leads (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          full_name VARCHAR(255) NOT NULL,
          phone VARCHAR(25) NOT NULL,
          target_nationality VARCHAR(100),
          profession VARCHAR(100),
          city VARCHAR(100),
          notes TEXT,
          campaign_slug VARCHAR(100) DEFAULT 'offer',
          status VARCHAR(50) DEFAULT 'new' NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
        );
      `);
    } catch {
      // Table exists or already migrated
    }

    // 2. Validate clean phone & name
    const cleanName = input.fullName?.trim();
    const cleanPhone = input.phone?.trim().replace(/\s+/g, "");

    if (!cleanName || cleanName.length < 3) {
      return {
        success: false,
        error: "يرجى كتابة الاسم الثلاثي أو الكامل للتسجيل",
      };
    }

    if (!cleanPhone || cleanPhone.length < 9) {
      return {
        success: false,
        error: "يرجى كتابة رقم جوال صحيح للتواصل (مثال: 05XXXXXXXX)",
      };
    }

    // 3. Insert into marketing campaign_leads
    const [inserted] = await db
      .insert(campaignLeads)
      .values({
        fullName: cleanName,
        phone: cleanPhone,
        targetNationality: input.targetNationality?.trim() || "غير محدد",
        profession: input.profession?.trim() || "عاملة منزلية",
        city: input.city?.trim() || "غير محدد",
        notes: input.notes?.trim() || null,
        campaignSlug: input.campaignSlug?.trim() || "offer",
        status: "synced",
      })
      .returning({ id: campaignLeads.id });

    // 4. Create or update client in clients table
    let clientId: string;
    const [existingClient] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(eq(clients.primaryPhone, cleanPhone))
      .limit(1);

    if (existingClient) {
      clientId = existingClient.id;
      await db
        .update(clients)
        .set({
          fullName: cleanName,
          updatedAt: new Date(),
        })
        .where(eq(clients.id, clientId));
    } else {
      const generatedId = `9${Math.floor(100000000 + Math.random() * 900000000)}`;
      const [newClient] = await db
        .insert(clients)
        .values({
          fullName: cleanName,
          nationalId: generatedId,
          primaryPhone: cleanPhone,
        })
        .returning({ id: clients.id });
      clientId = newClient.id;
    }

    // 5. Find a worker CV for that nationality or fallback to any worker
    const targetNat = (input.targetNationality || "").trim();
    let [matchedWorker] = await db
      .select({ id: workerCvs.id })
      .from(workerCvs)
      .where(
        or(
          ilike(workerCvs.nationality, `%${targetNat}%`),
          ilike(workerCvs.fullNameAr, `%${targetNat}%`)
        )
      )
      .limit(1);

    if (!matchedWorker) {
      const [anyWorker] = await db.select({ id: workerCvs.id }).from(workerCvs).limit(1);
      matchedWorker = anyWorker;
    }

    // 6. Insert booking request so it appears in /admin/bookings inbox
    const isContactInquiry = input.campaignSlug === "home-contact" || input.campaignSlug === "contact-page";
    let trackingCode = isContactInquiry
      ? `KFR-INQ-2026-${Math.floor(1000 + Math.random() * 9000)}`
      : `KFR-CAM-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    if (clientId && matchedWorker) {
      const sourceLabel = input.campaignSlug === "home-contact"
        ? "الصفحة الرئيسية"
        : input.campaignSlug === "contact-page"
        ? "صفحة تواصل معنا"
        : "صفحة العروض";

      const notesDetails = isContactInquiry
        ? `📩 استفسار من الموقع [${sourceLabel}] • ${input.notes || ""}`
        : `🎯 عميل من الحملة الإعلانية (صفحة العروض) • الجنسية المطلوبة: ${input.targetNationality || "عام"} • المهنة: ${input.profession || "عاملة منزلية"}${input.city ? ` • المدينة: ${input.city}` : ""}${input.notes ? ` • ملاحظات: ${input.notes}` : ""}`;

      const [newBooking] = await db
        .insert(bookingRequests)
        .values({
          clientId,
          workerCvId: matchedWorker.id,
          trackingCode,
          status: "unassigned_new",
          notes: notesDetails,
        })
        .returning({ id: bookingRequests.id, trackingCode: bookingRequests.trackingCode });

      if (newBooking?.trackingCode) {
        trackingCode = newBooking.trackingCode;
      }
    }

    // 7. Send Instant Team Notification for all employees
    try {
      const notifTitle = isContactInquiry
        ? `📩 استفسار جديد من نموذج الموقع: ${cleanName}`
        : "🎯 عميل جديد من حملة الإعلانات";
      const notifMsg = isContactInquiry
        ? `العميل (${cleanName} - ${cleanPhone}) أرسل استفساراً جديداً: ${input.notes || "طلب استقدام"}. كود المتابعة: ${trackingCode}`
        : `العميل (${cleanName} - ${cleanPhone}) مهتم باستقدام [${input.targetNationality || "عام"}] عبر صفحة الإعلانات. كود الطلب: ${trackingCode}`;

      await db.insert(notifications).values({
        targetRole: "employee",
        title: notifTitle,
        message: notifMsg,
        type: "NEW_BOOKING",
        link: `/admin/bookings`,
      });
    } catch (notifErr) {
      console.debug(
        "Failed to create employee notification for lead:",
        notifErr,
      );
    }

    // 8. Revalidate paths
    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    revalidatePath("/offer");

    return {
      success: true,
      leadId: inserted?.id,
      trackingCode,
      message:
        "تم استلام طلبكم بنجاح! سيتواصل معكم مستشار الاستقدام فوراً لإنهاء الإجراءات.",
    };
  } catch (error: any) {
    console.error("submitCampaignLeadAction error:", error);
    return {
      success: false,
      error:
        error?.message ||
        "حدث خطأ مؤقت أثناء إرسال الطلب. يرجى المحاولة أو التواصل المباشر عبر الواتساب.",
    };
  }
}
