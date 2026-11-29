"use client";

import React from "react";
import Link from "next/link";
import { 
  Users2, 
  ClipboardList, 
  FileCheck2, 
  PlaneTakeoff, 
  TrendingUp, 
  Crown,
  Sparkles,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Building2,
  Globe2
} from "lucide-react";
import { SessionUser } from "@/lib/auth/roles";
import { 
  DashboardStats, 
  CountryStat, 
  UrgentTaskItem, 
  RecentActivityItem,
  WorkerDetailedStats,
  MusanedPipelineStats,
  BookingFunnelStats,
  AgenciesOverviewStats,
  AirportsOverviewStats
} from "@/lib/actions/overview";
import { KpiCard } from "./kpi-card";
import { UrgentTasksBox } from "./urgent-tasks-box";
import { RecentActivityTable } from "./recent-activity-table";
import { ContractsDistributionChart } from "./contracts-distribution-chart";
import { MusanedPipelineCard } from "./musaned-pipeline-card";
import { DetailedStatsGrid } from "./detailed-stats-grid";

import { useTranslation } from "@/i18n/context";

interface OverviewViewProps {
  user: SessionUser;
  stats: DashboardStats;
  countryDistribution: CountryStat[];
  contractsDistribution?: CountryStat[];
  urgentTasks: UrgentTaskItem[];
  recentActivity: RecentActivityItem[];
  workersStats?: WorkerDetailedStats;
  musanedPipeline?: MusanedPipelineStats;
  bookingsFunnel?: BookingFunnelStats;
  agenciesStats?: AgenciesOverviewStats;
  airportsStats?: AirportsOverviewStats;
}

