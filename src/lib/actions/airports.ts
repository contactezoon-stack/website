"use server";

import { db } from "@/db";
import { airports, recruitmentContracts } from "@/db/schema";
import { eq, desc, asc, sql, and, gte, lte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";
import {
  type AirportItem,
  type AirportsStats,
  type CreateAirportInput,
  type UpdateAirportInput,
  type AirportDropdownOption,
  AIRPORT_COLOR_PRESETS,
} from "@/types/airport";
import { ALL_SAUDI_AIRPORTS } from "@/data/saudi-airports";

// ==========================================
// DB Migration & Initialization Guard
// ==========================================
let isAirportsTableMigrated = false;

async function ensureAirportsTableColumns() {
  if (isAirportsTableMigrated) return;
  try {
    await db.execute(
      sql`ALTER TABLE airports ADD COLUMN IF NOT EXISTS additional_price INTEGER DEFAULT 0 NOT NULL`
    );
    // Initialize ELQ (Qassim) to 500 if it's currently 0 or not set, as specifically requested by user
    await db.execute(
      sql`UPDATE airports SET additional_price = 500 WHERE iata_code = 'ELQ' AND (additional_price = 0 OR additional_price IS NULL)`
    );
    isAirportsTableMigrated = true;
  } catch (e) {
    console.warn("Could not alter airports table (may already have column):", e);
    isAirportsTableMigrated = true;
  }
}

// ==========================================
// 1. Get All Airports with Stats & Arrival Counts
// ==========================================
export async function getAirportsAction(): Promise<{
  airports: AirportItem[];
  stats: AirportsStats;
  currentUserRole: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      throw new Error("غير مصرح لك بالوصول لإدارة المطارات");
    }

    await ensureAirportsTableColumns();

    // 1. Fetch all airports
    const dbAirports = await db
      .select()
      .from(airports)
      .orderBy(asc(airports.displayOrder), asc(airports.nameAr));

    // 2. Fetch contracts to link counts
    const contracts = await db
      .select({
        arrivalAirport: recruitmentContracts.arrivalAirport,
        arrivalDate: recruitmentContracts.arrivalDate,
      })
      .from(recruitmentContracts);

    const todayStr = new Date().toISOString().split("T")[0];
    const sevenDaysLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    // Compute counts per airport
    const mappedAirports: AirportItem[] = dbAirports.map((item) => {
      const codeUpper = item.iataCode.toUpperCase();
      const codeMatches = contracts.filter((c) => {
        if (!c.arrivalAirport) return false;
        const upper = c.arrivalAirport.toUpperCase();
        return (
          upper.includes(codeUpper) ||
          upper.includes(item.nameAr) ||
          (item.shortNameAr && upper.includes(item.shortNameAr))
        );
      });

      const arrivalsThisWeek = codeMatches.filter(
        (c) =>
          c.arrivalDate &&
          c.arrivalDate >= todayStr &&
          c.arrivalDate <= sevenDaysLater
      ).length;

      return {
        id: item.id,
        iataCode: item.iataCode,
        icaoCode: item.icaoCode,
        nameAr: item.nameAr,
        nameEn: item.nameEn,
        shortNameAr: item.shortNameAr,
        shortNameEn: item.shortNameEn,
        cityNameAr: item.cityNameAr,
        cityNameEn: item.cityNameEn,
        countryCode: item.countryCode,
        countryNameAr: item.countryNameAr,
        isInternational: item.isInternational,
        isActive: item.isActive,
        displayOrder: item.displayOrder,
        additionalPrice: Number(item.additionalPrice) || 0,
        dotColor: item.dotColor || "bg-[#207281]",
        badgeBg: item.badgeBg || "bg-[#f0f8f9]",
        badgeText: item.badgeText || "text-[#207281]",
        badgeBorder: item.badgeBorder || "border-[#207281]/30",
        notes: item.notes,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
        linkedContractsCount: codeMatches.length,
        arrivalsThisWeek,
      };
    });

    const stats: AirportsStats = {
      total: mappedAirports.length,
      active: mappedAirports.filter((a) => a.isActive).length,
      inactive: mappedAirports.filter((a) => !a.isActive).length,
      international: mappedAirports.filter((a) => a.isInternational).length,
      domestic: mappedAirports.filter((a) => !a.isInternational).length,
      totalArrivalsLinked: mappedAirports.reduce(
        (acc, curr) => acc + curr.linkedContractsCount,
        0
      ),
    };

    return {
      airports: mappedAirports,
      stats,
      currentUserRole: session.role,
    };
  } catch (error) {
    console.error("Error fetching airports:", error);
    throw error;
  }
}

// ==========================================
// 2. Get Dynamic Airport Dropdown Options
// ==========================================
export async function getDynamicAirportOptionsAction(): Promise<
  AirportDropdownOption[]
