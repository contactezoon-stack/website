"use server";

import { randomInt } from "node:crypto";
import { db } from "@/db";
import {
  bookingRequests,
  clients,
  workerCvs,
  users,
  recruitmentContracts,
  systemSettings,
  campaignLeads,
} from "@/db/schema";
import { eq, desc, and, or, sql, notInArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";
import { canManageInternalModule } from "@/lib/auth/roles";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { normalizeDigits } from "@/lib/utils/digits";
import {
  cancelBookingAtomicQuery,
  convertBookingToContractAtomicQuery,
  createPublicBookingAtomicQuery,
  deleteBookingAtomicQuery,
  releaseExpiredReservationsQuery,
  RESERVATION_HOLD_HOURS,
} from "@/lib/functional/booking-queries";
import { resolvePublicClientOwnership } from "@/lib/functional/client-protection";
import { publicBookingSchema, type CreateBookingPublicInput } from "@/lib/validations/booking";
import { safeWorkerPublicMediaUrl } from "@/lib/security/worker-media-access";
import { sanedBook, sanedLinked } from "@/lib/saned/client";
import { refreshSanedCvs } from "@/lib/saned/refresh";
import { bookingMessage, saudiMobile } from "@/lib/saned/map";

// ==========================================
// Types
// ==========================================

export interface BookingLeadItem {
  id: string;
  trackingCode: string;
  status: "unassigned_new" | "claimed" | "contacted" | "converted_to_contract" | "cancelled";
  notes: string | null;
  internalNotes: string | null;
  claimedAt: string | null;
  reservedUntil?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt: string;
  visaNumber?: string | null;

  // Website / Campaign Inquiry extra fields
  isWebsiteInquiry?: boolean;
  inquiryTopic?: string;
  contactPreference?: "whatsapp" | "phone";
  inquiryMessage?: string;

  // Client Info
  client: {
    id: string;
    fullName: string;
    primaryPhone: string;
    secondaryPhone?: string | null;
    nationalId?: string | null;
    hijriBirthDate?: string | null;
    city?: string | null;
  };

  // Worker Info
  worker: {
    id: string;
    referenceCode: string;
    fullNameAr: string;
    fullNameEn: string;
    nationality: string;
    nationalityAr: string;
    profession: string;
    professionAr: string;
    personalPhotoUrl: string;
    monthlySalary: number;
    recruitmentPrice: number;
    status: string;
  };

  // Assigned Employee
  assignedEmployee: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface BookingsStats {
  total: number;
  unassignedNew: number;
  myLeads: number;
  contacted: number;
  convertedToContract: number;
  cancelled: number;
  websiteInquiries: number;
}

function getNatAr(nat: string): string {
  const n = (nat || "").toLowerCase();
  if (n.includes("phil") || n.includes("فلبين")) return "الفلبين";
  if (n.includes("indo") || n.includes("إندونيسيا")) return "إندونيسيا";
  if (n.includes("sri") || n.includes("سيرلانكا") || n.includes("سريلانكا")) return "سيرلانكا";
  if (n.includes("ethiop") || n.includes("إثيوبيا")) return "إثيوبيا";
  if (n.includes("keny") || n.includes("كينيا")) return "كينيا";
  if (n.includes("ugan") || n.includes("أوغندا")) return "أوغندا";
  return nat || "غير محدد";
}

function mapCampaignLeadStatus(raw: string): BookingLeadItem["status"] {
  if (raw === "claimed") return "claimed";
  if (raw === "contacted" || raw === "qualified") return "contacted";
  if (raw === "converted") return "converted_to_contract";
  if (raw === "cancelled") return "cancelled";
  return "unassigned_new";
}

// ==========================================
// 1. Get Bookings List (with 24h auto-expiry + direct inquiry inbox)
// ==========================================

export async function getBookingsAction(filters?: {
  tab?: "unassigned" | "my_leads" | "all" | "converted" | "cancelled" | "website_inquiries";
  searchQuery?: string;
}): Promise<{
  leads: BookingLeadItem[];
  stats: BookingsStats;
  currentUserId: string;
  currentUserRole: string;
  currentUserName: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!canManageInternalModule(session, "bookings", "canView")) {
      throw new Error("Unauthorized");
    }

    const currentUserId = session.id;
    const currentUserRole = session.role;
    const currentUserName = session.name;

    // Auto-release expired 24h temporary worker reservations cleanly before listing
    await db.execute(releaseExpiredReservationsQuery()).catch((err) => {
      console.warn("releaseExpiredReservations warning:", err);
    });

    // Fetch real booking requests (with leftJoin on workerCvs so nullable worker rows stay visible)
    const rows = await db
      .select({
        booking: bookingRequests,
        client: clients,
        worker: workerCvs,
        employee: users,
      })
      .from(bookingRequests)
      .innerJoin(clients, eq(bookingRequests.clientId, clients.id))
      .leftJoin(workerCvs, eq(bookingRequests.workerCvId, workerCvs.id))
      .leftJoin(users, eq(bookingRequests.assignedEmployeeId, users.id))
      .orderBy(desc(bookingRequests.createdAt));

    // Fetch direct campaign/website inquiries directly without fake clients or forced workers
    const leadRows = await db
      .select({
        lead: campaignLeads,
        employee: users,
      })
      .from(campaignLeads)
      .leftJoin(users, eq(campaignLeads.assignedEmployeeId, users.id))
      .where(notInArray(campaignLeads.status, ["synced", "deleted"]))
      .orderBy(desc(campaignLeads.createdAt));

    const mappedBookings: BookingLeadItem[] = rows.map(({ booking, client, worker, employee }) => {
      const isLegacyInquiry =
        !worker ||
        booking.trackingCode.startsWith("KFR-INQ") ||
        booking.trackingCode.startsWith("KFR-CAM") ||
        (booking.notes?.includes("استفسار من الموقع") ?? false);

      const inquiryTopic =
        booking.notes?.match(/\[الموضوع:\s*([^\]]+)\]/)?.[1] ||
        (isLegacyInquiry ? "خدمة العملاء واقتراحات" : undefined);

      const contactPreference = booking.notes?.includes("وسيلة التواصل: اتصال")
        ? "phone"
        : "whatsapp";

      let inquiryMessage = "";
      if (booking.notes) {
        const lastBracket = booking.notes.lastIndexOf("]");
        inquiryMessage = lastBracket !== -1 ? booking.notes.slice(lastBracket + 1).trim() : booking.notes;
      }

      const explicitCity = booking.notes?.match(/المدينة:\s*([^\s•]+)/)?.[1] || null;
      const displayNationalId =
        client.nationalId && !client.nationalId.startsWith("9") && !isLegacyInquiry
          ? client.nationalId
          : null;

      return {
        id: booking.id,
        trackingCode: booking.trackingCode,
        status: booking.status as BookingLeadItem["status"],
        notes: booking.notes,
        internalNotes: booking.internalNotes,
        claimedAt: booking.claimedAt ? new Date(booking.claimedAt).toISOString() : null,
        reservedUntil: booking.reservedUntil ? new Date(booking.reservedUntil).toISOString() : null,
        cancellationReason: booking.cancellationReason || null,
        createdAt: booking.createdAt ? new Date(booking.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: booking.updatedAt ? new Date(booking.updatedAt).toISOString() : new Date().toISOString(),
        visaNumber: booking.visaNumber,
        isWebsiteInquiry: isLegacyInquiry,
        inquiryTopic,
        contactPreference,
        inquiryMessage,
        client: {
          id: client.id,
          fullName: client.fullName,
          primaryPhone: client.primaryPhone,
          secondaryPhone: client.secondaryPhone,
          nationalId: displayNationalId,
          hijriBirthDate: isLegacyInquiry ? null : client.hijriBirthDate,
          city: explicitCity,
        },
        worker:
          isLegacyInquiry || !worker
            ? {
                id: worker?.id || "",
                referenceCode: "استفسار عام",
                fullNameAr: "طلب / استفسار عام (بدون عاملة محددة)",
                fullNameEn: "General Inquiry (No Worker Selected)",
                nationality: "عام",
                nationalityAr: "حسب الرغبة",
                profession: "استشارة استقدام",
                professionAr: "طلب استشارة / باقة",
                personalPhotoUrl: "/logo-emblem.svg",
                monthlySalary: 0,
                recruitmentPrice: 0,
                status: "inquiry",
              }
            : {
                id: worker.id,
                referenceCode: worker.referenceCode,
                fullNameAr: worker.fullNameAr || worker.fullNameEn,
                fullNameEn: worker.fullNameEn,
                nationality: worker.nationality,
                nationalityAr: getNatAr(worker.nationality),
                profession: worker.profession || "عاملة منزلية",
                professionAr: worker.profession || "عاملة منزلية ورعاية أطفال",
                personalPhotoUrl: safeWorkerPublicMediaUrl(worker.personalPhotoUrl) || "/logo-emblem.svg",
                monthlySalary: Number(worker.monthlySalary) || 1500,
                recruitmentPrice: Number(worker.recruitmentPrice) || 13500,
                status: worker.status,
              },
        assignedEmployee: employee
          ? { id: employee.id, name: employee.name, email: employee.email }
          : null,
      };
    });

    const mappedInquiries: BookingLeadItem[] = leadRows.map(({ lead, employee }) => {
      const slug = lead.campaignSlug || "offer";
      const isContactInquiry = slug === "home-contact" || slug === "contact-page" || Boolean(lead.trackingCode?.startsWith("KFR-INQ"));
      const inquiryTopic =
        lead.notes?.match(/\[الموضوع:\s*([^\]]+)\]/)?.[1] ||
        (isContactInquiry ? "خدمة العملاء واقتراحات" : `حملة إعلانية (${lead.targetNationality || "عام"})`);
      const contactPreference = lead.notes?.includes("وسيلة التواصل: اتصال") ? "phone" : "whatsapp";

      let inquiryMessage = lead.notes || "";
      const lastBracket = inquiryMessage.lastIndexOf("]");
      if (lastBracket !== -1) {
        inquiryMessage = inquiryMessage.slice(lastBracket + 1).trim();
      }

      const fallbackCode = `${isContactInquiry ? "KFR-INQ" : "KFR-CAM"}-${lead.id.slice(0, 8).toUpperCase()}`;

      return {
        id: lead.id,
        trackingCode: lead.trackingCode || fallbackCode,
        status: mapCampaignLeadStatus(lead.status),
        notes: isContactInquiry
          ? `📩 استفسار من الموقع • ${lead.notes || ""}`
          : `🎯 عميل من الحملة الإعلانية (${slug}) • الجنسية المطلوبة: ${lead.targetNationality || "عام"} • المهنة: ${lead.profession || "عاملة منزلية"}${lead.city && lead.city !== "غير محدد" ? ` • المدينة: ${lead.city}` : ""}${lead.notes ? ` • ملاحظات: ${lead.notes}` : ""}`,
        internalNotes: lead.internalNotes,
        claimedAt: lead.claimedAt ? new Date(lead.claimedAt).toISOString() : null,
        reservedUntil: null,
        cancellationReason: null,
        createdAt: lead.createdAt ? new Date(lead.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: lead.updatedAt ? new Date(lead.updatedAt).toISOString() : new Date().toISOString(),
        visaNumber: null,
        isWebsiteInquiry: true,
        inquiryTopic,
        contactPreference,
        inquiryMessage,
        client: {
          id: lead.id,
          fullName: lead.fullName,
          primaryPhone: lead.phone,
          secondaryPhone: null,
          nationalId: null,
          hijriBirthDate: null,
          city: lead.city && lead.city !== "غير محدد" ? lead.city : null,
        },
        worker: {
          id: "",
          referenceCode: "بدون عاملة محددة",
          fullNameAr: `استفسار عام (${lead.targetNationality || "حسب الرغبة"})`,
          fullNameEn: `General Inquiry (${lead.targetNationality || "Open"})`,
          nationality: lead.targetNationality || "عام",
          nationalityAr: lead.targetNationality && lead.targetNationality !== "غير محدد" ? getNatAr(lead.targetNationality) : "حسب الرغبة",
          profession: lead.profession || "عاملة منزلية",
          professionAr: lead.profession || "طلب استشارة / باقة",
          personalPhotoUrl: "/logo-emblem.svg",
          monthlySalary: 0,
          recruitmentPrice: 0,
          status: "inquiry",
        },
        assignedEmployee: employee
          ? { id: employee.id, name: employee.name, email: employee.email }
          : null,
      };
    });

    const allMapped = [...mappedBookings, ...mappedInquiries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const stats: BookingsStats = {
      total: allMapped.length,
      unassignedNew: allMapped.filter((b) => b.status === "unassigned_new").length,
      myLeads: allMapped.filter(
        (b) => b.assignedEmployee?.id === currentUserId && (b.status === "claimed" || b.status === "contacted"),
      ).length,
      contacted: allMapped.filter((b) => b.status === "contacted").length,
      convertedToContract: allMapped.filter((b) => b.status === "converted_to_contract").length,
      cancelled: allMapped.filter((b) => b.status === "cancelled").length,
      websiteInquiries: allMapped.filter((b) => b.isWebsiteInquiry).length,
    };

    let filtered = allMapped;
    const tab = filters?.tab || (stats.unassignedNew > 0 ? "unassigned" : "my_leads");

    if (tab === "website_inquiries") {
      filtered = allMapped.filter((b) => b.isWebsiteInquiry);
    } else if (currentUserRole === "employee") {
      if (tab === "unassigned") {
        filtered = allMapped.filter((b) => b.status === "unassigned_new");
      } else if (tab === "my_leads") {
        filtered = allMapped.filter(
          (b) => b.assignedEmployee?.id === currentUserId && (b.status === "claimed" || b.status === "contacted"),
        );
      } else if (tab === "converted") {
        filtered = allMapped.filter((b) => b.assignedEmployee?.id === currentUserId && b.status === "converted_to_contract");
      } else if (tab === "cancelled") {
        filtered = allMapped.filter((b) => b.assignedEmployee?.id === currentUserId && b.status === "cancelled");
      }
    } else {
      if (tab === "unassigned") {
        filtered = allMapped.filter((b) => b.status === "unassigned_new");
      } else if (tab === "my_leads") {
        filtered = allMapped.filter((b) => b.status === "claimed" || b.status === "contacted");
      } else if (tab === "converted") {
        filtered = allMapped.filter((b) => b.status === "converted_to_contract");
      } else if (tab === "cancelled") {
        filtered = allMapped.filter((b) => b.status === "cancelled");
      }
    }

    if (filters?.searchQuery) {
      const q = normalizeDigits(filters.searchQuery).toLowerCase().trim();
      filtered = filtered.filter(
        (b) =>
          b.client.fullName.toLowerCase().includes(q) ||
          b.client.primaryPhone.includes(q) ||
          b.trackingCode.toLowerCase().includes(q) ||
          b.worker.fullNameAr.toLowerCase().includes(q) ||
          b.worker.referenceCode.toLowerCase().includes(q),
      );
    }

    return {
      leads: filtered,
      stats,
      currentUserId,
      currentUserRole,
      currentUserName,
    };
  } catch (error: unknown) {
    console.error("Failed to get bookings:", error);
    return {
      leads: [],
      stats: { total: 0, unassignedNew: 0, myLeads: 0, contacted: 0, convertedToContract: 0, cancelled: 0, websiteInquiries: 0 },
      currentUserId: "",
      currentUserRole: "employee",
      currentUserName: "",
    };
  }
}

// ==========================================
// 2. Claim Booking / Inquiry Action (First-to-Claim)
// ==========================================
export async function claimBookingAction(bookingId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!canManageInternalModule(session, "bookings", "canEdit")) {
      return { success: false, error: "غير مصرح لك باستلام الطلبات" };
    }

    const verifiedUserId = session.id;

    await db.execute(releaseExpiredReservationsQuery()).catch(() => {});

    // Employee Cooldown Check
    try {
      const [settings] = await db
        .select({
          cooldownMinutes: systemSettings.orderCooldownMinutes,
          isEnabled: systemSettings.isOrderCooldownEnabled,
        })
        .from(systemSettings)
        .where(eq(systemSettings.id, "default"))
        .limit(1);

      if (settings?.isEnabled && settings.cooldownMinutes > 0) {
        const [lastClaim] = await db
          .select({ claimedAt: bookingRequests.claimedAt })
          .from(bookingRequests)
          .where(eq(bookingRequests.assignedEmployeeId, verifiedUserId))
          .orderBy(desc(bookingRequests.claimedAt))
          .limit(1);

        if (lastClaim?.claimedAt) {
          const diffMs = Date.now() - new Date(lastClaim.claimedAt).getTime();
          const cooldownMs = settings.cooldownMinutes * 60 * 1000;
          if (diffMs < cooldownMs) {
            const remainingSec = Math.ceil((cooldownMs - diffMs) / 1000);
            const min = Math.floor(remainingSec / 60);
            const sec = remainingSec % 60;
            const timeText = min > 0 ? `${min} دقيقة و ${sec} ثانية` : `${sec} ثانية`;
            return {
              success: false,
              error: `فترة سكون نشطة: يرجى الانتظار حتى انتهاء مدة السكون (المتبقي: ${timeText}) قبل قبول طلب جديد، وفق إعدادات التوزيع العادل للنظام.`,
            };
          }
        }
      }
    } catch (cooldownErr) {
      console.error("Cooldown check error:", cooldownErr);
    }

    const [isBookingRow] = await db
      .select({ id: bookingRequests.id })
      .from(bookingRequests)
      .where(eq(bookingRequests.id, bookingId))
      .limit(1);

    if (isBookingRow) {
      const result = await db
        .update(bookingRequests)
        .set({
          assignedEmployeeId: verifiedUserId,
          claimedAt: new Date(),
          status: "claimed",
          updatedAt: new Date(),
          internalNotes: sql`COALESCE(${bookingRequests.internalNotes}, '') || '\n[' || TO_CHAR(NOW(), 'YYYY-MM-DD HH24:MI') || '] تم استلام الطلب من قبل الموظف: ' || ${session.name}`,
        })
        .where(
          and(
            eq(bookingRequests.id, bookingId),
            eq(bookingRequests.status, "unassigned_new"),
            or(sql`${bookingRequests.reservedUntil} IS NULL`, sql`${bookingRequests.reservedUntil} > NOW()`),
          ),
        )
        .returning({ id: bookingRequests.id, trackingCode: bookingRequests.trackingCode });

      if (result.length === 0) {
        const [current] = await db
          .select({ employeeName: users.name, status: bookingRequests.status, reason: bookingRequests.cancellationReason })
          .from(bookingRequests)
          .leftJoin(users, eq(bookingRequests.assignedEmployeeId, users.id))
          .where(eq(bookingRequests.id, bookingId))
          .limit(1);

        if (current?.reason === "reservation_expired_24h") {
          return { success: false, error: "انتهت مهلة الحجز المؤقت (24 ساعة) وتم تحرير السيرة الذاتية تلقائياً." };
        }
        const owner = current?.employeeName || "زميل آخر في الفريق";
        return { success: false, error: `عفواً! لقد سبقك الزميل (${owner}) في استلام هذا الطلب للتو.` };
      }
    } else {
      const claimedLead = await db
        .update(campaignLeads)
        .set({
          assignedEmployeeId: verifiedUserId,
          claimedAt: new Date(),
          status: "claimed",
          updatedAt: new Date(),
          internalNotes: sql`COALESCE(${campaignLeads.internalNotes}, '') || '\n[' || TO_CHAR(NOW(), 'YYYY-MM-DD HH24:MI') || '] تم استلام الاستفسار من قبل الموظف: ' || ${session.name}`,
        })
        .where(and(eq(campaignLeads.id, bookingId), eq(campaignLeads.status, "new")))
        .returning({ id: campaignLeads.id });

      if (claimedLead.length === 0) {
        const [current] = await db
          .select({ employeeName: users.name })
          .from(campaignLeads)
          .leftJoin(users, eq(campaignLeads.assignedEmployeeId, users.id))
          .where(eq(campaignLeads.id, bookingId))
          .limit(1);
        const owner = current?.employeeName || "زميل آخر في الفريق";
        return { success: false, error: `عفواً! لقد سبقك الزميل (${owner}) في استلام هذا الطلب للتو.` };
      }
    }

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");

    return {
      success: true,
      message: `تم احتساب الطلب لك بنجاح! تم نقله إلى قائمة "طلباتك قيد المتابعة والتواصل".`,
    };
  } catch (error: unknown) {
    console.error("Error claiming booking:", error);
    return { success: false, error: error instanceof Error ? error.message : "حدث خطأ أثناء استلام الطلب" };
  }
}

