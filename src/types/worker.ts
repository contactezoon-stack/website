export type WorkerStatus = "available" | "reserved" | "contracted";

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
  fullNameAr: string;
  fullNameEn: string;
  passportNumber: string;
  age: number;
  nationality: string;
  nationalityAr: string;
  nationalityEn: string;
  flag: string; // Flag svg path e.g. "/flags/ph.svg"
  flagEmoji: string;
  cityOfOriginAr: string;
  cityOfOriginEn: string;
  gender: "female" | "male";
  religion: ReligionType;
  maritalStatus: MaritalStatusType;
  numberOfKids: number;
  heightCm: number;
  weightKg: number;
  educationLevelAr: string;
  educationLevelEn: string;
  profession: string; // e.g. "domestic_worker", "nanny", "cook", "elderly_care"
  professionAr: string;
  professionEn: string;

  // Media
  personalPhotoUrl: string;
  standingPhotoUrl?: string;
  videoUrl?: string;
  videoDuration?: string;

  // Languages
  arabicLevel: LanguageLevel;
  englishLevel: LanguageLevel;

  // Skills & Experience
  skills: WorkerSkills;
  experienceType: ExperienceType;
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
}

export interface WorkerFilterState {
  searchQuery: string;
  nationality: string; // "all" or specific
  profession: string; // "all" or specific
  religion: string; // "all" | "muslim" | "non_muslim"
  experience: string; // "all" | "first_timer" | "has_gcc_exp"
  maritalStatus: string; // "all" | "single" | "married" | ...
  ageRange: string; // "all" | "21-29" | "30-39" | "40+"
  sortBy: "featured" | "newest" | "price_asc" | "price_desc" | "age_asc";
  viewMode: "grid" | "list";
}
