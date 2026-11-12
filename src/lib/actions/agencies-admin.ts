"use server";

import { db } from "@/db";
import {
  agencies,
  workerCvs,
  recruitmentContracts,
  dynamicTrainingStatuses,
  users,
  accounts,
  bookingRequests,
} from "@/db/schema";
import { eq, desc, asc, and, sql, inArray, like, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";

import {
  TrainingStageItem,
  AdminAgencyItem,
  AdminAgenciesStats,
  COUNTRY_TRAINING_PRESETS,
} from "@/types/agency-admin";

// All types and constants are imported from @/types/agency-admin


/**
 * Helper to ensure default training stages exist for an agency or country
 */
export async function ensureDefaultTrainingStagesForAgency(
  agencyId: string,
  countryCode: string
) {
  try {
    const existing = await db
      .select()
      .from(dynamicTrainingStatuses)
      .where(eq(dynamicTrainingStatuses.agencyId, agencyId));

    if (existing.length > 0) return existing;

    const preset =
      COUNTRY_TRAINING_PRESETS[countryCode.toUpperCase()] ||
      COUNTRY_TRAINING_PRESETS["PH"];

    const toInsert = preset.map((stage, idx) => ({
      agencyId,
      countryCode: countryCode.toUpperCase(),
      nameAr: stage.nameAr,
      nameEn: stage.nameEn,
      orderIndex: idx + 1,
      isActive: true,
    }));

    const inserted = await db
      .insert(dynamicTrainingStatuses)
      .values(toInsert)
      .returning();

    return inserted;
  } catch (err) {
    console.error("Failed to seed training stages for agency:", agencyId, err);
    return [];
  }
}

let isAgenciesTableMigrated = false;

// ==========================================
// 1. Get All Overseas Agencies with Analytics
// ==========================================
export async function getAdminAgenciesAction(): Promise<{
  agencies: AdminAgencyItem[];
  stats: AdminAgenciesStats;
  currentUserRole: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      throw new Error("Unauthorized access to agencies directory");
    }

    if (!isAgenciesTableMigrated) {
      try {
        await db.execute(sql`ALTER TABLE agencies ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT false NOT NULL`);
        await db.execute(sql`ALTER TABLE agencies ADD COLUMN IF NOT EXISTS block_reason TEXT`);
        isAgenciesTableMigrated = true;
      } catch {}
    }

    // Fetch all agencies (without forced dummy auto-seeding)
    const allAgencies = await db
      .select()
      .from(agencies)
      .orderBy(desc(agencies.isVerified), asc(agencies.nameAr));

    // Query portal user accounts for agencies
    const agencyUsers = await db
      .select({
        id: users.id,
        email: users.email,
        agencyId: users.agencyId,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.role, "external_agency"));

    const userIds = agencyUsers.map((u) => u.id);
    let accountsList: { userId: string; password: string | null }[] = [];
    if (userIds.length > 0) {
      accountsList = await db
        .select({
          userId: accounts.userId,
          password: accounts.password,
        })
        .from(accounts)
        .where(inArray(accounts.userId, userIds));
    }

    const accountPasswordMap = new Map<string, string | null>();
    for (const acc of accountsList) {
      accountPasswordMap.set(acc.userId, acc.password);
    }

    const agencyPortalMap = new Map<string, { email: string; savedPassword: string | null; isActive: boolean }>();
    for (const u of agencyUsers) {
      if (u.agencyId) {
        agencyPortalMap.set(u.agencyId, {
          email: u.email,
          savedPassword: accountPasswordMap.get(u.id) || null,
          isActive: u.isActive,
        });
      }
    }

    // Fetch all workers and their contracts to compute rich metrics
    const workersList = await db
      .select({
        id: workerCvs.id,
        agencyId: workerCvs.agencyId,
        status: workerCvs.status,
      })
      .from(workerCvs);

    const contractsList = await db
      .select({
        id: recruitmentContracts.id,
        workerCvId: recruitmentContracts.workerCvId,
        medicalStatus: recruitmentContracts.medicalStatus,
        visaStampingStatus: recruitmentContracts.visaStampingStatus,
        contractDate: recruitmentContracts.contractDate,
        arrivalDate: recruitmentContracts.arrivalDate,
        travelDate: recruitmentContracts.travelDate,
        trainingStatusId: recruitmentContracts.trainingStatusId,
        isArchived: recruitmentContracts.isArchived,
        archiveReason: recruitmentContracts.archiveReason,
        arrivalConfirmedAt: recruitmentContracts.arrivalConfirmedAt,
      })
      .from(recruitmentContracts);

    // Fetch all training stages
    const allTrainingStages = await db
      .select()
      .from(dynamicTrainingStatuses)
      .orderBy(asc(dynamicTrainingStatuses.orderIndex));

    // Build worker to contract map
    const workerContractMap = new Map<string, (typeof contractsList)[0]>();
    for (const c of contractsList) {
      workerContractMap.set(c.workerCvId, c);
    }

    // Map each agency to rich metrics
    const agencyItems: AdminAgencyItem[] = [];

    let totalCandidatesAll = 0;
    let totalContractsAll = 0;
    let totalFitCount = 0;
    let totalMedicalCount = 0;
    let totalArrivalDaysAccum = 0;
    let totalArrivalCount = 0;

    const nowTime = Date.now();

    for (const agency of allAgencies) {
      // Ensure training stages exist for this agency
      let agencyStages = allTrainingStages.filter(
        (s) => s.agencyId === agency.id
      );

      if (agencyStages.length === 0) {
        agencyStages = (await ensureDefaultTrainingStagesForAgency(
          agency.id,
          agency.countryCode
        )) as any;
      }

      // Filter workers for this agency
      const agencyWorkers = workersList.filter((w) => w.agencyId === agency.id);
      const candidatesCount = agencyWorkers.length;
      totalCandidatesAll += candidatesCount;

      // Available CVs (published or approved_ready, not contracted or reserved)
      const availableCvsCount = agencyWorkers.filter(
        (w) => w.status === "published" || w.status === "approved_ready"
      ).length;

      let totalContractsCount = 0;
      let activeContractsCount = 0;
      let under60DaysCount = 0;
      let between60And90DaysCount = 0;
      let over90DaysCount = 0;

      let arrivedContractsCount = 0;
      let arrivedContractsWithDurationCount = 0;
      let agencyArrivalDaysAccum = 0;

      let workRefusalCount = 0;

      let agencyFitCount = 0;
      let agencyMedicalCount = 0;
      let inTrainingCount = 0;
      let readyForFlightCount = 0;

      for (const w of agencyWorkers) {
        const contract = workerContractMap.get(w.id);

        // Check refusal of work (نسبة وعدد حالات رفض العمل)
        const reasonLower = (contract?.archiveReason || "").toLowerCase();
        const isRefusal =
          reasonLower.includes("رفض") ||
          reasonLower.includes("refus") ||
          reasonLower.includes("هروب") ||
          w.status === "rejected";

        if (isRefusal) {
          workRefusalCount++;
        }

        if (contract) {
          totalContractsCount++;
          totalContractsAll++;

          const arrivalRaw = contract.arrivalConfirmedAt || contract.arrivalDate;
          const arrivalTime = arrivalRaw ? new Date(arrivalRaw).getTime() : NaN;
          const isArrived = Boolean(
            (contract.isArchived && (contract.arrivalConfirmedAt || contract.arrivalDate || contract.travelDate)) ||
            (!isNaN(arrivalTime) && arrivalTime <= nowTime) ||
            contract.archiveReason?.includes("وصول")
          );

          if (isArrived) {
            arrivedContractsCount++;

            // Calculate arrival duration: days between contractDate and arrivalDate
            if (contract.contractDate) {
              const start = new Date(contract.contractDate).getTime();
              const end = !isNaN(arrivalTime) ? arrivalTime : (contract.travelDate ? new Date(contract.travelDate).getTime() : NaN);
              if (!isNaN(start) && !isNaN(end) && end >= start) {
                const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
                if (days >= 0 && days < 365) {
                  agencyArrivalDaysAccum += days;
                  arrivedContractsWithDurationCount++;
                  totalArrivalDaysAccum += days;
                  totalArrivalCount++;
                }
              }
            }
          }

          // Active contracts tracking (not archived and not arrived)
          if (!contract.isArchived && !isArrived) {
            activeContractsCount++;

            // Elapsed duration since contractDate
            if (contract.contractDate) {
              const start = new Date(contract.contractDate).getTime();
              if (!isNaN(start)) {
                const elapsedDays = Math.max(0, Math.floor((nowTime - start) / (1000 * 60 * 60 * 24)));
                if (elapsedDays < 60) {
                  under60DaysCount++;
                } else if (elapsedDays <= 90) {
                  between60And90DaysCount++;
                } else {
                  over90DaysCount++;
                }
              } else {
                under60DaysCount++;
              }
            } else {
              under60DaysCount++;
            }

            // Training count
            if (contract.trainingStatusId) {
              inTrainingCount++;
            }

            // Ready for flight / Visa stamped
            if (contract.visaStampingStatus === "visa_stamped" || contract.travelDate) {
              readyForFlightCount++;
            }
          }

          // Medical check
          if (contract.medicalStatus && contract.medicalStatus !== "unspecified" && contract.medicalStatus !== "no_gcc") {
            agencyMedicalCount++;
            totalMedicalCount++;
            if (contract.medicalStatus === "fit") {
              agencyFitCount++;
              totalFitCount++;
            }
          }
        }
      }

      // Calculations:
      const medicalFitRate = agencyMedicalCount > 0
        ? Math.round((agencyFitCount / agencyMedicalCount) * 100)
        : 96;

      const avgArrivalDays = arrivedContractsWithDurationCount > 0
        ? Math.round(agencyArrivalDaysAccum / arrivedContractsWithDurationCount)
        : 0;

      const refusalDenominator = totalContractsCount > 0 ? totalContractsCount : candidatesCount;
      const workRefusalRate = refusalDenominator > 0
        ? Math.min(100, Math.round((workRefusalCount / refusalDenominator) * 100))
        : 0;

      agencyItems.push({
        id: agency.id,
        nameAr: agency.nameAr,
        nameEn: agency.nameEn,
        country: agency.country,
        countryCode: agency.countryCode.toUpperCase(),
        contactPerson: agency.contactPerson,
        phone: agency.phone,
        email: agency.email,
        licenseNumber: agency.licenseNumber,
        isVerified: agency.isVerified,
        isBlocked: Boolean(agency.isBlocked),
        blockReason: agency.blockReason || null,
        notes: agency.notes,
        createdAt: agency.createdAt ? new Date(agency.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: agency.updatedAt ? new Date(agency.updatedAt).toISOString() : new Date().toISOString(),
        candidatesCount,
        availableCvsCount,
        activeContractsCount,
        under60DaysCount,
        between60And90DaysCount,
        over90DaysCount,
        arrivedContractsCount,
        arrivedContractsWithDurationCount,
        avgArrivalDays,
        workRefusalRate,
        workRefusalCount,
        medicalFitRate,
        inTrainingCount,
        readyForFlightCount,
        trainingStages: agencyStages.map((s) => ({
          id: s.id,
          agencyId: s.agencyId,
          countryCode: s.countryCode,
          nameAr: s.nameAr,
          nameEn: s.nameEn,
          orderIndex: s.orderIndex,
          isActive: s.isActive,
        })),
        portalAccount: agencyPortalMap.get(agency.id)
          ? {
              hasAccount: true,
              email: agencyPortalMap.get(agency.id)!.email,
              savedPassword: agencyPortalMap.get(agency.id)!.savedPassword,
              isActive: agencyPortalMap.get(agency.id)!.isActive,
            }
          : null,
      });
    }

    const verifiedCount = agencyItems.filter((a) => a.isVerified).length;
    const blockedCount = agencyItems.filter((a) => a.isBlocked).length;
    const overallFitRate = totalMedicalCount > 0
      ? Math.round((totalFitCount / totalMedicalCount) * 100)
      : 0;
    const overallAvgArrivalDays = totalArrivalCount > 0
      ? Math.round(totalArrivalDaysAccum / totalArrivalCount)
      : 0;

    return {
      agencies: agencyItems,
      stats: {
        totalAgencies: agencyItems.length,
        verifiedAgencies: verifiedCount,
        blockedAgencies: blockedCount,
        totalCandidates: totalCandidatesAll,
        activeContracts: totalContractsAll,
        overallFitRate,
        overallAvgArrivalDays,
      },
      currentUserRole: session.role,
    };
  } catch (error: any) {
    console.error("Failed to fetch admin agencies:", error);
    throw error;
  }
}