// ==========================================
// 3. Update Booking Status & Atomic Contract Conversion / Cancellation
// ==========================================
export async function updateBookingStatusAction(
  bookingId: string,
  newStatus: "claimed" | "contacted" | "converted_to_contract" | "cancelled",
  internalNotes?: string,
  contractData?: {
    visaNumber?: string;
    musanedContractNumber?: string;
    arrivalCity?: string;
    intermediaryNumber?: string;
  },
): Promise<{ success: boolean; contractId?: string; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!canManageInternalModule(session, "bookings", "canEdit")) {
      return { success: false, error: "غير مصرح" };
    }

    await db.execute(releaseExpiredReservationsQuery()).catch(() => {});

    const restrictToEmployeeId = session.role === "admin" ? null : session.id;
    const bookingScope = and(
      eq(bookingRequests.id, bookingId),
      restrictToEmployeeId ? eq(bookingRequests.assignedEmployeeId, restrictToEmployeeId) : undefined,
    );

    const [booking] = await db
      .select({
        id: bookingRequests.id,
        clientId: bookingRequests.clientId,
        workerCvId: bookingRequests.workerCvId,
        trackingCode: bookingRequests.trackingCode,
        status: bookingRequests.status,
        visaNumber: bookingRequests.visaNumber,
        currentNotes: bookingRequests.internalNotes,
      })
      .from(bookingRequests)
      .where(bookingScope)
      .limit(1);

    const authorName = session.name || "الموظف";
    const timeFormatted = new Intl.DateTimeFormat("ar-SA", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    // Handle direct campaign_leads inquiry if not in bookingRequests
    if (!booking) {
      const leadScope = and(
        eq(campaignLeads.id, bookingId),
        restrictToEmployeeId ? eq(campaignLeads.assignedEmployeeId, restrictToEmployeeId) : undefined,
      );
      const [lead] = await db.select().from(campaignLeads).where(leadScope).limit(1);
      if (!lead) {
        return { success: false, error: "الطلب غير موجود" };
      }

      if (newStatus === "converted_to_contract") {
        return {
          success: false,
          error: "هذا سجل استفسار عام بدون عاملة محددة؛ لا يمكن تحويله مباشرة لعقد دون حجز عاملة محددة.",
        };
      }

      let updatedLeadNotes = lead.internalNotes;
      if (internalNotes && internalNotes.trim().length > 0) {
        const noteEntry = `• [${timeFormatted} - ${authorName}]: ${internalNotes.trim()}`;
        updatedLeadNotes = lead.internalNotes ? `${lead.internalNotes}\n${noteEntry}` : noteEntry;
      }

      await db
        .update(campaignLeads)
        .set({
          status: newStatus === "cancelled" ? "cancelled" : newStatus,
          internalNotes: updatedLeadNotes,
          updatedAt: new Date(),
        })
        .where(leadScope);

      revalidatePath("/admin/bookings");
      revalidatePath("/admin");
      return { success: true };
    }

    let updatedNotes = booking.currentNotes;
    if (internalNotes && internalNotes.trim().length > 0) {
      const noteEntry = `• [${timeFormatted} - ${authorName}]: ${internalNotes.trim()}`;
      updatedNotes = booking.currentNotes ? `${booking.currentNotes}\n${noteEntry}` : noteEntry;
    }

    if (newStatus === "cancelled") {
      if (booking.status === "converted_to_contract") {
        return { success: false, error: "لا يمكن إلغاء طلب تم تحويله إلى عقد مساند رسمي بالفعل" };
      }
      const res = await db.execute(
        cancelBookingAtomicQuery({
          bookingId: booking.id,
          actorId: session.id,
          restrictToEmployeeId,
          updatedNotes: updatedNotes ?? null,
          reason: "staff_cancelled",
        }),
      );
      if (!res.rows.length) {
        return { success: false, error: "تعذر إلغاء الطلب أو قد يكون ملغى بالفعل" };
      }

      revalidatePath("/admin/bookings");
      revalidatePath("/admin/workers");
      revalidatePath("/workers");
      revalidatePath("/admin");
      return { success: true };
    }

    if (newStatus === "converted_to_contract") {
      if (
        !booking.workerCvId ||
        booking.trackingCode.startsWith("KFR-INQ") ||
        booking.trackingCode.startsWith("KFR-CAM")
      ) {
        return {
          success: false,
          error: "لا يمكن تحويل طلب/استفسار عام بدون عاملة محددة إلى عقد مساند.",
        };
      }

      const [existingContract] = await db
        .select({ id: recruitmentContracts.id, clientId: recruitmentContracts.clientId })
        .from(recruitmentContracts)
        .where(eq(recruitmentContracts.bookingRequestId, booking.id))
        .limit(1);

      if (existingContract) {
        if (existingContract.clientId !== booking.clientId) {
          return { success: false, error: "العقد المرتبط لا يطابق عميل الحجز" };
        }
        return { success: true, contractId: existingContract.id };
      }

      const rawVisa = normalizeDigits(contractData?.visaNumber || booking.visaNumber || "");
      if (!/^[0-9]{10}$/.test(rawVisa)) {
        return {
          success: false,
          error: "رقم التأشيرة غير صالح؛ يجب إدخال رقم تأشيرة معتمد مكوّن من 10 أرقام للتحويل إلى عقد.",
        };
      }

      const musanedNum = contractData?.musanedContractNumber
        ? normalizeDigits(contractData.musanedContractNumber)
        : null;
      const intermNum = contractData?.intermediaryNumber
        ? normalizeDigits(contractData.intermediaryNumber)
        : null;
      const city = contractData?.arrivalCity?.trim() || "عنيزة";
      const contractDate = new Date().toISOString().split("T")[0];

      const convRes = await db.execute<{ contract_id: string; booking_id: string }>(
        convertBookingToContractAtomicQuery({
          bookingId: booking.id,
          actorId: session.id,
          restrictToEmployeeId,
          updatedNotes: updatedNotes ?? null,
          visaNumber: rawVisa,
          musanedContractNumber: musanedNum || null,
          intermediaryNumber: intermNum || null,
          arrivalCity: city,
          contractDate,
        }),
      );

      if (!convRes.rows.length) {
        return {
          success: false,
          error: "تعذر تحويل الطلب إلى عقد لأن العاملة مرتبطة بعقد آخر أو تم إلغاء الحجز.",
        };
      }

      revalidatePath("/admin/bookings");
      revalidatePath("/admin/operations");
      revalidatePath("/admin/workers");
      revalidatePath("/workers");
      revalidatePath("/admin");

      return { success: true, contractId: convRes.rows[0].contract_id };
    }

    // Standard progress update ("claimed" | "contacted")
    await db
      .update(bookingRequests)
      .set({
        status: newStatus,
        internalNotes: updatedNotes,
        updatedAt: new Date(),
      })
      .where(bookingScope);

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");

    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to update booking status:", error);
    return { success: false, error: error instanceof Error ? error.message : "فشل تحديث حالة الطلب" };
  }
}