> {
  try {
    await ensureAirportsTableColumns();

    const list = await db
      .select()
      .from(airports)
      .where(eq(airports.isActive, true))
      .orderBy(asc(airports.displayOrder), asc(airports.nameAr));

    const options: AirportDropdownOption[] = [
      {
        value: "",
        label: "— غير محدد —",
        iataCode: "",
        cityNameAr: "",
        additionalPrice: 0,
        dotColor: "bg-slate-300",
        badgeBg: "bg-slate-50",
        badgeText: "text-slate-500",
        badgeBorder: "border-slate-200",
      },
    ];

    list.forEach((item) => {
      // Standard value format used across Kafaa operations:
      // "ELQ (مطار الأمير نايف بن عبدالعزيز الدولي بالقصيم)"
      const fullValue = `${item.iataCode} (${item.nameAr})`;
      const priceNum = Number(item.additionalPrice) || 0;
      const feeLabel = priceNum > 0 ? ` (+${priceNum.toLocaleString()} ر.س)` : "";
      const shortLabel = `${item.iataCode} (${item.shortNameAr || item.cityNameAr})${feeLabel}`;

      options.push({
        value: fullValue,
        label: shortLabel,
        iataCode: item.iataCode,
        cityNameAr: item.cityNameAr,
        additionalPrice: priceNum,
        dotColor: item.dotColor || "bg-[#207281]",
        badgeBg: item.badgeBg || "bg-[#f0f8f9]",
        badgeText: item.badgeText || "text-[#207281]",
        badgeBorder: item.badgeBorder || "border-[#207281]/30",
      });
    });

    return options;
  } catch (err) {
    console.error("Failed to get dynamic airport options:", err);
    return [];
  }
}

// ==========================================
// 3. Create New Airport
// ==========================================
export async function createAirportAction(input: CreateAirportInput): Promise<{
  success: boolean;
  airport?: AirportItem;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بإضافة مطارات جديدة" };
    }

    const iataCode = input.iataCode.trim().toUpperCase();
    if (!iataCode || iataCode.length < 3 || iataCode.length > 5) {
      return { success: false, error: "رمز المطار IATA غير صالح (3 إلى 5 أحرف بالإنجليزية مثل ELQ)" };
    }

    if (!input.nameAr?.trim() || !input.nameEn?.trim()) {
      return { success: false, error: "يرجى كتابة اسم المطار بالعربية والإنجليزية" };
    }

    if (!input.cityNameAr?.trim() || !input.cityNameEn?.trim()) {
      return { success: false, error: "يرجى تحديد المدينة التابع لها المطار" };
    }

    // Check duplicate IATA
    const existing = await db
      .select()
      .from(airports)
      .where(eq(airports.iataCode, iataCode));

    if (existing.length > 0) {
      return {
        success: false,
        error: `رمز المطار (${iataCode}) مسجل مسبقاً باسم (${existing[0].nameAr})`,
      };
    }

    const preset =
      (input.colorTheme && AIRPORT_COLOR_PRESETS[input.colorTheme]) ||
      AIRPORT_COLOR_PRESETS.teal;

    const [newAirport] = await db
      .insert(airports)
      .values({
        iataCode,
        icaoCode: input.icaoCode?.trim()?.toUpperCase() || null,
        nameAr: input.nameAr.trim(),
        nameEn: input.nameEn.trim(),
        shortNameAr: input.shortNameAr?.trim() || null,
        shortNameEn: input.shortNameEn?.trim() || null,
        cityNameAr: input.cityNameAr.trim(),
        cityNameEn: input.cityNameEn.trim(),
        countryCode: input.countryCode?.trim()?.toUpperCase() || "SA",
        countryNameAr: input.countryNameAr?.trim() || "المملكة العربية السعودية",
        isInternational: input.isInternational !== false,
        isActive: input.isActive !== false,
        displayOrder: input.displayOrder ?? 10,
        additionalPrice: Math.max(0, Number(input.additionalPrice) || 0),
        dotColor: input.dotColor || preset.dotColor,
        badgeBg: input.badgeBg || preset.badgeBg,
        badgeText: input.badgeText || preset.badgeText,
        badgeBorder: input.badgeBorder || preset.badgeBorder,
        notes: input.notes?.trim() || null,
      })
      .returning();

    revalidatePath("/admin/airports");
    revalidatePath("/admin/operations");

    return {
      success: true,
      airport: {
        id: newAirport.id,
        iataCode: newAirport.iataCode,
        icaoCode: newAirport.icaoCode,
        nameAr: newAirport.nameAr,
        nameEn: newAirport.nameEn,
        shortNameAr: newAirport.shortNameAr,
        shortNameEn: newAirport.shortNameEn,
        cityNameAr: newAirport.cityNameAr,
        cityNameEn: newAirport.cityNameEn,
        countryCode: newAirport.countryCode,
        countryNameAr: newAirport.countryNameAr,
        isInternational: newAirport.isInternational,
        isActive: newAirport.isActive,
        displayOrder: newAirport.displayOrder,
        additionalPrice: Number(newAirport.additionalPrice) || 0,
        dotColor: newAirport.dotColor,
        badgeBg: newAirport.badgeBg,
        badgeText: newAirport.badgeText,
        badgeBorder: newAirport.badgeBorder,
        notes: newAirport.notes,
        createdAt: newAirport.createdAt.toISOString(),
        updatedAt: newAirport.updatedAt.toISOString(),
        linkedContractsCount: 0,
        arrivalsThisWeek: 0,
      },
    };
  } catch (error) {
    console.error("Failed to create airport:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "حدث خطأ غير متوقع أثناء حفظ المطار",
    };
  }
}

