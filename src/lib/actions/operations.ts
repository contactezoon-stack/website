"use server";

import { db } from "@/db";
import { 
  recruitmentContracts, 
  clients, 
  workerCvs, 
  users, 
  dynamicTrainingStatuses,
  orderTrackingEvents,
  agencies,
  bookingRequests
} from "@/db/schema";
import { eq, desc, and, or, sql, gte, lte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";

// ==========================================
// Types
// ==========================================

export interface RecruitmentContractItem {
  id: string;
  serialNumber: number;
  contractDate: string;
  arrivalCity: string;
  visaNumber: string;
  intermediaryNumber: string | null;
  musanedContractNumber: string | null;
  
  // Statuses (Columns O -> R)
  medicalStatus: "unspecified" | "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit";
  trainingStatusName?: string;
  wekalaStatus: "unspecified" | "need_wekala" | "wekala_done";
  wekalaNumber: string | null;
  visaStampingStatus: "unspecified" | "pending" | "visa_stamped" | "visa_rejected";
  
  // Logistics (Columns S -> V)
  travelDate: string | null;
  arrivalDate: string | null;
  arrivalTime: string | null;
  arrivalAirport: string | null;
  
  createdAt: string;
  updatedAt: string;

  // Archive & Arrival Details
  isArchived?: boolean;
  archivedAt?: string | null;
  archiveReason?: string | null;
  arrivalConfirmedAt?: string | null;

  // Joined Client Details
  client: {
    id: string;
    fullName: string;
    primaryPhone: string;
    secondaryPhone?: string | null;
    nationalId: string;
    hijriBirthDate?: string | null;
    city?: string;
  };

  // Joined Worker Details
  worker: {
    id: string;
    referenceCode: string;
    fullNameAr: string;
    fullNameEn: string;
    nationality: string;
    nationalityAr: string;
    professionAr: string;
    passportNumber: string;
    workerNationalId?: string | null;
    generatedCvPdfUrl?: string | null;
    personalPhotoUrl: string;
    recruitmentPrice: number;
    status: string;
  };

  // Assigned Employee
  assignedEmployee: {
    id: string;
    name: string;
    email: string;
  } | null;

  // Column C: External Office / Agency & Country
  agency?: {
    id: string;
    nameAr: string;
    nameEn: string;
    country: string;
    countryCode?: string;
  } | null;
}

export interface OperationsStats {
  total: number;
  medicalUnderway: number;
  needWekala: number;
  wekalaDone: number;
  visaPending: number;
  visaStamped: number;
  arrivalsThisWeek: number;
}

// Helper to normalize nationality
function getCountryMeta(nationalityRaw: string) {
  const n = (nationalityRaw || "").toLowerCase().trim();
  if (n.includes("phil") || n.includes("فلبين")) return { name: "الفلبين", flag: "🇵🇭" };
  if (n.includes("indo") || n.includes("إندونيسيا")) return { name: "إندونيسيا", flag: "🇮🇩" };
  if (n.includes("ethiop") || n.includes("إثيوبيا")) return { name: "إثيوبيا", flag: "🇪🇹" };
  if (n.includes("keny") || n.includes("كينيا")) return { name: "كينيا", flag: "🇰🇪" };
  if (n.includes("sri") || n.includes("سيرلانكا")) return { name: "سيرلانكا", flag: "🇱🇰" };
  if (n.includes("ugan") || n.includes("أوغندا")) return { name: "أوغندا", flag: "🇺🇬" };
  return { name: nationalityRaw || "أخرى", flag: "🌍" };
}

// ==========================================
// 1. Get All Operations Contracts
// ==========================================
export async function getContractsAction(filters?: {
  tab?: "all" | "medical" | "wekala" | "need_wekala" | "wekala_done" | "visa_stamped" | "stamping" | "flights";
  searchQuery?: string;
  agencyName?: string;
  nationality?: string;
  employeeId?: string;
  actionStage?: string;
  isArchived?: boolean;
}): Promise<{
  contracts: RecruitmentContractItem[];
  stats: OperationsStats;
  currentUserId: string;
  currentUserRole: string;
  currentUserName: string;
  archivedCount: number;
  staffEmployees?: { id: string; name: string; email: string }[];
}> {
  try {
    const session = await getCurrentSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const currentUserId = session.id;
    const currentUserRole = session.role;
    const currentUserName = session.name;

    const targetArchived = filters?.isArchived === true;

    // Multi-tenant condition: if external_agency, scope strictly to workerCvs.agencyId
    const conditions = [eq(recruitmentContracts.isArchived, targetArchived)];
    if (session.role === "external_agency" && session.agencyId) {
      conditions.push(eq(workerCvs.agencyId, session.agencyId));
    }

    // Fetch contracts with joins
    let rows = await db
      .select({
        contract: recruitmentContracts,
        client: clients,
        worker: workerCvs,
        employee: users,
        training: dynamicTrainingStatuses,
        agency: agencies,
      })
      .from(recruitmentContracts)
      .leftJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .leftJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .leftJoin(users, eq(recruitmentContracts.assignedEmployeeId, users.id))
      .leftJoin(dynamicTrainingStatuses, eq(recruitmentContracts.trainingStatusId, dynamicTrainingStatuses.id))
      .leftJoin(agencies, eq(workerCvs.agencyId, agencies.id))
      .where(and(...conditions))
      .orderBy(desc(recruitmentContracts.contractDate));

    // Get total count of archived contracts (scoped if external agency)
    const [archivedCountRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(recruitmentContracts)
      .leftJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .where(
        session.role === "external_agency" && session.agencyId
          ? and(eq(recruitmentContracts.isArchived, true), eq(workerCvs.agencyId, session.agencyId))
          : eq(recruitmentContracts.isArchived, true)
      );
    const archivedCount = Number(archivedCountRes?.count) || 0;

    const mapped: RecruitmentContractItem[] = rows.map(({ contract, client, worker, employee, training, agency }) => {
      const countryMeta = getCountryMeta(worker?.nationality || "");

      return {
        id: contract.id,
        serialNumber: contract.serialNumber,
        contractDate: contract.contractDate,
        arrivalCity: contract.arrivalCity || "",
        visaNumber: contract.visaNumber,
        intermediaryNumber: contract.intermediaryNumber,
        musanedContractNumber: contract.musanedContractNumber,
        medicalStatus: contract.medicalStatus,
        trainingStatusName: training?.nameAr || "",
        wekalaStatus: contract.wekalaStatus,
        wekalaNumber: contract.wekalaNumber,
        visaStampingStatus: contract.visaStampingStatus,
        travelDate: contract.travelDate,
        arrivalDate: contract.arrivalDate,
        arrivalTime: contract.arrivalTime,
        arrivalAirport: contract.arrivalAirport,
        createdAt: contract.createdAt.toISOString(),
        updatedAt: contract.updatedAt.toISOString(),
        isArchived: contract.isArchived,
        archivedAt: contract.archivedAt?.toISOString() || null,
        archiveReason: contract.archiveReason || null,
        arrivalConfirmedAt: contract.arrivalConfirmedAt?.toISOString() || null,
        client: {
          id: client?.id || "",
          fullName: client?.fullName || "عميل غير محدد",
          primaryPhone: client?.primaryPhone || "",
          secondaryPhone: client?.secondaryPhone || null,
          nationalId: client?.nationalId || "",
          hijriBirthDate: client?.hijriBirthDate || null,
          city: contract.arrivalCity || "",
        },
        worker: {
          id: worker?.id || "",
          referenceCode: worker?.referenceCode || `KFR-${contract.serialNumber}`,
          fullNameAr: worker?.fullNameAr || worker?.fullNameEn || "عاملة منزلية",
          fullNameEn: worker?.fullNameEn || "Domestic Worker",
          nationality: worker?.nationality || "",
          nationalityAr: countryMeta.name,
          professionAr: worker?.profession || "عاملة منزلية",
          passportNumber: worker?.passportNumber || "",
          workerNationalId: worker?.workerNationalId || null,
          generatedCvPdfUrl: worker?.generatedCvPdfUrl || null,
          personalPhotoUrl: worker?.personalPhotoUrl || "",
          recruitmentPrice: Number(worker?.recruitmentPrice) || 0,
          status: worker?.status || "contracted",
        },
        assignedEmployee: employee ? {
          id: employee.id,
          name: employee.name,
          email: employee.email,
        } : null,
        agency: agency ? {
          id: agency.id,
          nameAr: agency.nameAr,
          nameEn: agency.nameEn,
          country: agency.country,
          countryCode: agency.countryCode,
        } : null,
      };
    });

    // Compute stats
    const todayStr = new Date().toISOString().split("T")[0];
    const sevenDaysLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const stats: OperationsStats = {
      total: mapped.length,
      medicalUnderway: mapped.filter((c) => ["no_gcc", "need_payment", "new", "under_view"].includes(c.medicalStatus)).length,
      needWekala: mapped.filter((c) => c.wekalaStatus === "need_wekala").length,
      wekalaDone: mapped.filter((c) => c.wekalaStatus === "wekala_done" && c.visaStampingStatus !== "visa_stamped").length,
      visaPending: mapped.filter((c) => c.visaStampingStatus === "pending").length,
      visaStamped: mapped.filter((c) => c.visaStampingStatus === "visa_stamped" && !c.arrivalDate).length,
      arrivalsThisWeek: mapped.filter((c) => c.arrivalDate && c.arrivalDate >= todayStr && c.arrivalDate <= sevenDaysLater).length,
    };

    // Filter by tab
    let filtered = mapped;
    const tab = filters?.tab || "all";

    if (tab === "medical") {
      filtered = mapped.filter((c) => ["no_gcc", "need_payment", "new", "under_view"].includes(c.medicalStatus));
    } else if (tab === "wekala" || tab === "need_wekala") {
      filtered = mapped.filter((c) => c.wekalaStatus === "need_wekala");
    } else if (tab === "wekala_done") {
      filtered = mapped.filter((c) => c.wekalaStatus === "wekala_done" && c.visaStampingStatus !== "visa_stamped");
    } else if (tab === "visa_stamped") {
      filtered = mapped.filter((c) => c.visaStampingStatus === "visa_stamped" && !c.arrivalDate);
    } else if (tab === "stamping") {
      filtered = mapped.filter((c) => c.visaStampingStatus === "pending" || c.visaStampingStatus === "visa_stamped");
    } else if (tab === "flights") {
      filtered = mapped.filter((c) => c.arrivalDate !== null || c.travelDate !== null);
    }

    // Filter by agency
    if (filters?.agencyName && filters.agencyName !== "all") {
      filtered = filtered.filter(
        (c) => (c.agency?.nameAr || c.agency?.nameEn) === filters.agencyName
      );
    }

    // Filter by nationality
    if (filters?.nationality && filters.nationality !== "all") {
      filtered = filtered.filter(
        (c) => (c.worker.nationalityAr || c.worker.nationality) === filters.nationality
      );
    }

    // Filter by employee
    if (filters?.employeeId && filters.employeeId !== "all") {
      if (filters.employeeId === "mine") {
        filtered = filtered.filter(
          (c) =>
            (currentUserId && c.assignedEmployee?.id === currentUserId) ||
            (currentUserName && c.assignedEmployee?.name?.includes(currentUserName))
        );
      } else {
        filtered = filtered.filter(
          (c) =>
            c.assignedEmployee?.id === filters.employeeId ||
            c.assignedEmployee?.name === filters.employeeId
        );
      }
    }

    // Filter by action stage
    if (filters?.actionStage && filters.actionStage !== "all") {
      if (filters.actionStage === "wekala_done") {
        filtered = filtered.filter((c) => c.wekalaStatus === "wekala_done" && c.visaStampingStatus !== "visa_stamped");
      } else if (filters.actionStage === "visa_stamped") {
        filtered = filtered.filter((c) => c.visaStampingStatus === "visa_stamped" && !c.arrivalDate);
      } else if (filters.actionStage === "need_wekala") {
        filtered = filtered.filter((c) => c.wekalaStatus === "need_wekala");
      } else if (filters.actionStage === "medical") {
        filtered = filtered.filter((c) => ["no_gcc", "need_payment", "new", "under_view"].includes(c.medicalStatus));
      } else if (filters.actionStage === "flight_booked") {
        filtered = filtered.filter((c) => c.travelDate !== null || c.arrivalDate !== null);
      }
    }

    // Filter by search query
    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter((c) =>
        c.client.fullName.toLowerCase().includes(q) ||
        c.client.primaryPhone.includes(q) ||
        c.worker.fullNameAr.toLowerCase().includes(q) ||
        c.worker.fullNameEn.toLowerCase().includes(q) ||
        c.worker.referenceCode.toLowerCase().includes(q) ||
        c.worker.nationality.toLowerCase().includes(q) ||
        c.worker.nationalityAr.toLowerCase().includes(q) ||
        (c.agency?.nameAr && c.agency.nameAr.toLowerCase().includes(q)) ||
        (c.agency?.nameEn && c.agency.nameEn.toLowerCase().includes(q)) ||
        (c.agency?.country && c.agency.country.toLowerCase().includes(q)) ||
        c.visaNumber.includes(q) ||
        (c.musanedContractNumber && c.musanedContractNumber.includes(q)) ||
        (c.assignedEmployee?.name && c.assignedEmployee.name.toLowerCase().includes(q))
      );
    }

    // Query staff employees for filter options
    let staffEmployees: { id: string; name: string; email: string }[] = [];
    try {
      staffEmployees = await db
        .select({ id: users.id, name: users.name, email: users.email })
        .from(users)
        .where(
          and(
            or(eq(users.role, "admin"), eq(users.role, "employee")),
            eq(users.isActive, true)
          )
        );
    } catch {
      // Fallback: silently ignore if table not accessible
    }

    return {
      contracts: filtered,
      stats,
      currentUserId,
      currentUserRole,
      currentUserName,
      archivedCount,
      staffEmployees,
    };
  } catch (error: any) {
    console.error("Failed to fetch operations contracts:", error);
    return {
      contracts: [],
      stats: { total: 0, medicalUnderway: 0, needWekala: 0, wekalaDone: 0, visaPending: 0, visaStamped: 0, arrivalsThisWeek: 0 },
      currentUserId: "",
      currentUserRole: "admin",
      currentUserName: "",
      archivedCount: 0,
    };
  }
}

// ==========================================
// 2. Update Contract Status Action
// ==========================================
export async function updateContractStatusAction(
  contractId: string,
  input: {
    medicalStatus?: "unspecified" | "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit";
    trainingStatusName?: string;
    wekalaStatus?: "unspecified" | "need_wekala" | "wekala_done";
    wekalaNumber?: string;
    visaStampingStatus?: "unspecified" | "pending" | "visa_stamped" | "visa_rejected";
    travelDate?: string;
    arrivalDate?: string;
    arrivalTime?: string;
    arrivalAirport?: string;
    arrivalCity?: string;
    musanedContractNumber?: string;
    intermediaryNumber?: string;
    internalNote?: string;
  }
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتعديل بيانات العقود" };
    }

    const updateData: any = {
      updatedAt: new Date(),
    };

    if (input.medicalStatus !== undefined) updateData.medicalStatus = input.medicalStatus;
    if (input.wekalaStatus !== undefined) updateData.wekalaStatus = input.wekalaStatus;
    if (input.wekalaNumber !== undefined) updateData.wekalaNumber = input.wekalaNumber || null;
    if (input.visaStampingStatus !== undefined) updateData.visaStampingStatus = input.visaStampingStatus;
    if (input.travelDate !== undefined) updateData.travelDate = input.travelDate || null;
    if (input.arrivalDate !== undefined) updateData.arrivalDate = input.arrivalDate || null;
    if (input.arrivalTime !== undefined) updateData.arrivalTime = input.arrivalTime || null;
    if (input.arrivalAirport !== undefined) updateData.arrivalAirport = input.arrivalAirport || null;
    if (input.arrivalCity !== undefined) updateData.arrivalCity = input.arrivalCity || "القصيم";
    if (input.musanedContractNumber !== undefined) updateData.musanedContractNumber = input.musanedContractNumber || null;
    if (input.intermediaryNumber !== undefined) updateData.intermediaryNumber = input.intermediaryNumber || null;

    if (input.trainingStatusName !== undefined) {
      if (!input.trainingStatusName || input.trainingStatusName.trim() === "" || input.trainingStatusName === "unspecified") {
        updateData.trainingStatusId = null;
      } else {
        let [dStatus] = await db
          .select({ id: dynamicTrainingStatuses.id })
          .from(dynamicTrainingStatuses)
          .where(eq(dynamicTrainingStatuses.nameAr, input.trainingStatusName.trim()))
          .limit(1);

        if (!dStatus) {
          const [created] = await db
            .insert(dynamicTrainingStatuses)
            .values({
              nameAr: input.trainingStatusName.trim(),
              nameEn: input.trainingStatusName.trim(),
            })
            .returning({ id: dynamicTrainingStatuses.id });
          dStatus = created;
        }
        if (dStatus) {
          updateData.trainingStatusId = dStatus.id;
        }
      }
    }

    await db
      .update(recruitmentContracts)
      .set(updateData)
      .where(eq(recruitmentContracts.id, contractId));

    revalidatePath("/admin/operations");
    revalidatePath("/admin");
    revalidatePath("/track");

    return { success: true, message: "تم تحديث بيانات ومسار العقد بنجاح" };
  } catch (error: any) {
    console.error("Error updating contract:", error);
    return { success: false, error: error?.message || "فشل تحديث العقد" };
  }
}