// ==========================================
// 4. Delete Booking Action (Atomic Delete + Release Worker)
// ==========================================
export async function deleteBookingAction(bookingId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!canManageInternalModule(session, "bookings", "canDelete")) {
      return { success: false, error: "غير مصرح لك بحذف الطلبات" };
    }

    const restrictToEmployeeId = session.role === "admin" ? null : session.id;
    const bookingScope = and(
      eq(bookingRequests.id, bookingId),
      restrictToEmployeeId ? eq(bookingRequests.assignedEmployeeId, restrictToEmployeeId) : undefined,
    );

    const [booking] = await db
      .select({ id: bookingRequests.id, trackingCode: bookingRequests.trackingCode, status: bookingRequests.status })
      .from(bookingRequests)
      .where(bookingScope)
      .limit(1);

    if (!booking) {
      // Check if it's a campaign_leads inquiry
      const leadScope = and(
        eq(campaignLeads.id, bookingId),
        restrictToEmployeeId ? eq(campaignLeads.assignedEmployeeId, restrictToEmployeeId) : undefined,
      );
      const deletedLead = await db
        .update(campaignLeads)
        .set({ status: "deleted", updatedAt: new Date() })
        .where(leadScope)
        .returning({ id: campaignLeads.id, trackingCode: campaignLeads.trackingCode });

      if (!deletedLead.length) {
        return { success: false, error: "الطلب غير موجود أو قد تم حذفه مسبقاً" };
      }

      revalidatePath("/admin/bookings");
      revalidatePath("/admin");
      return {
        success: true,
        message: `تم حذف الاستفسار (${deletedLead[0].trackingCode || deletedLead[0].id.slice(0, 8)}) بنجاح.`,
      };
    }

    if (booking.status === "converted_to_contract") {
      return { success: false, error: "تعذر حذف طلب تم اعتماده كعقد مساند رسمي." };
    }

    const delRes = await db.execute<{ booking_id: string; tracking_code: string }>(
      deleteBookingAtomicQuery({
        bookingId: booking.id,
        actorId: session.id,
        restrictToEmployeeId,
      }),
    );

    if (!delRes.rows.length) {
      return { success: false, error: "تعذر حذف الطلب لوجود سجلات أو عقود مرتبطة به في النظام." };
    }

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    revalidatePath("/admin/workers");
    revalidatePath("/workers");

    return {
      success: true,
      message: `تم حذف الطلب (${booking.trackingCode}) بنجاح وإعادة السيرة الذاتية للعرض العام.`,
    };
  } catch (error: unknown) {
    console.error("Failed to delete booking:", error);
    const rawMsg = error instanceof Error ? error.message : String(error || "");
    if (rawMsg.includes("Failed query") || rawMsg.includes("foreign key")) {
      return { success: false, error: "تعذر حذف الطلب لوجود سجلات أو عقود مرتبطة به في النظام." };
    }
    return { success: false, error: "حدث خطأ أثناء محاولة حذف الطلب، يرجى المحاولة لاحقاً." };
  }
}

