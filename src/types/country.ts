// ==========================================
// RECRUITMENT COUNTRIES TYPES
// ==========================================

export interface RecruitmentCountryItem {
  id: string;
  code: string; // ISO 2, e.g. PH, ET, KE, UG, ID, LK, BI, BD, IN...
  nameAr: string; // الفلبين
  nameEn: string; // Philippines
  nationalityAr: string; // فلبينية
  nationalityEn: string; // Filipino
  flagEmoji: string; // 🇵🇭
  flagUrl: string; // https://flagcdn.com/w80/ph.png
  phonePrefix: string; // +63
  defaultSalary: number; // 1500
  defaultPrice: number; // 13500
  priceMuslim?: number | null; // 13500
  priceNonMuslim?: number | null; // 13500
  currency: string; // SAR
  visaProcessingDays: string; // 30 - 45 يوم
  isActive: boolean;
  displayOrder: number;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  linkedAgenciesCount?: number;
}

export interface CountriesStats {
  total: number;
  active: number;
  inactive: number;
  linkedAgenciesCount: number;
  avgRecruitmentPrice: number;
}

export interface CreateCountryInput {
  code: string;
  nameAr: string;
  nameEn: string;
  nationalityAr: string;
  nationalityEn: string;
  flagEmoji?: string;
  flagUrl?: string;
  phonePrefix: string;
  defaultSalary: number;
  defaultPrice: number;
  priceMuslim?: number;
  priceNonMuslim?: number;
  currency?: string;
  visaProcessingDays?: string;
  isActive?: boolean;
  displayOrder?: number;
  notes?: string;
}

export interface UpdateCountryInput {
  code?: string;
  nameAr?: string;
  nameEn?: string;
  nationalityAr?: string;
  nationalityEn?: string;
  flagEmoji?: string;
  flagUrl?: string;
  phonePrefix?: string;
  defaultSalary?: number;
  defaultPrice?: number;
  priceMuslim?: number;
  priceNonMuslim?: number;
  currency?: string;
  visaProcessingDays?: string;
  isActive?: boolean;
  displayOrder?: number;
  notes?: string;
}

export interface CountryDropdownOption {
  value: string; // code or id
  code: string;
  nameAr: string;
  nameEn: string;
  nationalityAr: string;
  nationalityEn: string;
  flagEmoji: string;
  flagUrl: string;
  phonePrefix: string;
  defaultSalary: number;
  defaultPrice: number;
  priceMuslim?: number;
  priceNonMuslim?: number;
}

export interface PublicPricingPackage {
  id: string;
  code: string;
  countryAr: string;
  countryEn: string;
  nationalityAr: string;
  nationalityEn: string;
  flag: string;
  flagEmoji: string;
  accentColor: string;
  price: number;
  formattedPrice: string;
  priceMuslim: string;
  priceNonMuslim: string;
  salary: number;
  formattedSalary: string;
  duration: string;
  durationEn: string;
  professionsAr: string;
  professionsEn: string;
  popularSkill: string;
  popularSkillEn: string;
  notes?: string;
}