// ==========================================
// 3. Create New Musaned Contract
// ==========================================
export async function createContractAction(input: {
  clientId: string;
  workerCvId: string;
  contractDate: string;
  visaNumber: string;
  arrivalCity: string;
  musanedContractNumber?: string;
  intermediaryNumber?: string;
  assignedEmployeeId?: string;
}): Promise<{ success: boolean; contractId?: string; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بإنشاء عقود" };
    }

    // Clean and validate 10-digit visa number
    const cleanVisa = input.visaNumber.replace(/\D/g, "");
    if (cleanVisa.length !== 10) {
      return { success: false, error: "رقم التأشيرة يجب أن يتكون من 10 أرقام بالضبط" };
    }

    const [newContract] = await db
      .insert(recruitmentContracts)
      .values({
        clientId: input.clientId,
        workerCvId: input.workerCvId,
        contractDate: input.contractDate || new Date().toISOString().split("T")[0],
        visaNumber: cleanVisa,
        arrivalCity: input.arrivalCity || "عنيزة - القصيم",
        musanedContractNumber: input.musanedContractNumber || null,
        intermediaryNumber: input.intermediaryNumber || null,
        assignedEmployeeId: input.assignedEmployeeId || session.id,
        medicalStatus: "unspecified",
        wekalaStatus: "unspecified",
        visaStampingStatus: "unspecified",
      })
      .returning({ id: recruitmentContracts.id });

    // Mark worker as contracted
    await db
      .update(workerCvs)
      .set({ status: "contracted", updatedAt: new Date() })
      .where(eq(workerCvs.id, input.workerCvId));

    revalidatePath("/admin/operations");
    revalidatePath("/admin");
    revalidatePath("/admin/workers");

    return { success: true, contractId: newContract.id };
  } catch (error: any) {
    console.error("Error creating contract:", error);
    return { success: false, error: error?.message || "فشل تسجيل العقد" };
  }
}

