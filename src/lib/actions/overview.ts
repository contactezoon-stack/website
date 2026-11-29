import { getCurrentSession } from "@/lib/auth/session";
import { canManageInternalModule } from "@/lib/auth/roles";

import { db } from "@/db";
import { 
  bookingRequests, 
  clients, 
  workerCvs, 
  users, 
  recruitmentContracts,
  agencies,
  airports
} from "@/db/schema";
import { eq, desc, sql, gte, lte, and, or } from "drizzle-orm";
import { getErrorMessage } from "@/lib/utils/error";

export interface ArrivalFlightDetail {
  contractId: string;
  serialNumber: number;
  workerName: string;
  nationality: string;
  flag: string;
  clientName: string;
  clientPhone: string;
  arrivalAirport: string;
  arrivalDate: string;
  arrivalTime: string;
  hoursRemaining: number;
  timeStatusText: string;
  isToday: boolean;
  isUnder12Hours: boolean;
}

export interface DashboardStats {
  totalWorkers: number;
  publishedWorkers: number;
  totalBookings: number;
  unassignedBookings: number;
  activeContracts: number;
  upcomingArrivals: number; // رحلات تصل اليوم أو متبقي عليها أقل من 12 ساعة
  arrivalFlightsList: ArrivalFlightDetail[];
}

export interface CountryStat {
  code: string;
  name: string;
  flag: string;
  count: number;
  percent: number;
  color: string;
  hex: string;
}

export interface UrgentTaskItem {
  id: string;
  type: "booking" | "wekala" | "review" | "flight";
  title: string;
  description: string;
  time: string;
  priority: "high" | "medium";
  href: string;
}

export interface RecentActivityItem {
  id: string;
  trackingCode: string;
  clientName: string;
  clientPhone: string;
  workerName: string;
  workerCode: string;
  nationality: string;
  flag: string;
  status: "unassigned_new" | "claimed" | "contacted" | "converted_to_contract" | "cancelled";
  statusLabel: string;
  statusColor: string;
  assignedTo?: string;
  date: string;
}

export interface ProfessionStat {
  name: string;
  count: number;
  percent: number;
}

export interface WorkerDetailedStats {
  total: number;
  published: number;
  reserved: number;
  contracted: number;
  pendingReview: number;
  archived: number;
  professions: ProfessionStat[];
  firstTimeCount: number;
  firstTimePercent: number;
  experiencedCount: number;
  experiencedPercent: number;
  muslimCount: number;
  muslimPercent: number;
  nonMuslimCount: number;
  nonMuslimPercent: number;
}

export interface MusanedPipelineStats {
  totalActive: number;
  medicalFit: number;
  medicalUnderProcess: number;
  medicalUnfit: number;
  medicalUnspecified: number;
  wekalaIssued: number;
  wekalaNeed: number;
  visaStamped: number;
  visaUnderProcess: number;
  visaRejected: number;
  flightsScheduled: number;
  flightsArrived: number;
  completedContracts: number;
  medicalProgressPct: number;
  wekalaProgressPct: number;
  visaProgressPct: number;
  flightProgressPct: number;
}

export interface BookingFunnelStats {
  total: number;
  unassignedNew: number;
  claimed: number;
  contacted: number;
  convertedToContract: number;
  cancelled: number;
  conversionRate: number;
}

export interface AgenciesOverviewStats {
  total: number;
  active: number;
  blocked: number;
  verified: number;
  countriesCount: number;
}

export interface AirportsOverviewStats {
  totalActive: number;
  airports: {
    code: string;
    name: string;
    cityName: string;
    count: number;
    additionalPrice: number;
  }[];
}

export interface DashboardOverviewData {
  stats: DashboardStats;
  countryDistribution: CountryStat[];
  contractsDistribution: CountryStat[];
  urgentTasks: UrgentTaskItem[];
  recentActivity: RecentActivityItem[];
  workersStats: WorkerDetailedStats;
  musanedPipeline: MusanedPipelineStats;
  bookingsFunnel: BookingFunnelStats;
  agenciesStats: AgenciesOverviewStats;
  airportsStats: AirportsOverviewStats;
}

