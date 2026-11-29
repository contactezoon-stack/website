import { WorkerCV } from "@/types/worker";

export const MOCK_WORKERS: WorkerCV[] = [];

export const NATIONALITIES_LIST = [
  { id: "all", nameAr: "جميع الدول", nameEn: "All Nationalities", flag: "🌐", flagUrl: null },
  { id: "philippines", nameAr: "الفلبين", nameEn: "Philippines", flag: "🇵🇭", flagUrl: "/flags/ph.svg" },
  { id: "indonesia", nameAr: "إندونيسيا", nameEn: "Indonesia", flag: "🇮🇩", flagUrl: "/flags/id.svg" },
  { id: "srilanka", nameAr: "سريلانكا", nameEn: "Sri Lanka", flag: "🇱🇰", flagUrl: "/flags/lk.svg" },
  { id: "ethiopia", nameAr: "إثيوبيا", nameEn: "Ethiopia", flag: "🇪🇹", flagUrl: "/flags/et.svg" },
  { id: "kenya", nameAr: "كينيا", nameEn: "Kenya", flag: "🇰🇪", flagUrl: "/flags/ke.svg" },
  { id: "uganda", nameAr: "أوغندا", nameEn: "Uganda", flag: "🇺🇬", flagUrl: "/flags/ug.svg" },
];

export const PROFESSIONS_LIST = [
  { id: "all", nameAr: "جميع المهن", nameEn: "All Professions" },
  { id: "domestic_worker", nameAr: "عاملة منزلية", nameEn: "Domestic Worker" },
  { id: "nanny", nameAr: "مربية أطفال", nameEn: "Nanny / Babysitter" },
  { id: "cook", nameAr: "طباخة منزلية", nameEn: "Cook" },
  { id: "elderly_care", nameAr: "رعاية كبار سن", nameEn: "Elderly Care" },
];
