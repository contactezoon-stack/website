"use server";

import { db } from "@/db";
import { workerCvs, agencies, users, recruitmentCountries, recruitmentContracts, bookingRequests } from "@/db/schema";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { WorkerCV } from "@/types/worker";
import { getCurrentSession } from "@/lib/auth/session";
import { resolveNationality, canonicalizeNationality } from "@/lib/utils/nationality";
import { canonicalizeProfession } from "@/lib/utils/profession";

// ==========================================
// Default Seed Agencies for the 6 Approved Countries
// ==========================================
const DEFAULT_AGENCIES = [
  {
    nameAr: "مكتب مانيلا الدولي للتوظيف",
    nameEn: "Manila Elite Overseas Placement",
    country: "الفلبين",
    countryCode: "PH",
    contactPerson: "Maria Santos",
    phone: "+639171234567",
    email: "manila@kafaa.sa",
    licenseNumber: "POEA-2024-8841",
    isVerified: true,
  },
  {
    nameAr: "مكتب جاكرتا للكوادر المعتمدة",
    nameEn: "Jakarta Global Manpower Agency",
    country: "إندونيسيا",
    countryCode: "ID",
    contactPerson: "Budi Santoso",
    phone: "+628123456789",
    email: "jakarta@kafaa.sa",
    licenseNumber: "IDN-MOL-6631",
    isVerified: true,
  },
  {
    nameAr: "وكالة كولومبو للاستقدام الدولي",
    nameEn: "Colombo Care International Agency",
    country: "سيرلانكا",
    countryCode: "LK",
    contactPerson: "Sunil Fernando",
    phone: "+94771234567",
    email: "colombo@kafaa.sa",
    licenseNumber: "SLBFE-2024-1123",
    isVerified: true,
  },
  {
    nameAr: "وكالة أديس أبابا للكوادر",
    nameEn: "Addis Global Recruitment Agency",
    country: "إثيوبيا",
    countryCode: "ET",
    contactPerson: "Abebe Bekele",
    phone: "+251911223344",
    email: "addis@kafaa.sa",
    licenseNumber: "ETH-MOL-9921",
    isVerified: true,
  },
  {
    nameAr: "وكالة نيروبي للعمالة المنزلية",
    nameEn: "Nairobi Premier Care Agency",
    country: "كينيا",
    countryCode: "KE",
    contactPerson: "David Ochieng",
    phone: "+254700112233",
    email: "nairobi@kafaa.sa",
    licenseNumber: "NEA-KE-7712",
    isVerified: true,
  },
  {
    nameAr: "مكتب كمبالا للاستقدام",
    nameEn: "Kampala Global Labour Agency",
    country: "أوغندا",
    countryCode: "UG",
    contactPerson: "Grace Nakato",
    phone: "+256788990011",
    email: "uganda@kafaa.sa",
    licenseNumber: "UGA-MGL-5541",
    isVerified: true,
  },
];

// ==========================================
// In-Memory Agency Cache to Prevent Redundant DB Hits
// ==========================================
let cachedDefaultAgencies: { 
  id: string; 
  countryCode: string; 
  nameAr: string; 
  nameEn?: string; 
  country?: string; 
}[] | null = null;

export async function invalidateAgenciesCache(): Promise<void> {
  cachedDefaultAgencies = null;
}

export async function ensureDefaultAgencies(): Promise<{ 
  id: string; 
  countryCode: string; 
  nameAr: string; 
  nameEn?: string; 
  country?: string; 
}[]> {
  if (cachedDefaultAgencies && cachedDefaultAgencies.length > 0) {
    return cachedDefaultAgencies;
  }
  try {
    const existing = await db.select().from(agencies);
    if (existing.length === 0) {
      const inserted = await db.insert(agencies).values(DEFAULT_AGENCIES).returning();
      const mapped = inserted.map((a) => ({ 
        id: a.id, 
        countryCode: a.countryCode, 
        nameAr: a.nameAr,
        nameEn: a.nameEn,
        country: a.country
      }));
      cachedDefaultAgencies = mapped;
      return mapped;
    }
    const activeAgencies = existing.filter((a) => !a.isBlocked);
    const mapped = activeAgencies.map((a) => ({ 
      id: a.id, 
      countryCode: a.countryCode, 
      nameAr: a.nameAr,
      nameEn: a.nameEn,
      country: a.country
    }));
    cachedDefaultAgencies = mapped;
    return mapped;
  } catch (err) {
    console.error("Failed to query agencies:", err);
    return [];
  }
}

// ==========================================
// Helper: Ensure Session User Exists in DB (Foreign Key Safety)
// ==========================================
export async function ensureUserExistsInDb(user: {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
}): Promise<string | null> {
  if (!user || !user.id) return null;
  try {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    if (existing?.id) return existing.id;

    // Insert user into users table so foreign keys and relations are maintained
    await db
      .insert(users)
      .values({
        id: user.id,
        name: user.name || "إدارة كفاءة",
        email: user.email || `${user.id}@kafaa-recruitment.com`,
        role: (user.role as any) || "admin",
        isActive: true,
      })
      .onConflictDoNothing();

    const [verified] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    return verified?.id || null;
  } catch (err) {
    console.warn("Could not ensure user in DB (falling back to null):", err);
    return null;
  }
}