// ==========================================
// 4. Delete Contract Action
// ==========================================
export async function deleteContractAction(contractId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام (الأدمن) يمكنه حذف العقود" };
    }

    const [contract] = await db
      .select({ workerCvId: recruitmentContracts.workerCvId })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.id, contractId))
      .limit(1);

    if (contract) {
      // Revert worker back to published
      await db
        .update(workerCvs)
        .set({ status: "published", updatedAt: new Date() })
        .where(eq(workerCvs.id, contract.workerCvId));
    }

    await db
      .delete(recruitmentContracts)
      .where(eq(recruitmentContracts.id, contractId));

    revalidatePath("/admin/operations");
    revalidatePath("/admin");
    revalidatePath("/admin/workers");

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting contract:", error);
    return { success: false, error: error?.message || "فشل حذف العقد" };
  }
}

// ==========================================
// 5. Update Worker Details Directly in worker_cvs
// ==========================================
export async function updateWorkerDetailsAction(
  workerId: string,
  input: {
    fullNameEn: string;
    fullNameAr?: string;
    passportNumber: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتعديل بيانات العاملة" };
    }

    const trimmedEn = input.fullNameEn.trim();
    const trimmedPassport = input.passportNumber.trim();
    const trimmedAr = input.fullNameAr?.trim();

    if (!trimmedEn) {
      return { success: false, error: "اسم العاملة بالإنجليزي مطلوب" };
    }
    if (!trimmedPassport) {
      return { success: false, error: "رقم جواز السفر مطلوب" };
    }

    // Check if another worker already uses this passport number
    const [existingWithPassport] = await db
      .select({ id: workerCvs.id })
      .from(workerCvs)
      .where(and(eq(workerCvs.passportNumber, trimmedPassport), sql`${workerCvs.id} != ${workerId}`))
      .limit(1);

    if (existingWithPassport) {
      return { success: false, error: "رقم الجواز مستخدم بالفعل لعاملة أخرى مسجلة في النظام" };
    }

    const updatePayload: Record<string, any> = {
      fullNameEn: trimmedEn,
      passportNumber: trimmedPassport,
      updatedAt: new Date(),
    };

    if (trimmedAr !== undefined) {
      updatePayload.fullNameAr = trimmedAr || null;
    }

    await db
      .update(workerCvs)
      .set(updatePayload)
      .where(eq(workerCvs.id, workerId));

    revalidatePath("/admin/operations");
    revalidatePath("/admin/workers");
    revalidatePath("/admin/agency");

    return { success: true };
  } catch (error: any) {
    console.error("Error updating worker details:", error);
    return { success: false, error: error?.message || "فشل تحديث بيانات العاملة" };
  }
}