export function OverviewView({ 
  user, 
  stats, 
  countryDistribution, 
  contractsDistribution = [],
  urgentTasks, 
  recentActivity,
  workersStats,
  musanedPipeline,
  bookingsFunnel,
  agenciesStats,
  airportsStats
}: OverviewViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const isAgency = user.role === "external_agency";

  // Safe fallbacks for optional stats objects
  const defaultWorkerStats: WorkerDetailedStats = workersStats || {
    total: stats.totalWorkers,
    published: stats.publishedWorkers,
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
  };

  const defaultPipeline: MusanedPipelineStats = musanedPipeline || {
    totalActive: stats.activeContracts,
    medicalFit: 0,
    medicalUnderProcess: 0,
    medicalUnfit: 0,
    medicalUnspecified: 0,
    wekalaIssued: 0,
    wekalaNeed: 0,
    visaStamped: 0,
    visaUnderProcess: 0,
    visaRejected: 0,
    flightsScheduled: stats.upcomingArrivals,
    flightsArrived: 0,
    completedContracts: 0,
    medicalProgressPct: 0,
    wekalaProgressPct: 0,
    visaProgressPct: 0,
    flightProgressPct: 0,
  };

  const defaultFunnel: BookingFunnelStats = bookingsFunnel || {
    total: stats.totalBookings,
    unassignedNew: stats.unassignedBookings,
    claimed: 0,
    contacted: 0,
    convertedToContract: 0,
    cancelled: 0,
    conversionRate: 0,
  };

  const defaultAgencies: AgenciesOverviewStats = agenciesStats || {
    total: 0,
    active: 0,
    blocked: 0,
    verified: 0,
    countriesCount: 6,
  };

  const defaultAirports: AirportsOverviewStats = airportsStats || {
    totalActive: 0,
    airports: [],
  };

  return (
    <div className="space-y-6" dir={direction}>
      
      {/* 1. Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-[#0a2c3d]/10">
        <div className="absolute top-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-mono font-bold mb-3 border border-white/15">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {isAr
                  ? `ملخص التشغيل المباشر • ${stats.activeContracts} عقد قيد المتابعة`
                  : `Live Operations Summary • ${stats.activeContracts} Active Contracts`}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isAr ? `أهلاً بك، ${user.name} 👋` : `Welcome back, ${user.name} 👋`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium max-w-xl">
              {user.role === "admin" && (isAr ? "لديك الصلاحية الكاملة لإدارة الأسعار، السير الذاتية، ومتابعة كافة عمليات مساند وموظفي المكتب." : "Full access to manage recruitment pricing, worker profiles, Musaned workflow operations, and staff.")}
              {user.role === "employee" && (isAr ? "لوحة العمليات التشغيلية لمتابعة استلام حجوزات العملاء ومسار إجراءات وعقود مساند." : "Operations dashboard to manage incoming customer bookings and track Musaned processing stages.")}
              {user.role === "external_agency" && (isAr ? "بوابة الشريك الخارجي لرفع السير الذاتية ومتابعة الفحص وتذاكر الطيران لعمالة مكتبك." : "Agency portal to submit candidate profiles, monitor medical results, and coordinate flight bookings.")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center">
              <div className="text-[11px] text-slate-300 font-bold">{isAr ? "صلاحية الحساب النشط" : "Active Account Role"}</div>
              <div className="text-xs font-black text-white mt-0.5">
                {user.role === "admin" && (isAr ? "👑 حساب الأدمن (الإدارة)" : "👑 Admin Account")}
                {user.role === "employee" && (isAr ? "👔 حساب الموظفين (فريق العمل)" : "👔 Staff Member")}
                {user.role === "external_agency" && (isAr ? "✈️ لمكاتب العمالة الخارجية" : "✈️ External Agency")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Urgent Arrival Flight Alert Banner (if flights arrive today or < 12 hours) */}
      {stats.upcomingArrivals > 0 && stats.arrivalFlightsList && stats.arrivalFlightsList.length > 0 && (
        <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-amber-600 rounded-2xl p-4 sm:p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-300 border border-white/20">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 animate-pulse">
              <PlaneTakeoff className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full text-white">
                  {isAr ? "🚨 تنبيه وصول رحلة اليوم" : "🚨 Flight Arrival Alert Today"}
                </span>
                <span className="text-xs font-bold text-rose-100 font-mono">
                  {isAr 
                    ? (stats.upcomingArrivals === 1 ? "رحلة واحدة مجدولة" : `${stats.upcomingArrivals} رحلات مجدولة`)
                    : `${stats.upcomingArrivals} flight(s) scheduled`}
                </span>
              </div>
              <h4 className="text-sm font-black text-white mt-1">
                {stats.arrivalFlightsList[0].workerName} ({stats.arrivalFlightsList[0].nationality}) - {stats.arrivalFlightsList[0].arrivalAirport}
              </h4>
              <p className="text-xs text-rose-100 mt-0.5">
                {isAr
                  ? `موعد الوصول: ${stats.arrivalFlightsList[0].arrivalDate} الساعة ${stats.arrivalFlightsList[0].arrivalTime} • ${stats.arrivalFlightsList[0].timeStatusText} • العميل: ${stats.arrivalFlightsList[0].clientName} (${stats.arrivalFlightsList[0].clientPhone})`
                  : `Arrival: ${stats.arrivalFlightsList[0].arrivalDate} at ${stats.arrivalFlightsList[0].arrivalTime} • ${stats.arrivalFlightsList[0].timeStatusText} • Client: ${stats.arrivalFlightsList[0].clientName} (${stats.arrivalFlightsList[0].clientPhone})`}
              </p>
            </div>
          </div>

          <Link
            href="/admin/operations"
            className="px-4 py-2.5 rounded-xl bg-white text-rose-700 hover:bg-rose-50 text-xs font-black shadow-sm transition-all flex items-center gap-1.5 shrink-0 self-start sm:self-center"
          >
            <span>{isAr ? "شاشة استقبال المطار" : "Airport Reception Screen"}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* 2. Primary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <KpiCard
          title={isAr ? "إجمالي السير الذاتية" : "Total Candidates (CVs)"}
          value={String(stats.totalWorkers)}
          subtitle={isAr ? `${stats.publishedWorkers} معروضة في الموقع العام` : `${stats.publishedWorkers} published on public website`}
          icon={Users2}
          trend={{ value: isAr ? `${stats.totalWorkers} مسجلة` : `${stats.totalWorkers} Registered`, isPositive: true }}
          accentColor="text-[#207281]"
          bgColor="bg-[#207281]/10"
        />

        <KpiCard
          title={isAr ? "طلبات وحجوزات جديدة" : "New Bookings & Leads"}
          value={String(stats.totalBookings)}
          subtitle={stats.unassignedBookings > 0 
            ? (isAr ? `${stats.unassignedBookings} تحتاج تواصل وتأكيد` : `${stats.unassignedBookings} require follow-up`) 
            : (isAr ? "كافة الطلبات مستلمة ومتابعة" : "All bookings assigned and tracked")}
          icon={ClipboardList}
          trend={{ 
            value: stats.unassignedBookings > 0 
              ? (isAr ? `${stats.unassignedBookings} غير مسندة` : `${stats.unassignedBookings} Unassigned`) 
              : (isAr ? "محدث بالكامل" : "Up to date"), 
            isPositive: stats.unassignedBookings === 0 
          }}
          accentColor="text-amber-600"
          bgColor="bg-amber-500/10"
        />

        <KpiCard
          title={isAr ? "عقود مساند قيد الإجراء" : "Active Musaned Contracts"}
          value={String(stats.activeContracts)}
          subtitle={isAr ? "بمختلف مراحل الفحص والتفييز" : "In medical, wekala, or visa stages"}
          icon={FileCheck2}
          trend={{ value: isAr ? "متابعة مساند المباشرة" : "Musaned Live Track", isPositive: true }}
          accentColor="text-blue-600"
          bgColor="bg-blue-500/10"
        />

        <KpiCard
          title={isAr ? "رحلات تصل اليوم (أقل من 12 ساعة)" : "Arrival Flights Today (<12h)"}
          value={String(stats.upcomingArrivals)}
          subtitle={
            stats.upcomingArrivals > 0
              ? stats.arrivalFlightsList && stats.arrivalFlightsList.length > 0
                ? `${stats.arrivalFlightsList[0].arrivalAirport} (${stats.arrivalFlightsList[0].arrivalTime || (isAr ? "اليوم" : "Today")})`
                : (isAr ? "تتطلب حضور مندوب الاستقبال" : "Requires airport pickup delegate")
              : (isAr ? "لا توجد رحلات تصل اليوم أو خلال 12 ساعة" : "No flights arriving today or within 12h")
          }
          icon={PlaneTakeoff}
          trend={{ 
            value: stats.upcomingArrivals > 0 
              ? (isAr ? "استقبال عاجل اليوم" : "Urgent Arrival") 
              : (isAr ? "محدث لحظياً" : "Live Synced"), 
            isPositive: stats.upcomingArrivals === 0 
          }}
          accentColor={stats.upcomingArrivals > 0 ? "text-rose-600" : "text-emerald-600"}
          bgColor={stats.upcomingArrivals > 0 ? "bg-rose-500/10" : "bg-emerald-500/10"}
        />
      </div>

      {/* 3. Visual Analytics: Country Donut Chart + Musaned Pipeline Stages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Country Distribution Donut Chart */}
        <ContractsDistributionChart
          contractsDistribution={contractsDistribution}
          countryDistribution={countryDistribution}
        />

        {/* Musaned Pipeline Operational Stages */}
        <MusanedPipelineCard pipeline={defaultPipeline} />
      </div>

      {/* 4. Comprehensive 4-Category Statistics Grid (Workers, Bookings Funnel, Agencies, Airports) */}
      <DetailedStatsGrid
        workersStats={defaultWorkerStats}
        bookingsFunnel={defaultFunnel}
        agenciesStats={defaultAgencies}
        airportsStats={defaultAirports}
      />

      {/* 5. Bottom Section: Recent Activity (2 Cols) + Repositioned Urgent Tasks (1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Cols: Recent Activity Table */}
        <div className="lg:col-span-2">
          <RecentActivityTable activity={recentActivity} />
        </div>

        {/* Right 1 Col: Repositioned & Compact Urgent Tasks Box */}
        <div className="lg:col-span-1">
          <UrgentTasksBox tasks={urgentTasks} />
        </div>
      </div>

    </div>
  );
}


