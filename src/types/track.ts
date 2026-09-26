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
  professionAr: string;
  professionEn: string;

  // Tracking details
  currentStage: TrackingStageId;
  estimatedArrivalDate: string;
  daysRemaining: number;
  arrivalAirportAr: string;
  arrivalAirportEn: string;
  flightNumber?: string;

  // Assigned Specialist
  advisorNameAr: string;
  advisorNameEn: string;
  advisorPhone: string;
  advisorWhatsapp: string;

  steps: TrackingStep[];
}