// ==========================================
// 6. Get Available Workers to Reassign on Contract
// ==========================================
export interface AvailableWorkerItem {
  id: string;
  fullNameEn: string;
  fullNameAr?: string | null;
  referenceCode: string;
  passportNumber: string;
  personalPhotoUrl: string;
  profession: string;
  nationality: string;
  nationalityAr?: string | null;
  agencyName?: string | null;
  status: string;
}

export async function getAvailableWorkersForContractAction(): Promise<{
  success: boolean;
  workers: AvailableWorkerItem[];
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, workers: [], error: "غير مصرح لك" };
    }

    // Contracts with active workers
    const activeContracts = await db
      .select({ workerCvId: recruitmentContracts.workerCvId })
      .from(recruitmentContracts);

    const contractedIds = new Set(
      activeContracts.map((c) => c.workerCvId).filter(Boolean)
    );

    const allWorkers = await db
      .select({
        worker: workerCvs,
        agency: agencies,
      })
      .from(workerCvs)
      .leftJoin(agencies, eq(workerCvs.agencyId, agencies.id))
      .orderBy(desc(workerCvs.createdAt));

    // Return only workers who are available for booking (published or approved_ready, excluding reserved and contracted)
    const available: AvailableWorkerItem[] = allWorkers
      .filter(
        ({ worker }) =>
          worker.status === "published" ||
          worker.status === "approved_ready"
      )
      .map(({ worker, agency }) => ({
        id: worker.id,
        fullNameEn: worker.fullNameEn,
        fullNameAr: worker.fullNameAr,
        referenceCode: worker.referenceCode,
        passportNumber: worker.passportNumber,
        personalPhotoUrl: worker.personalPhotoUrl,
        profession: worker.profession || "عاملة منزلية",
        nationality: worker.nationality,
        nationalityAr: agency?.country || worker.nationality,
        agencyName: agency?.nameAr || agency?.nameEn || null,
        status: worker.status,
      }));

    return { success: true, workers: available };
  } catch (error: any) {
    console.error("Error fetching available workers:", error);
    return {
      success: false,
      workers: [],
      error: error?.message || "فشل جلب قائمة العاملات المتاحة",
    };
  }
}

