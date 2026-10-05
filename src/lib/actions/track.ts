"use server";

import { db } from "@/db";
import {
  recruitmentContracts,
  clients,
  workerCvs,
  users,
  orderTrackingEvents,
  agencies,
} from "@/db/schema";
import { eq, or, and, ilike, desc } from "drizzle-orm";
import { TrackOrder, TrackingStageId, TrackingStep } from "@/types/track";
import { MOCK_TRACK_ORDERS } from "@/data/track-data";

function getCountryMeta(nationalityRaw: string) {
  const n = (nationalityRaw || "").toLowerCase().trim();
  if (n.includes("phil") || n.includes("فلبين"))
    return { nameAr: "الفلبين", nameEn: "Philippines", flag: "🇵🇭" };
  if (n.includes("indo") || n.includes("إندونيسيا"))
    return { nameAr: "إندونيسيا", nameEn: "Indonesia", flag: "🇮🇩" };
  if (n.includes("ethiop") || n.includes("إثيوبيا"))
    return { nameAr: "إثيوبيا", nameEn: "Ethiopia", flag: "🇪🇹" };
  if (n.includes("keny") || n.includes("كينيا"))
    return { nameAr: "كينيا", nameEn: "Kenya", flag: "🇰🇪" };
  if (n.includes("sri") || n.includes("سيرلانكا"))
    return { nameAr: "سيرلانكا", nameEn: "Sri Lanka", flag: "🇱🇰" };
  if (n.includes("ugan") || n.includes("أوغندا"))
    return { nameAr: "أوغندا", nameEn: "Uganda", flag: "🇺🇬" };
  return { nameAr: nationalityRaw || "أخرى", nameEn: nationalityRaw || "Other", flag: "🌍" };
}

function getMedicalMeta(status: string) {
  switch (status) {
    case "fit":
      return {
        textAr: "لائق طبياً 100% (معتمد Wafid)",
        textEn: "100% Medically Fit (Wafid Approved)",
        isFit: true,
      };
    case "under_view":
      return {
        textAr: "قيد إجراء الفحوصات في المركز المعتمد",
        textEn: "Under Examination at Accredited Center",
        isFit: false,
      };
    case "new":
    case "need_payment":
    case "no_gcc":
      return {
        textAr: "تم حجز الموعد بانتظار إتمام الفحص",
        textEn: "Appointment Booked - Pending Test",
        isFit: false,
      };
    case "unfit":
      return {
        textAr: "غير لائق طبياً (جاري الاستبدال الفوري)",
        textEn: "Unfit - Immediate Replacement in Progress",
        isFit: false,
      };
    default:
      return {
        textAr: "لم يبدأ الفحص الطبي بعد",
        textEn: "Medical Check Not Started",
        isFit: false,
      };
  }
}

function getWekalaMeta(status: string, wekalaNumber?: string | null) {
  switch (status) {
    case "wekala_done":
      return {
        textAr: wekalaNumber
          ? `صدرت الوكالة الإلكترونية بنجاح (رقم: ${wekalaNumber})`
          : "صدرت الوكالة الإلكترونية وتفويض المكتب الخارجي",
        textEn: wekalaNumber
          ? `Electronic Wekala Issued (No. ${wekalaNumber})`
          : "Electronic Wekala & Agency Power Issued",
        isDone: true,
      };
    case "need_wekala":
      return {
        textAr: "بانتظار استكمال إصدار الوكالة عبر مساند",
        textEn: "Awaiting Electronic Wekala Issuance",
        isDone: false,
      };
    default:
      return {
        textAr: "قيد المتابعة مع منصة مساند",
        textEn: "Pending Musaned Verification",
        isDone: false,
      };
  }
}

function getVisaStampingMeta(status: string) {
  switch (status) {
    case "visa_stamped":
      return {
        textAr: "تم ختم التأشيرة بنجاح بالسفارة السعودية",
        textEn: "Visa Stamped Successfully at Saudi Embassy",
        isStamped: true,
      };
    case "pending":
      return {
        textAr: "جواز السفر لدى السفارة لختم التأشيرة",
        textEn: "Passport at Saudi Embassy for Stamping",
        isStamped: false,
      };
    case "visa_rejected":
      return {
        textAr: "تم رفض الختم من السفارة - جاري المعالجة",
        textEn: "Visa Rejected by Embassy - Under Review",
        isStamped: false,
      };
    default:
      return {
        textAr: "بانتظار تجهيز الجواز للإرسال للسفارة",
        textEn: "Awaiting Submission to Embassy",
        isStamped: false,
      };
  }
}