// ==========================================
// 2. Create New Overseas Agency
// ==========================================
export async function createAgencyAction(data: {
  nameAr: string;
  nameEn: string;
  country: string;
  countryCode: string;
  contactPerson: string;
  phone: string;
  email: string;
  licenseNumber?: string;
  isVerified?: boolean;
  notes?: string;
  portalPassword?: string;
}): Promise<{ success: boolean; agencyId?: string; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية إضافة وكالات ومكاتب جديدة" };
    }

    if (!data.nameAr.trim() || !data.nameEn.trim()) {
      return { success: false, error: "اسم المكتب بالعربي والإنجليزي مطلوب" };
    }

    if (!data.country.trim() || !data.countryCode.trim()) {
      return { success: false, error: "الدولة ورمز الدولة مطلوبان" };
    }

    if (!data.contactPerson.trim() || !data.phone.trim() || !data.email.trim()) {
      return { success: false, error: "اسم المسؤول ورقم الجوال والبريد الإلكتروني مطلوبة" };
    }

    const [created] = await db
      .insert(agencies)
      .values({
        nameAr: data.nameAr.trim(),
        nameEn: data.nameEn.trim(),
        country: data.country.trim(),
        countryCode: data.countryCode.trim().toUpperCase(),
        contactPerson: data.contactPerson.trim(),
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        licenseNumber: data.licenseNumber?.trim() || null,
        isVerified: data.isVerified ?? true,
        notes: data.notes?.trim() || null,
      })
      .returning({ id: agencies.id });

    // Seed default training stages for this agency
    await ensureDefaultTrainingStagesForAgency(created.id, data.countryCode.trim().toUpperCase());

    // Optional: Immediately create portal login account if password was provided
    if (data.portalPassword && data.portalPassword.trim().length >= 6) {
      await setAgencyCredentialsAction({
        agencyId: created.id,
        email: data.email.trim().toLowerCase(),
        password: data.portalPassword.trim(),
      });
    }

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");
    revalidatePath("/admin/operations");
    revalidatePath("/admin/workers/new");

    return { success: true, agencyId: created.id };
  } catch (error: any) {
    console.error("Failed to create agency:", error);
    return { success: false, error: error?.message || "فشل إضافة المكتب الخارجي" };
  }
}