// ==========================================
// 7. Reassign Worker on Contract
// ==========================================
export async function reassignContractWorkerAction(
  contractId: string,
  newWorkerCvId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتغيير العاملة" };
    }

    const [contract] = await db
      .select()
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.id, contractId))
      .limit(1);

    if (!contract) {
      return { success: false, error: "العقد غير موجود" };
    }

    if (contract.workerCvId === newWorkerCvId) {
      return { success: false, error: "العاملة المختارة هي نفسها المعينة حالياً على هذا العقد" };
    }

    const oldWorkerCvId = contract.workerCvId;

    // Check if new worker is currently attached to another contract
    const [otherContract] = await db
      .select({ id: recruitmentContracts.id, serialNumber: recruitmentContracts.serialNumber })
      .from(recruitmentContracts)
      .where(and(eq(recruitmentContracts.workerCvId, newWorkerCvId), sql`${recruitmentContracts.id} != ${contractId}`))
      .limit(1);

    if (otherContract) {
      // SWAP: update the other contract to hold oldWorkerCvId
      await db
        .update(recruitmentContracts)
        .set({
          workerCvId: oldWorkerCvId,
          updatedAt: new Date(),
        })
        .where(eq(recruitmentContracts.id, otherContract.id));
    } else {
      // Release old worker back to 'published' so she is available for other clients
      if (oldWorkerCvId) {
        await db
          .update(workerCvs)
          .set({ status: "published", updatedAt: new Date() })
          .where(eq(workerCvs.id, oldWorkerCvId));
      }
    }

    // Set new worker status to 'contracted'
    await db
      .update(workerCvs)
      .set({ status: "contracted", updatedAt: new Date() })
      .where(eq(workerCvs.id, newWorkerCvId));

    // Update target contract to reference new worker
    await db
      .update(recruitmentContracts)
      .set({
        workerCvId: newWorkerCvId,
        updatedAt: new Date(),
      })
      .where(eq(recruitmentContracts.id, contractId));

    // 4. Log event
    try {
      const [newWorker] = await db
        .select({ fullNameEn: workerCvs.fullNameEn, referenceCode: workerCvs.referenceCode })
        .from(workerCvs)
        .where(eq(workerCvs.id, newWorkerCvId))
        .limit(1);

      await db.insert(orderTrackingEvents).values({
        contractId,
        stage: "musaned_contract",
        titleAr: "تم تغيير واستبدال العاملة في العقد",
        titleEn: "Worker Reassigned",
        descriptionAr: `تم استبدال العاملة بنجاح بالعاملة: ${newWorker?.fullNameEn || ""} [${newWorker?.referenceCode || ""}] ${reason ? `| السبب: ${reason}` : ""}`,
        descriptionEn: `Worker changed to ${newWorker?.fullNameEn || ""} [${newWorker?.referenceCode || ""}]`,
        updatedByUserId: session.id,
      });
    } catch (e) {
      console.warn("Could not log reassign event:", e);
    }

    revalidatePath("/admin/operations");
    revalidatePath("/admin/workers");
    revalidatePath("/admin/agency");
    revalidatePath("/track");

    return { success: true };
  } catch (error: any) {
    console.error("Error reassigning worker:", error);
    return { success: false, error: error?.message || "فشل تغيير العاملة" };
  }
}

