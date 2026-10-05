"use client";

import React from "react";
import Link from "next/link";
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  Building2, 
  Plane, 
  CheckCircle2, 
  Clock, 
  ArrowLeft, 
  Sparkles,
  HeartHandshake,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Percent
} from "lucide-react";
import type { 
  WorkerDetailedStats, 
  BookingFunnelStats, 
  AgenciesOverviewStats, 
  AirportsOverviewStats 
} from "@/lib/actions/overview";

import { useTranslation } from "@/i18n/context";
import { ArrowRight } from "lucide-react";

interface DetailedStatsGridProps {
  workersStats: WorkerDetailedStats;
  bookingsFunnel: BookingFunnelStats;
  agenciesStats: AgenciesOverviewStats;
  airportsStats: AirportsOverviewStats;
}

export function DetailedStatsGrid({
  workersStats,
  bookingsFunnel,
  agenciesStats,
  airportsStats,
}: DetailedStatsGridProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const supportedCountries = [
    { name: isAr ? "الفلبين" : "Philippines", flag: "🇵🇭" },
    { name: isAr ? "إندونيسيا" : "Indonesia", flag: "🇮🇩" },
    { name: isAr ? "إثيوبيا" : "Ethiopia", flag: "🇪🇹" },
    { name: isAr ? "كينيا" : "Kenya", flag: "🇰🇪" },
    { name: isAr ? "سيرلانكا" : "Sri Lanka", flag: "🇱🇰" },
    { name: isAr ? "أوغندا" : "Uganda", flag: "🇺🇬" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#207281]" />
            <span>{isAr ? "الإحصائيات الشاملة وتحليلات المنظومة" : "Comprehensive Platform Analytics"}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {isAr 
              ? "رصد تفصيلي ودقيق لكافة الكوادر، مسار الحجوزات، المكاتب الخارجية، والخدمات اللوجستية"
              : "Detailed tracking of candidate pool, booking conversion, overseas agencies, and logistics"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        
        {/* ========================================================= */}
        {/* CARD 1: WORKERS & PROFESSIONS BREAKDOWN */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#207281]/10 text-[#207281] flex items-center justify-center font-bold">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900">{isAr ? "الكوادر والعمالة" : "Candidates & Pool"}</h3>
                  <span className="text-[10px] text-slate-400">{isAr ? "توزيع السير والمهن" : "CV & Profession Breakdown"}</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-slate-900 px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200">
                {workersStats.total} {isAr ? "سيرة" : "CVs"}
              </span>
            </div>

            {/* Status Pills */}
            <div className="grid grid-cols-2 gap-1.5 mb-3.5">
              <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between">
                <span className="text-[11px] text-emerald-800 font-bold">{isAr ? "متاح للعرض" : "Available"}</span>
                <span className="text-xs font-mono font-black text-emerald-700">{workersStats.published}</span>
              </div>
              <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-100 flex items-center justify-between">
                <span className="text-[11px] text-amber-800 font-bold">{isAr ? "محجوز" : "Reserved"}</span>
                <span className="text-xs font-mono font-black text-amber-700">{workersStats.reserved}</span>
              </div>
              <div className="p-2 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
                <span className="text-[11px] text-blue-800 font-bold">{isAr ? "معتمد بعقد" : "Contracted"}</span>
                <span className="text-xs font-mono font-black text-blue-700">{workersStats.contracted}</span>
              </div>
              <div className="p-2 rounded-xl bg-purple-50/70 border border-purple-100 flex items-center justify-between">
                <span className="text-[11px] text-purple-800 font-bold">{isAr ? "قيد الاعتماد" : "Reviewing"}</span>
                <span className="text-xs font-mono font-black text-purple-700">{workersStats.pendingReview}</span>
              </div>
            </div>

            {/* Professions list */}
            <div className="space-y-2 mb-3">
              <div className="text-[11px] font-bold text-slate-500 mb-1">{isAr ? "المهن الأكثر تسجيلاً:" : "Top Professions:"}</div>
              {workersStats.professions.length > 0 ? (
                workersStats.professions.slice(0, 3).map((prof, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-700">{prof.name}</span>
                      <span className="text-slate-500 font-mono text-[10px]">{prof.count} ({prof.percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-[#207281] to-teal-400 rounded-full" 
                        style={{ width: `${Math.max(prof.percent, 8)}%` }} 
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-[11px] text-slate-400 py-1">{isAr ? "لا توجد مهن مسجلة حالياً" : "No registered professions yet"}</div>
              )}
            </div>

            {/* Sub Metrics: Religion & Experience */}
            <div className="pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px]">
              <div className="flex items-center justify-between text-slate-600 bg-slate-50 p-1.5 rounded-lg">
                <span>{isAr ? "مسلمة:" : "Muslim:"}</span>
                <strong className="text-slate-900 font-mono">{workersStats.muslimPercent}%</strong>
              </div>
              <div className="flex items-center justify-between text-slate-600 bg-slate-50 p-1.5 rounded-lg">
                <span>{isAr ? "خبرة سابقة:" : "Experienced:"}</span>
                <strong className="text-slate-900 font-mono">{workersStats.experiencedPercent}%</strong>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/workers"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>{isAr ? "إدارة كافة السير الذاتية" : "Manage All Candidates"}</span>
              <ArrowIcon className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CARD 2: BOOKINGS FUNNEL & CONVERSION */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900">{isAr ? "الحجوزات والتحويل" : "Bookings & Conversion"}</h3>
                  <span className="text-[10px] text-slate-400">{isAr ? "قمع المبيعات ومساند" : "Sales Funnel & Musaned"}</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-amber-700 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200">
                {bookingsFunnel.total} {isAr ? "طلبات" : "orders"}
              </span>
            </div>

            {/* Conversion Rate Highlight */}
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#0a2c3d] to-[#124254] text-white mb-3.5 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-300 font-bold">{isAr ? "معدل تحويل العقود" : "Contract Conversion Rate"}</div>
                <div className="text-xl font-black font-mono mt-0.5 flex items-center gap-1">
                  <span>{bookingsFunnel.conversionRate}%</span>
                </div>
                <div className="text-[9px] text-slate-300 mt-0.5">{isAr ? "من الحجوزات إلى عقود مساند" : "From leads to official Musaned contracts"}</div>
              </div>
              <div className="w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-emerald-300">
                <Percent className="w-5 h-5" />
              </div>
            </div>

            {/* Funnel Steps */}
            <div className="space-y-2 mb-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-[11px]">
                <span className="font-bold text-slate-700">{isAr ? "طلبات جديدة واردة" : "New Incoming Requests"}</span>
                <span className="font-mono font-black text-rose-600">{bookingsFunnel.unassignedNew}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-[11px]">
                <span className="font-bold text-slate-700">{isAr ? "قيد المتابعة والتأكيد" : "In Progress & Claimed"}</span>
                <span className="font-mono font-black text-amber-600">{bookingsFunnel.contacted + bookingsFunnel.claimed}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 border border-emerald-100 text-[11px]">
                <span className="font-bold text-emerald-800">{isAr ? "تحولت لعقد مساند" : "Converted to Musaned"}</span>
                <span className="font-mono font-black text-emerald-700">{bookingsFunnel.convertedToContract}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/bookings"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>{isAr ? "متابعة صندوق الحجوزات" : "View Bookings Inbox"}</span>
              <ArrowIcon className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CARD 3: OVERSEAS AGENCIES */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900">{isAr ? "المكاتب الخارجية" : "Overseas Agencies"}</h3>
                  <span className="text-[10px] text-slate-400">{isAr ? "شركاء التعاقد والتوريد" : "Recruitment Partners"}</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-blue-700 px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200">
                {agenciesStats.total} {isAr ? "مكاتب" : "agencies"}
              </span>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-2 mb-3.5">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <div className="text-[10px] text-slate-400 font-bold">{isAr ? "مكاتب معتمدة ونشطة" : "Active Verified"}</div>
                <div className="text-lg font-black font-mono text-emerald-600 mt-0.5">{agenciesStats.active}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <div className="text-[10px] text-slate-400 font-bold">{isAr ? "دول الاستقدام" : "Countries"}</div>
                <div className="text-lg font-black font-mono text-[#207281] mt-0.5">{agenciesStats.countriesCount || 6} {isAr ? "دول" : "countries"}</div>
              </div>
            </div>

            {/* Countries Pill List */}
            <div className="space-y-1.5 mb-2">
              <div className="text-[11px] font-bold text-slate-500 mb-1">{isAr ? "الدول المعتمدة المربوطة:" : "Connected Countries:"}</div>
              <div className="flex flex-wrap gap-1">
                {supportedCountries.map((c, i) => (
                  <span 
                    key={i} 
                    className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200/60"
                  >
                    <span>{c.flag}</span>
                    <span>{c.name}</span>
                  </span>
                ))}
              </div>
            </div>

            {agenciesStats.blocked > 0 && (
              <div className="text-[10px] font-bold text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-200 mt-2">
                {isAr ? `يوجد ${agenciesStats.blocked} مكتب محظور أو تحت التدقيق` : `${agenciesStats.blocked} agency under review or blocked`}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/agencies"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>{isAr ? "دليل مكاتب التعاقد" : "Agency Directory"}</span>
              <ArrowIcon className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CARD 4: AIRPORTS & LOGISTICS */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
                  <Plane className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900">{isAr ? "المطارات واللوجستيات" : "Airports & Logistics"}</h3>
                  <span className="text-[10px] text-slate-400">{isAr ? "منافذ وتكلفة التوصيل" : "Arrival Hubs & Fees"}</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-purple-700 px-2 py-0.5 rounded-lg bg-purple-50 border border-purple-200">
                {airportsStats.totalActive} {isAr ? "مطارات" : "airports"}
              </span>
            </div>

            {/* Airports with delivery fees */}
            <div className="space-y-2 mb-2">
              <div className="text-[11px] font-bold text-slate-500 mb-1">{isAr ? "المطارات ورسوم التوصيل:" : "Airports & Delivery Fees:"}</div>
              {airportsStats.airports.length > 0 ? (
                airportsStats.airports.slice(0, 4).map((ap, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-500 text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        {ap.code}
                      </span>
                      <span className="font-bold text-slate-800">{ap.name}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {ap.additionalPrice > 0 ? (
                        <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                          +{ap.additionalPrice} {isAr ? "ر.س" : "SAR"}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          {isAr ? "أساسي" : "Standard"}
                        </span>
                      )}

                      {ap.count > 0 && (
                        <span className="text-[10px] font-mono font-black text-[#207281] bg-teal-50 px-1.5 py-0.5 rounded">
                          {ap.count} {isAr ? "وصول" : "arrivals"}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-[11px] text-slate-400 py-1">{isAr ? "المطارات مفعلة وفق المسارات المعتمدة" : "Airports active by standard routes"}</div>
              )}
            </div>

            <div className="p-2 rounded-lg bg-teal-50/70 border border-teal-100 text-[10px] text-teal-800 mt-2 flex items-center justify-between">
              <span>{isAr ? "التسعيرة مطبقة آلياً في الحجز" : "Rates automatically applied in bookings"}</span>
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/airports"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>{isAr ? "إدارة تسعيرة المطارات" : "Manage Airport Pricing"}</span>
              <ArrowIcon className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