// ==========================================
// 1. Fetch Workers List with Filtering & DB Sync
// ==========================================
export interface WorkerFiltersInput {
  searchQuery?: string;
  status?: string;
  nationality?: string;
  profession?: string;
  religion?: string;
  agencyId?: string;
  experience?: string;
  maritalStatus?: string;
  ageRange?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

export async function getWorkersAction(filters?: WorkerFiltersInput): Promise<{
  workers: WorkerCV[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: {
    total: number;
    published: number;
    pendingReview: number;
    reserved: number;
    contracted: number;
  };
}> {
  try {
    const agencyList = await ensureDefaultAgencies();

    // Production Mode: Do not auto-seed demo candidates when empty.
    // If the database has 0 workers, it will remain empty until the admin adds new CVs.

    // Determine active session and isolate agency data if external_agency
    const session = await getCurrentSession();
    const effectiveAgencyId = (session?.role === "external_agency" && session?.agencyId)
      ? session.agencyId
      : (filters?.agencyId && filters.agencyId !== "all" ? filters.agencyId : undefined);

    // Build SQL filtering conditions
    const conditions: any[] = [];

    // Search query (fullNameAr, fullNameEn, referenceCode, passportNumber, cityOfOrigin)
    if (filters?.searchQuery?.trim()) {
      const q = `%${filters.searchQuery.trim().toLowerCase()}%`;
      conditions.push(
        or(
          ilike(workerCvs.fullNameAr, q),
          ilike(workerCvs.fullNameEn, q),
          ilike(workerCvs.referenceCode, q),
          ilike(workerCvs.passportNumber, q),
          ilike(workerCvs.cityOfOrigin, q)
        )
      );
    }

    // Status filter
    if (filters?.status && filters.status !== "all") {
      if (filters.status === "published") {
        conditions.push(
          or(
            eq(workerCvs.status, "published"),
            eq(workerCvs.status, "approved_ready")
          )
        );
      } else {
        conditions.push(eq(workerCvs.status, filters.status as any));
      }
    }

    // Nationality filter for all 6 approved countries
    if (filters?.nationality && filters.nationality !== "all") {
      const canonical = canonicalizeNationality(filters.nationality);
      if (canonical === "philippines") {
        conditions.push(
          or(
            ilike(workerCvs.nationality, "%phil%"),
            ilike(workerCvs.nationality, "%فلبين%"),
            eq(workerCvs.nationality, "ph")
          )
        );
      } else if (canonical === "indonesia") {
        conditions.push(
          or(
            ilike(workerCvs.nationality, "%indo%"),
            ilike(workerCvs.nationality, "%ندونيس%"),
            eq(workerCvs.nationality, "id")
          )
        );
      } else if (canonical === "srilanka") {
        conditions.push(
          or(
            ilike(workerCvs.nationality, "%sri%"),
            ilike(workerCvs.nationality, "%lanka%"),
            ilike(workerCvs.nationality, "%سيرلانك%"),
            ilike(workerCvs.nationality, "%سريلانك%"),
            eq(workerCvs.nationality, "lk")
          )
        );
      } else if (canonical === "ethiopia") {
        conditions.push(
          or(
            ilike(workerCvs.nationality, "%eth%"),
            ilike(workerCvs.nationality, "%ثيوبي%"),
            eq(workerCvs.nationality, "et")
          )
        );
      } else if (canonical === "kenya") {
        conditions.push(
          or(
            ilike(workerCvs.nationality, "%ken%"),
            ilike(workerCvs.nationality, "%كيني%"),
            eq(workerCvs.nationality, "ke")
          )
        );
      } else if (canonical === "uganda") {
        conditions.push(
          or(
            ilike(workerCvs.nationality, "%uga%"),
            ilike(workerCvs.nationality, "%وغند%"),
            eq(workerCvs.nationality, "ug")
          )
        );
      } else if (canonical === "sudan") {
        conditions.push(
          or(
            ilike(workerCvs.nationality, "%suda%"),
            ilike(workerCvs.nationality, "%سودان%"),
            eq(workerCvs.nationality, "sd")
          )
        );
      } else {
        conditions.push(ilike(workerCvs.nationality, `%${filters.nationality}%`));
      }
    }

    // Religion filter
    if (filters?.religion && filters.religion !== "all") {
      conditions.push(eq(workerCvs.religion, filters.religion as any));
    }

    // Profession filter (Supports canonical IDs and Arabic descriptions)
    if (filters?.profession && filters.profession !== "all") {
      const canonical = canonicalizeProfession(filters.profession);
      if (canonical === "cook") {
        conditions.push(
          or(
            ilike(workerCvs.profession, "%طباخ%"),
            ilike(workerCvs.profession, "%cook%"),
            ilike(workerCvs.profession, "%chef%"),
            eq(workerCvs.skillCooking, true)
          )
        );
      } else if (canonical === "nanny") {
        conditions.push(
          or(
            ilike(workerCvs.profession, "%مرب%"),
            ilike(workerCvs.profession, "%أطفال%"),
            ilike(workerCvs.profession, "%اطفال%"),
            ilike(workerCvs.profession, "%nanny%"),
            ilike(workerCvs.profession, "%babysitter%"),
            eq(workerCvs.skillChildCare, true),
            eq(workerCvs.skillInfantsCare, true)
          )
        );
      } else if (canonical === "elderly_care") {
        conditions.push(
          or(
            ilike(workerCvs.profession, "%كبار%"),
            ilike(workerCvs.profession, "%مسن%"),
            ilike(workerCvs.profession, "%elder%"),
            ilike(workerCvs.profession, "%care%"),
            eq(workerCvs.skillElderlyCare, true)
          )
        );
      } else if (canonical === "domestic_worker") {
        conditions.push(
          or(
            ilike(workerCvs.profession, "%عامل%"),
            ilike(workerCvs.profession, "%منزل%"),
            ilike(workerCvs.profession, "%خادم%"),
            ilike(workerCvs.profession, "%نظاف%"),
            ilike(workerCvs.profession, "%تنظيف%"),
            ilike(workerCvs.profession, "%house%"),
            ilike(workerCvs.profession, "%maid%"),
            eq(workerCvs.skillCleaning, true)
          )
        );
      } else {
        conditions.push(ilike(workerCvs.profession, `%${filters.profession}%`));
      }
    }

    // Agency filter (Enforced for external agency users or optional filter for admin)
    if (effectiveAgencyId) {
      conditions.push(eq(workerCvs.agencyId, effectiveAgencyId));
    }

    // Marital Status filter
    if (filters?.maritalStatus && filters.maritalStatus !== "all") {
      conditions.push(eq(workerCvs.maritalStatus, filters.maritalStatus as any));
    }

    // Age Range filter
    if (filters?.ageRange && filters.ageRange !== "all") {
      if (filters.ageRange === "21-29") {
        conditions.push(and(sql`${workerCvs.age} >= 21`, sql`${workerCvs.age} <= 29`));
      } else if (filters.ageRange === "30-39") {
        conditions.push(and(sql`${workerCvs.age} >= 30`, sql`${workerCvs.age} <= 39`));
      } else if (filters.ageRange === "40+") {
        conditions.push(sql`${workerCvs.age} >= 40`);
      }
    }

    // Sorting
    let orderClauses: any[] = [desc(workerCvs.createdAt)];
    if (filters?.sortBy === "featured") {
      orderClauses = [desc(workerCvs.isFeatured), desc(workerCvs.createdAt)];
    } else if (filters?.sortBy === "price_asc") {
      orderClauses = [sql`${workerCvs.recruitmentPrice} ASC NULLS LAST`];
    } else if (filters?.sortBy === "price_desc") {
      orderClauses = [sql`${workerCvs.recruitmentPrice} DESC NULLS LAST`];
    } else if (filters?.sortBy === "age_asc") {
      orderClauses = [sql`${workerCvs.age} ASC NULLS LAST`];
    }

    // Pagination
    const page = Math.max(1, Number(filters?.page) || 1);
    const limit = filters?.limit ? Math.min(100, Math.max(1, Number(filters.limit))) : 50;
    const offset = (page - 1) * limit;

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Run parallel DB queries: paginated rows, total matching count, countries & live stats
    const [dbRows, countResult, allCountries, statsRows] = await Promise.all([
      db
        .select({
          worker: workerCvs,
          agencyNameAr: agencies.nameAr,
          agencyNameEn: agencies.nameEn,
        })
        .from(workerCvs)
        .leftJoin(agencies, eq(workerCvs.agencyId, agencies.id))
        .where(whereClause)
        .orderBy(...orderClauses)
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(workerCvs)
        .where(whereClause),
      db.select().from(recruitmentCountries).catch(() => []),
      db
        .select({
          total: sql<number>`count(*)`,
          published: sql<number>`count(*) filter (where ${workerCvs.status}::text in ('published', 'approved_ready'))`,
          pendingReview: sql<number>`count(*) filter (where ${workerCvs.status}::text = 'pending_admin_review')`,
          reserved: sql<number>`count(*) filter (where ${workerCvs.status}::text = 'reserved')`,
          contracted: sql<number>`count(*) filter (where ${workerCvs.status}::text = 'contracted')`,
        })
        .from(workerCvs)
        .where(effectiveAgencyId ? eq(workerCvs.agencyId, effectiveAgencyId) : undefined)
        .catch((err) => {
          console.error("Error fetching worker stats:", err);
          return [];
        }),
    ]);

    // Map DB rows to unified WorkerCV interface using shared nationality resolution
    let mappedWorkers: WorkerCV[] = dbRows.map(({ worker, agencyNameAr, agencyNameEn }) => {
      const natMeta = resolveNationality(worker.nationality || "");
      const natCode = natMeta.code;
      const nationalityAr = natMeta.nameAr;
      const nationalityEn = natMeta.nameEn;
      const flagEmoji = natMeta.flag;
      const flag = natMeta.flagPath;

      // Resolve dynamic pricing from country settings (/admin/countries)
      const countryMatch = allCountries.find(
        (c) => c.code.toLowerCase() === natCode.toLowerCase()
      );

      let effectiveRecruitmentPrice = Number(worker.recruitmentPrice) || 13500;
      let effectiveMonthlySalary = Number(worker.monthlySalary) || 1500;

      if (countryMatch) {
        const isMuslim = (worker.religion || "").toLowerCase() === "muslim";
        if (isMuslim && countryMatch.priceMuslim && countryMatch.priceMuslim > 0) {
          effectiveRecruitmentPrice = countryMatch.priceMuslim;
        } else if (!isMuslim && countryMatch.priceNonMuslim && countryMatch.priceNonMuslim > 0) {
          effectiveRecruitmentPrice = countryMatch.priceNonMuslim;
        } else if (countryMatch.defaultPrice && countryMatch.defaultPrice > 0) {
          effectiveRecruitmentPrice = countryMatch.defaultPrice;
        }

        if (countryMatch.defaultSalary && countryMatch.defaultSalary > 0) {
          effectiveMonthlySalary = countryMatch.defaultSalary;
        }
      }

      return {
        id: worker.id,
        referenceCode: worker.referenceCode,
        agencyId: worker.agencyId,
        agencyName: agencyNameAr || agencyNameEn || "وكالة معتمدة",
        fullNameAr: worker.fullNameAr || worker.fullNameEn,
        fullNameEn: worker.fullNameEn,
        passportNumber: worker.passportNumber,
        workerNationalId: worker.workerNationalId || undefined,
        dateOfBirth: worker.dateOfBirth || undefined,
        age: worker.age,
        nationality: worker.nationality,
        nationalityAr,
        nationalityEn,
        flag,
        flagEmoji,
        cityOfOriginAr: worker.cityOfOrigin || "غير محدد",
        cityOfOriginEn: worker.cityOfOrigin || "Not specified",
        gender: (worker.gender as "female" | "male") || "female",
        religion: (worker.religion as "muslim" | "non_muslim") || "non_muslim",
        maritalStatus: (worker.maritalStatus as "single" | "married" | "divorced" | "widowed") || "single",
        numberOfKids: worker.numberOfKids,
        heightCm: worker.heightCm || undefined,
        weightKg: worker.weightKg || undefined,
        educationLevelAr: worker.educationLevel || "ثانوية عامة",
        educationLevelEn: worker.educationLevel || "High School",
        profession: canonicalizeProfession(worker.profession),
        professionAr: worker.profession || "عاملة منزلية",
        professionEn: canonicalizeProfession(worker.profession) === "cook" ? "Cook" : canonicalizeProfession(worker.profession) === "nanny" ? "Nanny" : canonicalizeProfession(worker.profession) === "elderly_care" ? "Elderly Care" : "Domestic Worker",

        // Media items
        personalPhotoUrl: worker.personalPhotoUrl,
        standingPhotoUrl: worker.standingPhotoUrl || worker.personalPhotoUrl,
        passportPhotoUrl: worker.passportPhotoUrl || "",
        videoUrl: worker.videoUrl || undefined,
        arabicLevel: worker.arabicLevel as any,
        englishLevel: worker.englishLevel as any,

        // Skills
        skills: {
          childCare: worker.skillChildCare,
          elderlyCare: worker.skillElderlyCare,
          cooking: worker.skillCooking,
          desireToLearnCooking: worker.skillDesireToLearnCooking,
          cleaning: worker.skillCleaning,
          washingIroning: worker.skillWashingIroning,
          infantsCare: worker.skillInfantsCare,
          specialNeedsCare: worker.skillSpecialNeedsCare,
        },
        experienceType: (worker.workExperience && (worker.workExperience as any[]).length > 0) ? "has_gcc_exp" : "first_timer",
        experienceYears: (worker.workExperience && (worker.workExperience as any[]).length > 0) ? 2 : 0,
        workExperience: (worker.workExperience as any[]) || [],

        // Financials (Dynamically linked to countries)
        monthlySalary: effectiveMonthlySalary,
        recruitmentPrice: effectiveRecruitmentPrice,
        musanedDurationDays: "30 - 45 يوم",

        // Status
        status: (worker.status as any) || "published",
        isFeatured: worker.isFeatured,
        medicalFit: true,
        createdAt: worker.createdAt ? new Date(worker.createdAt).toISOString() : new Date().toISOString(),
      };
    });

    // In-memory experience filter fallback if requested
    if (filters?.experience && filters.experience !== "all") {
      mappedWorkers = mappedWorkers.filter((w) => w.experienceType === filters.experience);
    }

    const total = Number(countResult[0]?.count || 0);
    const statsRow = (statsRows as any[])?.[0] || {};
    const stats = {
      total: Number(statsRow.total || 0),
      published: Number(statsRow.published || 0),
      pendingReview: Number(statsRow.pendingReview || 0),
      reserved: Number(statsRow.reserved || 0),
      contracted: Number(statsRow.contracted || 0),
    };

    return {
      workers: mappedWorkers,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      stats,
    };
  } catch (error) {
    console.error("Error in getWorkersAction:", error);
    return {
      workers: [],
      total: 0,
      page: 1,
      limit: 50,
      totalPages: 1,
      stats: { total: 0, published: 0, pendingReview: 0, reserved: 0, contracted: 0 },
    };
  }
}

// ==========================================
// 2. Create Worker CV Action
// ==========================================
export interface CreateWorkerInput {
  agencyId?: string;
  fullNameAr: string;
  fullNameEn: string;
  passportNumber: string;
  workerNationalId?: string;
  dateOfBirth?: string;
  age: number;
  cityOfOrigin?: string;
  nationality: string;
  gender?: "female" | "male";
  religion: "muslim" | "non_muslim";
  maritalStatus: "single" | "married" | "divorced" | "widowed";
  numberOfKids?: number;
  heightCm?: number;
  weightKg?: number;
  educationLevel?: string;

  // Media (فقط صورة الوجه إلزامية)
  personalPhotoUrl: string;
  standingPhotoUrl?: string;
  passportPhotoUrl?: string;
  videoUrl?: string;

  // Languages
  arabicLevel: "none" | "basic" | "good" | "fluent";
  englishLevel: "none" | "basic" | "good" | "fluent";

  // Skills
  skillChildCare?: boolean;
  skillElderlyCare?: boolean;
  skillCooking?: boolean;
  skillDesireToLearnCooking?: boolean;
  skillCleaning?: boolean;
  skillWashingIroning?: boolean;
  skillInfantsCare?: boolean;
  skillSpecialNeedsCare?: boolean;

  // Work Experience
  workExperience?: Array<{
    country: string;
    position: string;
    durationYears: number;
    notes?: string;
  }>;

  // Admin / Pricing
  profession?: string;
  recruitmentPrice?: number;
  monthlySalary?: number;
  status?: string;
  adminNotes?: string;
  generatedCvPdfUrl?: string;
  rehireWorkerId?: string; // في حال إعادة استقدام وتفعيل سيرة لعاملة مستقدمة سابقاً
}

// ==========================================
// 2. Check Passport Duplicate Action (التحقق الفوري مع دعم إعادة الاستقدام الذكية)
// ==========================================
export async function checkPassportDuplicateAction(
  passportNumber: string,
  excludeWorkerId?: string
): Promise<{
  isDuplicate: boolean;
  canRehire?: boolean;
  isActiveContract?: boolean;
  message?: string;
  worker?: any;
  previousContractsCount?: number;
  lastContractNumber?: string | null;
}> {
  try {
    const cleanPassport = (passportNumber || "").trim().toUpperCase().replace(/[\s-]/g, "");
    if (!cleanPassport || cleanPassport.length < 3) {
      return { isDuplicate: false };
    }

    const whereConditions = [
      or(
        eq(sql`UPPER(REPLACE(REPLACE(${workerCvs.passportNumber}, ' ', ''), '-', ''))`, cleanPassport),
        eq(workerCvs.passportNumber, cleanPassport),
        ilike(workerCvs.passportNumber, cleanPassport)
      ),
    ];

    if (excludeWorkerId) {
      whereConditions.push(sql`${workerCvs.id} != ${excludeWorkerId}`);
    }

    const [existing] = await db
      .select({
        id: workerCvs.id,
        referenceCode: workerCvs.referenceCode,
        agencyId: workerCvs.agencyId,
        fullNameAr: workerCvs.fullNameAr,
        fullNameEn: workerCvs.fullNameEn,
        nationality: workerCvs.nationality,
        status: workerCvs.status,
        dateOfBirth: workerCvs.dateOfBirth,
        age: workerCvs.age,
        passportNumber: workerCvs.passportNumber,
        workerNationalId: workerCvs.workerNationalId,
        cityOfOrigin: workerCvs.cityOfOrigin,
        gender: workerCvs.gender,
        religion: workerCvs.religion,
        maritalStatus: workerCvs.maritalStatus,
        numberOfKids: workerCvs.numberOfKids,
        heightCm: workerCvs.heightCm,
        weightKg: workerCvs.weightKg,
        educationLevel: workerCvs.educationLevel,
        personalPhotoUrl: workerCvs.personalPhotoUrl,
        standingPhotoUrl: workerCvs.standingPhotoUrl,
        passportPhotoUrl: workerCvs.passportPhotoUrl,
        videoUrl: workerCvs.videoUrl,
        arabicLevel: workerCvs.arabicLevel,
        englishLevel: workerCvs.englishLevel,
        skillChildCare: workerCvs.skillChildCare,
        skillElderlyCare: workerCvs.skillElderlyCare,
        skillCooking: workerCvs.skillCooking,
        skillDesireToLearnCooking: workerCvs.skillDesireToLearnCooking,
        skillCleaning: workerCvs.skillCleaning,
        skillWashingIroning: workerCvs.skillWashingIroning,
        skillInfantsCare: workerCvs.skillInfantsCare,
        skillSpecialNeedsCare: workerCvs.skillSpecialNeedsCare,
        workExperience: workerCvs.workExperience,
        profession: workerCvs.profession,
        recruitmentPrice: workerCvs.recruitmentPrice,
        monthlySalary: workerCvs.monthlySalary,
        adminNotes: workerCvs.adminNotes,
      })
      .from(workerCvs)
      .where(and(...whereConditions))
      .limit(1);

    if (existing) {
      const name = existing.fullNameAr || existing.fullNameEn;

      // Check linked contracts in recruitmentContracts
      const contracts = await db
        .select({
          id: recruitmentContracts.id,
          musanedContractNumber: recruitmentContracts.musanedContractNumber,
          isArchived: recruitmentContracts.isArchived,
          contractDate: recruitmentContracts.contractDate,
          arrivalDate: recruitmentContracts.arrivalDate,
        })
        .from(recruitmentContracts)
        .where(eq(recruitmentContracts.workerCvId, existing.id));

      const hasActiveContract = contracts.some((c) => !c.isArchived);
      const isReserved = existing.status === "reserved";

      // 1. Worker is currently on an active contract or reserved for a client
      if (hasActiveContract || isReserved) {
        const activeContract = contracts.find((c) => !c.isArchived);
        const contractNum = activeContract?.musanedContractNumber || "ساري";
        return {
          isDuplicate: true,
          canRehire: false,
          isActiveContract: true,
          message: `العاملة "${name}" على رأس العمل حالياً بموجب عقد ساري رقم [${contractNum}] أو محجوزة لعميل. لا يمكن استقدامها حتى إنهاء وأرشفة العقد الحالي.`,
          worker: existing,
          previousContractsCount: contracts.length,
          lastContractNumber: activeContract?.musanedContractNumber || null,
        };
      }

      // 2. Truly a previously recruited worker returning home:
      // Must have at least one previous contract that completed/archived OR worker status is explicitly 'archived'
      const isTrulyPreviouslyRecruited = contracts.length > 0 && !hasActiveContract;
      const isArchivedWorker = existing.status === "archived";

      if (isTrulyPreviouslyRecruited || isArchivedWorker) {
        return {
          isDuplicate: true,
          canRehire: true,
          isActiveContract: false,
          message: `تم التعرف على العاملة "${name}" (مستقدمة سابقاً في النظام وانتهى عقدها). يمكنك إعادة تفعيل سيرتها وترقيتها لخبرة سابقة في السعودية (Ex-KSA) أو استقدامها بالاسم.`,
          worker: existing,
          previousContractsCount: contracts.length,
          lastContractNumber: contracts[0]?.musanedContractNumber || null,
        };
      }

      // 3. Otherwise: Worker is an existing candidate already in the system (e.g. published, draft, pending review, approved ready)
      // She was NEVER contracted before! She is currently listed in the database!
      // This is a direct DUPLICATE and MUST BE BLOCKED!
      let statusLabel = "متاحة للعرض والطلب";
      if (existing.status === "pending_admin_review") statusLabel = "تحت المراجعة والتدقيق";
      else if (existing.status === "draft") statusLabel = "مسودة غير منشورة";
      else if (existing.status === "approved_ready") statusLabel = "معتمدة وجاهزة للتعاقد";
      else if (existing.status === "rejected") statusLabel = "مرفوضة مسبقاً";

      return {
        isDuplicate: true,
        canRehire: false,
        isActiveContract: false,
        message: `رقم جواز السفر (${cleanPassport}) مسجل مسبقاً في النظام باسم العاملة "${name}" بالرمز المرجعي [${existing.referenceCode}] وحالتها حالياً (${statusLabel}). يمنع منعاً باتاً تكرار السير الذاتية لنفس الجواز.`,
        worker: existing,
        previousContractsCount: 0,
        lastContractNumber: null,
      };
    }

    return { isDuplicate: false };
  } catch (error) {
    console.error("Error checking passport duplicate:", error);
    return { isDuplicate: false };
  }
}

export async function createWorkerCvAction(input: CreateWorkerInput): Promise<{
  success: boolean;
  workerId?: string;
  referenceCode?: string;
  error?: string;
}> {
  try {
    const user = await getCurrentSession();
    const agenciesList = await ensureDefaultAgencies();

    // Clean and normalize passport number (المرجع الأساسي والفريد لمنع التكرار)
    const cleanPassport = (input.passportNumber || "").trim().toUpperCase().replace(/[\s-]/g, "");
    if (!cleanPassport) {
      return { success: false, error: "رقم جواز السفر إلزامي ومطلوب لإنشاء السيرة الذاتية" };
    }

    // Determine initial status based on user role:
    // Admin & Employee => Published directly ("متاح للعرض دغري")
    // External Agency => Under review ("تحت المراجعة / بانتظار الاعتماد")
    let initialStatus: any = "pending_admin_review";
    if (user?.role === "admin" || user?.role === "employee") {
      initialStatus = input.status || "published";
    }

    // Assign agency: if agency user, strictly lock to their agency
    let targetAgencyId = input.agencyId;
    if (user?.role === "external_agency") {
      if (!user.agencyId) {
        return { success: false, error: "حسابك غير مرتبط بوكالة استقدام معتمدة" };
      }
      targetAgencyId = user.agencyId;
    } else if (!targetAgencyId || targetAgencyId === "") {
      const matchAgency = agenciesList.find((a) =>
        input.nationality.toLowerCase().includes(a.countryCode.toLowerCase())
      ) || agenciesList[0];
      targetAgencyId = matchAgency?.id;
    }

    if (!targetAgencyId) {
      return { success: false, error: "تعذر تعيين مكتب التعاقد الخارجي" };
    }

    // Parse and sanitize numeric integer fields safely
    let safeHeightCm: number | null = null;
    if (input.heightCm !== undefined && input.heightCm !== null && String(input.heightCm).trim() !== "") {
      const parsedH = parseFloat(String(input.heightCm));
      if (!isNaN(parsedH) && parsedH > 0) {
        safeHeightCm = parsedH < 10 ? Math.round(parsedH * 30.48) : Math.round(parsedH);
      }
    }

    let safeWeightKg: number | null = null;
    if (input.weightKg !== undefined && input.weightKg !== null && String(input.weightKg).trim() !== "") {
      const parsedW = parseFloat(String(input.weightKg));
      if (!isNaN(parsedW) && parsedW > 0) {
        safeWeightKg = Math.round(parsedW);
      }
    }

    const verifiedUserId = user?.id ? await ensureUserExistsInDb(user) : null;

    // ==========================================
    // مسار إعادة الاستقدام لعاملة مستقدمة سابقاً (Re-hire Mode)
    // ==========================================
    if (input.rehireWorkerId) {
      const [existingForRehire] = await db
        .select()
        .from(workerCvs)
        .where(eq(workerCvs.id, input.rehireWorkerId))
        .limit(1);

      if (!existingForRehire) {
        return { success: false, error: "تعذر العثور على سجل العاملة المطلوب إعادة استقدامها" };
      }

      // Check if passport changed and if new passport belongs to someone else
      if (cleanPassport !== existingForRehire.passportNumber) {
        const [conflict] = await db
          .select({ id: workerCvs.id })
          .from(workerCvs)
          .where(and(eq(workerCvs.passportNumber, cleanPassport), sql`${workerCvs.id} != ${input.rehireWorkerId}`))
          .limit(1);

        if (conflict) {
          return { success: false, error: `رقم الجواز الجديد (${cleanPassport}) مستخدم بالفعل لعاملة أخرى في النظام` };
        }
      }

      // Auto-enrich work experience with Saudi Arabia (Ex-KSA)
      let enrichedExp: any[] = Array.isArray(input.workExperience) ? input.workExperience : [];
      const hasKsaExp = enrichedExp.some((e) => 
        e.country?.includes("السعودية") || e.country?.toLowerCase()?.includes("saudi") || e.country?.toLowerCase()?.includes("ksa")
      );
      if (!hasKsaExp) {
        enrichedExp = [
          {
            country: "المملكة العربية السعودية",
            position: "عاملة منزلية ورعاية منزلية",
            durationYears: 2,
            notes: "عقد استقدام سابق منتهي بنجاح (Ex-KSA)",
          },
          ...enrichedExp,
        ];
      }

      await db
        .update(workerCvs)
        .set({
          agencyId: targetAgencyId,
          status: initialStatus,
          fullNameAr: input.fullNameAr || input.fullNameEn,
          fullNameEn: input.fullNameEn,
          passportNumber: cleanPassport,
          workerNationalId: input.workerNationalId || null,
          dateOfBirth: input.dateOfBirth || null,
          age: Math.round(Number(input.age) || 25),
          cityOfOrigin: input.cityOfOrigin || null,
          nationality: input.nationality,
          gender: input.gender || "female",
          religion: input.religion,
          maritalStatus: input.maritalStatus,
          numberOfKids: Math.round(Number(input.numberOfKids || 0)),
          heightCm: safeHeightCm,
          weightKg: safeWeightKg,
          educationLevel: input.educationLevel || "ثانوية عامة",
          personalPhotoUrl: input.personalPhotoUrl,
          standingPhotoUrl: input.standingPhotoUrl || input.personalPhotoUrl,
          passportPhotoUrl: input.passportPhotoUrl || null,
          videoUrl: input.videoUrl || null,
          arabicLevel: input.arabicLevel,
          englishLevel: input.englishLevel,
          skillChildCare: !!input.skillChildCare,
          skillElderlyCare: !!input.skillElderlyCare,
          skillCooking: !!input.skillCooking,
          skillDesireToLearnCooking: input.skillDesireToLearnCooking !== false,
          skillCleaning: input.skillCleaning !== false,
          skillWashingIroning: input.skillWashingIroning !== false,
          skillInfantsCare: !!input.skillInfantsCare,
          skillSpecialNeedsCare: !!input.skillSpecialNeedsCare,
          workExperience: enrichedExp,
          profession: input.profession || "عاملة منزلية (خبرة سابقة في السعودية)",
          recruitmentPrice: input.recruitmentPrice ? String(input.recruitmentPrice) : "13500.00",
          monthlySalary: input.monthlySalary ? String(input.monthlySalary) : "1500.00",
          adminNotes: input.adminNotes ? `${input.adminNotes} | إعادة استقدام` : "إعادة استقدام وترقية (Ex-KSA)",
          generatedCvPdfUrl: input.generatedCvPdfUrl || existingForRehire.generatedCvPdfUrl,
          reviewedByUserId: initialStatus === "published" ? verifiedUserId : null,
          reviewedAt: initialStatus === "published" ? new Date() : null,
          publishedAt: initialStatus === "published" ? new Date() : existingForRehire.publishedAt,
          updatedAt: new Date(),
        })
        .where(eq(workerCvs.id, input.rehireWorkerId));

      revalidatePath("/admin/workers");
      revalidatePath("/workers");
      revalidatePath("/admin/operations");

      return {
        success: true,
        workerId: existingForRehire.id,
        referenceCode: existingForRehire.referenceCode,
      };
    }

    // Pre-check for duplicate passport in database (منع التكرار قطعياً بناءً على رقم الجواز)
    const [existingCv] = await db
      .select({
        id: workerCvs.id,
        referenceCode: workerCvs.referenceCode,
        fullNameAr: workerCvs.fullNameAr,
        fullNameEn: workerCvs.fullNameEn,
        nationality: workerCvs.nationality,
        status: workerCvs.status,
      })
      .from(workerCvs)
      .where(
        or(
          eq(sql`UPPER(REPLACE(REPLACE(${workerCvs.passportNumber}, ' ', ''), '-', ''))`, cleanPassport),
          eq(workerCvs.passportNumber, cleanPassport),
          ilike(workerCvs.passportNumber, cleanPassport)
        )
      )
      .limit(1);

    if (existingCv) {
      const workerName = existingCv.fullNameAr || existingCv.fullNameEn || "غير محدد";
      return {
        success: false,
        error: `رقم جواز السفر (${cleanPassport}) مسجل مسبقاً في النظام باسم العاملة (${workerName}) برقم مرجعي [${existingCv.referenceCode}]. يمنع منعاً باتاً تكرار السير الذاتية لنفس الجواز. يمكنك استخدام خيار "إعادة الاستقدام" لتحديث ملفها.`,
      };
    }

    // Generate unique reference code e.g. KFR-PH-8291
    const natCode = input.nationality.slice(0, 2).toUpperCase();
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const referenceCode = `KFR-${natCode}-${randNum}`;

    const [inserted] = await db
      .insert(workerCvs)
      .values({
        agencyId: targetAgencyId,
        uploadedByUserId: verifiedUserId,
        referenceCode,
        status: initialStatus,
        fullNameAr: input.fullNameAr || input.fullNameEn,
        fullNameEn: input.fullNameEn,
        passportNumber: cleanPassport,
        workerNationalId: input.workerNationalId || null,
        dateOfBirth: input.dateOfBirth || null,
        age: Math.round(Number(input.age) || 25),
        cityOfOrigin: input.cityOfOrigin || null,
        nationality: input.nationality,
        gender: input.gender || "female",
        religion: input.religion,
        maritalStatus: input.maritalStatus,
        numberOfKids: Math.round(Number(input.numberOfKids || 0)),
        heightCm: safeHeightCm,
        weightKg: safeWeightKg,
        educationLevel: input.educationLevel || "ثانوية عامة",

        // Media (فقط صورة الوجه إلزامية)
        personalPhotoUrl: input.personalPhotoUrl,
        standingPhotoUrl: input.standingPhotoUrl || input.personalPhotoUrl,
        passportPhotoUrl: input.passportPhotoUrl || null,
        videoUrl: input.videoUrl || null,

        // Languages
        arabicLevel: input.arabicLevel,
        englishLevel: input.englishLevel,

        // Skills
        skillChildCare: !!input.skillChildCare,
        skillElderlyCare: !!input.skillElderlyCare,
        skillCooking: !!input.skillCooking,
        skillDesireToLearnCooking: input.skillDesireToLearnCooking !== false,
        skillCleaning: input.skillCleaning !== false,
        skillWashingIroning: input.skillWashingIroning !== false,
        skillInfantsCare: !!input.skillInfantsCare,
        skillSpecialNeedsCare: !!input.skillSpecialNeedsCare,

        // Work Experience
        workExperience: input.workExperience || [],

        // Operational
        profession: input.profession || "عاملة منزلية",
        recruitmentPrice: input.recruitmentPrice ? String(input.recruitmentPrice) : "13500.00",
        monthlySalary: input.monthlySalary ? String(input.monthlySalary) : "1500.00",
        adminNotes: input.adminNotes || null,
        generatedCvPdfUrl: input.generatedCvPdfUrl || null,
        reviewedByUserId: initialStatus === "published" ? verifiedUserId : null,
        reviewedAt: initialStatus === "published" ? new Date() : null,
        publishedAt: initialStatus === "published" ? new Date() : null,
      })
      .returning({ id: workerCvs.id, referenceCode: workerCvs.referenceCode });

    revalidatePath("/admin/workers");
    revalidatePath("/workers");

    return {
      success: true,
      workerId: inserted.id,
      referenceCode: inserted.referenceCode,
    };
  } catch (error: any) {
    console.error("Failed to create worker CV:", error);
    const errCode = error?.code || error?.cause?.code;
    const errMsg = String(error?.message || "");

    if (
      errCode === "23505" || 
      errMsg.includes("worker_cvs_passport_number_unique") || 
      errMsg.includes("duplicate key value violates unique constraint")
    ) {
      return { 
        success: false, 
        error: "رقم جواز السفر مسجل مسبقاً في النظام. يمنع منعاً باتاً تكرار السير الذاتية لنفس الجواز." 
      };
    }

    if (errCode === "23503" || errMsg.includes("violates foreign key constraint")) {
      return { success: false, error: "خطأ في ربط السجل: السجل المرتبط غير متوفر في قاعدة البيانات" };
    }

    return { success: false, error: error?.message || "حدث خطأ أثناء حفظ السيرة الذاتية" };
  }
}

// ==========================================
// 3. Update Worker Status Action
// ==========================================
export async function updateWorkerCvStatusAction(
  workerId: string,
  newStatus: "draft" | "pending_admin_review" | "approved_ready" | "published" | "reserved" | "contracted" | "archived" | "rejected"
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getCurrentSession();
    if (!user || (user.role !== "admin" && user.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتغيير حالة السيرة الذاتية" };
    }

    const verifiedUserId = user?.id ? await ensureUserExistsInDb(user) : null;

    await db
      .update(workerCvs)
      .set({
        status: newStatus,
        reviewedByUserId: (newStatus === "published" || newStatus === "approved_ready") ? verifiedUserId : undefined,
        reviewedAt: (newStatus === "published" || newStatus === "approved_ready") ? new Date() : undefined,
        publishedAt: newStatus === "published" ? new Date() : undefined,
        updatedAt: new Date(),
      })
      .where(eq(workerCvs.id, workerId));

    revalidatePath("/admin/workers");
    revalidatePath("/workers");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update status:", error);
    return { success: false, error: error?.message || "فشل تحديث الحالة" };
  }
}

// ==========================================
// 4. Delete Worker CV Action
// ==========================================
export async function deleteWorkerCvAction(workerId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getCurrentSession();
    if (!user || user.role !== "admin") {
      return { success: false, error: "حذف السيرة الذاتية مقتصر على مدير النظام فقط." };
    }

    // 1. Check if linked to an active recruitment contract (Musaned Contract)
    const linkedContract = await db
      .select({ id: recruitmentContracts.id, serialNumber: recruitmentContracts.serialNumber })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.workerCvId, workerId))
      .limit(1);