// ==========================================
// 8. Update Client and Visa Details Inline
// ==========================================
export async function updateContractClientAction(
  contractId: string,
  clientId: string,
  input: {
    fullName: string;
    nationalId: string;
    primaryPhone: string;
    secondaryPhone?: string | null;
    hijriBirthDate?: string | null;
    visaNumber: string;
    arrivalCity?: string | null;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتعديل بيانات العميل" };
    }

    const trimmedFullName = input.fullName.trim();
    const cleanNationalId = input.nationalId.replace(/\D/g, "").trim();
    const cleanVisaNumber = input.visaNumber.replace(/\D/g, "").trim();
    const trimmedPrimaryPhone = input.primaryPhone.trim();
    const trimmedSecondaryPhone = input.secondaryPhone?.trim() || null;
    const trimmedHijri = input.hijriBirthDate?.trim() || null;
    const trimmedCity = input.arrivalCity?.trim() || "القصيم";

    if (!trimmedFullName) {
      return { success: false, error: "اسم العميل مطلوب" };
    }

    if (!/^[0-9]{10}$/.test(cleanNationalId)) {
      return { success: false, error: "رقم الهوية الوطنية يجب أن يتكون من 10 أرقام بالضبط" };
    }

    if (!/^[0-9]{10}$/.test(cleanVisaNumber)) {
      return { success: false, error: "رقم التأشيرة يجب أن يتكون من 10 أرقام بالضبط" };
    }

    if (!trimmedPrimaryPhone) {
      return { success: false, error: "رقم الجوال الأساسي مطلوب" };
    }

    // 1. Check duplicate national ID for another client
    const [existingNationalId] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(and(eq(clients.nationalId, cleanNationalId), sql`${clients.id} != ${clientId}`))
      .limit(1);

    if (existingNationalId) {
      return { success: false, error: "رقم الهوية الوطنية مسجل بالفعل لعميل آخر في النظام" };
    }

    // 2. Check duplicate primary phone for another client
    const [existingPhone] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(and(eq(clients.primaryPhone, trimmedPrimaryPhone), sql`${clients.id} != ${clientId}`))
      .limit(1);

    if (existingPhone) {
      return { success: false, error: "رقم الجوال الأساسي مسجل بالفعل لعميل آخر في النظام" };
    }

    // 3. Check duplicate visa number for another contract
    const [existingVisa] = await db
      .select({ id: recruitmentContracts.id })
      .from(recruitmentContracts)
      .where(and(eq(recruitmentContracts.visaNumber, cleanVisaNumber), sql`${recruitmentContracts.id} != ${contractId}`))
      .limit(1);

    if (existingVisa) {
      return { success: false, error: "رقم التأشيرة مسجل بالفعل في عقد آخر" };
    }

    // Update Client in clients table
    await db
      .update(clients)
      .set({
        fullName: trimmedFullName,
        nationalId: cleanNationalId,
        primaryPhone: trimmedPrimaryPhone,
        secondaryPhone: trimmedSecondaryPhone,
        hijriBirthDate: trimmedHijri,
        updatedAt: new Date(),
      })
      .where(eq(clients.id, clientId));

    // Update Contract in recruitmentContracts table
    await db
      .update(recruitmentContracts)
      .set({
        visaNumber: cleanVisaNumber,
        arrivalCity: trimmedCity,
        updatedAt: new Date(),
      })
      .where(eq(recruitmentContracts.id, contractId));

    revalidatePath("/admin/operations");
    revalidatePath("/admin");
    revalidatePath("/track");

    return { success: true };
  } catch (error: any) {
    console.error("Error updating client and contract:", error);
    return { success: false, error: error?.message || "فشل تحديث بيانات العميل" };
  }
}

// ==========================================
// 8. Archive Contract Action (تم وصول العاملة)
// ==========================================
export async function archiveContractAction(
  contractId: string,
  reason: string = "worker_arrived"
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session) throw new Error("Unauthorized");

    const now = new Date();

    const [existing] = await db
      .select({ 
        workerCvId: recruitmentContracts.workerCvId,
        serialNumber: recruitmentContracts.serialNumber,
      })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.id, contractId))
      .limit(1);

    if (!existing) {
      return { success: false, error: "العقد غير موجود" };
    }

    // Mark contract as archived and arrived
    await db
      .update(recruitmentContracts)
      .set({
        isArchived: true,
        archivedAt: now,
        arrivalConfirmedAt: now,
        archiveReason: reason,
        updatedAt: now,
      })
      .where(eq(recruitmentContracts.id, contractId));

    // Also update worker CV status to archived
    if (existing.workerCvId) {
      await db
        .update(workerCvs)
        .set({
          status: "archived",
          updatedAt: now,
        })
        .where(eq(workerCvs.id, existing.workerCvId));
    }

    revalidatePath("/admin/operations");
    revalidatePath("/admin/operations/archive");
    revalidatePath("/admin/workers");
    revalidatePath("/track");

    return { success: true };
  } catch (err: any) {
    console.error("archiveContractAction error:", err);
    return { success: false, error: err?.message || "فشلت عملية أرشفة المعاملة وتأكيد الوصول" };
  }
}

// ==========================================
// 9. Restore Archived Contract Action (استعادة من الأرشيف)
// ==========================================
export async function restoreArchivedContractAction(
  contractId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session) throw new Error("Unauthorized");

    const now = new Date();

    const [existing] = await db
      .select({ 
        workerCvId: recruitmentContracts.workerCvId,
      })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.id, contractId))
      .limit(1);

    if (!existing) {
      return { success: false, error: "العقد غير موجود" };
    }

    await db
      .update(recruitmentContracts)
      .set({
        isArchived: false,
        archivedAt: null,
        archiveReason: null,
        arrivalConfirmedAt: null,
        updatedAt: now,
      })
      .where(eq(recruitmentContracts.id, contractId));

    if (existing.workerCvId) {
      await db
        .update(workerCvs)
        .set({
          status: "contracted",
          updatedAt: now,
        })
        .where(eq(workerCvs.id, existing.workerCvId));
    }

    revalidatePath("/admin/operations");
    revalidatePath("/admin/operations/archive");
    revalidatePath("/admin/workers");

    return { success: true };
  } catch (err: any) {
    console.error("restoreArchivedContractAction error:", err);
    return { success: false, error: err?.message || "فشلت استعادة المعاملة من الأرشيف" };
  }
}

