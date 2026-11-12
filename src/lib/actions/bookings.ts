"use server";

import { db } from "@/db";
import { 
  bookingRequests, 
  clients, 
  workerCvs, 
  users, 
  notifications,
  recruitmentContracts,
  orderTrackingEvents,
  systemSettings,
  campaignLeads,
} from "@/db/schema";
import { eq, ne, desc, and, or, sql, count, ilike, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";
import { ensureUserExistsInDb } from "./workers";
import { z } from "zod";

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
  createdAt: string;
  updatedAt: string;
  visaNumber?: string | null;

  // Website Inquiry extra fields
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

// ==========================================
// 1. Get Bookings List (with Role-Based Privacy & Claim Rules)
// ==========================================

async function syncCampaignLeadsToBookings() {
  try {
    // Only get leads that are still marked as "new"
    const campaignRows = await db
      .select()
      .from(campaignLeads)
      .where(eq(campaignLeads.status, "new"))
      .orderBy(desc(campaignLeads.createdAt));

    if (!campaignRows || campaignRows.length === 0) return;

    for (const lead of campaignRows) {
      // Mark as processed immediately so it won't be processed again on refresh or after deletion
      await db
        .update(campaignLeads)
        .set({ status: "synced", updatedAt: new Date() })
        .where(eq(campaignLeads.id, lead.id));

      // Check if client phone already has an active booking to prevent duplicates
      const existing = await db
        .select({ id: bookingRequests.id })
        .from(bookingRequests)
        .innerJoin(clients, eq(bookingRequests.clientId, clients.id))
        .where(eq(clients.primaryPhone, lead.phone))
        .limit(1);

      if (existing.length > 0) {
        continue;
      }

      let clientId: string;
      const [existingClient] = await db
        .select({ id: clients.id })
        .from(clients)
        .where(eq(clients.primaryPhone, lead.phone))
        .limit(1);

      if (existingClient) {
        clientId = existingClient.id;
      } else {
        const randId = `9${Math.floor(100000000 + Math.random() * 900000000)}`;
        const [newClient] = await db
          .insert(clients)
          .values({
            fullName: lead.fullName,
            nationalId: randId,
            primaryPhone: lead.phone,
          })
          .returning({ id: clients.id });
        clientId = newClient.id;
      }

      const targetNat = (lead.targetNationality || "").trim();
      let [worker] = await db
        .select({ id: workerCvs.id })
        .from(workerCvs)
        .where(
          or(
            ilike(workerCvs.nationality, `%${targetNat}%`),
            ilike(workerCvs.fullNameAr, `%${targetNat}%`)
          )
        )
        .limit(1);

      if (!worker) {
        const [anyWorker] = await db.select({ id: workerCvs.id }).from(workerCvs).limit(1);
        worker = anyWorker;
      }

      if (worker && clientId) {
        const randNum = Math.floor(1000 + Math.random() * 9000);
        await db.insert(bookingRequests).values({
          clientId,
          workerCvId: worker.id,
          trackingCode: `KFR-CAM-2026-${randNum}`,
          status: "unassigned_new",
          notes: `🎯 عميل من الحملة الإعلانية (صفحة العروض) • الجنسية المطلوبة: ${lead.targetNationality || "عام"} • المهنة: ${lead.profession || "عاملة منزلية"}${lead.city ? ` • المدينة: ${lead.city}` : ""}${lead.notes ? ` • ملاحظات: ${lead.notes}` : ""}`,
        });
      }
    }
  } catch (err) {
    // If campaign_leads table doesn't exist yet, ignore
  }
}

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
    if (!session) {
      throw new Error("Unauthorized");
    }

    const currentUserId = session.id;
    const currentUserRole = session.role;
    const currentUserName = session.name;

    // Automatically sync any pending leads from marketing campaign into bookings inbox
    await syncCampaignLeadsToBookings();

    // Fetch all bookings with joins
    const rows = await db
      .select({
        booking: bookingRequests,
        client: clients,
        worker: workerCvs,
        employee: users,
      })
      .from(bookingRequests)
      .innerJoin(clients, eq(bookingRequests.clientId, clients.id))
      .innerJoin(workerCvs, eq(bookingRequests.workerCvId, workerCvs.id))
      .leftJoin(users, eq(bookingRequests.assignedEmployeeId, users.id))
      .orderBy(desc(bookingRequests.createdAt));

    // Production Mode: Do not auto-seed demo booking leads when empty.

    // Helper nationality mapping
    const getNatAr = (nat: string) => {
      const n = (nat || "").toLowerCase();
      if (n.includes("phil") || n.includes("فلبين")) return "الفلبين";
      if (n.includes("indo") || n.includes("إندونيسيا")) return "إندونيسيا";
      if (n.includes("sri") || n.includes("سيرلانكا")) return "سيرلانكا";
      if (n.includes("ethiop") || n.includes("إثيوبيا")) return "إثيوبيا";
      if (n.includes("keny") || n.includes("كينيا")) return "كينيا";
      if (n.includes("ugan") || n.includes("أوغندا")) return "أوغندا";
      return nat || "غير محدد";
    };

    const allMapped: BookingLeadItem[] = rows.map(({ booking, client, worker, employee }) => {
      const isWebsiteInquiry =
        booking.trackingCode.startsWith("KFR-INQ") ||
        (booking.notes?.includes("استفسار من الموقع") ?? false);

      const inquiryTopic =
        booking.notes?.match(/\[الموضوع:\s*([^\]]+)\]/)?.[1] ||
        (isWebsiteInquiry ? "خدمة العملاء واقتراحات" : undefined);

      const contactPreference = booking.notes?.includes("وسيلة التواصل: اتصال")
        ? "phone"
        : "whatsapp";

      let inquiryMessage = "";
      if (booking.notes) {
        const lastBracket = booking.notes.lastIndexOf("]");
        if (lastBracket !== -1) {
          inquiryMessage = booking.notes.slice(lastBracket + 1).trim();
        } else {
          inquiryMessage = booking.notes;
        }
      }

      // Explicit city if provided, otherwise null (never default to Unaizah)
      const explicitCity = booking.notes?.match(/المدينة:\s*([^\s•]+)/)?.[1] || null;

      // Real national ID only (IDs starting with 9 were auto-generated internal placeholders)
      const displayNationalId =
        client.nationalId && !client.nationalId.startsWith("9") && !isWebsiteInquiry
          ? client.nationalId
          : null;

      return {
        id: booking.id,
        trackingCode: booking.trackingCode,
        status: booking.status as any,
        notes: booking.notes,
        internalNotes: booking.internalNotes,
        claimedAt: booking.claimedAt ? new Date(booking.claimedAt).toISOString() : null,
        createdAt: booking.createdAt ? new Date(booking.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: booking.updatedAt ? new Date(booking.updatedAt).toISOString() : new Date().toISOString(),
        visaNumber: booking.visaNumber,
        isWebsiteInquiry,
        inquiryTopic,
        contactPreference,
        inquiryMessage,
        client: {
          id: client.id,
          fullName: client.fullName,
          primaryPhone: client.primaryPhone,
          secondaryPhone: client.secondaryPhone,
          nationalId: displayNationalId,
          hijriBirthDate: isWebsiteInquiry ? null : client.hijriBirthDate,
          city: explicitCity,
        },
        worker: {
          id: worker.id,
          referenceCode: worker.referenceCode,
          fullNameAr: worker.fullNameAr || worker.fullNameEn,
          fullNameEn: worker.fullNameEn,
          nationality: worker.nationality,
          nationalityAr: getNatAr(worker.nationality),
          profession: worker.profession || "عاملة منزلية",
          professionAr: worker.profession || "عاملة منزلية ورعاية أطفال",
          personalPhotoUrl: worker.personalPhotoUrl,
          monthlySalary: Number(worker.monthlySalary) || 1500,
          recruitmentPrice: Number(worker.recruitmentPrice) || 13500,
          status: worker.status,
        },
        assignedEmployee: employee ? {
          id: employee.id,
          name: employee.name,
          email: employee.email,
        } : null,
      };
    });

    // Calculate stats
    const stats: BookingsStats = {
      total: allMapped.length,
      unassignedNew: allMapped.filter((b) => b.status === "unassigned_new").length,
      myLeads: allMapped.filter((b) => b.assignedEmployee?.id === currentUserId && (b.status === "claimed" || b.status === "contacted")).length,
      contacted: allMapped.filter((b) => b.status === "contacted").length,
      convertedToContract: allMapped.filter((b) => b.status === "converted_to_contract").length,
      cancelled: allMapped.filter((b) => b.status === "cancelled").length,
      websiteInquiries: allMapped.filter((b) => b.isWebsiteInquiry).length,
    };

    // Filter leads according to selected tab and role rules:
    let filtered = allMapped;
    const tab = filters?.tab || (stats.unassignedNew > 0 ? "unassigned" : "my_leads");

    if (tab === "website_inquiries") {
      filtered = allMapped.filter((b) => b.isWebsiteInquiry);
    } else if (currentUserRole === "employee") {
      if (tab === "unassigned") {
        // Only unassigned leads waiting to be claimed
        filtered = allMapped.filter((b) => b.status === "unassigned_new");
      } else if (tab === "my_leads") {
        // Only leads claimed by this employee
        filtered = allMapped.filter((b) => b.assignedEmployee?.id === currentUserId && (b.status === "claimed" || b.status === "contacted"));
      } else if (tab === "converted") {
        filtered = allMapped.filter((b) => b.assignedEmployee?.id === currentUserId && b.status === "converted_to_contract");
      } else if (tab === "cancelled") {
        filtered = allMapped.filter((b) => b.assignedEmployee?.id === currentUserId && b.status === "cancelled");
      }
    } else {
      // Admin sees everything with tab filters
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
      const q = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter((b) =>
        b.client.fullName.toLowerCase().includes(q) ||
        b.client.primaryPhone.includes(q) ||
        b.trackingCode.toLowerCase().includes(q) ||
        b.worker.fullNameAr.toLowerCase().includes(q) ||
        b.worker.referenceCode.toLowerCase().includes(q)
      );
    }

    return {
      leads: filtered,
      stats,
      currentUserId,
      currentUserRole,
      currentUserName,
    };
  } catch (error: any) {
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
// 2. Claim Booking Action (Exclusive Ownership - First-to-Claim)
// ==========================================
export async function claimBookingAction(bookingId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك باستلام الطلبات" };
    }

    const verifiedUserId = await ensureUserExistsInDb(session);
    if (!verifiedUserId) {
      return { success: false, error: "تعذر التحقق من معرف الموظف في النظام" };
    }

    // ⏳ فحص مدة سكون الموظف لاستقبال الطلبات (Employee Cooldown Period)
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

    // ⚡ Atomic check & update: Only claim if status is still 'unassigned_new'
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
          eq(bookingRequests.status, "unassigned_new")
        )
      )
      .returning({
        id: bookingRequests.id,
        trackingCode: bookingRequests.trackingCode,
      });

    if (result.length === 0) {
      // Someone else claimed it just before!
      // Fetch who claimed it to give clear friendly feedback
      const [current] = await db
        .select({
          employeeName: users.name,
        })
        .from(bookingRequests)
        .leftJoin(users, eq(bookingRequests.assignedEmployeeId, users.id))
        .where(eq(bookingRequests.id, bookingId))
        .limit(1);

      const owner = current?.employeeName || "زميل آخر في الفريق";
      return {
        success: false,
        error: `عفواً! لقد سبقك الزميل (${owner}) في استلام هذا الطلب للتو.`,
      };
    }

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");

    return {
      success: true,
      message: `تم احتساب الطلب لك بنجاح! تم نقله إلى قائمة "طلباتك قيد المتابعة والتواصل".`,
    };
  } catch (error: any) {
    console.error("Error claiming booking:", error);
    return { success: false, error: error?.message || "حدث خطأ أثناء استلام الطلب" };
  }
}

