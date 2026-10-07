"use server";

import { db } from "@/db";
import {
  agencies,
  workerCvs,
  recruitmentContracts,
  clients,
  dynamicTrainingStatuses,
  orderTrackingEvents,
  users,
} from "@/db/schema";
import { eq, desc, and, or, sql, count } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";
import { ensureDefaultAgencies } from "./workers";
import { getDynamicAirportOptionsAction } from "./airports";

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
  airportOptions?: any[];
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
    if (!session) {
      throw new Error("Unauthorized");
    }

    // Ensure database has default agencies for the 6 countries
    await ensureDefaultAgencies();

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
      const medical = (contract?.medicalStatus || "unspecified") as any;
      const wekala = (contract?.wekalaStatus || "unspecified") as any;
      const visa = (contract?.visaStampingStatus || "unspecified") as any;

      return {
        id: worker.id,
        candidateCode: worker.referenceCode,
        candidateName: worker.fullNameEn,
        candidateNameAr: worker.fullNameAr,
        passportNumber: worker.passportNumber,
        profession: worker.profession || "عاملة منزلية",
        photoUrl: worker.personalPhotoUrl,
        cvPdfUrl: worker.generatedCvPdfUrl,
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
  } catch (error: any) {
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
    if (!session) {
      return { success: false, error: "Unauthorized" };
    }

    // 🔒 إذا كان المستخدم مكتب خارجي، نتحقق أن المرشح والعقد يتبعان لمكتبه حصراً
    if (session.role === "external_agency") {
      const [allowedContract] = await db
        .select({ id: recruitmentContracts.id })
        .from(recruitmentContracts)
        .innerJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
        .where(
          and(
            eq(recruitmentContracts.id, contractId),
            eq(workerCvs.agencyId, session.agencyId || "")
          )
        )
        .limit(1);

      if (!allowedContract) {
        return { success: false, error: "غير مصرح لك بتعديل بيانات هذا المرشح أو العقد (لا يتبع لمكتبك)." };
      }
    }

    const updatePayload: Record<string, any> = {
      updatedAt: new Date(),
    };

    if (partial.medicalStatus !== undefined) {
      updatePayload.medicalStatus = partial.medicalStatus;
    }
    if (partial.trainingStatusName !== undefined) {
      if (!partial.trainingStatusName || partial.trainingStatusName.trim() === "" || partial.trainingStatusName === "unspecified") {
        updatePayload.trainingStatusId = null;
      } else {
        let [dStatus] = await db
          .select({ id: dynamicTrainingStatuses.id })
          .from(dynamicTrainingStatuses)
          .where(eq(dynamicTrainingStatuses.nameAr, partial.trainingStatusName.trim()))
          .limit(1);

        if (!dStatus) {
          const [created] = await db
            .insert(dynamicTrainingStatuses)
            .values({
              nameAr: partial.trainingStatusName.trim(),
              nameEn: partial.trainingStatusName.trim(),
            })
            .returning({ id: dynamicTrainingStatuses.id });
          dStatus = created;
        }
        if (dStatus) {
          updatePayload.trainingStatusId = dStatus.id;
        }
      }
    }
    if (partial.wekalaStatus !== undefined) {
      updatePayload.wekalaStatus = partial.wekalaStatus;
    }
    if (partial.wekalaNumber !== undefined) {
      updatePayload.wekalaNumber = partial.wekalaNumber.trim() || null;
    }
    if (partial.visaStampingStatus !== undefined) {
      updatePayload.visaStampingStatus = partial.visaStampingStatus;
    }
    if (partial.travelDate !== undefined) {
      updatePayload.travelDate = partial.travelDate ? partial.travelDate : null;
    }
    if (partial.arrivalDate !== undefined) {
      updatePayload.arrivalDate = partial.arrivalDate ? partial.arrivalDate : null;
    }
    if (partial.arrivalTime !== undefined) {
      updatePayload.arrivalTime = partial.arrivalTime.trim() || null;
    }
    if (partial.arrivalAirport !== undefined) {
      updatePayload.arrivalAirport = partial.arrivalAirport.trim() || null;
    }

    await db
      .update(recruitmentContracts)
      .set(updatePayload)
      .where(eq(recruitmentContracts.id, contractId));

    // Update corresponding live tracking events if status changed
    if (partial.visaStampingStatus === "visa_stamped") {
      await db
        .update(orderTrackingEvents)
        .set({
          isCompleted: true,
          completedAt: new Date(),
          updatedByUserId: session.id,
        })
        .where(
          and(
            eq(orderTrackingEvents.contractId, contractId),
            eq(orderTrackingEvents.stage, "visa_issuance")
          )
        );
    }

    if (partial.travelDate || partial.arrivalDate) {
      await db
        .update(orderTrackingEvents)
        .set({
          isCompleted: true,
          completedAt: new Date(),
          updatedByUserId: session.id,
        })
        .where(
          and(
            eq(orderTrackingEvents.contractId, contractId),
            eq(orderTrackingEvents.stage, "flight_booking")
          )
        );
    }

    revalidatePath("/admin/agency");
    revalidatePath("/admin/operations");
    revalidatePath("/admin");
    revalidatePath("/track");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to update agency candidate operation:", error);
    return { success: false, error: error?.message || "Failed to update operation" };
  }
}
