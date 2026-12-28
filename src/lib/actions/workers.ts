"use server";

import { db } from "@/db";
import { workerCvs, agencies, recruitmentCountries, recruitmentContracts, bookingRequests, cvStatusEnum } from "@/db/schema";
import { eq, desc, and, or, ilike, sql, type SQL } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { WorkerCV, ReligionType, MaritalStatusType, LanguageLevel, WorkerStatus, WorkExperienceItem } from "@/types/worker";
import { getErrorMessage } from "@/lib/utils/error";
import { getCurrentSession } from "@/lib/auth/session";
import { resolveNationality, canonicalizeNationality } from "@/lib/utils/nationality";
import { canonicalizeProfession, OTHER_PROFESSIONS } from "@/lib/utils/profession";

import { canManageInternalModule, hasModuleCapability, type SessionUser } from "@/lib/auth/roles";
import { getWorkerAgencyOptions } from "@/lib/workers/agency-options";
import { BOOKABLE_WORKER_STATUS, isPublicWorker } from "@/lib/workers/visibility";
import { recordSystemAudit } from "@/lib/audit";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { mayAttachWorkerMedia } from "@/lib/security/worker-media";
import { getWorkerMediaId, safeWorkerPublicMediaUrl } from "@/lib/security/worker-media-access";
import { releaseExpiredReservationsQuery } from "@/lib/functional/booking-queries";
import { sanedCv, sanedCvs, sanedLinked } from "@/lib/saned/client";
import { filterWorkers, mapSanedCv } from "@/lib/saned/map";

function maskPassportServer(passportNumber: string | null | undefined): string {
  const clean = (passportNumber || "").trim();
  if (!clean || clean.length <= 4) return "******";
  return `${clean.slice(0, 2)}****${clean.slice(-2)}`;
}

// ==========================================
// Worker catalog filters
export interface WorkerFiltersInput {
  searchQuery?: string;
  status?: string;
  nationality?: string;
  profession?: string;
  gender?: string;
  religion?: string;
  agencyId?: string;
  experience?: string;
  maritalStatus?: string;
  ageRange?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

async function listWorkers(filters: WorkerFiltersInput | undefined, session: SessionUser | null): Promise<{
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
    await db.execute(releaseExpiredReservationsQuery()).catch(() => {});
    const isStaff = Boolean(session);
    const effectiveAgencyId = session?.role === "external_agency"
      ? session.agencyId
      : (isStaff && filters?.agencyId !== "all" ? filters?.agencyId : undefined);

    // Build SQL filtering conditions
    const conditions: (SQL | undefined)[] = [];

    // Search query (passportNumber search restricted strictly to authenticated staff/agencies)
    if (filters?.searchQuery?.trim()) {
      const q = `%${filters.searchQuery.trim().toLowerCase()}%`;
      const searchConds = [
        ilike(workerCvs.fullNameAr, q),
        ilike(workerCvs.fullNameEn, q),
        ilike(workerCvs.referenceCode, q),
        ilike(workerCvs.cityOfOrigin, q),
      ];
      if (isStaff) {
        searchConds.push(ilike(workerCvs.passportNumber, q));
      }
      conditions.push(or(...searchConds));
    }

    if (!isStaff) {
      conditions.push(eq(workerCvs.status, BOOKABLE_WORKER_STATUS));
    } else if (filters?.status && filters.status !== "all") {
      conditions.push(eq(workerCvs.status, filters.status as typeof workerCvs.status._.data));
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
      conditions.push(eq(workerCvs.religion, filters.religion as ReligionType));
    }

    if (filters?.gender === "female" || filters?.gender === "male") {
      conditions.push(eq(workerCvs.gender, filters.gender));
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
        const words = OTHER_PROFESSIONS.find((p) => p.id === canonical)?.nameAr.split(" / ")[0];
        conditions.push(ilike(workerCvs.profession, `%${words ?? filters.profession}%`));
      }
    }

    // Agency filter (Enforced for external agency users or optional filter for admin)
    if (effectiveAgencyId) {
      conditions.push(eq(workerCvs.agencyId, effectiveAgencyId));
    }