// ==========================================
// ==========================================
// 3. Update Booking Status & Internal Notes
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
  }
): Promise<{ success: boolean; contractId?: string; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return { success: false, error: "غير مصرح" };
    }

    // Get current booking & worker
    const [booking] = await db
      .select({
        id: bookingRequests.id,
        clientId: bookingRequests.clientId,
        workerCvId: bookingRequests.workerCvId,
        visaNumber: bookingRequests.visaNumber,
        currentNotes: bookingRequests.internalNotes,
      })
      .from(bookingRequests)
      .where(eq(bookingRequests.id, bookingId))
      .limit(1);

    if (!booking) {
      return { success: false, error: "الطلب غير موجود" };
    }

    const authorName = session.name || "الموظف";
    const timeFormatted = new Intl.DateTimeFormat("ar-SA", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    let updatedNotes = booking.currentNotes;
    if (internalNotes && internalNotes.trim().length > 0) {
      const noteEntry = `• [${timeFormatted} - ${authorName}]: ${internalNotes.trim()}`;
      updatedNotes = booking.currentNotes ? `${booking.currentNotes}\n${noteEntry}` : noteEntry;
    }

    await db
      .update(bookingRequests)
      .set({
        status: newStatus,
        internalNotes: updatedNotes,
        updatedAt: new Date(),
      })
      .where(eq(bookingRequests.id, bookingId));

    let resultingContractId: string | undefined;

    // If converted to contract -> update worker to 'contracted' & auto-create Musaned contract row
    if (newStatus === "converted_to_contract") {
      await db
        .update(workerCvs)
        .set({ status: "contracted", updatedAt: new Date() })
        .where(eq(workerCvs.id, booking.workerCvId));

      const [existingContract] = await db
        .select({ id: recruitmentContracts.id })
        .from(recruitmentContracts)
        .where(
          or(
            eq(recruitmentContracts.workerCvId, booking.workerCvId),
            eq(recruitmentContracts.bookingRequestId, booking.id)
          )
        )
        .limit(1);

      resultingContractId = existingContract?.id;

      if (!existingContract) {
        // Use client's visaNumber if provided in booking or contractData, otherwise generate valid 10-digit
        const rawVisa = contractData?.visaNumber?.trim() || booking.visaNumber?.trim();
        const finalVisa = (rawVisa && /^[0-9]{10}$/.test(rawVisa))
          ? rawVisa
          : `10${Math.floor(10000000 + Math.random() * 90000000)}`;

        const city = contractData?.arrivalCity?.trim() || "عنيزة";
        const musanedNum = contractData?.musanedContractNumber?.trim() || null;
        const intermNum = contractData?.intermediaryNumber?.trim() || null;

        const [insertedContract] = await db
          .insert(recruitmentContracts)
          .values({
            clientId: booking.clientId,
            workerCvId: booking.workerCvId,
            bookingRequestId: booking.id,
            contractDate: new Date().toISOString().split("T")[0],
            visaNumber: finalVisa,
            musanedContractNumber: musanedNum,
            intermediaryNumber: intermNum,
            arrivalCity: city,
            assignedEmployeeId: session.id,
            medicalStatus: "unspecified",
            wekalaStatus: "unspecified",
            visaStampingStatus: "unspecified",
          })
          .returning({ id: recruitmentContracts.id });

        resultingContractId = insertedContract?.id;

        // Auto initialize the 5 official tracking events for client tracking
        if (insertedContract?.id) {
          try {
            await db.insert(orderTrackingEvents).values([
              {
                contractId: insertedContract.id,
                stage: "musaned_contract",
                titleAr: "توثيق عقد مساند واعتماد الطلب",
                titleEn: "Musaned Contract Certified",
                descriptionAr: "تم اعتماد العقد وإدراجه في منصة مساند والبدء الفعلي بالمعاملة",
                descriptionEn: "Contract certified and registered on Musaned platform",
                isCompleted: true,
                completedAt: new Date(),
                updatedByUserId: session.id,
              },
              {
                contractId: insertedContract.id,
                stage: "medical_check",
                titleAr: "الفحص الطبي (وافد) والتأهيل",
                titleEn: "Medical (Wafid) & Training",
                descriptionAr: "إجراء الفحوصات الطبية المعتمدة واستكمال شهادات التأهيل للمهنة",
                descriptionEn: "Undergoing medical exams and professional qualification",
                isCompleted: false,
              },
              {
                contractId: insertedContract.id,
                stage: "visa_issuance",
                titleAr: "ختم التأشيرة وإصدار الوكالة",
                titleEn: "Visa Issuance & Stamping",
                descriptionAr: "عمل التفويض وختم التأشيرة بسفارة المملكة بالخارج",
                descriptionEn: "Embassy delegation and visa stamping",
                isCompleted: false,
              },
              {
                contractId: insertedContract.id,
                stage: "flight_booking",
                titleAr: "حجز التذاكر وتنسيق الرحلة",
                titleEn: "Flight Booking & Itinerary",
                descriptionAr: "تنسيق موعد وتذاكر الطيران وتأكيد موعد المغادرة",
                descriptionEn: "Flight ticket issued and departure confirmed",
                isCompleted: false,
              },
              {
                contractId: insertedContract.id,
                stage: "delivery",
                titleAr: "الاستقبال بالمطار والتسليم للعميل",
                titleEn: "Airport Reception & Delivery",
                descriptionAr: "استقبال العاملة بالمطار وإنهاء إجراءات التسليم",
                descriptionEn: "Worker reception at airport and handover to client",
                isCompleted: false,
              },
            ]);
          } catch (eventErr) {
            console.error("Tracking events insert notice:", eventErr);
          }
        }

        // Update booking with the confirmed visa number
        if (finalVisa !== booking.visaNumber) {
          await db
            .update(bookingRequests)
            .set({ visaNumber: finalVisa })
            .where(eq(bookingRequests.id, bookingId));
        }
      }
    }

    // If cancelled -> release worker back to 'published' so other clients can book her
    if (newStatus === "cancelled") {
      await db
        .update(workerCvs)
        .set({ status: "published", updatedAt: new Date() })
        .where(eq(workerCvs.id, booking.workerCvId));
    }

    revalidatePath("/admin/bookings");
    revalidatePath("/admin/operations");
    revalidatePath("/admin/workers");
    revalidatePath("/workers");
    revalidatePath("/admin");

    return { success: true, contractId: resultingContractId };
  } catch (error: any) {
    console.error("Failed to update booking status:", error);
    return { success: false, error: error?.message || "فشل تحديث حالة الطلب" };
  }
}