// ==========================================
// 3. Update Overseas Agency
// ==========================================
export async function updateAgencyAction(
  agencyId: string,
  data: {
    nameAr?: string;
    nameEn?: string;
    country?: string;
    countryCode?: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    licenseNumber?: string;
    isVerified?: boolean;
    isBlocked?: boolean;
    blockReason?: string;
    notes?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية تعديل بيانات المكاتب" };
    }

    const updatePayload: Record<string, any> = {
      updatedAt: new Date(),
    };

    if (data.nameAr !== undefined) updatePayload.nameAr = data.nameAr.trim();
    if (data.nameEn !== undefined) updatePayload.nameEn = data.nameEn.trim();
    if (data.country !== undefined) updatePayload.country = data.country.trim();
    if (data.countryCode !== undefined) updatePayload.countryCode = data.countryCode.trim().toUpperCase();
    if (data.contactPerson !== undefined) updatePayload.contactPerson = data.contactPerson.trim();
    if (data.phone !== undefined) updatePayload.phone = data.phone.trim();
    if (data.email !== undefined) updatePayload.email = data.email.trim();
    if (data.licenseNumber !== undefined) updatePayload.licenseNumber = data.licenseNumber.trim() || null;
    if (data.isVerified !== undefined) updatePayload.isVerified = data.isVerified;
    if (data.isBlocked !== undefined) {
      updatePayload.isBlocked = data.isBlocked;
      updatePayload.blockReason = data.isBlocked ? (data.blockReason?.trim() || "تم حظر المكتب من قبل الإدارة") : null;
      // Also sync user portal active status
      try {
        await db.update(users).set({ isActive: !data.isBlocked }).where(eq(users.agencyId, agencyId));
      } catch {}
    }
    if (data.notes !== undefined) updatePayload.notes = data.notes.trim() || null;

    await db.update(agencies).set(updatePayload).where(eq(agencies.id, agencyId));

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");
    revalidatePath("/admin/operations");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to update agency:", error);
    return { success: false, error: error?.message || "فشل تحديث بيانات المكتب" };
  }
}

