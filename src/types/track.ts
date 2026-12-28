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

export interface BookingTrackingResult {
  trackingCode: string;
  status: "pending" | "converted" | "cancelled" | "contract_unavailable";
}

export interface PublicTrackSummaryStage {
  id: TrackingStageId;
  stepNumber: number;
  titleAr: string;
  titleEn: string;
  status: "completed" | "current" | "upcoming";
}

export interface PublicTrackSummary {
  requiresVerification: true;
  queryRef: string;
  currentStage: TrackingStageId;
  stageTitleAr: string;
  stageTitleEn: string;
  stageNumber: number;
  totalStages: 5;
  isArchivedArrived: boolean;
  contractMonthYear: string;
  stages: PublicTrackSummaryStage[];
}

/** An order or a booking kept in Saned, as its owner sees it. */
export interface SanedTracking {
  number: string;
  status: "waiting" | "in_progress" | "done" | "cancelled";
  label: string;
  steps: { key: string; label: string; state: "done" | "current" | "todo" }[];
  expectedArrival: string | null;
  arrivalDate: string | null;
}

export type TrackSearchResult =
  /** Saned may have it: the last four digits of the customer's mobile are needed first. */
  | { success: true; askPhoneFor: string; data?: never; summary?: never; booking?: never }
  | { success: true; saned: SanedTracking; data?: never; summary?: never; booking?: never }
  | { success: true; data: TrackOrder; summary?: never; booking?: never }
  | { success: true; summary: PublicTrackSummary; data?: never; booking?: never }
  | { success: true; booking: BookingTrackingResult; data?: never; summary?: never }
  | {
      success: false;
      error:
        | "invalid_or_short_query"
        | "not_found"
        | "verification_required"
        | "verification_failed"
        | "rate_limited"
        | "server_error";
    };