function buildStepsFromContract(
  contract: typeof recruitmentContracts.$inferSelect,
  medicalMeta: ReturnType<typeof getMedicalMeta>,
  wekalaMeta: ReturnType<typeof getWekalaMeta>,
  visaMeta: ReturnType<typeof getVisaStampingMeta>,
  todayStr: string
): { steps: TrackingStep[]; currentStage: TrackingStageId } {
  // 1. Musaned
  const step1: TrackingStep = {
    id: "musaned_contract",
    stepNumber: 1,
    titleAr: "توثيق العقد ودفع الرسوم عبر مساند",
    titleEn: "Musaned Electronic Contract & Payment",
    descriptionAr: "تم توثيق العقد وسداد المقابل المالي عبر منصة مساند الحكومية بنجاح.",
    descriptionEn: "Contract verified and fees paid via Musaned governmental platform.",
    status: "completed",
    completedDate: contract.contractDate,
    notesAr: contract.musanedContractNumber
      ? `رقم العقد المعتمد: ${contract.musanedContractNumber}`
      : `رقم التأشيرة: ${contract.visaNumber}`,
    notesEn: contract.musanedContractNumber
      ? `Approved Contract: ${contract.musanedContractNumber}`
      : `Visa Number: ${contract.visaNumber}`,
  };

  // 2. Wekala
  const isWekalaDone = contract.wekalaStatus === "wekala_done";
  const step2: TrackingStep = {
    id: "visa_issuance",
    stepNumber: 2,
    titleAr: "التفويض الإلكتروني والوكالة الخارجية",
    titleEn: "Electronic Authorization & Agency Power",
    descriptionAr: "إصدار الوكالة وتفويض مكتب الإرسال المعتمد في بلد الاستقدام.",
    descriptionEn: "Agency authorization and electronic power of attorney issued.",
    status: isWekalaDone ? "completed" : "current",
    completedDate: isWekalaDone ? contract.updatedAt.toISOString().split("T")[0] : undefined,
    notesAr: wekalaMeta.textAr,
    notesEn: wekalaMeta.textEn,
  };

  // 3. Medical Check
  const isMedicalFit = contract.medicalStatus === "fit";
  const step3Status: "completed" | "current" | "upcoming" = isMedicalFit
    ? "completed"
    : isWekalaDone
    ? "current"
    : "upcoming";

  const step3: TrackingStep = {
    id: "medical_check",
    stepNumber: 3,
    titleAr: "الفحص الطبي المعتمد (Wafid)",
    titleEn: "Wafid Medical Clearance",
    descriptionAr: "إجراء الفحوصات الطبية المعتمدة في مركز وافد للتحقق من اللياقة الصحية.",
    descriptionEn: "Comprehensive medical testing at Wafid accredited health center.",
    status: step3Status,
    completedDate: isMedicalFit ? contract.updatedAt.toISOString().split("T")[0] : undefined,
    notesAr: medicalMeta.textAr,
    notesEn: medicalMeta.textEn,
  };

  // 4. Flight Booking & Stamping
  const isVisaStamped = contract.visaStampingStatus === "visa_stamped";
  const hasTravelScheduled = Boolean(contract.travelDate || contract.arrivalDate);
  const isArrivalPast = contract.arrivalDate ? contract.arrivalDate < todayStr : false;

  let step4Status: "completed" | "current" | "upcoming" = "upcoming";
  if (isVisaStamped && hasTravelScheduled && isArrivalPast) {
    step4Status = "completed";
  } else if (isVisaStamped || (isMedicalFit && isWekalaDone)) {
    step4Status = "current";
  }

  const step4: TrackingStep = {
    id: "flight_booking",
    stepNumber: 4,
    titleAr: "ختم التأشيرة وحجز تذكرة الطيران",
    titleEn: "Visa Stamping & Flight Itinerary",
    descriptionAr: "ختم التأشيرة بالسفارة السعودية وتأكيد خط سير الرحلة الجوية.",
    descriptionEn: "Visa stamping at Saudi Embassy and flight booking confirmation.",
    status: step4Status,
    completedDate: isVisaStamped ? contract.travelDate || contract.updatedAt.toISOString().split("T")[0] : undefined,
    notesAr: isVisaStamped
      ? `تم ختم التأشيرة بنجاح.${contract.travelDate ? ` موعد الرحلة: ${contract.travelDate}` : ""}${contract.arrivalAirport ? ` إلى ${contract.arrivalAirport}` : ""}`
      : visaMeta.textAr,
    notesEn: isVisaStamped
      ? `Visa stamped.${contract.travelDate ? ` Flight date: ${contract.travelDate}` : ""}`
      : visaMeta.textEn,
  };

  // 5. Reception & Handover
  let step5Status: "completed" | "current" | "upcoming" = "upcoming";
  if (isArrivalPast) {
    step5Status = "completed";
  } else if (isVisaStamped && contract.arrivalDate) {
    step5Status = "current";
  }

  const step5: TrackingStep = {
    id: "delivery",
    stepNumber: 5,
    titleAr: "الاستقبال في المطار والتسليم للعميل",
    titleEn: "Airport Reception & Client Handover",
    descriptionAr: "فريق كفاءة يستقبل العاملة بالمطار وينقلها ويسلمها رسمياً مع بدء فترة الضمان.",
    descriptionEn: "Kafaa team welcomes worker at airport and oversees official client delivery.",
    status: step5Status,
    completedDate: isArrivalPast ? contract.arrivalDate || undefined : undefined,
    notesAr: contract.arrivalAirport
      ? `الاستقبال مجدول في ${contract.arrivalAirport}${contract.arrivalDate ? ` بتاريخ ${contract.arrivalDate}` : ""}${contract.arrivalTime ? ` الساعة ${contract.arrivalTime}` : ""}. تبدأ فترة الضمان النظامية فور الاستلام.`
      : "تبدأ فترة الضمان النظامية (90 يوماً) فور استلام العاملة وتوقيع محضر التسليم.",
    notesEn: contract.arrivalAirport
      ? `Reception scheduled at ${contract.arrivalAirport}${contract.arrivalDate ? ` on ${contract.arrivalDate}` : ""}. 90-day warranty starts upon handover.`
      : "90-day official warranty starts upon handover.",
  };

  const steps = [step1, step2, step3, step4, step5];

  // Derive current active stage
  let currentStage: TrackingStageId = "musaned_contract";
  if (step5.status === "completed") {
    currentStage = "delivery";
  } else if (step5.status === "current") {
    currentStage = "delivery";
  } else if (step4.status === "current") {
    currentStage = "flight_booking";
  } else if (step3.status === "current") {
    currentStage = "medical_check";
  } else if (step2.status === "current") {
    currentStage = "visa_issuance";
  }

  return { steps, currentStage };
}