// ==========================================
// 4. Update Existing Airport
// ==========================================
export async function updateAirportAction(input: UpdateAirportInput): Promise<{
  success: boolean;
  airport?: AirportItem;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتعديل بيانات المطار" };
    }

    if (!input.id) {
      return { success: false, error: "معرف المطار غير صالح" };
    }

    const [current] = await db
      .select()
      .from(airports)
      .where(eq(airports.id, input.id));

    if (!current) {
      return { success: false, error: "المطار المطلوب غير موجود في النظام" };
    }

    const updatePayload: Record<string, any> = {
      updatedAt: new Date(),
    };

    if (input.iataCode !== undefined) {
      const codeUpper = input.iataCode.trim().toUpperCase();
      if (codeUpper !== current.iataCode) {
        // check duplicate
        const dup = await db
          .select()
          .from(airports)
          .where(eq(airports.iataCode, codeUpper));
        if (dup.length > 0) {
          return { success: false, error: `الرمز ${codeUpper} مستخدم بالفعل لمطار آخر` };
        }
      }
      updatePayload.iataCode = codeUpper;
    }

    if (input.icaoCode !== undefined) {
      updatePayload.icaoCode = input.icaoCode.trim().toUpperCase() || null;
    }
    if (input.nameAr !== undefined) updatePayload.nameAr = input.nameAr.trim();
    if (input.nameEn !== undefined) updatePayload.nameEn = input.nameEn.trim();
    if (input.shortNameAr !== undefined) updatePayload.shortNameAr = input.shortNameAr.trim() || null;
    if (input.shortNameEn !== undefined) updatePayload.shortNameEn = input.shortNameEn.trim() || null;
    if (input.cityNameAr !== undefined) updatePayload.cityNameAr = input.cityNameAr.trim();
    if (input.cityNameEn !== undefined) updatePayload.cityNameEn = input.cityNameEn.trim();
    if (input.countryCode !== undefined) updatePayload.countryCode = input.countryCode.trim().toUpperCase();
    if (input.countryNameAr !== undefined) updatePayload.countryNameAr = input.countryNameAr.trim();
    if (input.isInternational !== undefined) updatePayload.isInternational = input.isInternational;
    if (input.isActive !== undefined) updatePayload.isActive = input.isActive;
    if (input.displayOrder !== undefined) updatePayload.displayOrder = input.displayOrder;
    if (input.additionalPrice !== undefined) {
      updatePayload.additionalPrice = Math.max(0, Number(input.additionalPrice) || 0);
    }
    if (input.notes !== undefined) updatePayload.notes = input.notes.trim() || null;

    if (input.colorTheme && AIRPORT_COLOR_PRESETS[input.colorTheme]) {
      const p = AIRPORT_COLOR_PRESETS[input.colorTheme];
      updatePayload.dotColor = p.dotColor;
      updatePayload.badgeBg = p.badgeBg;
      updatePayload.badgeText = p.badgeText;
      updatePayload.badgeBorder = p.badgeBorder;
    } else {
      if (input.dotColor !== undefined) updatePayload.dotColor = input.dotColor;
      if (input.badgeBg !== undefined) updatePayload.badgeBg = input.badgeBg;
      if (input.badgeText !== undefined) updatePayload.badgeText = input.badgeText;
      if (input.badgeBorder !== undefined) updatePayload.badgeBorder = input.badgeBorder;
    }

    const [updated] = await db
      .update(airports)
      .set(updatePayload)
      .where(eq(airports.id, input.id))
      .returning();

    revalidatePath("/admin/airports");
    revalidatePath("/admin/operations");

    return {
      success: true,
      airport: {
        id: updated.id,
        iataCode: updated.iataCode,
        icaoCode: updated.icaoCode,
        nameAr: updated.nameAr,
        nameEn: updated.nameEn,
        shortNameAr: updated.shortNameAr,
        shortNameEn: updated.shortNameEn,
        cityNameAr: updated.cityNameAr,
        cityNameEn: updated.cityNameEn,
        countryCode: updated.countryCode,
        countryNameAr: updated.countryNameAr,
        isInternational: updated.isInternational,
        isActive: updated.isActive,
        displayOrder: updated.displayOrder,
        additionalPrice: Number(updated.additionalPrice) || 0,
        dotColor: updated.dotColor,
        badgeBg: updated.badgeBg,
        badgeText: updated.badgeText,
        badgeBorder: updated.badgeBorder,
        notes: updated.notes,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
        linkedContractsCount: 0,
        arrivalsThisWeek: 0,
      },
    };
  } catch (error) {
    console.error("Failed to update airport:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "حدث خطأ أثناء تعديل بيانات المطار",
    };
  }
}