/** Linked with Saned: the booking goes there («طلبات الموقع») and keeps the worker for the customer. */
async function bookInSaned(input: CreateBookingPublicInput): Promise<{ success: boolean; trackingCode?: string; reservedUntil?: string; error?: string }> {
  const phone = saudiMobile(normalizeDigits(input.clientPhone));
  if (!phone) return { success: false, error: "رقم الجوال 10 أرقام يبدأ بـ 05" };
  if (input.consent !== true) return { success: false, error: "يرجى الموافقة على استخدام بياناتك للتواصل معك" };

  const res = await sanedBook({
    cv_code: input.workerCvId,
    name: input.clientName.trim().slice(0, 80),
    phone,
    city: input.clientCity?.trim().slice(0, 60) || null,
    message: bookingMessage(input),
    consent: true,
  });
  // Booked, held by someone else or gone: either way what the site shows of her is old now.
  if (res.ok || res.status === 404 || res.status === 409) {
    refreshSanedCvs();
    revalidatePath("/workers");
    revalidatePath(`/workers/${input.workerCvId}`);
  }
  if (res.ok) return { success: true, trackingCode: res.data.reference, reservedUntil: res.data.held_until ?? undefined };

  // Saned's own words are for the customer in these; anything else is the site's fault and stays in the log.
  if ([404, 409, 422, 429].includes(res.status)) return { success: false, error: Object.values(res.fields ?? {})[0] || res.message };
  console.error(`Saned: booking not sent (${res.status} ${res.error})`);
  return { success: false, error: "تعذر إتمام طلب الحجز، يرجى المحاولة لاحقاً أو التواصل معنا عبر واتساب" };
}