// Helper to normalize and map country data
function getCountryMeta(nationalityRaw: string) {
  const n = (nationalityRaw || "").toLowerCase().trim();
  if (n.includes("phil") || n.includes("فلبين")) {
    return { code: "PH", name: "الفلبين", flag: "🇵🇭", color: "bg-blue-500", hex: "#3b82f6" };
  }
  if (n.includes("indo") || n.includes("إندونيسيا") || n.includes("اندونيسيا")) {
    return { code: "ID", name: "إندونيسيا", flag: "🇮🇩", color: "bg-rose-500", hex: "#f43f5e" };
  }
  if (n.includes("ethiop") || n.includes("إثيوبيا") || n.includes("اثيوبيا")) {
    return { code: "ET", name: "إثيوبيا", flag: "🇪🇹", color: "bg-emerald-500", hex: "#10b981" };
  }
  if (n.includes("keny") || n.includes("كينيا")) {
    return { code: "KE", name: "كينيا", flag: "🇰🇪", color: "bg-amber-500", hex: "#f59e0b" };
  }
  if (n.includes("sri") || n.includes("lanka") || n.includes("سيرلانكا") || n.includes("سريلانكا")) {
    return { code: "LK", name: "سيرلانكا", flag: "🇱🇰", color: "bg-orange-500", hex: "#f97316" };
  }
  if (n.includes("ugan") || n.includes("أوغندا") || n.includes("اوغندا")) {
    return { code: "UG", name: "أوغندا", flag: "🇺🇬", color: "bg-purple-500", hex: "#a855f7" };
  }
  return { code: "OTHER", name: nationalityRaw || "أخرى", flag: "🌍", color: "bg-teal-500", hex: "#14b8a6" };
}

