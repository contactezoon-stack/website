export interface AirportItem {
  id: string;
  iataCode: string;
  icaoCode?: string | null;
  nameAr: string;
  nameEn: string;
  shortNameAr?: string | null;
  shortNameEn?: string | null;
  cityNameAr: string;
  cityNameEn: string;
  countryCode: string;
  countryNameAr: string;
  isInternational: boolean;
  isActive: boolean;
  displayOrder: number;
  additionalPrice: number; // رسوم المطار الإضافية (SAR)
  dotColor?: string | null;
  badgeBg?: string | null;
  badgeText?: string | null;
  badgeBorder?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  linkedContractsCount: number;
  arrivalsThisWeek: number;
}

export interface AirportsStats {
  total: number;
  active: number;
  inactive: number;
  international: number;
  domestic: number;
  totalArrivalsLinked: number;
}

export interface CreateAirportInput {
  iataCode: string;
  icaoCode?: string;
  nameAr: string;
  nameEn: string;
  shortNameAr?: string;
  shortNameEn?: string;
  cityNameAr: string;
  cityNameEn: string;
  countryCode?: string;
  countryNameAr?: string;
  isInternational?: boolean;
  isActive?: boolean;
  displayOrder?: number;
  additionalPrice?: number;
  colorTheme?: string;
  dotColor?: string;
  badgeBg?: string;
  badgeText?: string;
  badgeBorder?: string;
  notes?: string;
}

export interface UpdateAirportInput extends Partial<CreateAirportInput> {
  id: string;
}

export interface AirportDropdownOption {
  value: string;
  label: string;
  iataCode: string;
  cityNameAr: string;
  additionalPrice: number;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const AIRPORT_COLOR_PRESETS: Record<
  string,
  { dotColor: string; badgeBg: string; badgeText: string; badgeBorder: string }
> = {
  teal: {
    dotColor: "bg-[#207281]",
    badgeBg: "bg-[#f0f8f9]",
    badgeText: "text-[#207281]",
    badgeBorder: "border-[#207281]/30",
  },
  blue: {
    dotColor: "bg-blue-600",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-800",
    badgeBorder: "border-blue-200",
  },
  indigo: {
    dotColor: "bg-indigo-600",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-800",
    badgeBorder: "border-indigo-200",
  },
  amber: {
    dotColor: "bg-amber-600",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-200",
  },
  emerald: {
    dotColor: "bg-emerald-600",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-200",
  },
  purple: {
    dotColor: "bg-purple-600",
    badgeBg: "bg-purple-50",
    badgeText: "text-purple-800",
    badgeBorder: "border-purple-200",
  },
  cyan: {
    dotColor: "bg-cyan-600",
    badgeBg: "bg-cyan-50",
    badgeText: "text-cyan-800",
    badgeBorder: "border-cyan-200",
  },
  rose: {
    dotColor: "bg-rose-600",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-800",
    badgeBorder: "border-rose-200",
  },
};