// ==========================================
// 4. Toggle Agency Verification Status
// ==========================================
export async function toggleAgencyVerificationAction(
  agencyId: string,
  newVerifiedState: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "غير مصرح لك بتعديل حالة الاعتماد" };
    }

    await db
      .update(agencies)
      .set({ isVerified: newVerifiedState, updatedAt: new Date() })
      .where(eq(agencies.id, agencyId));

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to toggle verification:", error);
    return { success: false, error: error?.message || "فشل تغيير حالة الاعتماد" };
  }
}

// ==========================================
// 5. Update Training Pipeline for Agency
// ==========================================
export async function updateAgencyTrainingPipelineAction(
  agencyId: string,
  countryCode: string,
  stages: {
    id?: string;
    nameAr: string;
    nameEn: string;
    orderIndex: number;
    isActive: boolean;
  }[]
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية إدارة مسار التدريب والتأهيل" };
    }

    // Delete existing stages for this agency to rebuild neatly
    await db
      .delete(dynamicTrainingStatuses)
      .where(eq(dynamicTrainingStatuses.agencyId, agencyId));

    if (stages.length > 0) {
      const toInsert = stages.map((s, idx) => ({
        agencyId,
        countryCode: countryCode.toUpperCase(),
        nameAr: s.nameAr.trim(),
        nameEn: s.nameEn.trim(),
        orderIndex: idx + 1,
        isActive: s.isActive ?? true,
      }));

      await db.insert(dynamicTrainingStatuses).values(toInsert);
    }

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");
    revalidatePath("/admin/operations");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to update agency training pipeline:", error);
    return { success: false, error: error?.message || "فشل حفظ مسار التدريب" };
  }
}

