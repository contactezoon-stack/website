// ==========================================
// Types and Constants for Overseas Agencies Admin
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
  isBlocked?: boolean;
  blockReason?: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;

  // Computed metrics
  candidatesCount: number;
  availableCvsCount: number;
  activeContractsCount: number;
  under60DaysCount: number;
  between60And90DaysCount: number;
  over90DaysCount: number;
  arrivedContractsCount: number;
  arrivedContractsWithDurationCount: number;
  avgArrivalDays: number;
  workRefusalRate: number; // percentage (0 - 100)
  workRefusalCount: number;
  medicalFitRate: number; // percentage (0 - 100)
  inTrainingCount: number;
  readyForFlightCount: number;

  // Training pipeline stages
  trainingStages: TrainingStageItem[];

  // Portal login account credentials
  portalAccount?: {
    hasAccount: boolean;
    email: string;
    savedPassword?: string | null;
    isActive: boolean;
  } | null;
}

export interface AdminAgenciesStats {
  totalAgencies: number;
  verifiedAgencies: number;
  blockedAgencies: number;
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
