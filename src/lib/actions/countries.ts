"use server";

import { db } from "@/db";
import { recruitmentCountries, agencies } from "@/db/schema";
import { eq, desc, asc, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";
import type {
  RecruitmentCountryItem,
  CountriesStats,
  CreateCountryInput,
  UpdateCountryInput,
  CountryDropdownOption,
  PublicPricingPackage,
} from "@/types/country";
import { DEFAULT_RECRUITMENT_COUNTRIES } from "@/data/default-countries";

let isRecruitmentTableInitialized = false;

// ==========================================
// 1. Ensure Table Exists & Seed Defaults
// ==========================================
export async function ensureRecruitmentCountriesTable(): Promise<void> {
  if (isRecruitmentTableInitialized) return;
  try {
    // Ensure table structure exists in Postgres
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS recruitment_countries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(10) NOT NULL UNIQUE,
        name_ar VARCHAR(100) NOT NULL,
        name_en VARCHAR(100) NOT NULL,
        nationality_ar VARCHAR(100) NOT NULL,
        nationality_en VARCHAR(100) NOT NULL,
        flag_emoji VARCHAR(20) DEFAULT '🌐',
        flag_url TEXT,
        phone_prefix VARCHAR(20) NOT NULL DEFAULT '+',
        default_salary INTEGER NOT NULL DEFAULT 1500,
        default_price INTEGER NOT NULL DEFAULT 13500,
        price_muslim INTEGER,
        price_non_muslim INTEGER,
        currency VARCHAR(20) NOT NULL DEFAULT 'SAR',
        visa_processing_days VARCHAR(50) DEFAULT '30 - 45 يوم',
        is_active BOOLEAN NOT NULL DEFAULT true,
        display_order INTEGER NOT NULL DEFAULT 0,
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    try {
      await db.execute(sql`ALTER TABLE recruitment_countries ADD COLUMN IF NOT EXISTS price_muslim INTEGER`);
    } catch {}
    try {
      await db.execute(sql`ALTER TABLE recruitment_countries ADD COLUMN IF NOT EXISTS price_non_muslim INTEGER`);
    } catch {}
    try {
      await db.execute(sql`UPDATE recruitment_countries SET price_muslim = default_price WHERE price_muslim IS NULL`);
    } catch {}
    try {
      await db.execute(sql`UPDATE recruitment_countries SET price_non_muslim = default_price WHERE price_non_muslim IS NULL`);
    } catch {}

    // Synchronize worker_cvs table prices from recruitment_countries
    try {
      await db.execute(sql`
        UPDATE worker_cvs
        SET recruitment_price = CASE
          WHEN LOWER(worker_cvs.religion) = 'muslim' AND rc.price_muslim IS NOT NULL THEN rc.price_muslim::numeric
          WHEN (LOWER(worker_cvs.religion) = 'non_muslim' OR worker_cvs.religion IS NULL) AND rc.price_non_muslim IS NOT NULL THEN rc.price_non_muslim::numeric
          ELSE rc.default_price::numeric
        END,
        monthly_salary = rc.default_salary::numeric
        FROM recruitment_countries rc
        WHERE (
          (rc.code = 'PH' AND (LOWER(worker_cvs.nationality) LIKE '%phil%' OR worker_cvs.nationality = 'الفلبين')) OR
          (rc.code = 'ID' AND (LOWER(worker_cvs.nationality) LIKE '%indo%' OR worker_cvs.nationality = 'إندونيسيا')) OR
          (rc.code = 'LK' AND (LOWER(worker_cvs.nationality) LIKE '%sri%' OR LOWER(worker_cvs.nationality) LIKE '%lanka%' OR worker_cvs.nationality = 'سيرلانكا')) OR
          (rc.code = 'ET' AND (LOWER(worker_cvs.nationality) LIKE '%ethiop%' OR worker_cvs.nationality = 'إثيوبيا')) OR
          (rc.code = 'KE' AND (LOWER(worker_cvs.nationality) LIKE '%keny%' OR worker_cvs.nationality = 'كينيا')) OR
          (rc.code = 'UG' AND (LOWER(worker_cvs.nationality) LIKE '%ugan%' OR worker_cvs.nationality = 'أوغندا'))
        )
      `);
    } catch (syncErr) {
      console.warn("Could not sync worker_cvs pricing with countries:", syncErr);
    }

    // Check count of countries in table
    const countRes = await db
      .select({ count: sql<number>`count(*)` })
      .from(recruitmentCountries);

    const count = Number(countRes[0]?.count || 0);

    // If empty, seed with initial approved recruitment countries
    if (count === 0) {
      for (const item of DEFAULT_RECRUITMENT_COUNTRIES) {
        await db.insert(recruitmentCountries).values({
          code: item.code.toUpperCase(),
          nameAr: item.nameAr,
          nameEn: item.nameEn,
          nationalityAr: item.nationalityAr,
          nationalityEn: item.nationalityEn,
          flagEmoji: item.flagEmoji,
          flagUrl: item.flagUrl,
          phonePrefix: item.phonePrefix,
          defaultSalary: item.defaultSalary,
          defaultPrice: item.defaultPrice,
          priceMuslim: item.priceMuslim ?? item.defaultPrice,
          priceNonMuslim: item.priceNonMuslim ?? item.defaultPrice,
          currency: item.currency,
          visaProcessingDays: item.visaProcessingDays,
          isActive: item.isActive,
          displayOrder: item.displayOrder,
          notes: item.notes,
        }).onConflictDoNothing();
      }
    }
    isRecruitmentTableInitialized = true;
  } catch (error) {
    console.error("Error in ensureRecruitmentCountriesTable:", error);
  }
}

// ==========================================
// 2. Get All Countries with Stats & Linked Agencies
// ==========================================
export async function getRecruitmentCountriesAction(): Promise<{
  countries: RecruitmentCountryItem[];
  stats: CountriesStats;
  currentUserRole: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      throw new Error("غير مصرح لك بالوصول لإدارة دول الاستقدام");
    }

    await ensureRecruitmentCountriesTable();

    // 1. Fetch all countries ordered by displayOrder then nameAr
    const dbCountries = await db
      .select()
      .from(recruitmentCountries)
      .orderBy(asc(recruitmentCountries.displayOrder), asc(recruitmentCountries.nameAr));

    // 2. Fetch agencies to calculate linked agencies per country
    const dbAgencies = await db
      .select({
        id: agencies.id,
        countryCode: agencies.countryCode,
        country: agencies.country,
      })
      .from(agencies);

    // 3. Map countries and associate linked agencies count
    const mapped: RecruitmentCountryItem[] = dbCountries.map((c) => {
      const codeUpper = c.code.toUpperCase();
      const linked = dbAgencies.filter((a) => {
        const agencyCode = (a.countryCode || "").toUpperCase();
        const agencyCountry = (a.country || "").toLowerCase();
        return (
          agencyCode === codeUpper ||
          agencyCountry.includes(c.nameAr.toLowerCase()) ||
          agencyCountry.includes(c.nameEn.toLowerCase())
        );
      }).length;

      return {
        id: c.id,
        code: c.code,
        nameAr: c.nameAr,
        nameEn: c.nameEn,
        nationalityAr: c.nationalityAr,
        nationalityEn: c.nationalityEn,
        flagEmoji: c.flagEmoji || "🌐",
        flagUrl: c.flagUrl || `https://flagcdn.com/w80/${c.code.toLowerCase()}.png`,
        phonePrefix: c.phonePrefix || "+",
        defaultSalary: Number(c.defaultSalary) || 1500,
        defaultPrice: Number(c.defaultPrice) || 13500,
        priceMuslim: c.priceMuslim !== null && c.priceMuslim !== undefined ? Number(c.priceMuslim) : Number(c.defaultPrice) || 13500,
        priceNonMuslim: c.priceNonMuslim !== null && c.priceNonMuslim !== undefined ? Number(c.priceNonMuslim) : Number(c.defaultPrice) || 13500,
        currency: c.currency || "SAR",
        visaProcessingDays: c.visaProcessingDays || "30 - 45 يوم",
        isActive: c.isActive,
        displayOrder: c.displayOrder,
        notes: c.notes,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
        linkedAgenciesCount: linked,
      };
    });

    // 4. Calculate overall statistics
    const total = mapped.length;
    const active = mapped.filter((c) => c.isActive).length;
    const inactive = total - active;
    const linkedAgenciesCount = dbAgencies.length;
    const avgRecruitmentPrice =
      total > 0
        ? Math.round(mapped.reduce((acc, c) => acc + c.defaultPrice, 0) / total)
        : 0;

    const stats: CountriesStats = {
      total,
      active,
      inactive,
      linkedAgenciesCount,
      avgRecruitmentPrice,
    };

    return {
      countries: mapped,
      stats,
      currentUserRole: session.role,
    };
  } catch (error) {
    console.error("Failed to get recruitment countries:", error);
    return {
      countries: [],
      stats: {
        total: 0,
        active: 0,
        inactive: 0,
        linkedAgenciesCount: 0,
        avgRecruitmentPrice: 0,
      },
      currentUserRole: "guest",
    };
  }
}