    if (linkedContract.length > 0) {
      return {
        success: false,
        error: `لا يمكن حذف هذه السيرة الذاتية لوجود عقد استقدام رسمي مرتبط بها (معاملة رقم ${linkedContract[0].serialNumber}). يرجى أرشفة العقد أولاً أو تعديل حالة السيرة إلى غير متاحة.`,
      };
    }

    // 2. Cascade delete any associated booking requests for this worker
    await db.delete(bookingRequests).where(eq(bookingRequests.workerCvId, workerId));

    // 3. Delete the worker CV
    await db.delete(workerCvs).where(eq(workerCvs.id, workerId));

    revalidatePath("/admin/workers");
    revalidatePath("/admin/bookings");
    revalidatePath("/workers");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete worker:", error);
    const rawMsg = String(error?.message || "");
    if (rawMsg.includes("foreign key") || rawMsg.includes("violates foreign key constraint")) {
      return {
        success: false,
        error: "تعذر حذف السيرة الذاتية نظراً لوجود طلبات حجز أو عقود مرتبطة بها في قاعدة البيانات.",
      };
    }
    return { success: false, error: "حدث خطأ غير متوقع أثناء محاولة حذف السيرة الذاتية، يرجى المحاولة مرة أخرى." };
  }
}

// ==========================================
// Helper: Seed Initial Workers if DB is fresh
// ==========================================
async function seedInitialWorkers(agencyList: { id: string; countryCode: string }[]) {
  try {
    const phAgency = agencyList.find((a) => a.countryCode === "PH")?.id || agencyList[0].id;
    const etAgency = agencyList.find((a) => a.countryCode === "ET")?.id || agencyList[0].id;
    const keAgency = agencyList.find((a) => a.countryCode === "KE")?.id || agencyList[0].id;
    const ugAgency = agencyList.find((a) => a.countryCode === "UG")?.id || agencyList[0].id;

    const initialWorkers = [
      {
        agencyId: phAgency,
        referenceCode: "KFR-PH-7185",
        status: "published" as const,
        fullNameAr: "ماريا سانتوس ديل كروز",
        fullNameEn: "Maria Santos Del Cruz",
        passportNumber: "P9824151B",
        workerNationalId: "1098234123",
        dateOfBirth: "1996-05-14",
        age: 28,
        cityOfOrigin: "مانيلا",
        nationality: "philippines",
        gender: "female",
        religion: "non_muslim" as const,
        maritalStatus: "single" as const,
        numberOfKids: 0,
        heightCm: 158,
        weightKg: 52,
        educationLevel: "دبلوم تمريض ورعاية منزلية",
        personalPhotoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
        standingPhotoUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&q=80",
        passportPhotoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        arabicLevel: "basic" as const,
        englishLevel: "fluent" as const,
        skillChildCare: true,
        skillElderlyCare: false,
        skillCooking: true,
        skillDesireToLearnCooking: true,
        skillCleaning: true,
        skillWashingIroning: true,
        skillInfantsCare: true,
        skillSpecialNeedsCare: false,
        workExperience: [
          {
            country: "السعودية - الرياض",
            position: "عاملة منزلية ورعاية أطفال",
            durationYears: 3,
            notes: "خبرة ممتازة في رعاية الأطفال والطبخ الخفيف",
          },
        ],
        profession: "عاملة منزلية ورعاية أطفال",
        recruitmentPrice: "14490.00",
        monthlySalary: "1500.00",
        isFeatured: true,
      },
      {
        agencyId: etAgency,
        referenceCode: "KFR-ET-4091",
        status: "published" as const,
        fullNameAr: "أليمو ديميسي كيداني",
        fullNameEn: "Alemu Demisse Kedane",
        passportNumber: "EP4491023",
        workerNationalId: "1098441290",
        dateOfBirth: "1998-09-20",
        age: 26,
        cityOfOrigin: "أديس أبابا",
        nationality: "ethiopia",
        gender: "female",
        religion: "muslim" as const,
        maritalStatus: "single" as const,
        numberOfKids: 0,
        heightCm: 162,
        weightKg: 55,
        educationLevel: "ثانوية عامة",
        personalPhotoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
        standingPhotoUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
        passportPhotoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        arabicLevel: "good" as const,
        englishLevel: "basic" as const,
        skillChildCare: true,
        skillElderlyCare: true,
        skillCooking: true,
        skillDesireToLearnCooking: true,
        skillCleaning: true,
        skillWashingIroning: true,
        skillInfantsCare: false,
        skillSpecialNeedsCare: false,
        workExperience: [
          {
            country: "الإمارات - دبي",
            position: "تدبير منزلي ورعاية مسنين",
            durationYears: 2,
            notes: "تجيد الأعمال المنزلية والتنظيف العميق",
          },
        ],
        profession: "عاملة منزلية",
        recruitmentPrice: "6800.00",
        monthlySalary: "1000.00",
        isFeatured: false,
      },
      {
        agencyId: keAgency,
        referenceCode: "KFR-KE-8210",
        status: "pending_admin_review" as const,
        fullNameAr: "فايث وانييكي موانغي",
        fullNameEn: "Faith Wanjiku Mwangi",
        passportNumber: "AK8912041",
        workerNationalId: "1098552199",
        dateOfBirth: "1994-03-11",
        age: 30,
        cityOfOrigin: "نيروبي",
        nationality: "kenya",
        gender: "female",
        religion: "non_muslim" as const,
        maritalStatus: "married" as const,
        numberOfKids: 2,
        heightCm: 165,
        weightKg: 60,
        educationLevel: "دبلوم فندقة وضيافة",
        personalPhotoUrl: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=600&q=80",
        standingPhotoUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
        passportPhotoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
        arabicLevel: "basic" as const,
        englishLevel: "fluent" as const,
        skillChildCare: true,
        skillElderlyCare: false,
        skillCooking: true,
        skillDesireToLearnCooking: true,
        skillCleaning: true,
        skillWashingIroning: true,
        skillInfantsCare: true,
        skillSpecialNeedsCare: false,
        workExperience: [],
        profession: "طباخة وعاملة منزلية",
        recruitmentPrice: "8500.00",
        monthlySalary: "1100.00",
        isFeatured: false,
      },
      {
        agencyId: ugAgency,
        referenceCode: "KFR-UG-3105",
        status: "reserved" as const,
        fullNameAr: "ريبيكا ناموسوكا كافوما",
        fullNameEn: "Rebecca Namusoke Kavuma",
        passportNumber: "UG9910248",
        workerNationalId: "1098663188",
        dateOfBirth: "1997-11-25",
        age: 27,
        cityOfOrigin: "كمبالا",
        nationality: "uganda",
        gender: "female",
        religion: "muslim" as const,
        maritalStatus: "single" as const,
        numberOfKids: 0,
        heightCm: 160,
        weightKg: 58,
        educationLevel: "ثانوية عامة",
        personalPhotoUrl: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=600&q=80",
        standingPhotoUrl: "https://images.unsplash.com/photo-1589156288859-f0cb0d82b065?auto=format&fit=crop&w=800&q=80",
        passportPhotoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
        arabicLevel: "none" as const,
        englishLevel: "good" as const,
        skillChildCare: true,
        skillElderlyCare: true,
        skillCooking: false,
        skillDesireToLearnCooking: true,
        skillCleaning: true,
        skillWashingIroning: true,
        skillInfantsCare: false,
        skillSpecialNeedsCare: false,
        workExperience: [],
        profession: "عاملة منزلية",
        recruitmentPrice: "7200.00",
        monthlySalary: "1000.00",
        isFeatured: false,
      },
    ];

    await db.insert(workerCvs).values(initialWorkers);
  } catch (err) {
    console.error("Failed to seed initial workers:", err);
  }
}

