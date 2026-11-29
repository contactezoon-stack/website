"use server";

import { getWorkerMediaId, safeWorkerPublicMediaUrl } from "@/lib/security/worker-media-access";
import { db } from "@/db";
import {
  agencies,
  workerCvs,
  recruitmentContracts,
  clients,
  dynamicTrainingStatuses,
  users,
} from "@/db/schema";
import { eq, desc, and, or, sql, count, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";
import { hasModuleCapability } from "@/lib/auth/roles";
import { getDynamicAirportOptionsAction } from "./airports";
import { normalizeDigits } from "@/lib/utils/digits";
import { isContractDate } from "@/lib/validations/contract-date";
import {
  computeContractStageTransitions,
  updateContractOperationsAtomicQuery,
} from "@/lib/functional/contract-queries";

export interface AgencyCandidateItem {
  id: string; // workerCvId
  candidateCode: string;
  candidateName: string;
  candidateNameAr?: string | null;
  passportNumber: string;
  profession: string;
  photoUrl: string;
  cvPdfUrl?: string | null;
  workerStatus: string;

  // Linked contract info (Columns A -> M - READ ONLY for Agency)
  contractId: string | null;
  contractSerial: number | null;
  contractDate: string | null;
  arrivalCity: string | null;
  clientName?: string | null;
  nationalId?: string | null;
  hijriBirthDate?: string | null;
  visaNumber?: string | null;
  musanedContractNumber?: string | null;
  intermediaryNumber?: string | null;
  assignedEmployeeName?: string | null;

  // Operational pipeline fields (Columns N -> V - EDITABLE for Agency)
  medicalStatus: "unspecified" | "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit";
  trainingStatus: string;
  trainingStatusName?: string | null;
  wekalaStatus: "unspecified" | "need_wekala" | "wekala_done";
  wekalaNumber: string;
  visaStatus: "unspecified" | "pending" | "visa_stamped" | "visa_rejected";
  travelDate: string;
  arrivalDate: string;
  arrivalTime: string;
  arrivalAirport: string;
  lastUpdated: string;
}

export interface AgencyPortalStats {
  totalCandidates: number;
  pendingReview: number;
  medicalInProgress: number;
  medicalFit: number;
  visaStamped: number;
  confirmedFlights: number;
  activeContracts: number;
  availableWorkers: number;
  reservedWorkers: number;
  contractedWorkers: number;
  wekalaDone: number;
}

export interface AgencyPortalData {
  agency: {
    id: string;
    nameAr: string;
    nameEn: string;
    country: string;
    countryCode: string;
    contactPerson: string;
    phone: string;
    email: string;
    licenseNumber: string | null;
  };
  stats: AgencyPortalStats;
  candidates: AgencyCandidateItem[];
  availableAgencies: { id: string; nameAr: string; nameEn: string; countryCode: string }[];
  airportOptions?: { value: string; label: string; badgeBg: string; badgeText: string; badgeBorder: string }[];
  currentUserId: string;
  currentUserRole: string;
}

/**
 * 1. Get real data for the Overseas Agency Portal
 */
export async function getAgencyPortalDataAction(
  requestedAgencyId?: string
): Promise<AgencyPortalData> {
  try {
    const session = await getCurrentSession();
    if (!session || !hasModuleCapability(session, "agency_portal", "canView")) {
      throw new Error("Unauthorized");
    }

    const allAgencies = await db.select().from(agencies);

    // Resolve target agency:
    let targetAgency: typeof allAgencies[0] | undefined;

    if (session.role === "external_agency") {
      // 🔒 عزل أمني صارم: مستخدم المكتب الخارجي ممنوع قطعاً من رؤية مكاتب أخرى
      // يُقفل حسابه حصرياً على agencyId المسند له ويتجاهل أي طلب آخر
      if (session.agencyId) {
        targetAgency = allAgencies.find((a) => a.id === session.agencyId);
      }
      if (!targetAgency) {
        throw new Error("لم يتم ربط حسابك بمكتب استقدام معتمد. يرجى مراجعة إدارة كفاءة.");
      }
    } else {
      // مدير النظام والموظفون الداخليون فقط هم من يحق لهم الإشراف والتنقل بين المكاتب الستة
      if (requestedAgencyId) {
        targetAgency = allAgencies.find((a) => a.id === requestedAgencyId);
      }
      if (!targetAgency) {
        targetAgency = allAgencies[0];
      }
    }

    if (!targetAgency) {
      throw new Error("No agency found in system");
    }

    // Query all workers belonging to this agency, joined with recruitment contract, client, training & employee
    const rows = await db
      .select({
        worker: workerCvs,
        contract: recruitmentContracts,
        client: clients,
        training: dynamicTrainingStatuses,
        employee: users,
      })
      .from(workerCvs)
      .leftJoin(recruitmentContracts, eq(workerCvs.id, recruitmentContracts.workerCvId))
      .leftJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .leftJoin(
        dynamicTrainingStatuses,
        eq(recruitmentContracts.trainingStatusId, dynamicTrainingStatuses.id)
      )
      .leftJoin(users, eq(recruitmentContracts.assignedEmployeeId, users.id))
      .where(eq(workerCvs.agencyId, targetAgency.id))
      .orderBy(desc(workerCvs.createdAt));

    // Map candidate items
    const candidates: AgencyCandidateItem[] = rows.map(({ worker, contract, client, training, employee }) => {
      const medical = (contract?.medicalStatus || "unspecified") as AgencyCandidateItem["medicalStatus"];
      const wekala = (contract?.wekalaStatus || "unspecified") as AgencyCandidateItem["wekalaStatus"];
      const visa = (contract?.visaStampingStatus || "unspecified") as AgencyCandidateItem["visaStatus"];

      return {
        id: worker.id,
        candidateCode: worker.referenceCode,
        candidateName: worker.fullNameEn,
        candidateNameAr: worker.fullNameAr,
        passportNumber: worker.passportNumber,
        profession: worker.profession || "عاملة منزلية",
        photoUrl: worker.personalPhotoUrl,
        cvPdfUrl: getWorkerMediaId(worker.generatedCvPdfUrl) ? worker.generatedCvPdfUrl : null,
        workerStatus: worker.status,

        // Linked contract info (Columns A -> M)
        contractId: contract?.id || null,
        contractSerial: contract?.serialNumber || null,
        contractDate: contract?.contractDate || null,
        arrivalCity: contract?.arrivalCity || "—",
        clientName: client?.fullName || null,
        nationalId: client?.nationalId || null,
        hijriBirthDate: client?.hijriBirthDate || null,
        visaNumber: contract?.visaNumber || null,
        musanedContractNumber: contract?.musanedContractNumber || null,
        intermediaryNumber: contract?.intermediaryNumber || null,
        assignedEmployeeName: employee?.name || null,

        // Operational pipeline fields (Columns N -> V)
        medicalStatus: medical,
        trainingStatus: training?.nameEn || training?.nameAr || "—",
        trainingStatusName: training?.nameAr || training?.nameEn || null,
        wekalaStatus: wekala,
        wekalaNumber: contract?.wekalaNumber || "",
        visaStatus: visa,
        travelDate: contract?.travelDate || "",
        arrivalDate: contract?.arrivalDate || "",
        arrivalTime: contract?.arrivalTime || "",
        arrivalAirport: contract?.arrivalAirport || "",
        lastUpdated: contract?.updatedAt
          ? new Date(contract.updatedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "New",
      };
    });

    // Compute rich stats from real DB data for the agency dashboard
    const totalCandidates = candidates.length;
    const pendingReview = candidates.filter(
      (c) => c.workerStatus === "pending_admin_review"
    ).length;
    const availableWorkers = candidates.filter(
      (c) => c.workerStatus === "published" || c.workerStatus === "available"
    ).length;
    const reservedWorkers = candidates.filter(
      (c) => c.workerStatus === "reserved"
    ).length;
    const contractedWorkers = candidates.filter(
      (c) => c.workerStatus === "contracted"
    ).length;
    const activeContracts = candidates.filter((c) => Boolean(c.contractId)).length;
    const medicalInProgress = candidates.filter(
      (c) =>
        c.medicalStatus === "need_payment" ||
        c.medicalStatus === "new" ||
        c.medicalStatus === "under_view"
    ).length;
    const medicalFit = candidates.filter((c) => c.medicalStatus === "fit").length;
    const wekalaDone = candidates.filter((c) => c.wekalaStatus === "wekala_done").length;
    const visaStamped = candidates.filter(
      (c) => c.visaStatus === "visa_stamped"
    ).length;
    const confirmedFlights = candidates.filter(
      (c) => Boolean(c.travelDate || c.arrivalDate)
    ).length;

    // Fetch dynamic airports
    const airportOptions = await getDynamicAirportOptionsAction();

    return {
      agency: {
        id: targetAgency.id,
        nameAr: targetAgency.nameAr,
        nameEn: targetAgency.nameEn,
        country: targetAgency.country,
        countryCode: targetAgency.countryCode,
        contactPerson: targetAgency.contactPerson,
        phone: targetAgency.phone,
        email: targetAgency.email,
        licenseNumber: targetAgency.licenseNumber,
      },
      stats: {
        totalCandidates,
        pendingReview,
        medicalInProgress,
        medicalFit,
        visaStamped,
        confirmedFlights,
        activeContracts,
        availableWorkers,
        reservedWorkers,
        contractedWorkers,
        wekalaDone,
      },
      candidates,
      availableAgencies:
        session.role === "external_agency"
          ? [] // 🔒 حماية تامة: لا يتم تسريب أي مكاتب أخرى لحساب المكتب الخارجي نهائياً
          : allAgencies.map((a) => ({
              id: a.id,
              nameAr: a.nameAr,
              nameEn: a.nameEn,
              countryCode: a.countryCode,
            })),
      airportOptions,
      currentUserId: session.id,
      currentUserRole: session.role,
    };
  } catch (error: unknown) {
    console.error("Failed to get agency portal data:", error);
    throw error;
  }
}

/**
 * 2. Update Candidate Operations Pipeline (Medical, Wekala, Visa, Flights)
 * Saves directly into `recruitmentContracts` in PostgreSQL
 */
export async function updateAgencyCandidateOperationAction(
  contractId: string,
  partial: {
    medicalStatus?: "unspecified" | "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit";
    trainingStatusName?: string;
    wekalaStatus?: "unspecified" | "need_wekala" | "wekala_done";
    wekalaNumber?: string;
    visaStampingStatus?: "unspecified" | "pending" | "visa_stamped" | "visa_rejected";
    travelDate?: string;
    arrivalDate?: string;
    arrivalTime?: string;
    arrivalAirport?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || !hasModuleCapability(session, "agency_portal", "canEdit")) {
      return { success: false, error: "Unauthorized" };
    }

    if (session.role === "external_agency" && !session.agencyId) return { success: false, error: "Unauthorized" };
    if ([partial.travelDate, partial.arrivalDate].some(date => date != null && date !== "" && !isContractDate(date))) {
      return { success: false, error: "أدخل تاريخ السفر أو الوصول بصيغة YYYY-MM-DD" };
    }
    const allowedWorkerIds = session.role === "external_agency"
      ? db.select({ id: workerCvs.id }).from(workerCvs).where(eq(workerCvs.agencyId, session.agencyId!)) : null;
    const scope = and(eq(recruitmentContracts.id, contractId), eq(recruitmentContracts.isArchived, false),
      allowedWorkerIds ? inArray(recruitmentContracts.workerCvId, allowedWorkerIds) : undefined);
    const [allowedRow] = await db
      .select({
        contract: recruitmentContracts,
        trainingName: dynamicTrainingStatuses.nameAr,
      })
      .from(recruitmentContracts)
      .leftJoin(dynamicTrainingStatuses, eq(recruitmentContracts.trainingStatusId, dynamicTrainingStatuses.id))
      .where(scope)
      .limit(1);
    if (!allowedRow?.contract) return { success: false, error: "غير مصرح لك بتعديل بيانات هذا العقد" };

    let resolvedTrainingId: string | null | undefined = undefined;
    let resolvedTrainingName: string | null | undefined = undefined;
    if (partial.trainingStatusName !== undefined) {
      if (!partial.trainingStatusName || partial.trainingStatusName.trim() === "" || partial.trainingStatusName === "unspecified") {
        resolvedTrainingId = null;
        resolvedTrainingName = null;
      } else {
        const cleanTraining = partial.trainingStatusName.trim();
        let [dStatus] = await db
          .select({ id: dynamicTrainingStatuses.id })
          .from(dynamicTrainingStatuses)
          .where(and(eq(dynamicTrainingStatuses.nameAr, cleanTraining),
            session.role === "external_agency" ? eq(dynamicTrainingStatuses.agencyId, session.agencyId!) : undefined))
          .limit(1);

        if (!dStatus && session.role === "external_agency") {
          return { success: false, error: "المرحلة غير مفعلة لهذا المكتب" };
        }
        if (!dStatus) {
          const [created] = await db
            .insert(dynamicTrainingStatuses)
            .values({
              nameAr: cleanTraining,
              nameEn: cleanTraining,
            })
            .returning({ id: dynamicTrainingStatuses.id });
          dStatus = created;
        }
        if (dStatus) {
          resolvedTrainingId = dStatus.id;
          resolvedTrainingName = cleanTraining;
        }
      }
    }

    const nextFields = {
      medicalStatus: partial.medicalStatus,
      trainingStatusId: resolvedTrainingId,
      trainingStatusName: resolvedTrainingName,
      wekalaStatus: partial.wekalaStatus,
      wekalaNumber: partial.wekalaNumber !== undefined ? normalizeDigits(partial.wekalaNumber) || null : undefined,
      visaStampingStatus: partial.visaStampingStatus,
      travelDate: partial.travelDate !== undefined ? partial.travelDate || null : undefined,
      arrivalDate: partial.arrivalDate !== undefined ? partial.arrivalDate || null : undefined,
      arrivalTime: partial.arrivalTime !== undefined ? partial.arrivalTime.trim() || null : undefined,
      arrivalAirport: partial.arrivalAirport !== undefined ? partial.arrivalAirport.trim() || null : undefined,
    };

    const transitions = computeContractStageTransitions(
      {
        medicalStatus: allowedRow.contract.medicalStatus,
        trainingStatusId: allowedRow.contract.trainingStatusId,
        trainingStatusName: allowedRow.trainingName ?? null,
        wekalaStatus: allowedRow.contract.wekalaStatus,
        wekalaNumber: allowedRow.contract.wekalaNumber,
        visaStampingStatus: allowedRow.contract.visaStampingStatus,
        travelDate: allowedRow.contract.travelDate,
        arrivalDate: allowedRow.contract.arrivalDate,
        arrivalTime: allowedRow.contract.arrivalTime,
        arrivalAirport: allowedRow.contract.arrivalAirport,
      },
      nextFields,
      session.role === "external_agency" ? "تحديث من بوابة المكتب الخارجي" : null,
    );

    const atomicResult = await db.execute<{ contract_id: string }>(
      updateContractOperationsAtomicQuery({
        contractId,
        actorId: session.id,
        auditAction: "agency.contract.update",
        agencyScopeId: session.role === "external_agency" ? session.agencyId! : null,
        oldValues: {
          medicalStatus: allowedRow.contract.medicalStatus,
          trainingStatusId: allowedRow.contract.trainingStatusId,
          wekalaStatus: allowedRow.contract.wekalaStatus,
          visaStampingStatus: allowedRow.contract.visaStampingStatus,
          travelDate: allowedRow.contract.travelDate,
          arrivalDate: allowedRow.contract.arrivalDate,
          arrivalAirport: allowedRow.contract.arrivalAirport,
        },
        newValues: nextFields,
        transitions,
        fields: nextFields,
      }),
    );

    if (!atomicResult.rows.length) {
      return { success: false, error: "غير مصرح لك بتعديل بيانات هذا العقد" };
    }

    revalidatePath("/admin/agency");
    revalidatePath("/admin/operations");
    revalidatePath("/admin");
    revalidatePath("/track");

    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to update agency candidate operation:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to update operation" };
  }
}