// ==========================================
// 4. Delete Booking Action (حذف الطلب نهائياً)
// ==========================================
export async function deleteBookingAction(bookingId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بحذف الطلبات" };
    }

    // 1. Fetch booking to know the associated worker
    const [booking] = await db
      .select({
        id: bookingRequests.id,
        trackingCode: bookingRequests.trackingCode,
        workerCvId: bookingRequests.workerCvId,
        status: bookingRequests.status,
      })
      .from(bookingRequests)
      .where(eq(bookingRequests.id, bookingId))
      .limit(1);

    if (!booking) {
      return { success: false, error: "الطلب غير موجود أو قد تم حذفه مسبقاً" };
    }

    // 2. If the worker was reserved by this booking, release her back to 'published'
    if (booking.workerCvId) {
      const otherActiveBookings = await db
        .select({ id: bookingRequests.id })
        .from(bookingRequests)
        .where(
          and(
            eq(bookingRequests.workerCvId, booking.workerCvId),
            ne(bookingRequests.id, bookingId),
            inArray(bookingRequests.status, [
              "unassigned_new",
              "claimed",
              "contacted",
              "converted_to_contract",
            ])
          )
        );

      if (otherActiveBookings.length === 0) {
        await db
          .update(workerCvs)
          .set({ status: "published", updatedAt: new Date() })
          .where(
            and(
              eq(workerCvs.id, booking.workerCvId),
              eq(workerCvs.status, "reserved")
            )
          );
      }
    }

    // 2.5 Also mark any associated marketing campaign leads as deleted so they don't re-sync
    try {
      const [bookingClient] = await db
        .select({ phone: clients.primaryPhone })
        .from(clients)
        .innerJoin(bookingRequests, eq(bookingRequests.clientId, clients.id))
        .where(eq(bookingRequests.id, bookingId))
        .limit(1);

      if (bookingClient?.phone) {
        await db
          .update(campaignLeads)
          .set({ status: "deleted", updatedAt: new Date() })
          .where(eq(campaignLeads.phone, bookingClient.phone));
      }
    } catch (cleanErr) {
      console.warn("Could not clean campaign lead status:", cleanErr);
    }

    // 3. Delete the booking row
    await db
      .delete(bookingRequests)
      .where(eq(bookingRequests.id, bookingId));

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    revalidatePath("/admin/workers");
    revalidatePath("/workers");

    return {
      success: true,
      message: `تم حذف الطلب (${booking.trackingCode}) بنجاح وإعادة السيرة الذاتية للعرض العام.`,
    };
  } catch (error: any) {
    console.error("Failed to delete booking:", error);
    const rawMsg = String(error?.message || "");
    if (rawMsg.includes("Failed query") || rawMsg.includes("foreign key")) {
      return { success: false, error: "تعذر حذف الطلب لوجود سجلات أو عقود مرتبطة به في النظام." };
    }
    return { success: false, error: "حدث خطأ أثناء محاولة حذف الطلب، يرجى المحاولة لاحقاً." };
  }
}