// ==========================================
// 10. Get Archived Contracts (سجل المؤرشفين والواصلين)
// ==========================================
export async function getArchivedContractsAction(filters?: {
  searchQuery?: string;
  agencyName?: string;
  nationality?: string;
}): Promise<{
  contracts: RecruitmentContractItem[];
  totalArchived: number;
  arrivedThisMonth: number;
}> {
  try {
    const session = await getCurrentSession();
    if (!session) throw new Error("Unauthorized");

    const rows = await db
      .select({
        contract: recruitmentContracts,
        client: clients,
        worker: workerCvs,
        employee: users,
        training: dynamicTrainingStatuses,
        agency: agencies,
      })
      .from(recruitmentContracts)
      .leftJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .leftJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .leftJoin(users, eq(recruitmentContracts.assignedEmployeeId, users.id))
      .leftJoin(dynamicTrainingStatuses, eq(recruitmentContracts.trainingStatusId, dynamicTrainingStatuses.id))
      .leftJoin(agencies, eq(workerCvs.agencyId, agencies.id))
      .where(eq(recruitmentContracts.isArchived, true))
      .orderBy(desc(recruitmentContracts.archivedAt));

    const mapped: RecruitmentContractItem[] = rows.map(({ contract, client, worker, employee, training, agency }) => {
      const countryMeta = getCountryMeta(worker?.nationality || "");

      return {
        id: contract.id,
        serialNumber: contract.serialNumber,
        contractDate: contract.contractDate,
        arrivalCity: contract.arrivalCity || "",
        visaNumber: contract.visaNumber,
        intermediaryNumber: contract.intermediaryNumber,
        musanedContractNumber: contract.musanedContractNumber,
        medicalStatus: contract.medicalStatus,
        trainingStatusName: training?.nameAr || "",
        wekalaStatus: contract.wekalaStatus,
        wekalaNumber: contract.wekalaNumber,
        visaStampingStatus: contract.visaStampingStatus,
        travelDate: contract.travelDate,
        arrivalDate: contract.arrivalDate,
        arrivalTime: contract.arrivalTime,
        arrivalAirport: contract.arrivalAirport,
        createdAt: contract.createdAt.toISOString(),
        updatedAt: contract.updatedAt.toISOString(),
        isArchived: contract.isArchived,
        archivedAt: contract.archivedAt?.toISOString() || null,
        archiveReason: contract.archiveReason || null,
        arrivalConfirmedAt: contract.arrivalConfirmedAt?.toISOString() || null,
        client: {
          id: client?.id || "",
          fullName: client?.fullName || "عميل غير محدد",
          primaryPhone: client?.primaryPhone || "",
          secondaryPhone: client?.secondaryPhone || null,
          nationalId: client?.nationalId || "",
          hijriBirthDate: client?.hijriBirthDate || null,
          city: contract.arrivalCity || "",
        },
        worker: {
          id: worker?.id || "",
          referenceCode: worker?.referenceCode || `KFR-${contract.serialNumber}`,
          fullNameAr: worker?.fullNameAr || worker?.fullNameEn || "عاملة منزلية",
          fullNameEn: worker?.fullNameEn || "Domestic Worker",
          nationality: worker?.nationality || "",
          nationalityAr: countryMeta.name,
          professionAr: worker?.profession || "عاملة منزلية",
          passportNumber: worker?.passportNumber || "",
          workerNationalId: worker?.workerNationalId || null,
          generatedCvPdfUrl: worker?.generatedCvPdfUrl || null,
          personalPhotoUrl: worker?.personalPhotoUrl || "",
          recruitmentPrice: Number(worker?.recruitmentPrice) || 0,
          status: worker?.status || "archived",
        },
        assignedEmployee: employee ? {
          id: employee.id,
          name: employee.name,
          email: employee.email,
        } : null,
        agency: agency ? {
          id: agency.id,
          nameAr: agency.nameAr,
          nameEn: agency.nameEn,
          country: agency.country,
          countryCode: agency.countryCode,
        } : null,
      };
    });

    let filtered = mapped;
    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (c) =>
          c.client.fullName.toLowerCase().includes(q) ||
          c.client.nationalId.includes(q) ||
          c.client.primaryPhone.includes(q) ||
          c.worker.fullNameEn.toLowerCase().includes(q) ||
          c.worker.fullNameAr.toLowerCase().includes(q) ||
          c.worker.passportNumber.toLowerCase().includes(q) ||
          c.visaNumber.includes(q) ||
          String(c.serialNumber).includes(q)
      );
    }

    const currentYearMonth = new Date().toISOString().slice(0, 7); // e.g. "2026-09"
    const arrivedThisMonth = mapped.filter((c) => c.archivedAt?.startsWith(currentYearMonth)).length;

    return {
      contracts: filtered,
      totalArchived: mapped.length,
      arrivedThisMonth,
    };
  } catch (err: any) {
    console.error("getArchivedContractsAction error:", err);
    return {
      contracts: [],
      totalArchived: 0,
      arrivedThisMonth: 0,
    };
  }
}