// ==========================================
// 3. Get Active Countries for Dropdowns
// ==========================================
export async function getActiveCountriesDropdownAction(): Promise<CountryDropdownOption[]> {
  try {
    await ensureRecruitmentCountriesTable();

    const list = await db
      .select()
      .from(recruitmentCountries)
      .where(eq(recruitmentCountries.isActive, true))
      .orderBy(asc(recruitmentCountries.displayOrder), asc(recruitmentCountries.nameAr));

    return list.map((item) => ({
      value: item.code.toUpperCase(),
      code: item.code.toUpperCase(),
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      nationalityAr: item.nationalityAr,
      nationalityEn: item.nationalityEn,
      flagEmoji: item.flagEmoji || "🌐",
      flagUrl: item.flagUrl || `https://flagcdn.com/w80/${item.code.toLowerCase()}.png`,
      phonePrefix: item.phonePrefix,
      defaultSalary: item.defaultSalary,
      defaultPrice: item.defaultPrice,
      priceMuslim: item.priceMuslim ?? item.defaultPrice,
      priceNonMuslim: item.priceNonMuslim ?? item.defaultPrice,
    }));
  } catch (err) {
    console.error("Failed to get active countries dropdown:", err);
    return [];
  }
}

// ==========================================
// 4. Create New Recruitment Country
// ==========================================
export async function createCountryAction(data: CreateCountryInput): Promise<{
  success: boolean;
  countryId?: string;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بإضافة دول استقدام" };
    }

    await ensureRecruitmentCountriesTable();

    const cleanCode = data.code.trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 2) {
      return { success: false, error: "يرجى إدخال رمز دولة صحيح (ISO Code - حرفين أو ثلاثة)" };
    }

    if (!data.nameAr.trim() || !data.nameEn.trim()) {
      return { success: false, error: "يرجى كتابة اسم الدولة بالعربية والإنجليزية" };
    }

    // Check duplicate code
    const existing = await db
      .select({ id: recruitmentCountries.id })
      .from(recruitmentCountries)
      .where(eq(recruitmentCountries.code, cleanCode))
      .limit(1);

    if (existing.length > 0) {
      return { success: false, error: `رمز الدولة (${cleanCode}) مسجل مسبقاً، يرجى اختيار رمز آخر` };
    }

    const flagUrl =
      data.flagUrl?.trim() || `https://flagcdn.com/w80/${cleanCode.toLowerCase()}.png`;

    const priceMuslim = data.priceMuslim !== undefined ? Number(data.priceMuslim) : Number(data.defaultPrice) || 13500;
    const priceNonMuslim = data.priceNonMuslim !== undefined ? Number(data.priceNonMuslim) : Number(data.defaultPrice) || 13500;
    const defaultPrice = Number(data.defaultPrice) || priceNonMuslim || priceMuslim || 13500;

    const inserted = await db
      .insert(recruitmentCountries)
      .values({
        code: cleanCode,
        nameAr: data.nameAr.trim(),
        nameEn: data.nameEn.trim(),
        nationalityAr: data.nationalityAr.trim() || data.nameAr.trim(),
        nationalityEn: data.nationalityEn.trim() || data.nameEn.trim(),
        flagEmoji: data.flagEmoji?.trim() || "🌐",
        flagUrl,
        phonePrefix: data.phonePrefix.trim() || "+",
        defaultSalary: Number(data.defaultSalary) || 1500,
        defaultPrice,
        priceMuslim,
        priceNonMuslim,
        currency: data.currency?.trim() || "SAR",
        visaProcessingDays: data.visaProcessingDays?.trim() || "30 - 45 يوم",
        isActive: data.isActive !== undefined ? data.isActive : true,
        displayOrder: Number(data.displayOrder) || 0,
        notes: data.notes?.trim() || null,
      })
      .returning({ id: recruitmentCountries.id });

    revalidatePath("/admin/countries");
    revalidatePath("/admin/agencies");
    revalidatePath("/admin/workers/new");
    revalidatePath("/");
    revalidatePath("/packages");

    return { success: true, countryId: inserted[0]?.id };
  } catch (error) {
    console.error("Failed to create country:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "فشل حفظ دولة الاستقدام",
    };
  }
}