// ==========================================
// 5. Submit New Booking from Public Site (/workers/[id])
// ==========================================
export async function submitPublicBookingAction(rawInput: CreateBookingPublicInput): Promise<{
  success: boolean;
  trackingCode?: string;
  reservedUntil?: string;
  error?: string;
}> {
  try {
    const rl = await enforceRateLimit({
      namespace: "public_booking",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return {
        success: false,
        error: `تم إرسال عدد كبير من طلبات الحجز مؤقتاً. يرجى المحاولة بعد ${rl.retryAfterSec} ثانية.`,
      };
    }

    const parseResult = publicBookingSchema.safeParse(rawInput);
    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || "بيانات الحجز غير صالحة";
      return { success: false, error: firstError };
    }

    const input = parseResult.data;
    if (sanedLinked()) return await bookInSaned(input);

    const cleanPhone = normalizeDigits(input.clientPhone).replace(/\s+/g, "");
    const cleanId = input.clientIdNumber?.trim() ? normalizeDigits(input.clientIdNumber) : null;
    const cleanName = input.clientName.trim();
    const visaNumber = input.visaNumber?.trim() ? normalizeDigits(input.visaNumber) : null;
    const hijriBirthDate = input.hijriBirthDate?.trim() ? normalizeDigits(input.hijriBirthDate) : null;
    const secondaryPhone = input.secondaryPhone?.trim()
      ? normalizeDigits(input.secondaryPhone).replace(/\s+/g, "")
      : null;
    const clientCity = input.clientCity?.trim() || null;

    // 1. Auto-release expired 24h reservations BEFORE attempting lock
    await db.execute(releaseExpiredReservationsQuery()).catch((err) => {
      console.warn("Expired booking sweep notice:", err);
    });

    // 2. Verify client identity ownership cleanly (never overwrite or hijack existing client profile)
    const [clientByPhone] = await db
      .select({ id: clients.id, nationalId: clients.nationalId, primaryPhone: clients.primaryPhone })
      .from(clients)
      .where(eq(clients.primaryPhone, cleanPhone))
      .limit(1);

    const [clientById] = cleanId
      ? await db
          .select({ id: clients.id, nationalId: clients.nationalId, primaryPhone: clients.primaryPhone })
          .from(clients)
          .where(eq(clients.nationalId, cleanId))
          .limit(1)
      : [undefined];

    const ownership = resolvePublicClientOwnership({
      providedNationalId: cleanId,
      clientByPhone: clientByPhone ?? null,
      clientById: clientById ?? null,
    });

    if (!ownership.allowed) {
      return { success: false, error: ownership.error };
    }

    const year = new Date().getUTCFullYear();
    const trackingCode = `KFR-ORD-${year}-${randomInt(1000, 9999)}`;
    const reservedUntil = new Date(Date.now() + RESERVATION_HOLD_HOURS * 60 * 60 * 1000);
    const notesText = input.notes
      ? `${input.notes.trim()}${clientCity ? ` (المدينة: ${clientCity})` : ""}`
      : clientCity
        ? `طلب حجز إلكتروني مباشر - مدينة العميل: ${clientCity}`
        : `طلب حجز إلكتروني مباشر`;

    const notePreview = input.notes ? ` • ملاحظة: "${input.notes.slice(0, 35)}..."` : "";
    const notificationTitle = "طلب حجز جديد 🎯";
    const notificationMessage = `العميل (${cleanName}) حجز [${input.workerCvId}] (${trackingCode})${notePreview}`;

    // 3. Verify bookability & execute atomic PostgreSQL CTE (reserve worker + create client if new + create booking + notify)
    const result = await db.execute<{
      booking_id: string;
      tracking_code: string;
      worker_cv_id: string;
      reserved_until: string;
      reference_code: string;
      full_name_ar: string | null;
      full_name_en: string;
    }>(
      createPublicBookingAtomicQuery({
        workerCvId: input.workerCvId,
        existingClientId: ownership.existingClientId,
        clientName: cleanName,
        nationalId: cleanId,
        primaryPhone: cleanPhone,
        secondaryPhone,
        hijriBirthDate,
        trackingCode,
        visaNumber,
        notes: notesText,
        notificationTitle,
        notificationMessage,
        reservedUntil,
      }),
    );

    if (!result.rows.length) {
      return {
        success: false,
        error: "عذراً، تم حجز هذه العاملة للتو من قبل عميل آخر أو لم تعد متاحة للحجز. يرجى اختيار سيرة ذاتية أخرى.",
      };
    }

    const created = result.rows[0];

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    revalidatePath("/workers");
    revalidatePath(`/workers/${input.workerCvId}`);

    return {
      success: true,
      trackingCode: created.tracking_code,
      reservedUntil: new Date(created.reserved_until).toISOString(),
    };
  } catch (error: unknown) {
    console.error("Public booking submission error:", error);
    return { success: false, error: "تعذر إتمام طلب الحجز، يرجى المحاولة لاحقاً" };
  }
}

export async function releaseExpiredBookingsAction(): Promise<{
  expiredCount: number;
  releasedCount: number;
}> {
  const session = await getCurrentSession();
  if (!canManageInternalModule(session, "bookings", "canEdit")) {
    return { expiredCount: 0, releasedCount: 0 };
  }
  const res = await db.execute<{ expired_count: number; released_count: number }>(
    releaseExpiredReservationsQuery(),
  );
  const row = res.rows[0];
  revalidatePath("/admin/bookings");
  revalidatePath("/workers");
  return {
    expiredCount: Number(row?.expired_count ?? 0),
    releasedCount: Number(row?.released_count ?? 0),
  };
}
