"use server";

import { db } from "@/db";
import {
  agencies,
  workerCvs,
  recruitmentContracts,
  dynamicTrainingStatuses,
} from "@/db/schema";
import { eq, desc, asc, and, sql, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";
import { ensureDefaultAgencies } from "./workers";

// ==========================================
// Types
// ==========================================

export interface TrainingStageItem {
  id: string;
  agencyId: string | null;
  countryCode: string | null;
  nameAr: string;
  nameEn: string;
  orderIndex: number;
  isActive: boolean;
}

export interface AdminAgencyItem {
  id: string;
  nameAr: string;
  nameEn: string;
  country: string;
  countryCode: string;
  contactPerson: string;
  phone: string;
  email: string;
  licenseNumber: string | null;
  isVerified: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;

  // Computed metrics
  candidatesCount: number;
  activeContractsCount: number;
  medicalFitRate: number; // percentage (0 - 100)
  avgArrivalDays: number;
  inTrainingCount: number;
  readyForFlightCount: number;

  // Training pipeline stages
  trainingStages: TrainingStageItem[];
}

export interface AdminAgenciesStats {
  totalAgencies: number;
  verifiedAgencies: number;
  totalCandidates: number;
  activeContracts: number;
  overallFitRate: number;
  overallAvgArrivalDays: number;
}

// ==========================================
// Standard Country Training Presets
// ==========================================
export const COUNTRY_TRAINING_PRESETS: Record<
  string,
  { nameAr: string; nameEn: string }[]
> = {
  PH: [
    { nameAr: "الفحص الطبي الأولي المعتمد", nameEn: "Accredited Initial Medical Examination" },
    { nameAr: "دورة التأهيل الثقافي واللغوي (PDOS)", nameEn: "Language & Cultural Orientation (PDOS)" },
    { nameAr: "تدريب مهارات التدبير المنزلي والطبخ (TESDA NC II)", nameEn: "Housekeeping & Cooking Skills (TESDA NC II)" },
    { nameAr: "استخراج تصريح العمل الرسمي وتصديق العقود (OWWA/DMW)", nameEn: "Government Clearance & DMW Verification" },
  ],
  ET: [
    { nameAr: "فحص وافد الطبي المعتمد (Wafid GCC)", nameEn: "Accredited Wafid GCC Medical Check" },
    { nameAr: "الالتحاق بمركز التدريب المهني الحكومي", nameEn: "Government Vocational Training Center Induction" },
    { nameAr: "دورة رعاية الأطفال والطبخ الخليجي السعودي", nameEn: "Childcare & Saudi GCC Cuisine Training" },
    { nameAr: "صدور شهادة الكفاءة المهنية والاجتياز (COC)", nameEn: "Certificate of Competence (COC Clearance)" },
  ],
  KE: [
    { nameAr: "الفحص الطبي الشامل وافد (GAMCA/Wafid)", nameEn: "Comprehensive Wafid/GAMCA Medical Check" },
    { nameAr: "تدريب اللغة العربية والمفاهيم الثقافية", nameEn: "Arabic Language & Saudi Cultural Immersion" },
    { nameAr: "برنامج مهارات النظافة والأجهزة الحديثة", nameEn: "Modern Home Appliances & Housekeeping Course" },
    { nameAr: "شهادة خلو السوابق واعتماد وزارة العمل", nameEn: "Police Clearance & Ministry of Labour Attestation" },
  ],
  UG: [
    { nameAr: "الفحص الطبي وافد (Wafid GCC Assessment)", nameEn: "Wafid GCC Medical Assessment" },
    { nameAr: "التدريب المكثف على الطبخ وأعمال المنزل", nameEn: "Intensive Housekeeping & Cooking Program" },
    { nameAr: "برنامج التوعية قبل المغادرة والتوجيه", nameEn: "Pre-departure Awareness & Legal Orientation" },
    { nameAr: "صدور شهادة التأهيل واعتماد عقد العمل", nameEn: "Labour Ministry Certification & Final Approval" },
  ],
  ID: [
    { nameAr: "الفحص الطبي المعتمد (Official Medical Check)", nameEn: "Official Accredited Medical Examination" },
    { nameAr: "تدريب رعاية كبار السن والأطفال التخصصي", nameEn: "Specialized Elderly & Child Care Program" },
    { nameAr: "اختبار إتقان المهارات والطبخ السعودي", nameEn: "Saudi Traditional Cooking & Skills Exam" },
    { nameAr: "اعتماد عقد وتصريح العمل الرسمي (BP2MI)", nameEn: "BP2MI Government Work Permit & Travel Clearance" },
  ],
  LK: [
    { nameAr: "فحص وافد الطبي المعتمد (SLBFE Wafid Medical)", nameEn: "Accredited SLBFE Wafid Medical Check" },
    { nameAr: "دورة اللغة العربية وأساليب التدبير المنزلي", nameEn: "Arabic Basics & Domestic Housekeeping Course" },
    { nameAr: "برنامج تدريب رعاية الأسرة والطهي", nameEn: "Family Care & Cooking Practical Sessions" },
    { nameAr: "شهادة اجتياز هيئة العمالة الخارجية (SLBFE)", nameEn: "SLBFE Foreign Employment Bureau Final Attestation" },
  ],
};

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

    // Ensure default agencies exist in the system
    await ensureDefaultAgencies();

    // Fetch all agencies
    const allAgencies = await db
      .select()
      .from(agencies)
      .orderBy(desc(agencies.isVerified), asc(agencies.nameAr));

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

      let activeContractsCount = 0;
      let agencyFitCount = 0;
      let agencyMedicalCount = 0;
      let agencyArrivalDaysAccum = 0;
      let agencyArrivalCount = 0;
      let inTrainingCount = 0;
      let readyForFlightCount = 0;

      for (const w of agencyWorkers) {
        const contract = workerContractMap.get(w.id);
        if (contract) {
          activeContractsCount++;
          totalContractsAll++;

          // Medical check
          if (contract.medicalStatus && contract.medicalStatus !== "unspecified" && contract.medicalStatus !== "no_gcc") {
            agencyMedicalCount++;
            totalMedicalCount++;
            if (contract.medicalStatus === "fit") {
              agencyFitCount++;
              totalFitCount++;
            }
          }

          // Training count
          if (contract.trainingStatusId) {
            inTrainingCount++;
          }

          // Ready for flight / Visa stamped
          if (contract.visaStampingStatus === "visa_stamped" || contract.travelDate) {
            readyForFlightCount++;
          }

          // Arrival duration calculation
          if (contract.contractDate && (contract.arrivalDate || contract.travelDate)) {
            const start = new Date(contract.contractDate).getTime();
            const end = new Date(contract.arrivalDate || contract.travelDate || "").getTime();
            if (!isNaN(start) && !isNaN(end) && end > start) {
              const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
              if (days > 10 && days < 180) {
                agencyArrivalDaysAccum += days;
                agencyArrivalCount++;
                totalArrivalDaysAccum += days;
                totalArrivalCount++;
              }
            }
          }
        }
      }

      // Fit rate calculation (fallback default 96% if no contracts yet)
      const medicalFitRate = agencyMedicalCount > 0
        ? Math.round((agencyFitCount / agencyMedicalCount) * 100)
        : 96;

      // Avg arrival days (fallback default 38 days)
      const avgArrivalDays = agencyArrivalCount > 0
        ? Math.round(agencyArrivalDaysAccum / agencyArrivalCount)
        : 38;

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
        notes: agency.notes,
        createdAt: agency.createdAt ? new Date(agency.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: agency.updatedAt ? new Date(agency.updatedAt).toISOString() : new Date().toISOString(),
        candidatesCount,
        activeContractsCount,
        medicalFitRate,
        avgArrivalDays,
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
      });
    }

    const verifiedCount = agencyItems.filter((a) => a.isVerified).length;
    const overallFitRate = totalMedicalCount > 0
      ? Math.round((totalFitCount / totalMedicalCount) * 100)
      : 97;
    const overallAvgArrivalDays = totalArrivalCount > 0
      ? Math.round(totalArrivalDaysAccum / totalArrivalCount)
      : 37;

    return {
      agencies: agencyItems,
      stats: {
        totalAgencies: agencyItems.length,
        verifiedAgencies: verifiedCount,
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
        email: data.email.trim(),
        licenseNumber: data.licenseNumber?.trim() || null,
        isVerified: data.isVerified ?? true,
        notes: data.notes?.trim() || null,
      })
      .returning({ id: agencies.id });

    // Seed default training stages for this agency
    await ensureDefaultTrainingStagesForAgency(created.id, data.countryCode.trim().toUpperCase());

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
// 6. Delete Overseas Agency (Safely)
// ==========================================
export async function deleteAgencyAction(agencyId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية حذف المكاتب" };
    }

    // Check if any workers are assigned to this agency
    const [linkedWorker] = await db
      .select({ id: workerCvs.id })
      .from(workerCvs)
      .where(eq(workerCvs.agencyId, agencyId))
      .limit(1);

    if (linkedWorker) {
      return {
        success: false,
        error: "لا يمكن حذف هذا المكتب لوجود سير ذاتية وعمالة مسجلة ومرتبطة به في قاعدة البيانات. يمكنك تعطيل اعتماده بدلاً من ذلك.",
      };
    }

    // Delete training stages first
    await db.delete(dynamicTrainingStatuses).where(eq(dynamicTrainingStatuses.agencyId, agencyId));

    // Delete agency
    await db.delete(agencies).where(eq(agencies.id, agencyId));

    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agency");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete agency:", error);
    return { success: false, error: error?.message || "فشل حذف المكتب" };
  }
}