    // Marital Status filter
    if (filters?.maritalStatus && filters.maritalStatus !== "all") {
      conditions.push(eq(workerCvs.maritalStatus, filters.maritalStatus as MaritalStatusType));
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
    let orderClauses: SQL[] = [desc(workerCvs.createdAt)];
    if (filters?.sortBy === "featured") {
      orderClauses = [desc(workerCvs.isFeatured), desc(workerCvs.createdAt)];
    } else if (session?.role !== "external_agency" && filters?.sortBy === "price_asc") {
      orderClauses = [sql`${workerCvs.recruitmentPrice} ASC NULLS LAST`];
    } else if (session?.role !== "external_agency" && filters?.sortBy === "price_desc") {
      orderClauses = [sql`${workerCvs.recruitmentPrice} DESC NULLS LAST`];
    } else if (filters?.sortBy === "age_asc") {
      orderClauses = [sql`${workerCvs.age} ASC NULLS LAST`];
    }

    // Pagination
    const page = Math.max(1, Number(filters?.page) || 1);
    const limit = filters?.limit ? Math.min(100, Math.max(1, Number(filters.limit))) : 50;
    const offset = (page - 1) * limit;

    const filteredConditions = conditions.filter((c): c is SQL => Boolean(c));
    const whereClause = filteredConditions.length > 0 ? and(...filteredConditions) : undefined;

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
        .where(!isStaff ? eq(workerCvs.status, BOOKABLE_WORKER_STATUS) : effectiveAgencyId ? eq(workerCvs.agencyId, effectiveAgencyId) : undefined)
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

      let effectiveRecruitmentPrice = isStaff ? Number(worker.recruitmentPrice) || 13500 : 13500;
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
        passportNumber: isStaff ? worker.passportNumber : maskPassportServer(worker.passportNumber),
        workerNationalId: isStaff ? (worker.workerNationalId || undefined) : undefined,
        dateOfBirth: isStaff ? (worker.dateOfBirth || undefined) : undefined,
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

        // Media items (hide raw passport scan from public visitors)
        personalPhotoUrl: worker.personalPhotoUrl,
        standingPhotoUrl: safeWorkerPublicMediaUrl(worker.standingPhotoUrl) || safeWorkerPublicMediaUrl(worker.personalPhotoUrl),
        passportPhotoUrl: isStaff && getWorkerMediaId(worker.passportPhotoUrl) ? worker.passportPhotoUrl! : "",
        generatedCvPdfUrl: isStaff && getWorkerMediaId(worker.generatedCvPdfUrl) ? worker.generatedCvPdfUrl! : undefined,
        videoUrl: safeWorkerPublicMediaUrl(worker.videoUrl) || undefined,
        arabicLevel: worker.arabicLevel as LanguageLevel,
        englishLevel: worker.englishLevel as LanguageLevel,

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
        experienceType: (Array.isArray(worker.workExperience) && worker.workExperience.length > 0) ? "has_gcc_exp" : "first_timer",
        experienceYears: (Array.isArray(worker.workExperience) && worker.workExperience.length > 0) ? 2 : 0,
        workExperience: (Array.isArray(worker.workExperience) ? worker.workExperience : []) as WorkExperienceItem[],

        // Financials (Dynamically linked to countries; hidden for external_agency)
        monthlySalary: effectiveMonthlySalary,
        recruitmentPrice: session?.role === "external_agency" ? 0 : effectiveRecruitmentPrice,
        musanedDurationDays: "30 - 45 يوم",

        // Status
        status: (worker.status as WorkerStatus) || "published",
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
    const statsRow = Array.isArray(statsRows) ? (statsRows[0] as Record<string, unknown> | undefined) || {} : {};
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
export async function getPublicWorkersAction(filters?: WorkerFiltersInput) {
  // Linked with Saned, every worker comes from there. The page filters and pages them itself, so it gets them all.
  if (sanedLinked()) {
    const [cvs, countries] = await Promise.all([sanedCvs(), db.select().from(recruitmentCountries).catch(() => [])]);
    const all = cvs.map((cv) => mapSanedCv(cv, countries));
    const workers = filterWorkers(all, filters);
    const reserved = all.filter((w) => w.status === "reserved").length;
    return {
      workers,
      /** Before the filters: the numbers beside them are counted from these. */
      everyone: all,
      total: workers.length,
      page: 1,
      limit: workers.length,
      totalPages: 1,
      stats: { total: all.length, published: all.length - reserved, pendingReview: 0, reserved, contracted: 0 },
    };
  }
  return listWorkers(filters, null);
}

export async function getWorkersAction(filters?: WorkerFiltersInput) {
  const session = await getCurrentSession();
  if (!session || !hasModuleCapability(session, "workers", "canView")) {
    return { workers: [], total: 0, page: 1, limit: 0, totalPages: 0, stats: { total: 0, published: 0, pendingReview: 0, reserved: 0, contracted: 0 } };
  }
  return listWorkers(filters, session);
}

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
export interface DuplicateWorkerPreview {
  id: string;
  referenceCode: string;
  agencyId: string;
  fullNameAr: string | null;
  fullNameEn: string;
  nationality: string;
  status: string;
  dateOfBirth: string | null;
  age: number;
  passportNumber: string;
  workerNationalId: string | null;
  cityOfOrigin: string | null;
  gender: CreateWorkerInput["gender"];
  religion: CreateWorkerInput["religion"];
  maritalStatus: CreateWorkerInput["maritalStatus"];
  numberOfKids: number;
  heightCm: number | null;
  weightKg: number | null;
  educationLevel: string | null;
  personalPhotoUrl: string | null;
  standingPhotoUrl: string | null;
  passportPhotoUrl: string | null;
  videoUrl: string | null;
  arabicLevel: CreateWorkerInput["arabicLevel"];
  englishLevel: CreateWorkerInput["englishLevel"];
  skillChildCare: boolean;
  skillElderlyCare: boolean;
  skillCooking: boolean;
  skillDesireToLearnCooking: boolean;
  skillCleaning: boolean;
  skillWashingIroning: boolean;
  skillInfantsCare: boolean;
  skillSpecialNeedsCare: boolean;
  workExperience: Array<{ country: string; position: string; durationYears: number; notes?: string }> | null;
  profession: string | null;
  recruitmentPrice?: number | string | null;
  monthlySalary: number | string | null;
  adminNotes?: string | null;
}

export async function checkPassportDuplicateAction(
  passportNumber: string,
  excludeWorkerId?: string
): Promise<{
  isDuplicate: boolean;
  canRehire?: boolean;
  isActiveContract?: boolean;
  message?: string;
  worker?: DuplicateWorkerPreview;
  previousContractsCount?: number;
  lastContractNumber?: string | null;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (!hasModuleCapability(session, "workers_add", "canCreate") && !hasModuleCapability(session, "workers", "canEdit"))) {
      return { isDuplicate: false, message: "غير مصرح لك بفحص أرقام الجوازات" };
    }

    const rate = await enforceRateLimit({ namespace: "passport_check", identifier: session.id, perIdentity: true, limit: 30, windowMs: 60_000 });
    if (!rate.allowed) return { isDuplicate: false, message: "يرجى إعادة المحاولة لاحقًا" };
    const cleanPassport = (passportNumber || "").trim().toUpperCase().replace(/[\s-]/g, "");
    if (!/^[A-Z0-9]{3,50}$/.test(cleanPassport)) {
      return { isDuplicate: false };
    }

    const whereConditions = [
      or(
        eq(sql`UPPER(REPLACE(REPLACE(${workerCvs.passportNumber}, ' ', ''), '-', ''))`, cleanPassport),
        eq(workerCvs.passportNumber, cleanPassport),
        ilike(workerCvs.passportNumber, cleanPassport)
      ),
    ];

    if (session.role === "external_agency") {
      if (!session.agencyId) return { isDuplicate: false };
      whereConditions.push(eq(workerCvs.agencyId, session.agencyId));
    }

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
      const worker: DuplicateWorkerPreview = {
        ...existing,
        gender: (existing.gender as CreateWorkerInput["gender"]) || "female",
        religion: (existing.religion as CreateWorkerInput["religion"]) || "non_muslim",
        maritalStatus: (existing.maritalStatus as CreateWorkerInput["maritalStatus"]) || "single",
        arabicLevel: (existing.arabicLevel as CreateWorkerInput["arabicLevel"]) || "basic",
        englishLevel: (existing.englishLevel as CreateWorkerInput["englishLevel"]) || "basic",
        workExperience: Array.isArray(existing.workExperience) ? existing.workExperience : null,
        passportPhotoUrl: getWorkerMediaId(existing.passportPhotoUrl) ? existing.passportPhotoUrl : null,
        personalPhotoUrl: safeWorkerPublicMediaUrl(existing.personalPhotoUrl),
        standingPhotoUrl: safeWorkerPublicMediaUrl(existing.standingPhotoUrl),
        videoUrl: safeWorkerPublicMediaUrl(existing.videoUrl),
        recruitmentPrice: session.role === "external_agency" ? undefined : existing.recruitmentPrice,
        adminNotes: session.role === "external_agency" ? undefined : existing.adminNotes,
      };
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
          worker,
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
          worker,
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
        worker,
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
    if (!user || !hasModuleCapability(user, "workers_add", "canCreate")) {
      return { success: false, error: "غير مصرح لك بإضافة سيرة ذاتية" };
    }
    const agenciesList = await getWorkerAgencyOptions();

    // Clean and normalize passport number (المرجع الأساسي والفريد لمنع التكرار)
    const cleanPassport = (input.passportNumber || "").trim().toUpperCase().replace(/[\s-]/g, "");
    if (!/^[A-Z0-9]{3,50}$/.test(cleanPassport)) {
      return { success: false, error: "رقم جواز السفر إلزامي ومطلوب لإنشاء السيرة الذاتية" };
    }

    // Determine initial status based on user role:
    // Admin & Employee => Published directly ("متاح للعرض دغري")
    // External Agency => Under review ("تحت المراجعة / بانتظار الاعتماد")
    const mayPublish = canManageInternalModule(user, "workers", "canEdit");
    const requestedStatus = cvStatusEnum.enumValues.find((value) => value === input.status);
    const initialStatus = mayPublish ? (requestedStatus || "published") : "pending_admin_review";
    const recruitmentPrice = user.role === "external_agency" ? undefined : input.recruitmentPrice;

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

    if (!targetAgencyId || !agenciesList.some((agency) => agency.id === targetAgencyId)) {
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

    const verifiedUserId = user.id;
    const requestedMedia = {
      "personal-photos": input.personalPhotoUrl, "standing-photos": input.standingPhotoUrl,
      "passport-scans": input.passportPhotoUrl, "worker-videos": input.videoUrl,
      "contract-docs": input.generatedCvPdfUrl,
    };

    // ==========================================
    // مسار إعادة الاستقدام لعاملة مستقدمة سابقاً (Re-hire Mode)
    // ==========================================
    if (input.rehireWorkerId) {
      const [existingForRehire] = await db
        .select()
        .from(workerCvs)
        .where(and(
          eq(workerCvs.id, input.rehireWorkerId),
          user.role === "external_agency" ? eq(workerCvs.agencyId, targetAgencyId) : undefined,
        ))
        .limit(1);

      const [activeContract] = await db.select({ id: recruitmentContracts.id }).from(recruitmentContracts)
        .where(and(eq(recruitmentContracts.workerCvId, input.rehireWorkerId), eq(recruitmentContracts.isArchived, false))).limit(1);
      const canRehire = mayPublish || (user.role === "external_agency" && existingForRehire?.status === "archived");
      if (!existingForRehire || !canRehire || activeContract || existingForRehire.status === "reserved") {
        return { success: false, error: "تعذر العثور على سجل العاملة المطلوب إعادة استقدامها" };
      }

      if (!await mayAttachWorkerMedia(user, requestedMedia, {
        "personal-photos": existingForRehire.personalPhotoUrl, "standing-photos": existingForRehire.standingPhotoUrl,
        "passport-scans": existingForRehire.passportPhotoUrl, "worker-videos": existingForRehire.videoUrl,
        "contract-docs": existingForRehire.generatedCvPdfUrl,
      })) return { success: false, error: "أحد مرفقات السيرة غير مصرح به" };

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
      let enrichedExp: Array<{ country: string; position: string; durationYears: number; notes?: string }> =
        Array.isArray(input.workExperience) ? input.workExperience : [];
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
          recruitmentPrice: recruitmentPrice ? String(recruitmentPrice) : existingForRehire.recruitmentPrice,
          monthlySalary: input.monthlySalary ? String(input.monthlySalary) : "1500.00",
          adminNotes: input.adminNotes ? `${input.adminNotes} | إعادة استقدام` : "إعادة استقدام وترقية (Ex-KSA)",
          generatedCvPdfUrl: input.generatedCvPdfUrl || existingForRehire.generatedCvPdfUrl,
          reviewedByUserId: initialStatus === "published" ? verifiedUserId : null,
          reviewedAt: initialStatus === "published" ? new Date() : null,
          publishedAt: initialStatus === "published" ? new Date() : existingForRehire.publishedAt,
          updatedAt: new Date(),
        })
        .where(and(eq(workerCvs.id, input.rehireWorkerId), user.role === "external_agency" ? eq(workerCvs.agencyId, targetAgencyId) : undefined));

      revalidatePath("/admin/workers");
      revalidatePath("/workers");
      revalidatePath("/admin/operations");

      await recordSystemAudit({ userId: user.id, action: "worker.rehire", entityType: "worker", entityId: existingForRehire.id });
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
      if (user.role === "external_agency") {
        return { success: false, error: "تعذر حفظ السيرة. يرجى التواصل مع الإدارة للتحقق من البيانات." };
      }
      const workerName = existingCv.fullNameAr || existingCv.fullNameEn || "غير محدد";
      return {
        success: false,
        error: `رقم جواز السفر (${cleanPassport}) مسجل مسبقاً في النظام باسم العاملة (${workerName}) برقم مرجعي [${existingCv.referenceCode}]. يمنع منعاً باتاً تكرار السير الذاتية لنفس الجواز. يمكنك استخدام خيار "إعادة الاستقدام" لتحديث ملفها.`,
      };
    }