// ==========================================
// 5. Update Recruitment Country
// ==========================================
export async function updateCountryAction(
  id: string,
  data: UpdateCountryInput
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتعديل دول الاستقدام" };
    }

    const updateFields: any = {
      updatedAt: new Date(),
    };

    if (data.code !== undefined) updateFields.code = data.code.trim().toUpperCase();
    if (data.nameAr !== undefined) updateFields.nameAr = data.nameAr.trim();
    if (data.nameEn !== undefined) updateFields.nameEn = data.nameEn.trim();
    if (data.nationalityAr !== undefined) updateFields.nationalityAr = data.nationalityAr.trim();
    if (data.nationalityEn !== undefined) updateFields.nationalityEn = data.nationalityEn.trim();
    if (data.flagEmoji !== undefined) updateFields.flagEmoji = data.flagEmoji.trim();
    if (data.flagUrl !== undefined) updateFields.flagUrl = data.flagUrl.trim();
    if (data.phonePrefix !== undefined) updateFields.phonePrefix = data.phonePrefix.trim();
    if (data.defaultSalary !== undefined) updateFields.defaultSalary = Number(data.defaultSalary);
    if (data.defaultPrice !== undefined) updateFields.defaultPrice = Number(data.defaultPrice);
    if (data.priceMuslim !== undefined) updateFields.priceMuslim = Number(data.priceMuslim);
    if (data.priceNonMuslim !== undefined) {
      updateFields.priceNonMuslim = Number(data.priceNonMuslim);
      if (data.defaultPrice === undefined) {
        updateFields.defaultPrice = Number(data.priceNonMuslim);
      }
    }
    if (data.currency !== undefined) updateFields.currency = data.currency.trim();
    if (data.visaProcessingDays !== undefined) updateFields.visaProcessingDays = data.visaProcessingDays.trim();
    if (data.isActive !== undefined) updateFields.isActive = data.isActive;
    if (data.displayOrder !== undefined) updateFields.displayOrder = Number(data.displayOrder);
    if (data.notes !== undefined) updateFields.notes = data.notes?.trim() || null;

    await db
      .update(recruitmentCountries)
      .set(updateFields)
      .where(eq(recruitmentCountries.id, id));

    // Sync worker_cvs pricing for this country
    try {
      await db.execute(sql`
        UPDATE worker_cvs
        SET recruitment_price = CASE
          WHEN LOWER(worker_cvs.religion) = 'muslim' AND rc.price_muslim IS NOT NULL THEN rc.price_muslim::numeric
          WHEN (LOWER(worker_cvs.religion) = 'non_muslim' OR worker_cvs.religion IS NULL) AND rc.price_non_muslim IS NOT NULL THEN rc.price_non_muslim::numeric
          ELSE rc.default_price::numeric
        END,
        monthly_salary = rc.default_salary::numeric
        FROM recruitment_countries rc
        WHERE rc.id = ${id} AND (
          (rc.code = 'PH' AND (LOWER(worker_cvs.nationality) LIKE '%phil%' OR worker_cvs.nationality = 'الفلبين')) OR
          (rc.code = 'ID' AND (LOWER(worker_cvs.nationality) LIKE '%indo%' OR worker_cvs.nationality = 'إندونيسيا')) OR
          (rc.code = 'LK' AND (LOWER(worker_cvs.nationality) LIKE '%sri%' OR LOWER(worker_cvs.nationality) LIKE '%lanka%' OR worker_cvs.nationality = 'سيرلانكا')) OR
          (rc.code = 'ET' AND (LOWER(worker_cvs.nationality) LIKE '%ethiop%' OR worker_cvs.nationality = 'إثيوبيا')) OR
          (rc.code = 'KE' AND (LOWER(worker_cvs.nationality) LIKE '%keny%' OR worker_cvs.nationality = 'كينيا')) OR
          (rc.code = 'UG' AND (LOWER(worker_cvs.nationality) LIKE '%ugan%' OR worker_cvs.nationality = 'أوغندا'))
        )
      `);
    } catch (syncErr) {
      console.warn("Could not sync worker_cvs after country update:", syncErr);
    }

    revalidatePath("/admin/countries");
    revalidatePath("/admin/agencies");
    revalidatePath("/admin/workers/new");
    revalidatePath("/admin/workers");
    revalidatePath("/workers");
    revalidatePath("/");
    revalidatePath("/packages");

    return { success: true };
  } catch (error) {
    console.error("Failed to update country:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "فشل تعديل بيانات دولة الاستقدام",
    };
  }
}

