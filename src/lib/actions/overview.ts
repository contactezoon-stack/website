"use server";

import { db } from "@/db";
import { 
  bookingRequests, 
  clients, 
  workerCvs, 
  users, 
  recruitmentContracts 
} from "@/db/schema";
import { eq, desc, sql, gte, lte, and } from "drizzle-orm";

export interface DashboardStats {
  totalWorkers: number;
  publishedWorkers: number;
  totalBookings: number;
  unassignedBookings: number;
  activeContracts: number;
  upcomingArrivals: number;
}

export interface CountryStat {
  code: string;
  name: string;
  flag: string;
  count: number;
  percent: number;
  color: string;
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

export interface DashboardOverviewData {
  stats: DashboardStats;
  countryDistribution: CountryStat[];
  urgentTasks: UrgentTaskItem[];
  recentActivity: RecentActivityItem[];
}

// Helper to normalize and map country data
function getCountryMeta(nationalityRaw: string) {
  const n = (nationalityRaw || "").toLowerCase().trim();
  if (n.includes("phil") || n.includes("فلبين")) {
    return { name: "الفلبين", flag: "🇵🇭", color: "bg-blue-500" };
  }
  if (n.includes("indo") || n.includes("إندونيسيا")) {
    return { name: "إندونيسيا", flag: "🇮🇩", color: "bg-red-500" };
  }
  if (n.includes("ethiop") || n.includes("إثيوبيا")) {
    return { name: "إثيوبيا", flag: "🇪🇹", color: "bg-amber-500" };
  }
  if (n.includes("keny") || n.includes("كينيا")) {
    return { name: "كينيا", flag: "🇰🇪", color: "bg-emerald-500" };
  }
  if (n.includes("sri") || n.includes("سيرلانكا")) {
    return { name: "سيرلانكا", flag: "🇱🇰", color: "bg-orange-500" };
  }
  if (n.includes("ugan") || n.includes("أوغندا")) {
    return { name: "أوغندا", flag: "🇺🇬", color: "bg-purple-500" };
  }
  return { name: nationalityRaw || "أخرى", flag: "🌍", color: "bg-teal-500" };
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
        code: r.nationality,
        name: meta.name,
        flag: meta.flag,
        count: r.count,
        percent,
        color: meta.color,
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
      .from(recruitmentContracts);
    const activeContracts = contractsCountRes?.count || 0;

    const todayStr = new Date().toISOString().split("T")[0];
    const sevenDaysLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const [upcomingArrivalsRes] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(recruitmentContracts)
      .where(
        and(
          gte(recruitmentContracts.arrivalDate, todayStr),
          lte(recruitmentContracts.arrivalDate, sevenDaysLater)
        )
      );
    const upcomingArrivals = upcomingArrivalsRes?.count || 0;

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
        status: booking.status as any,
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

    // Urgent 4: Upcoming arrival flight today or tomorrow
    const immediateArrivals = await db
      .select({
        id: recruitmentContracts.id,
        arrivalAirport: recruitmentContracts.arrivalAirport,
        arrivalTime: recruitmentContracts.arrivalTime,
        arrivalDate: recruitmentContracts.arrivalDate,
      })
      .from(recruitmentContracts)
      .where(eq(recruitmentContracts.arrivalDate, todayStr))
      .limit(1);

    for (const flight of immediateArrivals) {
      urgentTasks.push({
        id: `tsk_flight_${flight.id}`,
        type: "flight",
        title: `وصول رحلة طيران إلى مطار (${flight.arrivalAirport || "القصيم"})`,
        description: `موعد الوصول اليوم الساعة ${flight.arrivalTime || "14:00"} - يلزم حضور المندوب للاستقبال.`,
        time: "اليوم",
        priority: "high",
        href: "/admin/operations",
      });
    }

    return {
      stats: {
        totalWorkers,
        publishedWorkers,
        totalBookings,
        unassignedBookings,
        activeContracts,
        upcomingArrivals,
      },
      countryDistribution,
      urgentTasks,
      recentActivity,
    };
  } catch (error) {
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
      },
      countryDistribution: [],
      urgentTasks: [],
      recentActivity: [],
    };
  }
}