    if (!await mayAttachWorkerMedia(user, requestedMedia)) return { success: false, error: "أحد مرفقات السيرة غير مصرح به" };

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
        recruitmentPrice: recruitmentPrice ? String(recruitmentPrice) : "13500.00",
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

    await recordSystemAudit({ userId: user.id, action: "worker.create", entityType: "worker", entityId: inserted.id });
    return {
      success: true,
      workerId: inserted.id,
      referenceCode: inserted.referenceCode,
    };
  } catch (error: unknown) {
    console.error("Failed to create worker CV:", error);
    const errObj = error as { code?: string; cause?: { code?: string }; message?: string } | null;
    const errCode = errObj?.code || errObj?.cause?.code;
    const errMsg = getErrorMessage(error, "");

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

    return { success: false, error: "حدث خطأ أثناء حفظ السيرة الذاتية" };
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
    if (!canManageInternalModule(user, "workers", "canEdit")) {
      return { success: false, error: "غير مصرح لك بتغيير حالة السيرة الذاتية" };
    }

    const verifiedUserId = user.id;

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

    await recordSystemAudit({ userId: user.id, action: "worker.status.update", entityType: "worker", entityId: workerId, newValues: { status: newStatus } });
    revalidatePath("/admin/workers");
    revalidatePath("/workers");
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to update status:", error);
    return { success: false, error: getErrorMessage(error, "فشل تحديث الحالة") };
  }
}