function mapDatabaseContractToTrackOrder(
  contract: typeof recruitmentContracts.$inferSelect,
  client: typeof clients.$inferSelect | null,
  worker: typeof workerCvs.$inferSelect | null,
  employee: typeof users.$inferSelect | null
): TrackOrder {
  const countryMeta = getCountryMeta(worker?.nationality || "");
  const medicalMeta = getMedicalMeta(contract.medicalStatus);
  const wekalaMeta = getWekalaMeta(contract.wekalaStatus, contract.wekalaNumber);
  const visaMeta = getVisaStampingMeta(contract.visaStampingStatus);

  const todayStr = new Date().toISOString().split("T")[0];
  const { steps, currentStage } = buildStepsFromContract(
    contract,
    medicalMeta,
    wekalaMeta,
    visaMeta,
    todayStr
  );

  // Compute days remaining
  let daysRemaining = 25;
  if (contract.arrivalDate) {
    const diffMs = new Date(contract.arrivalDate).getTime() - new Date().getTime();
    daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  } else {
    if (currentStage === "musaned_contract") daysRemaining = 45;
    else if (currentStage === "visa_issuance") daysRemaining = 35;
    else if (currentStage === "medical_check") daysRemaining = 25;
    else if (currentStage === "flight_booking") daysRemaining = 10;
    else if (currentStage === "delivery") daysRemaining = 2;
  }

  const isAirportReceptionScheduled = Boolean(
    contract.arrivalAirport && contract.arrivalDate
  );

  return {
    orderId: `ORD-${contract.serialNumber}`,
    nationalId: client?.nationalId || contract.visaNumber,
    musanedContractNumber: contract.musanedContractNumber || `MSN-${contract.serialNumber}`,
    visaNumber: contract.visaNumber,
    clientNameAr: client?.fullName || "العميل الكريم",
    clientNameEn: client?.fullName || "Valued Client",
    clientPhone: client?.primaryPhone || "",
    contractDate: contract.contractDate,

    // Worker Info
    workerId: worker?.id || `wrk-${contract.serialNumber}`,
    workerReferenceCode: worker?.referenceCode || `KFR-${contract.serialNumber}`,
    workerNameAr: worker?.fullNameAr || worker?.fullNameEn || "عاملة منزلية",
    workerNameEn: worker?.fullNameEn || "Domestic Worker",
    workerNationalityAr: countryMeta.nameAr,
    workerNationalityEn: countryMeta.nameEn,
    workerFlag: countryMeta.flag,
    workerPhotoUrl: worker?.personalPhotoUrl || "/workers/default-avatar.png",
    standingPhotoUrl: worker?.standingPhotoUrl || worker?.personalPhotoUrl || undefined,
    professionAr: worker?.profession || "عاملة منزلية",
    professionEn: "Domestic Worker",

    // Tracking details
    currentStage,
    estimatedArrivalDate: contract.arrivalDate || "قريباً فور تأكيد الحجز",
    daysRemaining,
    arrivalAirportAr:
      contract.arrivalAirport || "مطار الأمير نايف بن عبدالعزيز الدولي (القصيم)",
    arrivalAirportEn:
      contract.arrivalAirport || "Prince Naif Bin Abdulaziz Int. Airport (Gassim)",
    arrivalCity: contract.arrivalCity || "القصيم",
    arrivalTime: contract.arrivalTime || undefined,
    travelDate: contract.travelDate || undefined,
    flightNumber: contract.travelDate ? "مؤكدة (طيران ناس / الخطوط السعودية)" : undefined,

    // Live Operation Statuses
    medicalStatus: contract.medicalStatus,
    medicalStatusAr: medicalMeta.textAr,
    isMedicalFit: medicalMeta.isFit,

    wekalaStatus: contract.wekalaStatus,
    wekalaStatusAr: wekalaMeta.textAr,
    wekalaNumber: contract.wekalaNumber,
    isWekalaIssued: wekalaMeta.isDone,

    visaStampingStatus: contract.visaStampingStatus,
    visaStampingStatusAr: visaMeta.textAr,
    isVisaStamped: visaMeta.isStamped,

    // Airport reception alert
    isAirportReceptionScheduled,
    receptionNotesAr: isAirportReceptionScheduled
      ? `تم جدولة استقبال العاملة بمطار ${contract.arrivalAirport} يوم ${contract.arrivalDate}${contract.arrivalTime ? ` الساعة ${contract.arrivalTime}` : ""}. فريق كفاءة في المطار جاهز للمقابلة وإنهاء الإجراءات.`
      : undefined,
    receptionNotesEn: isAirportReceptionScheduled
      ? `Airport reception scheduled at ${contract.arrivalAirport} on ${contract.arrivalDate} ${contract.arrivalTime || ""}.`
      : undefined,

    // Assigned specialist
    advisorNameAr: employee?.name || "أ. خالد المنصور (مستشار الاستقدام)",
    advisorNameEn: employee?.name || "Mr. Khalid Al-Mansoor",
    advisorPhone: employee?.phone || "0532986666",
    advisorWhatsapp: "966532986666",

    steps,
    isLiveDatabase: true,
  };
}

