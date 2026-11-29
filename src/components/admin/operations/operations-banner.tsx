"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, RefreshCw, Download, Archive } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

interface OperationsBannerProps {
  onRefresh: () => void;
  onExportCsv?: () => void;
  isPending: boolean;
  archivedCount?: number;
}

export function OperationsBanner({
  onRefresh,
  onExportCsv,
  isPending,
  archivedCount,
}: OperationsBannerProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  return (
    <div dir={direction} className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] text-white p-6 sm:p-8 shadow-xl border border-[#207281]/30">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#207281]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 left-10 w-72 h-72 bg-[#288596]/15 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold border border-white/15">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? "نظام متابعة العمليات المتوافق مع مساند" : "Musaned-Compliant Operations Tracking System"}</span>
            </span>
            <span className="text-xs text-slate-300 font-mono">
              {isAr ? "ترخيص مساند: " : "Musaned License: "}<strong>4027836</strong>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {isAr ? "مسار عمليات وعقود مساند الموحد" : "Unified Musaned Contracts & Operations Pipeline"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-2 font-medium leading-relaxed max-w-2xl">
            {isAr 
              ? "إدارة ومتابعة كافة عقود الاستقدام المعتمدة خطوة بخطوة: الفحص الطبي (Wafid)، التدريب، إصدار الوكالة والتفويض، ختم التأشيرة، وجدولة رحلات الاستقبال بمطاري القصيم والرياض."
              : "Step-by-step management and tracking of all approved recruitment contracts: Medical Exam (Wafid), Training, Wekala & Power of Attorney, Visa Stamping, and Airport Logistics at Qassim & Riyadh airports."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-center">
          <Link
            href="/admin/operations/archive"
            className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 hover:text-white text-xs font-bold flex items-center gap-2 border border-emerald-400/30 cursor-pointer transition-colors shadow-xs"
            title={isAr ? "الانتقال إلى سجل المعاملات المؤرشفة والعمالة الواصلة" : "Go to archived contracts and arrived workers registry"}
          >
            <Archive className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {isAr 
                ? `سجل المؤرشفين والواصلين ${typeof archivedCount === "number" ? `(${archivedCount})` : ""}`
                : `Archive & Arrivals Log ${typeof archivedCount === "number" ? `(${archivedCount})` : ""}`}
            </span>
          </Link>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isPending}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-2 border border-white/15 cursor-pointer disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`}
            />
            <span>{isAr ? "تحديث" : "Refresh"}</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={!onExportCsv}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-2 border border-white/15 cursor-pointer transition-colors"
            title={isAr ? "تصدير بيانات العمليات كملف CSV متوافق مع إكسل" : "Export operations data as Excel-compatible CSV"}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? "تصدير CSV" : "Export CSV"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