// ==========================================
// 12. Create Direct Hire Contract (استقدام بالاسم وتفريغ العميل ونقل لمسار مساند)
// ==========================================
export async function createDirectHireContractAction(workerId: string): Promise<{
  success: boolean;
  contractId?: string;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بإنشاء عقود استقدام بالاسم" };
    }

    const [worker] = await db
      .select()
      .from(workerCvs)
      .where(eq(workerCvs.id, workerId))
      .limit(1);

    if (!worker) {
      return { success: false, error: "تعذر العثور على سجل العاملة" };
    }

    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    // Generate safe unique placeholder data for blank client
    const randDigits = Math.floor(10000000 + Math.random() * 90000000).toString();
    const placeholderNationalId = `10${randDigits}`;
    const placeholderPhone = `05${randDigits}`;
    const placeholderVisa = `20${randDigits}`;

    // Create a new blank placeholder client record so employee/admin can edit it
    const [newClient] = await db
      .insert(clients)
      .values({
        fullName: "بانتظار تسجيل بيانات العميل",
        nationalId: placeholderNationalId,
        primaryPhone: placeholderPhone,
        createdAt: now,
        updatedAt: now,
      })
      .returning({ id: clients.id });

    // Check if worker already has a contract record in recruitmentContracts
    const [existingContract] = await db
      .select({ id: recruitmentContracts.id, isArchived: recruitmentContracts.isArchived })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.workerCvId, workerId))
      .limit(1);

    let targetContractId = existingContract?.id;

    if (existingContract) {
      // Re-open from archive to active operations and reset tracking with blank client
      await db
        .update(recruitmentContracts)
        .set({
          clientId: newClient.id,
          contractDate: todayStr,
          visaNumber: placeholderVisa,
          arrivalCity: "عنيزة - القصيم",
          musanedContractNumber: null,
          intermediaryNumber: null,
          medicalStatus: "unspecified",
          trainingStatusId: null,
          wekalaStatus: "unspecified",
          wekalaNumber: null,
          visaStampingStatus: "unspecified",
          travelDate: null,
          arrivalDate: null,
          arrivalTime: null,
          arrivalAirport: null,
          isArchived: false,
          archivedAt: null,
          arrivalConfirmedAt: null,
          archiveReason: null,
          assignedEmployeeId: session.id,
          updatedAt: now,
        })
        .where(eq(recruitmentContracts.id, existingContract.id));
    } else {
      // Insert new contract
      const [newContract] = await db
        .insert(recruitmentContracts)
        .values({
          clientId: newClient.id,
          workerCvId: worker.id,
          contractDate: todayStr,
          visaNumber: placeholderVisa,
          arrivalCity: "عنيزة - القصيم",
          assignedEmployeeId: session.id,
          medicalStatus: "unspecified",
          wekalaStatus: "unspecified",
          visaStampingStatus: "unspecified",
          isArchived: false,
        })
        .returning({ id: recruitmentContracts.id });

      targetContractId = newContract.id;
    }

    // Auto-enrich worker's workExperience with Ex-KSA if not already present
    let enrichedExp: any[] = Array.isArray(worker.workExperience) ? worker.workExperience : [];
    const hasKsaExp = enrichedExp.some((e) => 
      e.country?.includes("السعودية") || e.country?.toLowerCase()?.includes("saudi") || e.country?.toLowerCase()?.includes("ksa")
    );
    if (!hasKsaExp) {
      enrichedExp = [
        {
          country: "المملكة العربية السعودية",
          position: "عاملة منزلية ورعاية منزلية",
          durationYears: 2,
          notes: "عقد استقدام سابق منتهي بنجاح (Ex-KSA)",
        },
        ...enrichedExp,
      ];
    }

    // Mark worker as contracted and update experience
    await db
      .update(workerCvs)
      .set({
        status: "contracted",
        workExperience: enrichedExp,
        profession: worker.profession?.includes("السعودية") 
          ? worker.profession 
          : "عاملة منزلية (خبرة سابقة في السعودية)",
        updatedAt: now,
      })
      .where(eq(workerCvs.id, workerId));

    revalidatePath("/admin/operations");
    revalidatePath("/admin/operations/archive");
    revalidatePath("/admin/workers");
    revalidatePath("/admin");

    return { success: true, contractId: targetContractId };
  } catch (error: any) {
    console.error("createDirectHireContractAction error:", error);
    return { success: false, error: error?.message || "فشل إنشاء عقد الاستقدام بالاسم" };
  }
}

// ==========================================
// 13. Remove Worker from Contract / Cancel Contract
// ==========================================
export async function removeContractWorkerAction(
  contractId: string,
  options?: {
    deleteWorkerPermanently?: boolean;
    reason?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بحذف أو تحرير العاملة من العقد" };
    }

    const [contract] = await db
      .select({
        id: recruitmentContracts.id,
        workerCvId: recruitmentContracts.workerCvId,
        serialNumber: recruitmentContracts.serialNumber,
      })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.id, contractId))
      .limit(1);

    if (!contract) {
      return { success: false, error: "تعذر العثور على العقد المطلوب" };
    }

    const workerId = contract.workerCvId;

    // 1. Delete the recruitment contract first
    await db
      .delete(recruitmentContracts)
      .where(eq(recruitmentContracts.id, contractId));

    // 2. Handle worker CV
    if (options?.deleteWorkerPermanently) {
      if (session.role !== "admin") {
        return { success: false, error: "فقط مدير النظام (الأدمن) يمكنه حذف السيرة الذاتية نهائياً" };
      }
      // Delete any associated booking requests first to satisfy FK constraint
      await db
        .delete(bookingRequests)
        .where(eq(bookingRequests.workerCvId, workerId));

      await db
        .delete(workerCvs)
        .where(eq(workerCvs.id, workerId));
    } else {
      // Revert worker status to published so she is available for new bookings
      await db
        .update(workerCvs)
        .set({
          status: "published",
          updatedAt: new Date(),
        })
        .where(eq(workerCvs.id, workerId));
    }

    revalidatePath("/admin/operations");
    revalidatePath("/admin/operations/archive");
    revalidatePath("/admin/workers");
    revalidatePath("/admin");
    revalidatePath("/workers");

    return { success: true };
  } catch (error: any) {
    console.error("removeContractWorkerAction error:", error);
    return { success: false, error: error?.message || "فشل حذف أو تحرير العاملة" };
  }
}