/**
 * 1. Primary Action: Search live contracts by National ID or Musaned Contract Number
 */
export async function getTrackOrderByQueryAction(
  searchQuery: string
): Promise<{ success: boolean; data?: TrackOrder | null; error?: string }> {
  try {
    const raw = (searchQuery || "").trim();
    if (!raw) {
      return { success: false, data: null, error: "empty_query" };
    }

    const cleanDigits = raw.replace(/\D/g, "");
    const isTenDigits = cleanDigits.length === 10;

    // Search in PostgreSQL Neon Database
    const rows = await db
      .select({
        contract: recruitmentContracts,
        client: clients,
        worker: workerCvs,
        employee: users,
      })
      .from(recruitmentContracts)
      .leftJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .leftJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .leftJoin(users, eq(recruitmentContracts.assignedEmployeeId, users.id))
      .where(
        and(
          eq(recruitmentContracts.isArchived, false),
          or(
            // 1. Visa Number match (exact digits or raw string)
            cleanDigits ? eq(recruitmentContracts.visaNumber, cleanDigits) : undefined,
            ilike(recruitmentContracts.visaNumber, `%${raw}%`),
            // 2. Musaned Contract Number match (e.g. MSN-894211 or 894211)
            ilike(recruitmentContracts.musanedContractNumber, `%${raw}%`),
            cleanDigits ? ilike(recruitmentContracts.musanedContractNumber, `%${cleanDigits}%`) : undefined,
            // 3. Fallback: National ID, Intermediary, Worker Reference, Phone
            isTenDigits ? eq(clients.nationalId, cleanDigits) : undefined,
            ilike(recruitmentContracts.intermediaryNumber, `%${raw}%`),
            ilike(workerCvs.referenceCode, `%${raw}%`),
            cleanDigits.length >= 9 ? eq(clients.primaryPhone, raw) : undefined
          )
        )
      )
      .limit(1);

    if (rows.length > 0 && rows[0].contract) {
      const match = rows[0];
      const trackOrder = mapDatabaseContractToTrackOrder(
        match.contract,
        match.client,
        match.worker,
        match.employee
      );
      return { success: true, data: trackOrder };
    }

    // Fallback for demo samples if user tests with predefined demo IDs
    const demoFound = MOCK_TRACK_ORDERS.find(
      (order) =>
        (order.visaNumber && order.visaNumber === raw) ||
        (order.visaNumber && cleanDigits && order.visaNumber === cleanDigits) ||
        order.musanedContractNumber.toLowerCase() === raw.toLowerCase() ||
        order.musanedContractNumber.toLowerCase().includes(raw.toLowerCase()) ||
        order.nationalId === raw ||
        order.orderId.toLowerCase() === raw.toLowerCase() ||
        order.workerReferenceCode.toLowerCase() === raw.toLowerCase() ||
        (cleanDigits.length === 10 && order.nationalId === cleanDigits)
    );

    if (demoFound) {
      return {
        success: true,
        data: {
          ...demoFound,
          isLiveDatabase: false,
          medicalStatus: "fit",
          medicalStatusAr: "لائق طبياً 100% (معتمد Wafid)",
          isMedicalFit: true,
          wekalaStatus: "wekala_done",
          wekalaStatusAr: "صدرت الوكالة الإلكترونية بنجاح",
          isWekalaIssued: true,
          visaStampingStatus: "visa_stamped",
          visaStampingStatusAr: "تم ختم التأشيرة بنجاح بالسفارة السعودية",
          isVisaStamped: true,
          isAirportReceptionScheduled: Boolean(demoFound.arrivalAirportAr && demoFound.estimatedArrivalDate),
          receptionNotesAr: `تم جدولة استقبال العاملة بمطار ${demoFound.arrivalAirportAr} بتاريخ ${demoFound.estimatedArrivalDate}. فريق كفاءة في المطار سيكون في انتظارها.`,
          standingPhotoUrl: demoFound.workerPhotoUrl,
        },
      };
    }

    return { success: false, data: null, error: "not_found" };
  } catch (error: any) {
    console.error("Error in getTrackOrderByQueryAction:", error);
    return { success: false, data: null, error: error?.message || "server_error" };
  }
}