// ==========================================
// 6. Toggle Country Active Status
// ==========================================
export async function toggleCountryActiveAction(
  id: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتغيير حالة الدولة" };
    }

    await db
      .update(recruitmentCountries)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(recruitmentCountries.id, id));

    revalidatePath("/admin/countries");
    revalidatePath("/admin/agencies");
    revalidatePath("/admin/workers/new");
    revalidatePath("/");
    revalidatePath("/packages");

    return { success: true };
  } catch (error) {
    console.error("Failed to toggle country active status:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "فشل تغيير حالة الدولة",
    };
  }
}

// ==========================================
// 7. Delete Recruitment Country
// ==========================================
export async function deleteCountryAction(id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بحذف دول الاستقدام" };
    }

    // Find country
    const target = await db
      .select()
      .from(recruitmentCountries)
      .where(eq(recruitmentCountries.id, id))
      .limit(1);

    if (target.length === 0) {
      return { success: false, error: "الدولة المراد حذفها غير موجودة" };
    }

    const country = target[0];

    // Check if any agency uses this country
    const linkedAgencies = await db
      .select({ id: agencies.id, nameAr: agencies.nameAr })
      .from(agencies)
      .where(eq(agencies.countryCode, country.code.toUpperCase()))
      .limit(5);

    if (linkedAgencies.length > 0) {
      const names = linkedAgencies.map((a) => `"${a.nameAr}"`).join("، ");
      return {
        success: false,
        error: `لا يمكن حذف دولة (${country.nameAr}) لوجود مكاتب خارجية مرتبطة بها (${names}). يمكنك إيقاف تفعيل الدولة بدلاً من حذفها.`,
      };
    }

    await db.delete(recruitmentCountries).where(eq(recruitmentCountries.id, id));

    revalidatePath("/admin/countries");
    revalidatePath("/admin/agencies");
    revalidatePath("/admin/workers/new");
    revalidatePath("/");
    revalidatePath("/packages");

    return { success: true };
  } catch (error) {
    console.error("Failed to delete country:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "فشل حذف دولة الاستقدام",
    };
  }
}

