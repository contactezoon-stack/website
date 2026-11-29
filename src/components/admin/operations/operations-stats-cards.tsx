"use client";

import React from "react";
import { OperationsStats } from "@/lib/actions/operations";
import { useTranslation } from "@/lib/i18n";

interface OperationsStatsCardsProps {
  stats: OperationsStats;
}

export function OperationsStatsCards({ stats }: OperationsStatsCardsProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  return (
    <div dir={direction} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-xs font-bold text-slate-500 mb-1">
          {isAr ? "إجمالي العقود النشطة" : "Total Active Contracts"}
        </div>
        <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
          {stats.total}
        </div>
        <div className="text-[11px] text-slate-400 mt-1">
          {isAr ? "مسجلة في مسار مساند" : "In Musaned pipeline"}
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-xs font-bold text-slate-500 mb-1">
          {isAr ? "فحص طبي قيد المتابعة" : "Medical Underway"}
        </div>
        <div className="text-2xl sm:text-3xl font-black text-blue-600 font-mono">
          {stats.medicalUnderway}
        </div>
        <div className="text-[11px] text-blue-600/80 mt-1">
          {isAr ? "بانتظار نتائج وافد" : "Awaiting Wafid results"}
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-xs font-bold text-slate-500 mb-1">
          {isAr ? "تتطلب إصدار وكالة" : "Requires Wekala"}
        </div>
        <div className="text-2xl sm:text-3xl font-black text-rose-600 font-mono">
          {stats.needWekala}
        </div>
        <div className="text-[11px] text-rose-600/80 mt-1">
          {isAr ? "طلب من مكاتب الخارج" : "Requested by agency"}
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-xs font-bold text-slate-500 mb-1">
          {isAr ? "تمت الوكالة" : "Wekala Issued"}
        </div>
        <div className="text-2xl sm:text-3xl font-black text-purple-600 font-mono">
          {stats.wekalaDone}
        </div>
        <div className="text-[11px] text-purple-600/80 mt-1">
          {isAr ? "بانتظار ختم التأشيرة" : "Awaiting visa stamping"}
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-xs font-bold text-slate-500 mb-1">
          {isAr ? "تأشيرات مختومة" : "Visa Stamped"}
        </div>
        <div className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono">
          {stats.visaStamped}
        </div>
        <div className="text-[11px] text-emerald-600/80 mt-1">
          {isAr ? "جاهزة لحجز التذاكر" : "Ready for ticketing"}
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-xs font-bold text-slate-500 mb-1">
          {isAr ? "رحلات تصل هذا الأسبوع" : "Arrivals This Week"}
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#207281] font-mono">
          {stats.arrivalsThisWeek}
        </div>
        <div className="text-[11px] text-[#207281] mt-1">
          {isAr ? "بمطار القصيم والرياض" : "Qassim & Riyadh airports"}
        </div>
      </div>
    </div>
  );
}