/**
 * 2. Initial Action: Load the default order for the initial page view
 */
export async function getInitialTrackOrderAction(): Promise<{
  data: TrackOrder;
  isLiveDatabase: boolean;
}> {
  try {
    // Attempt to grab latest active contract from DB
    const rows = await db
      .select({
        contract: recruitmentContracts,
        client: clients,
        worker: workerCvs,
        employee: users,
      })
      .from(recruitmentContracts)
      .leftJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .leftJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .leftJoin(users, eq(recruitmentContracts.assignedEmployeeId, users.id))
      .where(eq(recruitmentContracts.isArchived, false))
      .orderBy(desc(recruitmentContracts.createdAt))
      .limit(1);

    if (rows.length > 0 && rows[0].contract) {
      const match = rows[0];
      const trackOrder = mapDatabaseContractToTrackOrder(
        match.contract,
        match.client,
        match.worker,
        match.employee
      );
      return { data: trackOrder, isLiveDatabase: true };
    }
  } catch (error) {
    console.warn("Could not fetch latest live contract for initial view, using fallback:", error);
  }

  // Graceful fallback to rich sample
  const sample = MOCK_TRACK_ORDERS[0];
  return {
    data: {
      ...sample,
      isLiveDatabase: false,
      medicalStatus: "fit",
      medicalStatusAr: "لائق طبياً 100% (معتمد Wafid)",
      isMedicalFit: true,
      wekalaStatus: "wekala_done",
      wekalaStatusAr: "صدرت الوكالة الإلكترونية بنجاح",
      isWekalaIssued: true,
      visaStampingStatus: "visa_stamped",
      visaStampingStatusAr: "تم ختم التأشيرة بنجاح بالسفارة السعودية",
      isVisaStamped: true,
      isAirportReceptionScheduled: true,
      receptionNotesAr: `تم جدولة استقبال العاملة بمطار ${sample.arrivalAirportAr} بتاريخ ${sample.estimatedArrivalDate}. فريق كفاءة في المطار سيكون في انتظارها.`,
      standingPhotoUrl: sample.workerPhotoUrl,
    },
    isLiveDatabase: false,
  };
}