// Helper for Arabic relative time formatting
function formatArabicTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "الآن";
  if (diffMinutes < 60) return `منذ ${diffMinutes} دقيقة`;
  if (diffHours < 24 && now.getDate() === date.getDate()) {
    return `اليوم ${date.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}`;
  }
  if (diffDays === 1 || (diffHours < 48 && now.getDate() - date.getDate() === 1)) {
    return `أمس ${date.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}`;
  }
  return date.toLocaleDateString("ar-SA", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// Status badges helper
function getStatusMeta(status: string) {
  switch (status) {
    case "unassigned_new":
      return {
        label: "طلب جديد في الصندوق",
        color: "bg-red-50 text-red-600 border-red-200",
      };
    case "claimed":
      return {
        label: "مستلم وجاري التواصل",
        color: "bg-blue-50 text-blue-600 border-blue-200",
      };
    case "contacted":
      return {
        label: "تم التواصل وتأكيد الرغبة",
        color: "bg-amber-50 text-amber-600 border-amber-200",
      };
    case "converted_to_contract":
      return {
        label: "عقد مساند معتمد",
        color: "bg-emerald-50 text-emerald-600 border-emerald-200",
      };
    case "cancelled":
      return {
        label: "طلب ملغي",
        color: "bg-slate-100 text-slate-500 border-slate-200",
      };
    default:
      return {
        label: status,
        color: "bg-slate-100 text-slate-600 border-slate-200",
      };
  }
}

export async function getDashboardOverviewData(): Promise<DashboardOverviewData> {
  if (!canManageInternalModule(await getCurrentSession(), "dashboard", "canView")) throw new Error("Unauthorized");
  try {
    // 1. Worker Stats & Nationality Breakdown
    const [workersCountRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(workerCvs);
    const totalWorkers = workersCountRes?.count || 0;

    const [publishedWorkersRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(workerCvs)
      .where(eq(workerCvs.status, "published"));
    const publishedWorkers = publishedWorkersRes?.count || 0;

    const [pendingReviewRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(workerCvs)
      .where(eq(workerCvs.status, "pending_admin_review"));
    const pendingReviewWorkers = pendingReviewRes?.count || 0;

    // Nationality grouping
    const natRows = await db
      .select({
        nationality: workerCvs.nationality,
        count: sql<number>`count(*)::int`
      })
      .from(workerCvs)
      .groupBy(workerCvs.nationality)
      .orderBy(sql`count(*)::int DESC`);

    const countryDistribution: CountryStat[] = natRows.map((r) => {
      const meta = getCountryMeta(r.nationality);
      const percent = totalWorkers > 0 ? Math.round((r.count / totalWorkers) * 100) : 0;
      return {
        code: meta.code,
        name: meta.name,
        flag: meta.flag,
        count: r.count,
        percent,
        color: meta.color,
        hex: meta.hex,
      };
    });

    // 2. Booking Stats
    const [bookingsCountRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(bookingRequests);
    const totalBookings = bookingsCountRes?.count || 0;

    const [unassignedCountRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(bookingRequests)
      .where(eq(bookingRequests.status, "unassigned_new"));
    const unassignedBookings = unassignedCountRes?.count || 0;

    // 3. Contracts & Arrivals Stats
    const [contractsCountRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.isArchived, false));
    const activeContracts = contractsCountRes?.count || 0;

    // Active Contracts Distribution by Worker Nationality
    const contractNatRows = await db
      .select({
        nationality: workerCvs.nationality,
        count: sql<number>`count(*)::int`,
      })
      .from(recruitmentContracts)
      .innerJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .where(eq(recruitmentContracts.isArchived, false))
      .groupBy(workerCvs.nationality)
      .orderBy(sql`count(*)::int DESC`);

    // Standard 6 approved recruitment countries
    const standardApprovedCountries = [
      "philippines",
      "indonesia",
      "srilanka",
      "ethiopia",
      "kenya",
      "uganda",
    ];

    const contractsDistMap = new Map<string, CountryStat>();
    standardApprovedCountries.forEach((c) => {
      const meta = getCountryMeta(c);
      contractsDistMap.set(meta.name, {
        code: meta.code,
        name: meta.name,
        flag: meta.flag,
        count: 0,
        percent: 0,
        color: meta.color,
        hex: meta.hex,
      });
    });

    contractNatRows.forEach((r) => {
      const meta = getCountryMeta(r.nationality);
      const existing = contractsDistMap.get(meta.name);
      if (existing) {
        existing.count += r.count;
      } else {
        contractsDistMap.set(meta.name, {
          code: meta.code,
          name: meta.name,
          flag: meta.flag,
          count: r.count,
          percent: 0,
          color: meta.color,
          hex: meta.hex,
        });
      }
    });

    const contractsDistribution: CountryStat[] = Array.from(contractsDistMap.values())
      .map((item) => ({
        ...item,
        percent: activeContracts > 0 ? Math.round((item.count / activeContracts) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || b.percent - a.percent);

    // Current time in Saudi Arabia (UTC+3)
    const now = new Date();
    const saudiTodayStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);

    const twelveHoursLater = new Date(now.getTime() + 12 * 60 * 60 * 1000);
    const saudiTomorrowStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(twelveHoursLater);

    // Candidate flights from recruitmentContracts where isArchived = false
    const arrivalRows = await db
      .select({
        id: recruitmentContracts.id,
        serialNumber: recruitmentContracts.serialNumber,
        arrivalDate: recruitmentContracts.arrivalDate,
        arrivalTime: recruitmentContracts.arrivalTime,
        arrivalAirport: recruitmentContracts.arrivalAirport,
        arrivalCity: recruitmentContracts.arrivalCity,
        musanedContractNumber: recruitmentContracts.musanedContractNumber,
        worker: {
          fullNameAr: workerCvs.fullNameAr,
          fullNameEn: workerCvs.fullNameEn,
          nationality: workerCvs.nationality,
        },
        client: {
          fullName: clients.fullName,
          primaryPhone: clients.primaryPhone,
        }
      })
      .from(recruitmentContracts)
      .innerJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .innerJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .where(
        and(
          eq(recruitmentContracts.isArchived, false),
          sql`${recruitmentContracts.arrivalDate} IS NOT NULL`,
          or(
            eq(recruitmentContracts.arrivalDate, saudiTodayStr),
            eq(recruitmentContracts.arrivalDate, saudiTomorrowStr)
          )
        )
      );

    const arrivalFlightsList: ArrivalFlightDetail[] = [];

    for (const row of arrivalRows) {
      if (!row.arrivalDate) continue;

      const natMeta = getCountryMeta(row.worker?.nationality || "");
      const isToday = row.arrivalDate === saudiTodayStr;
      
      const [arrHourStr, arrMinStr] = (row.arrivalTime || "12:00").split(":");
      const arrHour = parseInt(arrHourStr || "12", 10);
      const arrMin = parseInt(arrMinStr || "0", 10);

      const [yr, mo, dy] = row.arrivalDate.split("-").map(Number);
      const flightUtcMs = Date.UTC(yr, mo - 1, dy, arrHour - 3, arrMin);
      const diffMs = flightUtcMs - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      const isUnder12Hours = diffHours >= -2 && diffHours <= 12;

      if (isToday || isUnder12Hours) {
        let timeStatusText = "";
        if (diffHours < 0) {
          timeStatusText = "وصلت اليوم / بانتظار تأكيد الاستقبال";
        } else if (diffHours < 1) {
          timeStatusText = "باقي أقل من ساعة على الهبوط بالمطار";
        } else {
          timeStatusText = `متبقي قرابة ${Math.round(diffHours)} ساعات على الوصول`;
        }

        arrivalFlightsList.push({
          contractId: row.id,
          serialNumber: row.serialNumber,
          workerName: row.worker?.fullNameAr || row.worker?.fullNameEn || "العاملة",
          nationality: natMeta.name,
          flag: natMeta.flag,
          clientName: row.client?.fullName || "العميل",
          clientPhone: row.client?.primaryPhone || "",
          arrivalAirport: row.arrivalAirport || "مطار القصيم الدولي",
          arrivalDate: row.arrivalDate,
          arrivalTime: row.arrivalTime || "14:00",
          hoursRemaining: Math.round(diffHours),
          timeStatusText,
          isToday,
          isUnder12Hours,
        });
      }
    }

    const upcomingArrivals = arrivalFlightsList.length;

    // 4. Recent Bookings (Full details)
    const recentBookingRows = await db
      .select({
        booking: bookingRequests,
        client: clients,
        worker: workerCvs,
        employee: users,
      })
      .from(bookingRequests)
      .innerJoin(clients, eq(bookingRequests.clientId, clients.id))
      .innerJoin(workerCvs, eq(bookingRequests.workerCvId, workerCvs.id))
      .leftJoin(users, eq(bookingRequests.assignedEmployeeId, users.id))
      .orderBy(desc(bookingRequests.createdAt))
      .limit(8);

    const recentActivity: RecentActivityItem[] = recentBookingRows.map(({ booking, client, worker, employee }) => {
      const natMeta = getCountryMeta(worker.nationality);
      const statusMeta = getStatusMeta(booking.status);
      const createdAtDate = booking.createdAt ? new Date(booking.createdAt) : new Date();

      return {
        id: booking.id,
        trackingCode: booking.trackingCode,
        clientName: client.fullName,
        clientPhone: client.primaryPhone,
        workerName: worker.fullNameAr || worker.fullNameEn,
        workerCode: worker.referenceCode,
        nationality: natMeta.name,
        flag: natMeta.flag,
        status: booking.status as RecentActivityItem["status"],
        statusLabel: statusMeta.label,
        statusColor: statusMeta.color,
        assignedTo: employee?.name || undefined,
        date: formatArabicTime(createdAtDate),
      };
    });

    // 5. Intelligent Urgent Tasks from DB
    const urgentTasks: UrgentTaskItem[] = [];

    // Urgent 1: Unassigned booking requests
    const unassignedRows = recentBookingRows.filter(r => r.booking.status === "unassigned_new");
    for (const item of unassignedRows.slice(0, 2)) {
      const natMeta = getCountryMeta(item.worker.nationality);
      const createdAtDate = item.booking.createdAt ? new Date(item.booking.createdAt) : new Date();
      urgentTasks.push({
        id: `tsk_unassigned_${item.booking.id}`,
        type: "booking",
        title: `طلب استقدام جديد غير مستلم (${item.booking.trackingCode})`,
        description: `العميل: ${item.client.fullName} - طلب حجز عاملة ${natMeta.name} (${item.worker.fullNameAr || item.worker.fullNameEn})`,
        time: formatArabicTime(createdAtDate),
        priority: "high",
        href: "/admin/bookings",
      });
    }

    // Urgent 2: Pending admin review worker CVs
    if (pendingReviewWorkers > 0) {
      urgentTasks.push({
        id: "tsk_pending_cvs",
        type: "review",
        title: pendingReviewWorkers === 1 
          ? "سيرة ذاتية جديدة بانتظار الاعتماد والتسعير" 
          : `${pendingReviewWorkers} سير ذاتية جديدة بانتظار مراجعة الأدمن والتسعير`,
        description: "مرفوعة من المكاتب الخارجية - يلزم مراجعة الراتب وسعر الاستقدام وتفعيل العرض في الموقع.",
        time: "بانتظار الإجراء",
        priority: "high",
        href: "/admin/workers?status=pending_admin_review",
      });
    }

    // Urgent 3: Contracts needing wekala
    const contractsNeedingWekala = await db
      .select({
        id: recruitmentContracts.id,
        musanedContractNumber: recruitmentContracts.musanedContractNumber,
        serialNumber: recruitmentContracts.serialNumber,
        workerCvId: recruitmentContracts.workerCvId,
      })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.wekalaStatus, "need_wekala"))
      .limit(2);

    for (const c of contractsNeedingWekala) {
      urgentTasks.push({
        id: `tsk_wekala_${c.id}`,
        type: "wekala",
        title: "معاملة تتطلب إصدار وتأكيد الوكالة",
        description: `العقد رقم #${c.musanedContractNumber || c.serialNumber} - بانتظار تأكيد التفويض الإلكتروني من مساند.`,
        time: "اليوم",
        priority: "high",
        href: "/admin/operations",
      });
    }

    // Urgent 4: Upcoming arrival flight today or in less than 12 hours
    for (const flight of arrivalFlightsList) {
      urgentTasks.push({
        id: `tsk_flight_${flight.contractId}`,
        type: "flight",
        title: `🚨 وصول رحلة اليوم: العاملة ${flight.workerName} (${flight.nationality})`,
        description: `المطار: ${flight.arrivalAirport} - موعد الوصول: ${flight.arrivalDate} الساعة ${flight.arrivalTime} (${flight.timeStatusText}) - العميل: ${flight.clientName} (${flight.clientPhone}) - يلزم حضور المندوب للاستقبال.`,
        time: flight.isToday ? "اليوم" : "خلال ساعات",
        priority: "high",
        href: "/admin/operations",
      });
    }

    // ==========================================
    // 6. Comprehensive Statistics Aggregations
    // ==========================================
    // A. Workers Detailed Stats
    let workerStatsAgg: {
      total: number;
      published: number;
      reserved: number;
      contracted: number;
      pendingReview: number;
      archived: number;
      muslimCount: number;
      experiencedCount: number;
    } | null = null;
    try {
      const [res] = await db
        .select({
          total: sql<number>`count(*)::int`,
          published: sql<number>`count(CASE WHEN status = 'published' THEN 1 END)::int`,
          reserved: sql<number>`count(CASE WHEN status = 'reserved' THEN 1 END)::int`,
          contracted: sql<number>`count(CASE WHEN status = 'contracted' THEN 1 END)::int`,
          pendingReview: sql<number>`count(CASE WHEN status = 'pending_admin_review' THEN 1 END)::int`,
          archived: sql<number>`count(CASE WHEN status = 'archived' THEN 1 END)::int`,
          muslimCount: sql<number>`count(CASE WHEN LOWER(religion) LIKE '%muslim%' OR religion LIKE '%مسلم%' THEN 1 END)::int`,
          experiencedCount: sql<number>`count(CASE WHEN work_experience IS NOT NULL AND work_experience::text != '[]' AND work_experience::text != 'null' AND length(work_experience::text) > 4 THEN 1 END)::int`,
        })
        .from(workerCvs);
      workerStatsAgg = res;
    } catch (e) {
      console.warn("Could not query detailed worker stats:", e);
    }

    const wTotal = workerStatsAgg?.total || totalWorkers;
    const wExp = workerStatsAgg?.experiencedCount || 0;
    const wFirstTime = Math.max(0, wTotal - wExp);
    const wMuslim = workerStatsAgg?.muslimCount || 0;
    const wNonMuslim = Math.max(0, wTotal - wMuslim);

    let rawProfessions: { profession: string | null; count: number }[] = [];
    try {
      rawProfessions = await db
        .select({
          profession: workerCvs.profession,
          count: sql<number>`count(*)::int`,
        })
        .from(workerCvs)
        .groupBy(workerCvs.profession)
        .orderBy(sql`count(*)::int DESC`)
        .limit(5);
    } catch (e) {
      console.warn("Could not query professions:", e);
    }

    const professions: ProfessionStat[] = rawProfessions.map((p) => ({
      name: p.profession || "عاملة منزلية",
      count: p.count,
      percent: wTotal > 0 ? Math.round((p.count / wTotal) * 100) : 0,
    }));

    const workersStats: WorkerDetailedStats = {
      total: wTotal,
      published: workerStatsAgg?.published || publishedWorkers,
      reserved: workerStatsAgg?.reserved || 0,
      contracted: workerStatsAgg?.contracted || 0,
      pendingReview: workerStatsAgg?.pendingReview || pendingReviewWorkers,
      archived: workerStatsAgg?.archived || 0,
      professions,
      firstTimeCount: wFirstTime,
      firstTimePercent: wTotal > 0 ? Math.round((wFirstTime / wTotal) * 100) : 0,
      experiencedCount: wExp,
      experiencedPercent: wTotal > 0 ? Math.round((wExp / wTotal) * 100) : 0,
      muslimCount: wMuslim,
      muslimPercent: wTotal > 0 ? Math.round((wMuslim / wTotal) * 100) : 0,
      nonMuslimCount: wNonMuslim,
      nonMuslimPercent: wTotal > 0 ? Math.round((wNonMuslim / wTotal) * 100) : 0,
    };

    // B. Musaned Contract Stages Pipeline (Using exact PostgreSQL Enums)
    let contractsAgg: {
      totalActive: number;
      medicalFit: number;
      medicalUnderProcess: number;
      medicalUnfit: number;
      medicalUnspecified: number;
      wekalaIssued: number;
      wekalaNeed: number;
      visaStamped: number;
      visaUnderProcess: number;
      visaRejected: number;
      flightsScheduled: number;
      flightsArrived: number;
      completedContracts: number;
    } | null = null;
    try {
      const [res] = await db
        .select({
          totalActive: sql<number>`count(CASE WHEN is_archived = false THEN 1 END)::int`,
          medicalFit: sql<number>`count(CASE WHEN is_archived = false AND medical_status = 'fit' THEN 1 END)::int`,
          medicalUnderProcess: sql<number>`count(CASE WHEN is_archived = false AND medical_status IN ('under_view', 'new', 'need_payment', 'no_gcc') THEN 1 END)::int`,
          medicalUnfit: sql<number>`count(CASE WHEN is_archived = false AND medical_status = 'unfit' THEN 1 END)::int`,
          medicalUnspecified: sql<number>`count(CASE WHEN is_archived = false AND medical_status = 'unspecified' THEN 1 END)::int`,
          wekalaIssued: sql<number>`count(CASE WHEN is_archived = false AND wekala_status = 'wekala_done' THEN 1 END)::int`,
          wekalaNeed: sql<number>`count(CASE WHEN is_archived = false AND wekala_status = 'need_wekala' THEN 1 END)::int`,
          visaStamped: sql<number>`count(CASE WHEN is_archived = false AND visa_stamping_status = 'visa_stamped' THEN 1 END)::int`,
          visaUnderProcess: sql<number>`count(CASE WHEN is_archived = false AND visa_stamping_status = 'pending' THEN 1 END)::int`,
          visaRejected: sql<number>`count(CASE WHEN is_archived = false AND visa_stamping_status = 'visa_rejected' THEN 1 END)::int`,
          flightsScheduled: sql<number>`count(CASE WHEN is_archived = false AND arrival_date IS NOT NULL THEN 1 END)::int`,
          flightsArrived: sql<number>`count(CASE WHEN arrival_confirmed_at IS NOT NULL THEN 1 END)::int`,
          completedContracts: sql<number>`count(CASE WHEN is_archived = true THEN 1 END)::int`,
        })
        .from(recruitmentContracts);
      contractsAgg = res;
    } catch (e) {
      console.warn("Could not query contracts pipeline stages:", e);
    }

    const cActive = contractsAgg?.totalActive || activeContracts;
    const musanedPipeline: MusanedPipelineStats = {
      totalActive: cActive,
      medicalFit: contractsAgg?.medicalFit || 0,
      medicalUnderProcess: contractsAgg?.medicalUnderProcess || 0,
      medicalUnfit: contractsAgg?.medicalUnfit || 0,
      medicalUnspecified: contractsAgg?.medicalUnspecified || 0,
      wekalaIssued: contractsAgg?.wekalaIssued || 0,
      wekalaNeed: contractsAgg?.wekalaNeed || 0,
      visaStamped: contractsAgg?.visaStamped || 0,
      visaUnderProcess: contractsAgg?.visaUnderProcess || 0,
      visaRejected: contractsAgg?.visaRejected || 0,
      flightsScheduled: contractsAgg?.flightsScheduled || 0,
      flightsArrived: contractsAgg?.flightsArrived || 0,
      completedContracts: contractsAgg?.completedContracts || 0,
      medicalProgressPct: cActive > 0 ? Math.round((((contractsAgg?.medicalFit || 0) + (contractsAgg?.medicalUnderProcess || 0)) / cActive) * 100) : 0,
      wekalaProgressPct: cActive > 0 ? Math.round(((contractsAgg?.wekalaIssued || 0) / cActive) * 100) : 0,
      visaProgressPct: cActive > 0 ? Math.round(((contractsAgg?.visaStamped || 0) / cActive) * 100) : 0,
      flightProgressPct: cActive > 0 ? Math.round(((contractsAgg?.flightsScheduled || 0) / cActive) * 100) : 0,
    };

    // C. Bookings Funnel & Conversion Stats
    let bookingAgg: {
      total: number;
      unassignedNew: number;
      claimed: number;
      contacted: number;
      convertedToContract: number;
      cancelled: number;
    } | null = null;
    try {
      const [res] = await db
        .select({
          total: sql<number>`count(*)::int`,
          unassignedNew: sql<number>`count(CASE WHEN status = 'unassigned_new' THEN 1 END)::int`,
          claimed: sql<number>`count(CASE WHEN status = 'claimed' THEN 1 END)::int`,
          contacted: sql<number>`count(CASE WHEN status = 'contacted' THEN 1 END)::int`,
          convertedToContract: sql<number>`count(CASE WHEN status = 'converted_to_contract' THEN 1 END)::int`,
          cancelled: sql<number>`count(CASE WHEN status = 'cancelled' THEN 1 END)::int`,
        })
        .from(bookingRequests);
      bookingAgg = res;
    } catch (e) {
      console.warn("Could not query booking funnel stats:", e);
    }

    const bTotal = bookingAgg?.total || totalBookings;
    const bConverted = bookingAgg?.convertedToContract || 0;
    const bookingsFunnel: BookingFunnelStats = {
      total: bTotal,
      unassignedNew: bookingAgg?.unassignedNew || unassignedBookings,
      claimed: bookingAgg?.claimed || 0,
      contacted: bookingAgg?.contacted || 0,
      convertedToContract: bConverted,
      cancelled: bookingAgg?.cancelled || 0,
      conversionRate: bTotal > 0 ? Math.round((bConverted / bTotal) * 100) : 0,
    };

    // D. Overseas Agencies Overview (Safely queried)
    let agencyAgg = { total: 0, active: 0, blocked: 0, verified: 0, countriesCount: 0 };
    try {
      const [res] = await db
        .select({
          total: sql<number>`count(*)::int`,
          active: sql<number>`count(CASE WHEN is_blocked = false THEN 1 END)::int`,
          blocked: sql<number>`count(CASE WHEN is_blocked = true THEN 1 END)::int`,
          verified: sql<number>`count(CASE WHEN is_verified = true THEN 1 END)::int`,
          countriesCount: sql<number>`count(DISTINCT country_code)::int`,
        })
        .from(agencies);
      if (res) agencyAgg = res;
    } catch {
      try {
        const [res] = await db
          .select({
            total: sql<number>`count(*)::int`,
            countriesCount: sql<number>`count(DISTINCT country_code)::int`,
          })
          .from(agencies);
        if (res) {
          agencyAgg = { total: res.total, active: res.total, blocked: 0, verified: res.total, countriesCount: res.countriesCount };
        }
      } catch {}
    }

    const agenciesStats: AgenciesOverviewStats = {
      total: agencyAgg.total,
      active: agencyAgg.active,
      blocked: agencyAgg.blocked,
      verified: agencyAgg.verified,
      countriesCount: agencyAgg.countriesCount || 6,
    };

    // E. Airports Overview & Contract Arrival Destination
    let airportsList: AirportsOverviewStats["airports"] = [];
    try {
      const activeAirports = await db
        .select({
          iataCode: airports.iataCode,
          nameAr: airports.nameAr,
          shortNameAr: airports.shortNameAr,
          cityNameAr: airports.cityNameAr,
          additionalPrice: airports.additionalPrice,
        })
        .from(airports)
        .where(eq(airports.isActive, true))
        .orderBy(airports.displayOrder)
        .limit(6);

      const contractAirports = await db
        .select({
          airport: recruitmentContracts.arrivalAirport,
          count: sql<number>`count(*)::int`,
        })
        .from(recruitmentContracts)
        .where(eq(recruitmentContracts.isArchived, false))
        .groupBy(recruitmentContracts.arrivalAirport);

      const airportContractCountMap = new Map<string, number>();
      contractAirports.forEach((ca) => {
        if (ca.airport) {
          airportContractCountMap.set(ca.airport.trim().toUpperCase(), ca.count);
        }
      });

      airportsList = activeAirports.map((ap) => ({
        code: ap.iataCode,
        name: ap.shortNameAr || ap.nameAr,
        cityName: ap.cityNameAr,
        count: airportContractCountMap.get(ap.iataCode.toUpperCase()) || 0,
        additionalPrice: ap.additionalPrice || 0,
      }));
    } catch (e) {
      console.warn("Could not query airports for dashboard overview:", e);
    }

    const airportsStats: AirportsOverviewStats = {
      totalActive: airportsList.length,
      airports: airportsList,
    };

    return {
      stats: {
        totalWorkers,
        publishedWorkers,
        totalBookings,
        unassignedBookings,
        activeContracts,
        upcomingArrivals,
        arrivalFlightsList,
      },
      countryDistribution,
      contractsDistribution,
      urgentTasks,
      recentActivity,
      workersStats,
      musanedPipeline,
      bookingsFunnel,
      agenciesStats,
      airportsStats,
    };
  } catch (error: unknown) {
    console.error("Error fetching dashboard overview data:", error);
    // Fallback in case of temporary DB network hiccup
    return {
      stats: {
        totalWorkers: 0,
        publishedWorkers: 0,
        totalBookings: 0,
        unassignedBookings: 0,
        activeContracts: 0,
        upcomingArrivals: 0,
        arrivalFlightsList: [],
      },
      countryDistribution: [],
      contractsDistribution: [],
      urgentTasks: [],
      recentActivity: [],
      workersStats: {
        total: 0,
        published: 0,
        reserved: 0,
        contracted: 0,
        pendingReview: 0,
        archived: 0,
        professions: [],
        firstTimeCount: 0,
        firstTimePercent: 0,
        experiencedCount: 0,
        experiencedPercent: 0,
        muslimCount: 0,
        muslimPercent: 0,
        nonMuslimCount: 0,
        nonMuslimPercent: 0,
      },
      musanedPipeline: {
        totalActive: 0,
        medicalFit: 0,
        medicalUnderProcess: 0,
        medicalUnfit: 0,
        medicalUnspecified: 0,
        wekalaIssued: 0,
        wekalaNeed: 0,
        visaStamped: 0,
        visaUnderProcess: 0,
        visaRejected: 0,
        flightsScheduled: 0,
        flightsArrived: 0,
        completedContracts: 0,
        medicalProgressPct: 0,
        wekalaProgressPct: 0,
        visaProgressPct: 0,
        flightProgressPct: 0,
      },
      bookingsFunnel: {
        total: 0,
        unassignedNew: 0,
        claimed: 0,
        contacted: 0,
        convertedToContract: 0,
        cancelled: 0,
        conversionRate: 0,
      },
      agenciesStats: {
        total: 0,
        active: 0,
        blocked: 0,
        verified: 0,
        countriesCount: 0,
      },
      airportsStats: {
        totalActive: 0,
        airports: [],
      },
    };
  }
}
