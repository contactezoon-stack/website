export type WorkerStatus =
  | "available"
  | "published"
  | "pending_admin_review"
  | "approved_ready"
  | "reserved"
  | "contracted"
  | "draft"
  | "archived"
  | "rejected";

export type ReligionType = "muslim" | "non_muslim";

export type MaritalStatusType = "single" | "married" | "divorced" | "widowed";

export type LanguageLevel = "none" | "basic" | "good" | "fluent";

export type ExperienceType = "first_timer" | "has_gcc_exp";

export interface WorkExperienceItem {
  country: string;
  countryAr: string;
  position: string;
  positionAr: string;
  durationYears: number;
  notes?: string;
}

export interface WorkerSkills {
  childCare: boolean;
  elderlyCare: boolean;
  cooking: boolean;
  desireToLearnCooking: boolean;
  cleaning: boolean;
  washingIroning: boolean;
  infantsCare: boolean;
  specialNeedsCare?: boolean;
}

export interface WorkerCV {
  id: string;
  referenceCode: string; // e.g. "KFR-PH-101"
  agencyId?: string;
  agencyName?: string;
  fullNameAr: string;
  fullNameEn: string;
  passportNumber: string;
  workerNationalId?: string;
  dateOfBirth?: string;
  age: number;
  nationality: string;
  nationalityAr: string;
  nationalityEn: string;
  flag: string; // Flag svg path e.g. "/flags/ph.svg"
  flagEmoji: string;
  cityOfOriginAr: string;
  cityOfOriginEn: string;
  gender: "female" | "male";
  religion: ReligionType | "unknown";
  maritalStatus: MaritalStatusType | "unknown";
  numberOfKids: number;
  heightCm?: number;
  weightKg?: number;
  educationLevelAr: string;
  educationLevelEn: string;
  profession: string; // e.g. "domestic_worker", "nanny", "cook", "elderly_care"
  professionAr: string;
  professionEn: string;

  // Media (الوسائط الأربعة الأساسية للعاملة)
  personalPhotoUrl: string;       // 1. صورة شخصية للوجه
  standingPhotoUrl?: string;      // 2. صورة وقوف كاملة
  passportPhotoUrl?: string;      // 3. صورة الجواز
  videoUrl?: string;              // 4. فيديو المقابلة والمهارات
  videoDuration?: string;
  generatedCvPdfUrl?: string;

  // Languages
  arabicLevel: LanguageLevel;
  englishLevel: LanguageLevel;

  // Skills & Experience
  skills: WorkerSkills;
  experienceType: ExperienceType | "unknown";
  experienceYears: number;
  workExperience: WorkExperienceItem[];

  // Financials
  monthlySalary: number; // in SAR
  recruitmentPrice: number; // in SAR (VAT inclusive)
  musanedDurationDays: string; // e.g. "30 - 45 يوم"

  // Status & Flags
  status: WorkerStatus;
  isFeatured?: boolean;
  medicalFit: boolean; // Wafid clearance
  createdAt: string;

  /** Only on a worker who comes from Saned (src/lib/saned): what the site's own fields can't hold. */
  saned?: {
    children: number | null;
    languages: string[];
    otherSkills: string[];
    experienceText: string | null;
  };
}

export interface WorkerFilterState {
  searchQuery: string;
  nationality: string; // "all" or specific
  profession: string; // "all" or specific
  gender: string; // "all" | "female" | "male"
  religion: string; // "all" | "muslim" | "non_muslim"
  experience: string; // "all" | "first_timer" | "has_gcc_exp"
  maritalStatus: string; // "all" | "single" | "married" | ...
  ageRange: string; // "all" | "21-29" | "30-39" | "40+"
  sortBy: "featured" | "newest" | "price_asc" | "price_desc" | "age_asc";
  viewMode: "grid" | "list" | "sheet";
}