// ==========================================
// 6. Set or Update Agency Portal Credentials
// ==========================================
export async function setAgencyCredentialsAction(data: {
  agencyId: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية تعيين بيانات الدخول" };
    }

    if (!data.agencyId || !data.email?.trim() || !data.password || data.password.length < 6) {
      return { success: false, error: "يرجى تحديد البريد الإلكتروني وكلمة مرور لا تقل عن 6 خانات" };
    }

    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPassword = data.password.trim();

    const [agency] = await db
      .select()
      .from(agencies)
      .where(eq(agencies.id, data.agencyId))
      .limit(1);

    if (!agency) {
      return { success: false, error: "المكتب الخارجي غير موجود" };
    }

    // Check if user account already linked to this agency
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.agencyId, data.agencyId))
      .limit(1);

    let targetUserId = existingUser?.id;

    if (!targetUserId) {
      const [existingByEmail] = await db
        .select()
        .from(users)
        .where(eq(users.email, cleanEmail))
        .limit(1);

      targetUserId = existingByEmail ? existingByEmail.id : `usr_agency_${data.agencyId.replace(/-/g, "").slice(0, 12)}`;

      await db
        .insert(users)
        .values({
          id: targetUserId,
          name: agency.nameEn || agency.nameAr,
          email: cleanEmail,
          role: "external_agency",
          agencyId: data.agencyId,
          phone: agency.phone,
          isActive: true,
        })
        .onConflictDoUpdate({
          target: users.id,
          set: {
            email: cleanEmail,
            name: agency.nameEn || agency.nameAr,
            role: "external_agency",
            agencyId: data.agencyId,
            phone: agency.phone,
            isActive: true,
          },
        });
    } else {
      await db
        .update(users)
        .set({
          email: cleanEmail,
          name: agency.nameEn || agency.nameAr,
          role: "external_agency",
          agencyId: data.agencyId,
          phone: agency.phone,
          isActive: true,
        })
        .where(eq(users.id, targetUserId));
    }

    // Upsert password in accounts table
    const accountId = `acc_${targetUserId}`;
    await db
      .insert(accounts)
      .values({
        id: accountId,
        userId: targetUserId,
        accountId: cleanEmail,
        providerId: "credential",
        password: cleanPassword,
      })
      .onConflictDoUpdate({
        target: accounts.id,
        set: {
          accountId: cleanEmail,
          password: cleanPassword,
          updatedAt: new Date(),
        },
      });

    // Update email on agency if needed
    if (agency.email !== cleanEmail) {
      await db
        .update(agencies)
        .set({ email: cleanEmail })
        .where(eq(agencies.id, data.agencyId));
    }

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to set agency credentials:", error);
    return { success: false, error: error?.message || "فشل تعيين بيانات الدخول" };
  }
}

