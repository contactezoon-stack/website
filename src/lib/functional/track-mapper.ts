import { clients, recruitmentContracts, users, workerCvs } from "@/db/schema";
import type { PublicTrackSummary, TrackOrder, TrackingStageId, TrackingStep } from "@/types/track";
import { normalizeDigits } from "@/lib/utils/digits";
import { resolveNationality } from "@/lib/utils/nationality";
import { normalizeWhatsAppDigits } from "@/lib/utils/whatsapp";

export function maskNationalId(id?: string | null): string {
  if (!id) return "";
  const clean = id.trim();
  if (clean.length < 6) return clean;
  return `${clean.slice(0, 2)}******${clean.slice(-2)}`;
}

export function maskPhone(phone?: string | null): string {
  if (!phone) return "";
  const clean = phone.trim();
  if (clean.length < 7) return clean;
  return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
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

export function buildStepsFromContract(
  contract: typeof recruitmentContracts.$inferSelect,
  medicalMeta: ReturnType<typeof getMedicalMeta>,
  wekalaMeta: ReturnType<typeof getWekalaMeta>,
  visaMeta: ReturnType<typeof getVisaStampingMeta>,
  todayStr: string,
): { steps: TrackingStep[]; currentStage: TrackingStageId } {
  const isArchivedCompleted = Boolean(
    contract.isArchived &&
      (contract.arrivalConfirmedAt ||
        (contract.archiveReason !== "cancelled" &&
          !contract.archiveReason?.toLowerCase().includes("cancel"))),
  );
  const confirmedArrivalDate = isArchivedCompleted
    ? contract.arrivalDate ||
      contract.arrivalConfirmedAt?.toISOString().split("T")[0] ||
      contract.archivedAt?.toISOString().split("T")[0] ||
      todayStr
    : undefined;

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

  const isWekalaDone = contract.wekalaStatus === "wekala_done" || isArchivedCompleted;
  const step2: TrackingStep = {
    id: "visa_issuance",
    stepNumber: 2,
    titleAr: "التفويض الإلكتروني والوكالة الخارجية",
    titleEn: "Electronic Authorization & Agency Power",
    descriptionAr: "إصدار الوكالة وتفويض مكتب الإرسال المعتمد في بلد الاستقدام.",
    descriptionEn: "Agency authorization and electronic power of attorney issued.",
    status: isWekalaDone ? "completed" : "current",
    completedDate: isWekalaDone ? contract.updatedAt.toISOString().split("T")[0] : undefined,
    notesAr:
      isArchivedCompleted && contract.wekalaStatus !== "wekala_done"
        ? "مكتمل ضمن مسار العقد المنتهي بوصول العاملة"
        : wekalaMeta.textAr,
    notesEn:
      isArchivedCompleted && contract.wekalaStatus !== "wekala_done"
        ? "Completed upon worker arrival"
        : wekalaMeta.textEn,
  };

  const isMedicalFit = contract.medicalStatus === "fit" || isArchivedCompleted;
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
    notesAr:
      isArchivedCompleted && contract.medicalStatus !== "fit"
        ? "مكتمل ضمن مسار العقد المنتهي بوصول العاملة"
        : medicalMeta.textAr,
    notesEn:
      isArchivedCompleted && contract.medicalStatus !== "fit"
        ? "Completed upon worker arrival"
        : medicalMeta.textEn,
  };

  const isVisaStamped = contract.visaStampingStatus === "visa_stamped";
  const hasTravelScheduled = Boolean(contract.travelDate || contract.arrivalDate);
  const isArrivalPast = contract.arrivalDate ? contract.arrivalDate <= todayStr : false;

  let step4Status: "completed" | "current" | "upcoming" = "upcoming";
  if (isArchivedCompleted || (isVisaStamped && hasTravelScheduled && isArrivalPast)) {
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
    completedDate:
      step4Status === "completed"
        ? contract.travelDate || confirmedArrivalDate || contract.updatedAt.toISOString().split("T")[0]
        : isVisaStamped
          ? contract.travelDate || contract.updatedAt.toISOString().split("T")[0]
          : undefined,
    notesAr: isArchivedCompleted
      ? `تم إتمام ختم التأشيرة والرحلة${contract.arrivalAirport ? ` إلى ${contract.arrivalAirport}` : ""}.`
      : isVisaStamped
        ? `تم ختم التأشيرة بنجاح.${contract.travelDate ? ` موعد الرحلة: ${contract.travelDate}` : ""}${contract.arrivalAirport ? ` إلى ${contract.arrivalAirport}` : ""}`
        : visaMeta.textAr,
    notesEn: isArchivedCompleted
      ? "Visa stamping and flight completed."
      : isVisaStamped
        ? `Visa stamped.${contract.travelDate ? ` Flight date: ${contract.travelDate}` : ""}`
        : visaMeta.textEn,
  };

  let step5Status: "completed" | "current" | "upcoming" = "upcoming";
  if (isArchivedCompleted || (isVisaStamped && isArrivalPast)) {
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
    completedDate:
      step5Status === "completed"
        ? confirmedArrivalDate || contract.arrivalDate || undefined
        : undefined,
    notesAr: isArchivedCompleted
      ? `تم تأكيد وصول العاملة واستلامها بنجاح${confirmedArrivalDate ? ` بتاريخ ${confirmedArrivalDate}` : ""}${contract.arrivalAirport ? ` عبر ${contract.arrivalAirport}` : ""}.`
      : contract.arrivalAirport
        ? `الاستقبال مجدول في ${contract.arrivalAirport}${contract.arrivalDate ? ` بتاريخ ${contract.arrivalDate}` : ""}${contract.arrivalTime ? ` الساعة ${contract.arrivalTime}` : ""}. تبدأ فترة الضمان النظامية فور الاستلام.`
        : "تبدأ فترة الضمان النظامية (90 يوماً) فور استلام العاملة وتوقيع محضر التسليم.",
    notesEn: isArchivedCompleted
      ? `Worker arrival confirmed${confirmedArrivalDate ? ` on ${confirmedArrivalDate}` : ""}.`
      : contract.arrivalAirport
        ? `Reception scheduled at ${contract.arrivalAirport}${contract.arrivalDate ? ` on ${contract.arrivalDate}` : ""}. 90-day warranty starts upon handover.`
        : "90-day official warranty starts upon handover.",
  };

  const steps = [step1, step2, step3, step4, step5];

  let currentStage: TrackingStageId = "musaned_contract";
  if (step5.status === "completed" || step5.status === "current") {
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

export function mapDatabaseContractToTrackOrder(
  contract: typeof recruitmentContracts.$inferSelect,
  client: typeof clients.$inferSelect | null,
  worker: typeof workerCvs.$inferSelect | null,
  employee: typeof users.$inferSelect | null,
): TrackOrder {
  const countryMeta = resolveNationality(worker?.nationality || "");
  const medicalMeta = getMedicalMeta(contract.medicalStatus);
  const wekalaMeta = getWekalaMeta(contract.wekalaStatus, contract.wekalaNumber);
  const visaMeta = getVisaStampingMeta(contract.visaStampingStatus);

  const todayStr = new Date().toISOString().split("T")[0];
  const { steps, currentStage } = buildStepsFromContract(
    contract,
    medicalMeta,
    wekalaMeta,
    visaMeta,
    todayStr,
  );

  const isArchivedArrived = Boolean(
    contract.isArchived &&
      (contract.arrivalConfirmedAt ||
        (contract.archiveReason !== "cancelled" &&
          !contract.archiveReason?.toLowerCase().includes("cancel"))),
  );
  const confirmedArrivalDate =
    contract.arrivalDate ||
    contract.arrivalConfirmedAt?.toISOString().split("T")[0] ||
    contract.archivedAt?.toISOString().split("T")[0] ||
    "قريباً فور تأكيد الحجز";

  let daysRemaining = 25;
  if (isArchivedArrived) {
    daysRemaining = 0;
  } else if (contract.arrivalDate) {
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
    contract.arrivalAirport && (contract.arrivalDate || isArchivedArrived),
  );

  return {
    orderId: `ORD-${contract.serialNumber}`,
    nationalId: maskNationalId(client?.nationalId || contract.visaNumber),
    musanedContractNumber: contract.musanedContractNumber || `MSN-${contract.serialNumber}`,
    visaNumber: contract.visaNumber,
    clientNameAr: client?.fullName || "العميل الكريم",
    clientNameEn: client?.fullName || "Valued Client",
    clientPhone: maskPhone(client?.primaryPhone || ""),
    contractDate: contract.contractDate,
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
    currentStage,
    estimatedArrivalDate: isArchivedArrived
      ? `تم الوصول (${confirmedArrivalDate})`
      : contract.arrivalDate || "قريباً فور تأكيد الحجز",
    daysRemaining,
    arrivalAirportAr:
      contract.arrivalAirport || "مطار الأمير نايف بن عبدالعزيز الدولي (القصيم)",
    arrivalAirportEn:
      contract.arrivalAirport || "Prince Naif Bin Abdulaziz Int. Airport (Gassim)",
    arrivalCity: contract.arrivalCity || "القصيم",
    arrivalTime: contract.arrivalTime || undefined,
    travelDate: contract.travelDate || undefined,
    flightNumber: contract.travelDate ? "مؤكدة (طيران ناس / الخطوط السعودية)" : undefined,
    medicalStatus:
      isArchivedArrived && contract.medicalStatus === "unspecified" ? "fit" : contract.medicalStatus,
    medicalStatusAr:
      isArchivedArrived && contract.medicalStatus === "unspecified"
        ? "مكتمل (تم الوصول)"
        : medicalMeta.textAr,
    isMedicalFit: medicalMeta.isFit || isArchivedArrived,
    wekalaStatus:
      isArchivedArrived && contract.wekalaStatus === "unspecified"
        ? "wekala_done"
        : contract.wekalaStatus,
    wekalaStatusAr:
      isArchivedArrived && contract.wekalaStatus === "unspecified"
        ? "مكتملة (تم الوصول)"
        : wekalaMeta.textAr,
    wekalaNumber: contract.wekalaNumber,
    isWekalaIssued: wekalaMeta.isDone || isArchivedArrived,
    visaStampingStatus:
      isArchivedArrived && contract.visaStampingStatus === "unspecified"
        ? "visa_stamped"
        : contract.visaStampingStatus,
    visaStampingStatusAr:
      isArchivedArrived && contract.visaStampingStatus === "unspecified"
        ? "مكتملة (تم الوصول)"
        : visaMeta.textAr,
    isVisaStamped: visaMeta.isStamped || isArchivedArrived,
    isAirportReceptionScheduled,
    receptionNotesAr: isAirportReceptionScheduled
      ? isArchivedArrived
        ? `تم استقبال العاملة بمطار ${contract.arrivalAirport || "الوصول"} بتاريخ ${confirmedArrivalDate} وتسليمها بنجاح.`
        : `تم جدولة استقبال العاملة بمطار ${contract.arrivalAirport} يوم ${contract.arrivalDate}${contract.arrivalTime ? ` الساعة ${contract.arrivalTime}` : ""}. فريق كفاءة في المطار جاهز للمقابلة وإنهاء الإجراءات.`
      : undefined,
    receptionNotesEn: isAirportReceptionScheduled
      ? `Airport reception scheduled at ${contract.arrivalAirport} on ${confirmedArrivalDate} ${contract.arrivalTime || ""}.`
      : undefined,
    advisorNameAr: employee?.name || "أ. خالد المنصور (مستشار الاستقدام)",
    advisorNameEn: employee?.name || "Mr. Khalid Al-Mansoor",
    advisorPhone: employee?.phone || "0532986666",
    advisorWhatsapp: normalizeWhatsAppDigits(employee?.whatsapp || employee?.phone || "0532986666"),
    steps,
    isLiveDatabase: true,
  };
}

/**
 * Returns a non-identifying public milestone summary for unverified contract lookups.
 * Strips client names, worker names/photos, phone numbers, visa/ID values, airports, and exact travel dates.
 */
export function mapDatabaseContractToPublicSummary(
  contract: typeof recruitmentContracts.$inferSelect,
  queryRef: string,
): PublicTrackSummary {
  const medicalMeta = getMedicalMeta(contract.medicalStatus);
  const wekalaMeta = getWekalaMeta(contract.wekalaStatus, contract.wekalaNumber);
  const visaMeta = getVisaStampingMeta(contract.visaStampingStatus);
  const todayStr = new Date().toISOString().split("T")[0];
  const { steps, currentStage } = buildStepsFromContract(
    contract,
    medicalMeta,
    wekalaMeta,
    visaMeta,
    todayStr,
  );

  const isArchivedArrived = Boolean(
    contract.isArchived &&
      (contract.arrivalConfirmedAt ||
        (contract.archiveReason !== "cancelled" &&
          !contract.archiveReason?.toLowerCase().includes("cancel"))),
  );

  const activeStep = steps.find((step) => step.id === currentStage) ?? steps[0];
  const rawDateValue: unknown = contract.contractDate;
  const rawMonthYear =
    rawDateValue instanceof Date
      ? rawDateValue.toISOString().slice(0, 7)
      : String(rawDateValue || "").slice(0, 7);

  return {
    requiresVerification: true,
    queryRef: queryRef.trim(),
    currentStage,
    stageTitleAr: activeStep.titleAr,
    stageTitleEn: activeStep.titleEn,
    stageNumber: activeStep.stepNumber,
    totalStages: 5,
    isArchivedArrived,
    contractMonthYear: /^\d{4}-\d{2}$/.test(rawMonthYear) ? rawMonthYear : "",
    stages: steps.map((step) => ({
      id: step.id,
      stepNumber: step.stepNumber,
      titleAr: step.titleAr,
      titleEn: step.titleEn,
      status: step.status,
    })),
  };
}

function normalizePhoneTailDigits(digitsOnly: string): string {
  if (!digitsOnly) return "";
  if (digitsOnly.length >= 9 && (digitsOnly.startsWith("9665") || digitsOnly.startsWith("05") || digitsOnly.startsWith("5"))) {
    return digitsOnly.slice(-9);
  }
  return digitsOnly;
}

/**
 * Verifies ownership of a contract using a secondary factor that differs from the search query:
 * registered client phone number, national ID, or contract visa number.
 */
export function verifyContractOwnerFactor(params: {
  searchQuery: string;
  verificationInput: string;
  clientNationalId?: string | null;
  clientPrimaryPhone?: string | null;
  clientSecondaryPhone?: string | null;
  contractVisaNumber?: string | null;
}): boolean {
  const cleanVerifier = normalizeDigits(params.verificationInput || "").replace(/\D/g, "");
  if (cleanVerifier.length < 9) {
    return false;
  }

  const cleanQuery = normalizeDigits(params.searchQuery || "").replace(/\D/g, "");
  if (cleanQuery && cleanVerifier === cleanQuery) {
    return false;
  }

  const verifierPhoneTail = normalizePhoneTailDigits(cleanVerifier);
  const queryPhoneTail = normalizePhoneTailDigits(cleanQuery);
  if (queryPhoneTail && verifierPhoneTail && queryPhoneTail === verifierPhoneTail) {
    return false;
  }

  const phoneMatches = (storedPhone?: string | null): boolean => {
    const cleanStored = normalizeDigits(storedPhone || "").replace(/\D/g, "");
    if (cleanStored.length < 9) return false;
    if (cleanStored === cleanVerifier) return true;
    const storedTail = normalizePhoneTailDigits(cleanStored);
    return Boolean(storedTail.length >= 9 && verifierPhoneTail.length >= 9 && storedTail === verifierPhoneTail);
  };

  if (phoneMatches(params.clientPrimaryPhone) || phoneMatches(params.clientSecondaryPhone)) {
    return true;
  }

  const cleanNationalId = normalizeDigits(params.clientNationalId || "").replace(/\D/g, "");
  if (cleanNationalId.length === 10 && cleanVerifier === cleanNationalId) {
    return true;
  }

  const cleanVisa = normalizeDigits(params.contractVisaNumber || "").replace(/\D/g, "");
  if (cleanVisa.length === 10 && cleanVerifier === cleanVisa) {
    return true;
  }

  return false;
}