// ==========================================
// 5. Toggle Airport Active Status
// ==========================================
export async function toggleAirportStatusAction(
  id: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, error: "غير مصرح لك بتغيير حالة المطار" };
    }

    await db
      .update(airports)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(airports.id, id));

    revalidatePath("/admin/airports");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (error) {
    console.error("Failed to toggle airport status:", error);
    return { success: false, error: "تعذر تحديث حالة التفعيل" };
  }
}

// ==========================================
// 6. Delete Airport
// ==========================================
export async function deleteAirportAction(id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "الحذف متاح للمدير العام فقط" };
    }

    const [target] = await db
      .select()
      .from(airports)
      .where(eq(airports.id, id));

    if (!target) {
      return { success: false, error: "المطار غير موجود" };
    }

    // Check if any contracts are actively using this airport code
    const contracts = await db
      .select({ id: recruitmentContracts.id, arrivalAirport: recruitmentContracts.arrivalAirport })
      .from(recruitmentContracts);

    const codeUpper = target.iataCode.toUpperCase();
    const isUsed = contracts.some((c) => {
      if (!c.arrivalAirport) return false;
      return (
        c.arrivalAirport.toUpperCase().includes(codeUpper) ||
        c.arrivalAirport.includes(target.nameAr)
      );
    });

    if (isUsed) {
      return {
        success: false,
        error: `لا يمكن حذف هذا المطار لوجود عقود وعمليات استقدام مرتبطة به حالياً. يمكنك تعطيل المطار بدلاً من حذفه.`,
      };
    }

    await db.delete(airports).where(eq(airports.id, id));

    revalidatePath("/admin/airports");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete airport:", error);
    return { success: false, error: "حدث خطأ أثناء محاولة حذف المطار" };
  }
}

// ==========================================
// 7. Seed All Saudi Airports
// ==========================================
export async function seedAllSaudiAirportsAction(): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || (session.role !== "admin" && session.role !== "employee")) {
      return { success: false, count: 0, error: "غير مصرح لك بإجراء هذه العملية" };
    }

    for (const a of ALL_SAUDI_AIRPORTS) {
      await db
        .insert(airports)
        .values({
          iataCode: a.iataCode,
          icaoCode: a.icaoCode,
          nameAr: a.nameAr,
          nameEn: a.nameEn,
          shortNameAr: a.shortNameAr,
          shortNameEn: a.shortNameEn,
          cityNameAr: a.cityNameAr,
          cityNameEn: a.cityNameEn,
          countryCode: a.countryCode,
          countryNameAr: a.countryNameAr,
          isInternational: a.isInternational,
          isActive: a.isActive,
          displayOrder: a.displayOrder,
          additionalPrice: a.additionalPrice ?? 0,
          dotColor: a.dotColor,
          badgeBg: a.badgeBg,
          badgeText: a.badgeText,
          badgeBorder: a.badgeBorder,
          notes: a.notes,
        })
        .onConflictDoUpdate({
          target: airports.iataCode,
          set: {
            icaoCode: a.icaoCode,
            nameAr: a.nameAr,
            nameEn: a.nameEn,
            shortNameAr: a.shortNameAr,
            shortNameEn: a.shortNameEn,
            cityNameAr: a.cityNameAr,
            cityNameEn: a.cityNameEn,
            countryCode: a.countryCode,
            countryNameAr: a.countryNameAr,
            isInternational: a.isInternational,
            displayOrder: a.displayOrder,
            additionalPrice: a.additionalPrice ?? 0,
            dotColor: a.dotColor,
            badgeBg: a.badgeBg,
            badgeText: a.badgeText,
            badgeBorder: a.badgeBorder,
            notes: a.notes,
            updatedAt: new Date(),
          },
        });
    }

    revalidatePath("/admin/airports");
    revalidatePath("/admin/operations");

    return { success: true, count: ALL_SAUDI_AIRPORTS.length };
  } catch (error) {
    console.error("Failed to seed airports:", error);
    return {
      success: false,
      count: 0,
      error: error instanceof Error ? error.message : "حدث خطأ أثناء استيراد المطارات",
    };
  }
}
