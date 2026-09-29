export type TrackingStageId =
  | "musaned_contract"
  | "visa_issuance"
  | "medical_check"
  | "flight_booking"
  | "delivery";

export interface TrackingStep {
  id: TrackingStageId;
  stepNumber: number;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  status: "completed" | "current" | "upcoming";
  completedDate?: string;
  notesAr?: string;
  notesEn?: string;
}

export interface TrackOrder {
  orderId: string;
  nationalId: string; // e.g. "1084928172"
  musanedContractNumber: string; // e.g. "MSN-894211"
  clientNameAr: string;
  clientNameEn: string;
  clientPhone: string;
  contractDate: string;

  // Worker Info
  workerId: string;
  workerReferenceCode: string;
  workerNameAr: string;
  workerNameEn: string;
  workerNationalityAr: string;
  workerNationalityEn: string;
  workerFlag: string;
  workerPhotoUrl: string;
  standingPhotoUrl?: string;
  professionAr: string;
  professionEn: string;

  // Tracking details
  currentStage: TrackingStageId;
  estimatedArrivalDate: string;
  daysRemaining: number;
  arrivalAirportAr: string;
  arrivalAirportEn: string;
  arrivalCity?: string;
  arrivalTime?: string;
  travelDate?: string;
  flightNumber?: string;
  visaNumber?: string;

  // Live Operation Statuses (Medical, Wekala, Visa Stamping)
  medicalStatus?: string;
  medicalStatusAr?: string;
  isMedicalFit?: boolean;

  wekalaStatus?: string;
  wekalaStatusAr?: string;
  wekalaNumber?: string | null;
  isWekalaIssued?: boolean;

  visaStampingStatus?: string;
  visaStampingStatusAr?: string;
  isVisaStamped?: boolean;

  // Airport Reception Scheduled Alert
  isAirportReceptionScheduled?: boolean;
  receptionNotesAr?: string;
  receptionNotesEn?: string;

  // Assigned Specialist
  advisorNameAr: string;
  advisorNameEn: string;
  advisorPhone: string;
  advisorWhatsapp: string;

  steps: TrackingStep[];
  isLiveDatabase?: boolean;
}