// ==========================================
// 4. Delete Worker CV Action
// ==========================================
export async function deleteWorkerCvAction(workerId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getCurrentSession();
    if (!canManageInternalModule(user, "workers", "canDelete")) {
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
    await recordSystemAudit({ userId: user.id, action: "worker.delete", entityType: "worker", entityId: workerId });

    revalidatePath("/admin/workers");
    revalidatePath("/admin/bookings");
    revalidatePath("/workers");
    revalidatePath("/");
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to delete worker:", error);
    const rawMsg = getErrorMessage(error, "");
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
// 5. Get Single Worker by ID or Reference Code (DB)
// ==========================================
export async function getWorkerByIdAction(idOrRef: string): Promise<WorkerCV | null> {
  if (sanedLinked()) {
    const [cv, countries] = await Promise.all([sanedCv((idOrRef || "").trim()), db.select().from(recruitmentCountries).catch(() => [])]);
    return cv ? mapSanedCv(cv, countries) : null;
  }

  try {
    const cleanKey = (idOrRef || "").trim();
    if (!cleanKey) return null;

    await db.execute(releaseExpiredReservationsQuery()).catch(() => {});

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanKey);

    const [dbRow, allCountries] = await Promise.all([
      db
        .select({
          worker: workerCvs,
          agencyNameAr: agencies.nameAr,
          agencyNameEn: agencies.nameEn,
        })
        .from(workerCvs)
        .leftJoin(agencies, eq(workerCvs.agencyId, agencies.id))
        .where(
          isUuid
            ? eq(workerCvs.id, cleanKey)
            : eq(workerCvs.referenceCode, cleanKey.toUpperCase())
        )
        .limit(1),
      db.select().from(recruitmentCountries).catch(() => []),
    ]);

    if (dbRow.length > 0) {
      const { worker, agencyNameAr, agencyNameEn } = dbRow[0];

      if (!isPublicWorker(worker.status, worker.publishedAt)) return null;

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

      let effectiveRecruitmentPrice = 13500;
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
          passportNumber: maskPassportServer(worker.passportNumber),
          age: worker.age,
          nationality: worker.nationality,
          nationalityAr,
          nationalityEn,
          flag: `/flags/${natCode}.svg`,
          flagEmoji,
          cityOfOriginAr: worker.cityOfOrigin || "غير محدد",
          cityOfOriginEn: worker.cityOfOrigin || "Not specified",
          gender: (worker.gender as "female" | "male") || "female",
          religion: (worker.religion as ReligionType) || "muslim",
          maritalStatus: (worker.maritalStatus as MaritalStatusType) || "single",
          numberOfKids: worker.numberOfKids || 0,
          heightCm: worker.heightCm ? Number(worker.heightCm) : undefined,
          weightKg: worker.weightKg ? Number(worker.weightKg) : undefined,
          educationLevelAr: worker.educationLevel || "ثانوية عامة",
          educationLevelEn: worker.educationLevel || "Secondary School",
          profession: canonicalizeProfession(worker.profession),
          professionAr: worker.profession || "عاملة منزلية",
          professionEn: canonicalizeProfession(worker.profession) === "cook" ? "Cook" : canonicalizeProfession(worker.profession) === "nanny" ? "Nanny" : canonicalizeProfession(worker.profession) === "elderly_care" ? "Elderly Care" : "Domestic Worker",
          personalPhotoUrl: safeWorkerPublicMediaUrl(worker.personalPhotoUrl) || "/placeholder-avatar.png",
          standingPhotoUrl: worker.standingPhotoUrl || safeWorkerPublicMediaUrl(worker.personalPhotoUrl) || "/placeholder-avatar.png",
          passportPhotoUrl: "",
          videoUrl: safeWorkerPublicMediaUrl(worker.videoUrl) || undefined,
          arabicLevel: worker.arabicLevel as LanguageLevel,
          englishLevel: worker.englishLevel as LanguageLevel,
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
          experienceType: (Array.isArray(worker.workExperience) && worker.workExperience.length > 0) ? "has_gcc_exp" : "first_timer",
          experienceYears: (Array.isArray(worker.workExperience) && worker.workExperience.length > 0) ? 2 : 0,
          workExperience: (Array.isArray(worker.workExperience) ? worker.workExperience : []) as WorkExperienceItem[],
          monthlySalary: effectiveMonthlySalary,
          recruitmentPrice: effectiveRecruitmentPrice,
          musanedDurationDays: "30 - 45 يوم",
          status: (worker.status as WorkerStatus) || "published",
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

