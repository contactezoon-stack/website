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
    totalActive: 4,
    airports: [],
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-[#0a2c3d]/10">
        <div className="absolute top-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-mono font-bold mb-3 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>النظام متصل وقاعدة بيانات Neon تعمل بكفاءة</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              أهلاً بك، {user.name} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium max-w-xl">
              {user.role === "admin" && "لديك الصلاحية الكاملة لإدارة الأسعار، السير الذاتية، ومتابعة كافة عمليات مساند وموظفي المكتب."}
              {user.role === "employee" && "لوحة العمليات التشغيلية لمتابعة استلام حجوزات العملاء ومسار إجراءات وعقود مساند."}
              {user.role === "external_agency" && "بوابة الشريك الخارجي لرفع السير الذاتية ومتابعة الفحص وتذاكر الطيران لعمالة مكتبك."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center">
              <div className="text-[11px] text-slate-300 font-bold">صلاحية الحساب النشط</div>
              <div className="text-xs font-black text-white mt-0.5">
                {user.role === "admin" && "👑 حساب الأدمن (الإدارة)"}
                {user.role === "employee" && "👔 حساب الموظفين (فريق العمل)"}
                {user.role === "external_agency" && "✈️ لمكاتب العمالة الخارجية"}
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
                  🚨 تنبيه وصول رحلة اليوم
                </span>
                <span className="text-xs font-bold text-rose-100 font-mono">
                  {stats.upcomingArrivals === 1 ? "رحلة واحدة مجدولة" : `${stats.upcomingArrivals} رحلات مجدولة`}
                </span>
              </div>
              <h4 className="text-sm font-black text-white mt-1">
                {stats.arrivalFlightsList[0].workerName} ({stats.arrivalFlightsList[0].nationality}) - {stats.arrivalFlightsList[0].arrivalAirport}
              </h4>
              <p className="text-xs text-rose-100 mt-0.5">
                موعد الوصول: {stats.arrivalFlightsList[0].arrivalDate} الساعة {stats.arrivalFlightsList[0].arrivalTime} • {stats.arrivalFlightsList[0].timeStatusText} • العميل: {stats.arrivalFlightsList[0].clientName} ({stats.arrivalFlightsList[0].clientPhone})
              </p>
            </div>
          </div>

          <Link
            href="/admin/operations"
            className="px-4 py-2.5 rounded-xl bg-white text-rose-700 hover:bg-rose-50 text-xs font-black shadow-sm transition-all flex items-center gap-1.5 shrink-0 self-start sm:self-center"
          >
            <span>شاشة استقبال المطار</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* 2. Primary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <KpiCard
          title="إجمالي السير الذاتية"
          value={String(stats.totalWorkers)}
          subtitle={`${stats.publishedWorkers} معروضة في الموقع العام`}
          icon={Users2}
          trend={{ value: `${stats.totalWorkers} مسجلة`, isPositive: true }}
          accentColor="text-[#207281]"
          bgColor="bg-[#207281]/10"
        />

        <KpiCard
          title="طلبات وحجوزات جديدة"
          value={String(stats.totalBookings)}
          subtitle={stats.unassignedBookings > 0 ? `${stats.unassignedBookings} تحتاج تواصل وتأكيد` : "كافة الطلبات مستلمة ومتابعة"}
          icon={ClipboardList}
          trend={{ 
            value: stats.unassignedBookings > 0 ? `${stats.unassignedBookings} غير مسندة` : "محدث بالكامل", 
            isPositive: stats.unassignedBookings === 0 
          }}
          accentColor="text-amber-600"
          bgColor="bg-amber-500/10"
        />

        <KpiCard
          title="عقود مساند قيد الإجراء"
          value={String(stats.activeContracts)}
          subtitle="بمختلف مراحل الفحص والتفييز"
          icon={FileCheck2}
          trend={{ value: "متابعة مساند المباشرة", isPositive: true }}
          accentColor="text-blue-600"
          bgColor="bg-blue-500/10"
        />

        <KpiCard
          title="رحلات تصل اليوم (أقل من 12 ساعة)"
          value={String(stats.upcomingArrivals)}
          subtitle={
            stats.upcomingArrivals > 0
              ? stats.arrivalFlightsList && stats.arrivalFlightsList.length > 0
                ? `${stats.arrivalFlightsList[0].arrivalAirport} (${stats.arrivalFlightsList[0].arrivalTime || "اليوم"})`
                : "تتطلب حضور مندوب الاستقبال"
              : "لا توجد رحلات تصل اليوم أو خلال 12 ساعة"
          }
          icon={PlaneTakeoff}
          trend={{ 
            value: stats.upcomingArrivals > 0 ? "استقبال عاجل اليوم" : "محدث لحظياً", 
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