/**
 * 3. Quick Suggestions Action: Return available contracts/IDs from DB for instant demo buttons
 */
export async function getQuickSearchSuggestionsAction(): Promise<
  Array<{
    labelAr: string;
    labelEn: string;
    query: string;
    sublabelAr: string;
  }>
> {
  try {
    const contracts = await db
      .select({
        contract: recruitmentContracts,
        client: clients,
        worker: workerCvs,
      })
      .from(recruitmentContracts)
      .leftJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .leftJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .orderBy(desc(recruitmentContracts.createdAt))
      .limit(4);

    if (contracts.length > 0) {
      return contracts.map((c) => ({
        labelAr: `${c.worker?.fullNameAr || "عاملة منزلية"} (${c.contract.arrivalCity || "القصيم"})`,
        labelEn: `${c.worker?.fullNameEn || "Worker"} (${c.contract.arrivalCity || "Gassim"})`,
        query: c.contract.visaNumber || c.contract.musanedContractNumber || "",
        sublabelAr: c.contract.visaNumber
          ? `تأشيرة: ${c.contract.visaNumber}`
          : `عقد: ${c.contract.musanedContractNumber}`,
      }));
    }
  } catch (error) {
    console.warn("Failed to get suggestions from DB:", error);
  }

  return [
    {
      labelAr: "رقم التأشيرة (1300894211)",
      labelEn: "Visa No. (1300894211)",
      query: "1300894211",
      sublabelAr: "تأشيرة مساند",
    },
    {
      labelAr: "عقد مساند (MSN-894211)",
      labelEn: "Musaned Contract (MSN-894211)",
      query: "MSN-894211",
      sublabelAr: "عقد موثق",
    },
    {
      labelAr: "تأشيرة ثانية (1300783109)",
      labelEn: "Visa No. (1300783109)",
      query: "1300783109",
      sublabelAr: "تأشيرة الرياض",
    },
  ];
}