// ==========================================
// 8. Reset / Seed Default Countries
// ==========================================
export async function seedDefaultCountriesAction(): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, count: 0, error: "فقط مدير النظام يمكنه إعادة تعيين الدول الافتراضية" };
    }

    await ensureRecruitmentCountriesTable();

    for (const item of DEFAULT_RECRUITMENT_COUNTRIES) {
      await db
        .insert(recruitmentCountries)
        .values({
          code: item.code.toUpperCase(),
          nameAr: item.nameAr,
          nameEn: item.nameEn,
          nationalityAr: item.nationalityAr,
          nationalityEn: item.nationalityEn,
          flagEmoji: item.flagEmoji,
          flagUrl: item.flagUrl,
          phonePrefix: item.phonePrefix,
          defaultSalary: item.defaultSalary,
          defaultPrice: item.defaultPrice,
          currency: item.currency,
          visaProcessingDays: item.visaProcessingDays,
          isActive: item.isActive,
          displayOrder: item.displayOrder,
          notes: item.notes,
        })
        .onConflictDoUpdate({
          target: recruitmentCountries.code,
          set: {
            nameAr: item.nameAr,
            nameEn: item.nameEn,
            nationalityAr: item.nationalityAr,
            nationalityEn: item.nationalityEn,
            flagEmoji: item.flagEmoji,
            flagUrl: item.flagUrl,
            phonePrefix: item.phonePrefix,
            defaultSalary: item.defaultSalary,
            defaultPrice: item.defaultPrice,
            currency: item.currency,
            visaProcessingDays: item.visaProcessingDays,
            notes: item.notes,
            updatedAt: new Date(),
          },
        });
    }

    revalidatePath("/admin/countries");
    revalidatePath("/admin/agencies");
    revalidatePath("/admin/workers/new");
    revalidatePath("/");
    revalidatePath("/packages");

    return { success: true, count: DEFAULT_RECRUITMENT_COUNTRIES.length };
  } catch (error) {
    console.error("Failed to seed countries:", error);
    return {
      success: false,
      count: 0,
      error: error instanceof Error ? error.message : "فشل إعادة تعيين الدول",
    };
  }
}

