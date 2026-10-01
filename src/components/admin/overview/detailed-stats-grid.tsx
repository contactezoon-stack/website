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
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#207281]" />
            <span>الإحصائيات الشاملة وتحليلات المنظومة</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            رصد تفصيلي ودقيق لكافة الكوادر، مسار الحجوزات، المكاتب الخارجية، والخدمات اللوجستية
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
                  <h3 className="text-xs font-black text-slate-900">الكوادر والعمالة</h3>
                  <span className="text-[10px] text-slate-400">توزيع السير والمهن</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-slate-900 px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200">
                {workersStats.total} سيرة
              </span>
            </div>

            {/* Status Pills */}
            <div className="grid grid-cols-2 gap-1.5 mb-3.5">
              <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between">
                <span className="text-[11px] text-emerald-800 font-bold">متاح للعرض</span>
                <span className="text-xs font-mono font-black text-emerald-700">{workersStats.published}</span>
              </div>
              <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-100 flex items-center justify-between">
                <span className="text-[11px] text-amber-800 font-bold">محجوز</span>
                <span className="text-xs font-mono font-black text-amber-700">{workersStats.reserved}</span>
              </div>
              <div className="p-2 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
                <span className="text-[11px] text-blue-800 font-bold">معتمد بعقد</span>
                <span className="text-xs font-mono font-black text-blue-700">{workersStats.contracted}</span>
              </div>
              <div className="p-2 rounded-xl bg-purple-50/70 border border-purple-100 flex items-center justify-between">
                <span className="text-[11px] text-purple-800 font-bold">قيد الاعتماد</span>
                <span className="text-xs font-mono font-black text-purple-700">{workersStats.pendingReview}</span>
              </div>
            </div>

            {/* Professions list */}
            <div className="space-y-2 mb-3">
              <div className="text-[11px] font-bold text-slate-500 mb-1">المهن الأكثر تسجيلاً:</div>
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
                <div className="text-[11px] text-slate-400 py-1">لا توجد مهن مسجلة حالياً</div>
              )}
            </div>

            {/* Sub Metrics: Religion & Experience */}
            <div className="pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px]">
              <div className="flex items-center justify-between text-slate-600 bg-slate-50 p-1.5 rounded-lg">
                <span>مسلمة:</span>
                <strong className="text-slate-900 font-mono">{workersStats.muslimPercent}%</strong>
              </div>
              <div className="flex items-center justify-between text-slate-600 bg-slate-50 p-1.5 rounded-lg">
                <span>خبرة سابقة:</span>
                <strong className="text-slate-900 font-mono">{workersStats.experiencedPercent}%</strong>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/workers"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>إدارة كافة السير الذاتية</span>
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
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
                  <h3 className="text-xs font-black text-slate-900">الحجوزات والتحويل</h3>
                  <span className="text-[10px] text-slate-400">قمع المبيعات ومساند</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-amber-700 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200">
                {bookingsFunnel.total} طلبات
              </span>
            </div>

            {/* Conversion Rate Highlight */}
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#0a2c3d] to-[#124254] text-white mb-3.5 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-300 font-bold">معدل تحويل العقود</div>
                <div className="text-xl font-black font-mono mt-0.5 flex items-center gap-1">
                  <span>{bookingsFunnel.conversionRate}%</span>
                </div>
                <div className="text-[9px] text-slate-300 mt-0.5">من الحجوزات إلى عقود مساند</div>
              </div>
              <div className="w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-emerald-300">
                <Percent className="w-5 h-5" />
              </div>
            </div>

            {/* Funnel Steps */}
            <div className="space-y-2 mb-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-[11px]">
                <span className="font-bold text-slate-700">طلبات جديدة واردة</span>
                <span className="font-mono font-black text-rose-600">{bookingsFunnel.unassignedNew}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-[11px]">
                <span className="font-bold text-slate-700">قيد المتابعة والتأكيد</span>
                <span className="font-mono font-black text-amber-600">{bookingsFunnel.contacted + bookingsFunnel.claimed}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 border border-emerald-100 text-[11px]">
                <span className="font-bold text-emerald-800">تحولت لعقد مساند</span>
                <span className="font-mono font-black text-emerald-700">{bookingsFunnel.convertedToContract}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/bookings"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>متابعة صندوق الحجوزات</span>
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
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
                  <h3 className="text-xs font-black text-slate-900">المكاتب الخارجية</h3>
                  <span className="text-[10px] text-slate-400">شركاء التعاقد والتوريد</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-blue-700 px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200">
                {agenciesStats.total} مكاتب
              </span>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-2 mb-3.5">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <div className="text-[10px] text-slate-400 font-bold">مكاتب معتمدة ونشطة</div>
                <div className="text-lg font-black font-mono text-emerald-600 mt-0.5">{agenciesStats.active}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <div className="text-[10px] text-slate-400 font-bold">دول الاستقدام</div>
                <div className="text-lg font-black font-mono text-[#207281] mt-0.5">{agenciesStats.countriesCount || 6} دول</div>
              </div>
            </div>

            {/* Countries Pill List */}
            <div className="space-y-1.5 mb-2">
              <div className="text-[11px] font-bold text-slate-500 mb-1">الدول المعتمدة المربوطة:</div>
              <div className="flex flex-wrap gap-1">
                {[
                  { name: "الفلبين", flag: "🇵🇭" },
                  { name: "إندونيسيا", flag: "🇮🇩" },
                  { name: "إثيوبيا", flag: "🇪🇹" },
                  { name: "كينيا", flag: "🇰🇪" },
                  { name: "سيرلانكا", flag: "🇱🇰" },
                  { name: "أوغندا", flag: "🇺🇬" },
                ].map((c, i) => (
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
                يوجد {agenciesStats.blocked} مكتب محظور أو تحت التدقيق
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/agencies"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>دليل مكاتب التعاقد</span>
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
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
                  <h3 className="text-xs font-black text-slate-900">المطارات واللوجستيات</h3>
                  <span className="text-[10px] text-slate-400">منافذ وتكلفة التوصيل</span>
                </div>
              </div>
              <span className="text-xs font-mono font-black text-purple-700 px-2 py-0.5 rounded-lg bg-purple-50 border border-purple-200">
                {airportsStats.totalActive} مطارات
              </span>
            </div>

            {/* Airports with delivery fees */}
            <div className="space-y-2 mb-2">
              <div className="text-[11px] font-bold text-slate-500 mb-1">المطارات ورسوم التوصيل:</div>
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
                          +{ap.additionalPrice} ر.س
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          أساسي
                        </span>
                      )}

                      {ap.count > 0 && (
                        <span className="text-[10px] font-mono font-black text-[#207281] bg-teal-50 px-1.5 py-0.5 rounded">
                          {ap.count} وصول
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-[11px] text-slate-400 py-1">المطارات مفعلة وفق المسارات المعتمدة</div>
              )}
            </div>

            <div className="p-2 rounded-lg bg-teal-50/70 border border-teal-100 text-[10px] text-teal-800 mt-2 flex items-center justify-between">
              <span>التسعيرة مطبقة آلياً في الحجز</span>
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/admin/airports"
              className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center justify-between group"
            >
              <span>إدارة تسعيرة المطارات</span>
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