async function seedMissingCountryWorkers(
  agencyList: { id: string; countryCode: string }[],
  needIndonesia: boolean,
  needSriLanka: boolean
) {
  try {
    const toInsert: any[] = [];
    const idAgency = agencyList.find((a) => a.countryCode === "ID")?.id || agencyList[0].id;
    const lkAgency = agencyList.find((a) => a.countryCode === "LK")?.id || agencyList[0].id;

    if (needIndonesia) {
      toInsert.push({
        agencyId: idAgency,
        referenceCode: "KFR-ID-5102",
        status: "published" as const,
        fullNameAr: "سيتي أمينة سوكارنو",
        fullNameEn: "Siti Aminah Soekarno",
        passportNumber: "B8921445A",
        workerNationalId: "1098771122",
        dateOfBirth: "1995-07-19",
        age: 29,
        cityOfOrigin: "جاكرتا",
        nationality: "indonesia",
        gender: "female",
        religion: "muslim" as const,
        maritalStatus: "married" as const,
        numberOfKids: 1,
        heightCm: 156,
        weightKg: 53,
        educationLevel: "دبلوم تدبير منزلي وطبخ آسيوي",
        personalPhotoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
        standingPhotoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
        passportPhotoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        arabicLevel: "good" as const,
        englishLevel: "basic" as const,
        skillChildCare: true,
        skillElderlyCare: true,
        skillCooking: true,
        skillDesireToLearnCooking: true,
        skillCleaning: true,
        skillWashingIroning: true,
        skillInfantsCare: true,
        skillSpecialNeedsCare: false,
        workExperience: [
          {
            country: "السعودية - جدة",
            position: "طباخة وعاملة منزلية",
            durationYears: 4,
            notes: "تجيد الطبخ السعودي والكبسات وتدبير المنزل",
          },
        ],
        profession: "طباخة وعاملة منزلية",
        recruitmentPrice: "15500.00",
        monthlySalary: "1600.00",
        isFeatured: true,
      });
    }

    if (needSriLanka) {
      toInsert.push({
        agencyId: lkAgency,
        referenceCode: "KFR-LK-6021",
        status: "published" as const,
        fullNameAr: "نيلوكا دي سيلفا بيريرا",
        fullNameEn: "Niluka De Silva Perera",
        passportNumber: "N7710294C",
        workerNationalId: "1098882233",
        dateOfBirth: "1997-04-12",
        age: 27,
        cityOfOrigin: "كولومبو",
        nationality: "srilanka",
        gender: "female",
        religion: "non_muslim" as const,
        maritalStatus: "single" as const,
        numberOfKids: 0,
        heightCm: 159,
        weightKg: 54,
        educationLevel: "ثانوية عامة ودبلوم رعاية أطفال",
        personalPhotoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
        standingPhotoUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&q=80",
        passportPhotoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        arabicLevel: "basic" as const,
        englishLevel: "fluent" as const,
        skillChildCare: true,
        skillElderlyCare: false,
        skillCooking: true,
        skillDesireToLearnCooking: true,
        skillCleaning: true,
        skillWashingIroning: true,
        skillInfantsCare: true,
        skillSpecialNeedsCare: false,
        workExperience: [
          {
            country: "الكويت - حولي",
            position: "رعاية أطفال وتدبير منزلي",
            durationYears: 2,
            notes: "ممتازة في التعامل مع الأطفال واللغة الإنجليزية",
          },
        ],
        profession: "عاملة منزلية ورعاية أطفال",
        recruitmentPrice: "12500.00",
        monthlySalary: "1300.00",
        isFeatured: false,
      });
    }

    if (toInsert.length > 0) {
      await db.insert(workerCvs).values(toInsert);
    }
  } catch (err) {
    console.error("Failed to seed missing country workers:", err);
  }
}