// ==========================================
// 9. Get Public Active Countries for Pricing Packages
// Used by Home Page and /packages
// ==========================================
const COUNTRY_DETAILS: Record<string, {
  accentColor: string;
  durationEn: string;
  professionsAr: string;
  professionsEn: string;
  popularSkill: string;
  popularSkillEn: string;
}> = {
  PH: {
    accentColor: "#0038a8",
    durationEn: "30 - 45 Days",
    professionsAr: "عاملة منزلية، مربية أطفال، طباخة",
    professionsEn: "Domestic Worker, Nanny, Cook",
    popularSkill: "اللغة الإنجليزية ورعاية الأطفال",
    popularSkillEn: "English Fluency & Child Care",
  },
  ID: {
    accentColor: "#ce1126",
    durationEn: "45 - 60 Days",
    professionsAr: "عاملة منزلية، طباخة منزلية",
    professionsEn: "Domestic Worker, Home Cook",
    popularSkill: "الطبخ الخليجي والتنظيف الشامل",
    popularSkillEn: "GCC Cooking & Complete Cleaning",
  },
  LK: {
    accentColor: "#8d153a",
    durationEn: "35 - 45 Days",
    professionsAr: "عاملة منزلية، رعاية كبار سن",
    professionsEn: "Domestic Worker, Elderly Care",
    popularSkill: "الخبرة والهدوء ورعاية المسنين",
    popularSkillEn: "Experience, Calm Demeanor & Senior Care",
  },
  KE: {
    accentColor: "#dc2626",
    durationEn: "30 - 40 Days",
    professionsAr: "عاملة منزلية، مربية أطفال",
    professionsEn: "Domestic Worker, Nanny",
    popularSkill: "اللغة الإنجليزية والنشاط العالي",
    popularSkillEn: "English Skills & High Activity",
  },
  UG: {
    accentColor: "#f59e0b",
    durationEn: "30 - 40 Days",
    professionsAr: "عاملة منزلية، مساعدة غسيل وتنظيف",
    professionsEn: "Domestic Worker, Laundry & Cleaning",
    popularSkill: "التكلفة الاقتصادية وسرعة الإنجاز",
    popularSkillEn: "Economic Cost & Fast Processing",
  },
  ET: {
    accentColor: "#eab308",
    durationEn: "25 - 35 Days",
    professionsAr: "عاملة منزلية، مساعدة عامة",
    professionsEn: "Domestic Worker, General Helper",
    popularSkill: "سرعة الوصول وتكلفة اقتصادية",
    popularSkillEn: "Fast Processing & Low Cost",
  },
  BI: {
    accentColor: "#10b981",
    durationEn: "30 - 45 Days",
    professionsAr: "عاملة منزلية، أعمال منزلية عامة",
    professionsEn: "Domestic Worker, General Housework",
    popularSkill: "النشاط العالي وسرعة التعلم",
    popularSkillEn: "High Energy & Fast Learner",
  },
  BD: {
    accentColor: "#059669",
    durationEn: "35 - 50 Days",
    professionsAr: "عاملة منزلية، طباخة، غسيل",
    professionsEn: "Domestic Worker, Cook, Laundry",
    popularSkill: "الالتزام التام والهدوء",
    popularSkillEn: "High Dedication & Calm Demeanor",
  },
  IN: {
    accentColor: "#f97316",
    durationEn: "40 - 55 Days",
    professionsAr: "طباخة منزلية، عاملة منزلية",
    professionsEn: "Home Cook, Domestic Worker",
    popularSkill: "إتقان الطهي وتدبير شؤون المنزل",
    popularSkillEn: "Culinary Skills & Housekeeping",
  },
};