// ==========================================
// 5. Submit New Booking from Public Site (/workers/[id])
// ==========================================
import { 
  publicBookingSchema, 
  type CreateBookingPublicInput 
} from "@/lib/validations/booking";

export async function submitPublicBookingAction(rawInput: CreateBookingPublicInput): Promise<{
  success: boolean;
  trackingCode?: string;
  error?: string;
}> {
  try {
    const parseResult = publicBookingSchema.safeParse(rawInput);
    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || "بيانات الحجز غير صالحة";
      return { success: false, error: firstError };
    }

    const input = parseResult.data;
    const cleanPhone = input.clientPhone;
    const cleanId = input.clientIdNumber?.trim() || null;
    const cleanName = input.clientName;
    const visaNumber = input.visaNumber?.trim() || null;
    const hijriBirthDate = input.hijriBirthDate?.trim() || null;
    const secondaryPhone = input.secondaryPhone?.trim() || null;
    const clientCity = input.clientCity?.trim() || null;

    // 1. Find or create client in DB
    let clientId: string;
    const [existingClient] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(
        cleanId
          ? or(
              eq(clients.nationalId, cleanId),
              eq(clients.primaryPhone, cleanPhone)
            )
          : eq(clients.primaryPhone, cleanPhone)
      )
      .limit(1);

    if (existingClient) {
      clientId = existingClient.id;
      await db
        .update(clients)
        .set({
          fullName: cleanName,
          ...(cleanId ? { nationalId: cleanId } : {}),
          ...(hijriBirthDate ? { hijriBirthDate } : {}),
          ...(secondaryPhone ? { secondaryPhone } : {}),
          updatedAt: new Date(),
        })
        .where(eq(clients.id, clientId));
    } else {
      const generatedId = cleanId || `9${Math.floor(100000000 + Math.random() * 900000000)}`;
      const [newClient] = await db
        .insert(clients)
        .values({
          fullName: cleanName,
          nationalId: generatedId,
          primaryPhone: cleanPhone,
          secondaryPhone,
          hijriBirthDate,
        })
        .returning({ id: clients.id });
      clientId = newClient.id;
    }

    // 2. Fetch worker info to verify availability
    const [worker] = await db
      .select({
        id: workerCvs.id,
        referenceCode: workerCvs.referenceCode,
        fullNameAr: workerCvs.fullNameAr,
        fullNameEn: workerCvs.fullNameEn,
        status: workerCvs.status,
      })
      .from(workerCvs)
      .where(eq(workerCvs.id, input.workerCvId))
      .limit(1);

    if (!worker) {
      return { success: false, error: "العاملة المطلوبة غير متوفرة في النظام" };
    }

    // Generate unique tracking code e.g. KFR-ORD-2026-9281
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const trackingCode = `KFR-ORD-2026-${randNum}`;

    // 3. Insert booking request as unassigned_new with visaNumber
    const [insertedBooking] = await db
      .insert(bookingRequests)
      .values({
        clientId,
        workerCvId: worker.id,
        trackingCode,
        status: "unassigned_new",
        visaNumber,
        notes: input.notes
          ? `${input.notes.trim()}${clientCity ? ` (المدينة: ${clientCity})` : ""}`
          : clientCity
            ? `طلب حجز إلكتروني مباشر - مدينة العميل: ${clientCity}`
            : `طلب حجز إلكتروني مباشر`,
      })
      .returning({ id: bookingRequests.id, trackingCode: bookingRequests.trackingCode });

    // 4. Update worker to reserved
    await db
      .update(workerCvs)
      .set({ status: "reserved", updatedAt: new Date() })
      .where(eq(workerCvs.id, worker.id));

    // 5. Create instant notification for all staff (targetRole: employee)
    const workerTitle = worker.fullNameAr || worker.fullNameEn;
    const notePreview = input.notes ? ` • ملاحظة: "${input.notes.slice(0, 35)}..."` : "";
    await db.insert(notifications).values({
      targetRole: "employee",
      title: "طلب حجز جديد 🎯",
      message: `العميل (${cleanName}) حجز [${workerTitle} - ${worker.referenceCode}]${notePreview}`,
      type: "NEW_BOOKING",
      link: `/admin/bookings`,
      metadata: {
        bookingId: insertedBooking.id,
        workerId: worker.id,
      },
    });

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    revalidatePath("/workers");
    revalidatePath(`/workers/${worker.id}`);

    return {
      success: true,
      trackingCode: insertedBooking.trackingCode,
    };
  } catch (error: any) {
    console.error("Public booking submission error:", error);
    return { success: false, error: error?.message || "تعذر إتمام طلب الحجز، يرجى المحاولة لاحقاً" };
  }
}