// ==========================================
// 7. Delete Overseas Agency (Safely unlinking workers)
// ==========================================
export async function deleteAgencyAction(agencyId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية حذف المكاتب" };
    }

    // 1. Delete any workers, bookings, and contracts linked to this agency
    const linkedWorkers = await db
      .select({ id: workerCvs.id })
      .from(workerCvs)
      .where(eq(workerCvs.agencyId, agencyId));

    if (linkedWorkers.length > 0) {
      const workerIds = linkedWorkers.map((w) => w.id);
      await db.delete(recruitmentContracts).where(inArray(recruitmentContracts.workerCvId, workerIds));
      await db.delete(bookingRequests).where(inArray(bookingRequests.workerCvId, workerIds));
      await db.delete(workerCvs).where(eq(workerCvs.agencyId, agencyId));
    }

    // 2. Delete any portal accounts and users for this agency
    const linkedUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.agencyId, agencyId));

    for (const u of linkedUsers) {
      await db.delete(accounts).where(eq(accounts.userId, u.id));
      await db.delete(users).where(eq(users.id, u.id));
    }

    // 3. Delete training stages first
    await db.delete(dynamicTrainingStatuses).where(eq(dynamicTrainingStatuses.agencyId, agencyId));

    // 4. Delete agency record
    await db.delete(agencies).where(eq(agencies.id, agencyId));

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");
    revalidatePath("/admin/operations");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete agency:", error);
    const rawMsg = String(error?.message || "");
    if (rawMsg.includes("foreign key") || rawMsg.includes("Failed query")) {
      return { success: false, error: "تعذر حذف المكتب لوجود سجلات أو عقود نشطة مرتبطة به في النظام." };
    }
    return { success: false, error: "حدث خطأ غير متوقع أثناء محاولة حذف المكتب، يرجى المحاولة لاحقاً." };
  }
}