export async function getPublicPricingPackagesAction(): Promise<PublicPricingPackage[]> {
  try {
    await ensureRecruitmentCountriesTable();

    const activeList = await db
      .select()
      .from(recruitmentCountries)
      .where(eq(recruitmentCountries.isActive, true))
      .orderBy(asc(recruitmentCountries.displayOrder), asc(recruitmentCountries.nameAr));

    return activeList.map((c) => {
      const code = c.code.toUpperCase();
      const meta = COUNTRY_DETAILS[code] || {
        accentColor: "#207281",
        durationEn: c.visaProcessingDays || "30 - 45 Days",
        professionsAr: "عاملة منزلية، تدبير منزلي",
        professionsEn: "Domestic Worker, Housekeeping",
        popularSkill: "الالتزام التام والمهارة العالية",
        popularSkillEn: "Dedication & High Skills",
      };

      const priceMuslimNum = c.priceMuslim !== null && c.priceMuslim !== undefined ? c.priceMuslim : c.defaultPrice;
      const priceNonMuslimNum = c.priceNonMuslim !== null && c.priceNonMuslim !== undefined ? c.priceNonMuslim : c.defaultPrice;
      const formattedPriceMuslim = Number(priceMuslimNum || 0).toLocaleString("en-US");
      const formattedPriceNonMuslim = Number(priceNonMuslimNum || 0).toLocaleString("en-US");
      const formattedSalary = Number(c.defaultSalary || 0).toLocaleString("en-US");
      const flagUrl = c.flagUrl || `https://flagcdn.com/${code.toLowerCase()}.svg`;

      return {
        id: c.code.toLowerCase(),
        code,
        countryAr: c.nameAr,
        countryEn: c.nameEn,
        nationalityAr: c.nationalityAr,
        nationalityEn: c.nationalityEn,
        flag: flagUrl,
        flagEmoji: c.flagEmoji || "🌐",
        accentColor: meta.accentColor,
        price: c.defaultPrice,
        formattedPrice: formattedPriceNonMuslim,
        priceMuslim: formattedPriceMuslim,
        priceNonMuslim: formattedPriceNonMuslim,
        salary: c.defaultSalary,
        formattedSalary,
        duration: c.visaProcessingDays || "30 - 45 يوم",
        durationEn: meta.durationEn,
        professionsAr: meta.professionsAr,
        professionsEn: meta.professionsEn,
        popularSkill: meta.popularSkill,
        popularSkillEn: meta.popularSkillEn,
        notes: c.notes || undefined,
      };
    });
  } catch (err) {
    console.error("Failed to get public recruitment packages:", err);
    return [];
  }
}