// ==========================================
// Helper: Seed Initial Demo Booking Leads
// ==========================================
async function seedInitialBookingLeads() {
  try {
    const existingWorkers = await db.select().from(workerCvs).limit(5);
    if (existingWorkers.length === 0) return;

    // Create 3 demo clients
    const demoClientsData = [
      {
        fullName: "جاسم الحربي",
        nationalId: "1087452190",
        primaryPhone: "0554129871",
      },
      {
        fullName: "سلطان بن فهد المطيري",
        nationalId: "1076123491",
        primaryPhone: "0503344556",
      },
      {
        fullName: "د. نورة السبيعي",
        nationalId: "1098456123",
        primaryPhone: "0567788990",
      },
    ];

    const insertedClients = await db
      .insert(clients)
      .values(demoClientsData)
      .onConflictDoNothing()
      .returning({ id: clients.id, fullName: clients.fullName });

    // Re-query clients in case they already existed
    const allClients = await db.select().from(clients).limit(3);

    if (allClients.length >= 2 && existingWorkers.length >= 2) {
      // 1. Lead for Jassem (Unassigned - waiting for first employee to claim!)
      await db.insert(bookingRequests).values({
        clientId: allClients[0].id,
        workerCvId: existingWorkers[0].id,
        trackingCode: "KFR-ORD-2026-8812",
        status: "unassigned_new",
        notes: "العميل جاسم يرغب في استقدام العاملة لرعاية كبار السن، وطلب الاتصال به صباحاً.",
      });

      // 2. Lead for Sultan (Already claimed by Sara for demo)
      await db.insert(bookingRequests).values({
        clientId: allClients[1].id,
        workerCvId: existingWorkers[1].id,
        trackingCode: "KFR-ORD-2026-4421",
        status: "claimed",
        assignedEmployeeId: "usr_emp_02",
        claimedAt: new Date(Date.now() - 3600000), // 1 hour ago
        notes: "طلب مباشر من الكتالوج - تم التواصل المبدئي وبانتظار التأشيرة في مساند.",
        internalNotes: "[10:30] تم التواصل مع العميل سلطان، يرغب في دفع الرسوم عبر مساند اليوم.",
      });
    }
  } catch (err) {
    console.error("Failed to seed initial booking leads:", err);
  }
}
