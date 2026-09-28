"use server";

import { db } from "@/db";
import { 
  recruitmentContracts, 
  clients, 
  workerCvs, 
  users, 
  dynamicTrainingStatuses,
  orderTrackingEvents,
  agencies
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
  tab?: "all" | "medical" | "wekala" | "stamping" | "flights";
  searchQuery?: string;
  agencyName?: string;
  nationality?: string;
}): Promise<{
  contracts: RecruitmentContractItem[];
  stats: OperationsStats;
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
      .orderBy(desc(recruitmentContracts.contractDate));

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
      visaPending: mapped.filter((c) => c.visaStampingStatus === "pending").length,
      visaStamped: mapped.filter((c) => c.visaStampingStatus === "visa_stamped").length,
      arrivalsThisWeek: mapped.filter((c) => c.arrivalDate && c.arrivalDate >= todayStr && c.arrivalDate <= sevenDaysLater).length,
    };

    // Filter by tab
    let filtered = mapped;
    const tab = filters?.tab || "all";

    if (tab === "medical") {
      filtered = mapped.filter((c) => ["no_gcc", "need_payment", "new", "under_view"].includes(c.medicalStatus));
    } else if (tab === "wekala") {
      filtered = mapped.filter((c) => c.wekalaStatus === "need_wekala");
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
        (c.musanedContractNumber && c.musanedContractNumber.includes(q))
      );
    }

    return {
      contracts: filtered,
      stats,
      currentUserId,
      currentUserRole,
      currentUserName,
    };
  } catch (error: any) {
    console.error("Failed to fetch operations contracts:", error);
    return {
      contracts: [],
      stats: { total: 0, medicalUnderway: 0, needWekala: 0, visaPending: 0, visaStamped: 0, arrivalsThisWeek: 0 },
      currentUserId: "",
      currentUserRole: "admin",
      currentUserName: "",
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