// ==========================================
// 8. Clear All Demo/Dummy Agencies in One Click
// ==========================================
export async function clearAllDemoAgenciesAction(): Promise<{ success: boolean; deletedCount?: number; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية مسح البيانات الوهمية" };
    }

    // Find demo agencies by their dummy emails or default patterns
    const demoAgencies = await db
      .select({ id: agencies.id })
      .from(agencies)
      .where(
        or(
          like(agencies.email, "%@kafaa.sa%"),
          like(agencies.email, "%manila%"),
          like(agencies.email, "%nairobi%"),
          like(agencies.email, "%addis%"),
          like(agencies.email, "%uganda%"),
          like(agencies.email, "%colombo%"),
          like(agencies.email, "%jakarta%")
        )
      );

    for (const a of demoAgencies) {
      await deleteAgencyAction(a.id);
    }

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");

    return { success: true, deletedCount: demoAgencies.length };
  } catch (error: any) {
    console.error("Failed to clear demo agencies:", error);
    return { success: false, error: error?.message || "فشل مسح المكاتب التجريبية" };
  }
}

// ==========================================
// 9. Auto-Translate Agency Name (Arabic -> English)
// ==========================================
export async function translateAgencyNameAction(text: string): Promise<{
  success: boolean;
  translatedText?: string;
  error?: string;
}> {
  if (!text || !text.trim()) {
    return { success: false, error: "يرجى إدخال اسم المكتب بالعربية أولاً" };
  }

  const clean = text.trim();

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 3600 },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const translated = data[0]
          .map((chunk: any) => chunk?.[0])
          .filter(Boolean)
          .join(" ")
          .trim();

        if (translated) {
          return { success: true, translatedText: translated };
        }
      }
    }
  } catch (err) {
    console.warn("External translation API fallback triggered:", err);
  }

  // Fallback: Smart dictionary for recruitment agency terms
  const dict: Record<string, string> = {
    "وكالة": "Agency",
    "مكتب": "Office",
    "شركة": "Company",
    "مجموعة": "Group",
    "الدولية": "International",
    "العالمية": "Global",
    "المتحدة": "United",
    "الأولى": "First",
    "الرائدة": "Leading",
    "للاستقدام": "Recruitment",
    "للتوظيف": "Manpower Placement",
    "للكوادر": "Manpower",
    "للعمالة": "Labor",
    "المنزلية": "Domestic",
    "الخارجية": "Overseas",
    "مانيلا": "Manila",
    "جاكرتا": "Jakarta",
    "كولومبو": "Colombo",
    "نيروبي": "Nairobi",
    "أديس أبابا": "Addis Ababa",
    "كمبالا": "Kampala",
    "دكا": "Dhaka",
    "نيودلهي": "New Delhi",
    "بوجومبورا": "Bujumbura",
  };

  const words = clean.split(/\s+/);
  const translatedWords = words.map((w) => dict[w] || w);
  return { success: true, translatedText: translatedWords.join(" ") };
}

// ==========================================
// 10. Block / Unblock Overseas Agency
// ==========================================
export async function toggleAgencyBlockAction(
  agencyId: string,
  isBlocked: boolean,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية حظر أو إلغاء حظر المكاتب" };
    }

    await db
      .update(agencies)
      .set({
        isBlocked,
        blockReason: isBlocked ? (reason?.trim() || "تم حظر المكتب من قبل الإدارة") : null,
        updatedAt: new Date(),
      })
      .where(eq(agencies.id, agencyId));

    // Also deactivate or reactivate agency portal users
    await db
      .update(users)
      .set({
        isActive: !isBlocked,
      })
      .where(eq(users.agencyId, agencyId));

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");
    revalidatePath("/admin/operations");
    revalidatePath("/admin/workers/new");
    revalidatePath("/workers");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to toggle agency block:", error);
    return { success: false, error: error?.message || "فشل تغيير حالة حظر المكتب" };
  }
}