// ==========================================
// 5. Get Single Worker by ID or Reference Code (DB)
// ==========================================
export async function getWorkerByIdAction(idOrRef: string): Promise<WorkerCV | null> {
  try {
    await ensureDefaultAgencies();

    const [dbRow, allCountries] = await Promise.all([
      db
        .select({
          worker: workerCvs,
          agencyNameAr: agencies.nameAr,
          agencyNameEn: agencies.nameEn,
        })
        .from(workerCvs)
        .leftJoin(agencies, eq(workerCvs.agencyId, agencies.id))
        .where(or(eq(workerCvs.id, idOrRef), eq(workerCvs.referenceCode, idOrRef)))
        .limit(1),
      db.select().from(recruitmentCountries).catch(() => []),
    ]);

    if (dbRow.length > 0) {
      const { worker, agencyNameAr, agencyNameEn } = dbRow[0];
      const natMeta = resolveNationality(worker.nationality || "");
      const natCode = natMeta.code;
      const nationalityAr = natMeta.nameAr;
      const nationalityEn = natMeta.nameEn;
      const flagEmoji = natMeta.flag;
      const flag = natMeta.flagPath;

      // Resolve dynamic pricing from country settings (/admin/countries)
      const countryMatch = allCountries.find(
        (c) => c.code.toLowerCase() === natCode.toLowerCase()
      );

      let effectiveRecruitmentPrice = Number(worker.recruitmentPrice) || 13500;
      let effectiveMonthlySalary = Number(worker.monthlySalary) || 1500;

      if (countryMatch) {
        const isMuslim = (worker.religion || "").toLowerCase() === "muslim";
        if (isMuslim && countryMatch.priceMuslim && countryMatch.priceMuslim > 0) {
          effectiveRecruitmentPrice = countryMatch.priceMuslim;
        } else if (!isMuslim && countryMatch.priceNonMuslim && countryMatch.priceNonMuslim > 0) {
          effectiveRecruitmentPrice = countryMatch.priceNonMuslim;
        } else if (countryMatch.defaultPrice && countryMatch.defaultPrice > 0) {
          effectiveRecruitmentPrice = countryMatch.defaultPrice;
        }

        if (countryMatch.defaultSalary && countryMatch.defaultSalary > 0) {
          effectiveMonthlySalary = countryMatch.defaultSalary;
        }
      }

      return {
          id: worker.id,
          referenceCode: worker.referenceCode,
          agencyId: worker.agencyId,
          agencyName: agencyNameAr || agencyNameEn || "وكالة معتمدة",
          fullNameAr: worker.fullNameAr || worker.fullNameEn,
          fullNameEn: worker.fullNameEn,
          passportNumber: worker.passportNumber,
          workerNationalId: worker.workerNationalId || undefined,
          dateOfBirth: worker.dateOfBirth || undefined,
          age: worker.age,
          nationality: worker.nationality,
          nationalityAr,
          nationalityEn,
          flag: `/flags/${natCode}.svg`,
          flagEmoji,
          cityOfOriginAr: worker.cityOfOrigin || "غير محدد",
          cityOfOriginEn: worker.cityOfOrigin || "Not specified",
          gender: (worker.gender as "female" | "male") || "female",
          religion: (worker.religion as any) || "muslim",
          maritalStatus: (worker.maritalStatus as any) || "single",
          numberOfKids: worker.numberOfKids || 0,
          heightCm: worker.heightCm ? Number(worker.heightCm) : undefined,
          weightKg: worker.weightKg ? Number(worker.weightKg) : undefined,
          educationLevelAr: worker.educationLevel || "ثانوية عامة",
          educationLevelEn: worker.educationLevel || "Secondary School",
          profession: canonicalizeProfession(worker.profession),
          professionAr: worker.profession || "عاملة منزلية",
          professionEn: canonicalizeProfession(worker.profession) === "cook" ? "Cook" : canonicalizeProfession(worker.profession) === "nanny" ? "Nanny" : canonicalizeProfession(worker.profession) === "elderly_care" ? "Elderly Care" : "Domestic Worker",
          personalPhotoUrl: worker.personalPhotoUrl || "/placeholder-avatar.png",
          standingPhotoUrl: worker.standingPhotoUrl || worker.personalPhotoUrl || "/placeholder-avatar.png",
          passportPhotoUrl: worker.passportPhotoUrl || "",
          videoUrl: worker.videoUrl || undefined,
          arabicLevel: worker.arabicLevel as any,
          englishLevel: worker.englishLevel as any,
          skills: {
            childCare: worker.skillChildCare,
            elderlyCare: worker.skillElderlyCare,
            cooking: worker.skillCooking,
            desireToLearnCooking: worker.skillDesireToLearnCooking,
            cleaning: worker.skillCleaning,
            washingIroning: worker.skillWashingIroning,
            infantsCare: worker.skillInfantsCare,
            specialNeedsCare: worker.skillSpecialNeedsCare,
          },
          experienceType: (worker.workExperience && (worker.workExperience as any[]).length > 0) ? "has_gcc_exp" : "first_timer",
          experienceYears: (worker.workExperience && (worker.workExperience as any[]).length > 0) ? 2 : 0,
          workExperience: (worker.workExperience as any[]) || [],
          monthlySalary: effectiveMonthlySalary,
          recruitmentPrice: effectiveRecruitmentPrice,
          musanedDurationDays: "30 - 45 يوم",
          status: (worker.status as any) || "published",
          isFeatured: worker.isFeatured,
          medicalFit: true,
          createdAt: worker.createdAt ? new Date(worker.createdAt).toISOString() : new Date().toISOString(),
        };
    }

    return null;
  } catch (err) {
    console.error("Error in getWorkerByIdAction:", err);
    return null;
  }
}

