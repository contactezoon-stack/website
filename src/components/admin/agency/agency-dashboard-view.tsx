"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Users2,
  FileText,
  Stethoscope,
  Plane,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  ArrowLeft,
  Building2,
  Calendar,
  Sparkles,
  MapPin,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { AgencyCandidateItem, AgencyPortalStats } from "@/lib/actions/agency";
import { useTranslation } from "@/i18n/context";
import { resolveNationality } from "@/lib/utils/nationality";
import { isUnoptimizedImageSrc } from "@/lib/utils/image";

interface AgencyDashboardViewProps {
  agencyInfo: {
    id: string;
    nameAr: string;
    nameEn: string;
    country: string;
    countryCode: string;
    contactPerson: string;
    phone: string;
    email: string;
    licenseNumber: string | null;
  };
  stats: AgencyPortalStats;
  candidates: AgencyCandidateItem[];
  currentUserRole: string;
}

export function AgencyDashboardView({
  agencyInfo,
  stats,
  candidates,
  currentUserRole,
}: AgencyDashboardViewProps) {
  const { locale } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const natMeta = resolveNationality(agencyInfo.countryCode || agencyInfo.country);

  // Contracts (candidates with active contracts)
  const activeContracts = candidates.filter((c) => Boolean(c.contractId));
  const recentContracts = activeContracts.slice(0, 5);
  const recentWorkers = candidates.slice(0, 5);

  // Percentages for operational pipelines
  const contractCount = Math.max(1, stats.activeContracts || 1);
  const medicalPercent = Math.min(
    100,
    Math.round(((stats.medicalFit || 0) / contractCount) * 100)
  );
  const visaPercent = Math.min(
    100,
    Math.round(((stats.visaStamped || 0) / contractCount) * 100)
  );
  const flightPercent = Math.min(
    100,
    Math.round(((stats.confirmedFlights || 0) / contractCount) * 100)
  );

  return (
    <div className={`space-y-6 ${isAr ? "text-right" : "text-left"}`} dir={isAr ? "rtl" : "ltr"}>
      {/* 1. Executive Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-950 via-slate-900 to-[#0a2c3d] text-white p-6 sm:p-8 shadow-xl border border-emerald-800/30">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-[#207281]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                <span className="text-sm">{natMeta.flag}</span>
                <span>{isAr ? "بوابة مكاتب الاستقدام الخارجية المعتمدة" : "Authorized Overseas Agency Portal"}</span>
              </span>

              {agencyInfo.licenseNumber && (
                <span className="text-xs text-slate-300 font-mono">
                  {isAr ? "الترخيص:" : "License:"} <strong>{agencyInfo.licenseNumber}</strong>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isAr ? agencyInfo.nameAr : agencyInfo.nameEn || agencyInfo.nameAr}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 font-medium leading-relaxed">
              {isAr
                ? "لوحة إحصائيات ومؤشرات الأداء الخاصة بالمكتب: متابعة السير الذاتية، مراحل عقود مساند، ونتائج الفحوصات الطبية، والرحلات."
                : "Comprehensive performance overview: Track uploaded CVs, active Musaned contracts, medical tests, and flights."}
            </p>

            {/* Direct Quick Shortcuts */}
            <div className="flex flex-wrap items-center gap-2.5 mt-5">
              <Link
                href="/admin/operations"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-all cursor-pointer backdrop-blur-xs"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? "عقود مساند" : "Musaned Contracts"}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/30 text-emerald-200 text-[10px] font-mono font-black">
                  {stats.activeContracts}
                </span>
              </Link>

              <Link
                href="/admin/workers"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-all cursor-pointer backdrop-blur-xs"
              >
                <Users2 className="w-3.5 h-3.5 text-blue-400" />
                <span>{isAr ? "السير الذاتية" : "Agency CVs"}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-blue-500/30 text-blue-200 text-[10px] font-mono font-black">
                  {stats.totalCandidates}
                </span>
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 self-start lg:self-center">
            <Link
              href="/admin/workers/new"
              className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-900/40 transition-all cursor-pointer hover:scale-105"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isAr ? "رفع سيرة ذاتية جديدة" : "Add New Candidate"}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Main KPI Statistics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Total Candidates */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-[#207281]/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">{isAr ? "إجمالي السير المرفوعة" : "Total Uploaded"}</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {stats.totalCandidates}
          </div>
          <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between font-bold">
            <span>{isAr ? "متاحة:" : "Available:"} <strong className="text-emerald-700">{stats.availableWorkers || 0}</strong></span>
            <span>{isAr ? "محجوزة:" : "Reserved:"} <strong className="text-amber-700">{stats.reservedWorkers || 0}</strong></span>
          </div>
        </div>

        {/* Active Musaned Contracts */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">{isAr ? "عقود مساند النشطة" : "Active Contracts"}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">
            {stats.activeContracts}
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-bold">
            {isAr ? "معمدة برقم مساند رسمي" : "Musaned approved"}
          </div>
        </div>

        {/* Medical (Wafid) */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">{isAr ? "الفحص الطبي (وافد)" : "Medical Status"}</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-purple-700 font-mono">
            {stats.medicalFit || 0}
          </div>
          <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between font-bold">
            <span>{isAr ? "لائق طبي:" : "Fit:"} <strong className="text-purple-700">{stats.medicalFit || 0}</strong></span>
            <span>{isAr ? "قيد الإجراء:" : "Pending:"} <strong className="text-amber-700">{stats.medicalInProgress}</strong></span>
          </div>
        </div>

        {/* Visas & Wekala */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-teal-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">{isAr ? "تأشيرات مختومة" : "Visa Stamped"}</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-teal-700 font-mono">
            {stats.visaStamped}
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-bold">
            {isAr ? "جاهزة لحجز التذاكر" : "Ready for ticketing"}
          </div>
        </div>

        {/* Confirmed Flights */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-sky-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">{isAr ? "رحلات الوصول" : "Flights Scheduled"}</span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Plane className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-sky-700 font-mono">
            {stats.confirmedFlights}
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-bold">
            {isAr ? "رحلات مجدولة إلى المملكة" : "Scheduled arrivals"}
          </div>
        </div>

        {/* Pending Review */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">{isAr ? "بانتظار مراجعة الإدارة" : "Pending Review"}</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">
            {stats.pendingReview}
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-bold">
            {isAr ? "بانتظار التدقيق والاعتماد" : "Under review"}
          </div>
        </div>
      </div>

      {/* 3. Operational Pipeline Completion Rates */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#207281]" />
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              {isAr ? "نسب إنجاز مسار الاستقدام التشغيلي للمكتب" : "Operational Pipeline Progress Rates"}
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500 font-mono">
            {stats.activeContracts} {isAr ? "عقد نشط" : "Active Contracts"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Medical Pipeline */}
          <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100">
            <div className="flex items-center justify-between text-xs font-bold text-purple-950 mb-2">
              <span className="flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-purple-600" />
                <span>{isAr ? "الفحص الطبي (وافد)" : "Medical Status"}</span>
              </span>
              <span className="font-mono">{stats.medicalFit || 0} / {stats.activeContracts}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-purple-200/60 overflow-hidden">
              <div
                className="h-full bg-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${stats.activeContracts > 0 ? Math.round(((stats.medicalFit || 0) / stats.activeContracts) * 100) : 0}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] font-bold text-purple-800">
              {stats.activeContracts > 0 ? Math.round(((stats.medicalFit || 0) / stats.activeContracts) * 100) : 0}% {isAr ? "إنجاز الفحص الطبي" : "Completed"}
            </div>
          </div>

          {/* Visa Pipeline */}
          <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100">
            <div className="flex items-center justify-between text-xs font-bold text-teal-950 mb-2">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>{isAr ? "ختم التأشيرات والوكالات" : "Visa & Wekala"}</span>
              </span>
              <span className="font-mono">{stats.visaStamped} / {stats.activeContracts}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-teal-200/60 overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-500"
                style={{ width: `${stats.activeContracts > 0 ? Math.round((stats.visaStamped / stats.activeContracts) * 100) : 0}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] font-bold text-teal-800">
              {stats.activeContracts > 0 ? Math.round((stats.visaStamped / stats.activeContracts) * 100) : 0}% {isAr ? "تأشيرات تم ختمها" : "Stamped"}
            </div>
          </div>

          {/* Flights Pipeline */}
          <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100">
            <div className="flex items-center justify-between text-xs font-bold text-sky-950 mb-2">
              <span className="flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-sky-600" />
                <span>{isAr ? "حجوزات وتذاكر الطيران" : "Flight Bookings"}</span>
              </span>
              <span className="font-mono">{stats.confirmedFlights} / {stats.activeContracts}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-sky-200/60 overflow-hidden">
              <div
                className="h-full bg-sky-600 rounded-full transition-all duration-500"
                style={{ width: `${stats.activeContracts > 0 ? Math.round((stats.confirmedFlights / stats.activeContracts) * 100) : 0}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] font-bold text-sky-800">
              {stats.activeContracts > 0 ? Math.round((stats.confirmedFlights / stats.activeContracts) * 100) : 0}% {isAr ? "رحلات وتذاكر مؤكدة" : "Scheduled"}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Side-by-Side Quick Access Sections: Musaned Contracts & Agency CVs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Musaned Contracts Box */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    {isAr ? "عقود مساند النشطة" : "Active Musaned Contracts"}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {isAr ? "أحدث العقود المعتمدة الخاصة بكوادر هذا المكتب" : "Recent approved contracts linked to your candidates"}
                  </p>
                </div>
              </div>

              <Link
                href="/admin/agency/contracts"
                className="text-xs font-black text-[#207281] hover:text-[#185864] flex items-center gap-1 cursor-pointer"
              >
                <span>{isAr ? "عرض الكل" : "View All"}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentContracts.length === 0 ? (
              <div className="py-10 text-center">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-500">
                  {isAr ? "لا توجد عقود مساند نشطة حالياً" : "No active Musaned contracts at the moment"}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {isAr ? "ستظهر العقود هنا فور حجز الكوادر وإصدار عقود مساند لها." : "Contracts will appear here when candidates are booked."}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentContracts.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200">
                        {c.photoUrl ? (
                          <Image src={c.photoUrl} alt={c.candidateName} fill unoptimized={isUnoptimizedImageSrc(c.photoUrl)} className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-black text-slate-500">
                            {c.candidateName.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-slate-900 truncate">
                          {isAr ? c.candidateNameAr || c.candidateName : c.candidateName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">
                          {c.musanedContractNumber ? `مساند: ${c.musanedContractNumber}` : `كود: ${c.candidateCode}`}
                          {c.clientName && ` • العميل: ${c.clientName}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                        c.visaStatus === "visa_stamped"
                          ? "bg-teal-50 text-teal-700 border-teal-200"
                          : c.medicalStatus === "fit"
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        {c.visaStatus === "visa_stamped"
                          ? (isAr ? "تأشيرة مختومة" : "Visa Stamped")
                          : c.medicalStatus === "fit"
                          ? (isAr ? "لائق طبي" : "Medical Fit")
                          : (isAr ? "قيد الإجراء" : "In Progress")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 mt-3 border-t border-slate-100">
            <Link
              href="/admin/operations"
              className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isAr ? "الانتقال إلى مسار عقود مساند التفصيلي" : "Go to Musaned Contracts Track"}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Recent Agency CVs Box */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                  <Users2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    {isAr ? "السير الذاتية المرفوعة للمكتب" : "Agency Uploaded Candidates"}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {isAr ? "أحدث الكوادر المرفوعة من قبل هذا المكتب وحالة اعتمادها" : "Recent CVs uploaded by your agency & their review status"}
                  </p>
                </div>
              </div>

              <Link
                href="/admin/workers"
                className="text-xs font-black text-[#207281] hover:text-[#185864] flex items-center gap-1 cursor-pointer"
              >
                <span>{isAr ? "عرض الكل" : "View All"}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentWorkers.length === 0 ? (
              <div className="py-10 text-center">
                <Users2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-500">
                  {isAr ? "لم يتم رفع سير ذاتية حتى الآن" : "No candidates uploaded yet"}
                </p>
                <Link
                  href="/admin/workers/new"
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer hover:bg-emerald-500"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? "رفع أول سيرة ذاتية" : "Upload First Candidate"}</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentWorkers.map((w) => (
                  <div
                    key={w.id}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200">
                        {w.photoUrl ? (
                          <Image src={w.photoUrl} alt={w.candidateName} fill unoptimized={isUnoptimizedImageSrc(w.photoUrl)} className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-black text-slate-500">
                            {w.candidateName.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-slate-900 truncate">
                          {isAr ? w.candidateNameAr || w.candidateName : w.candidateName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">
                          {w.candidateCode} • {w.profession} • جواز: {w.passportNumber}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                        w.workerStatus === "published" || w.workerStatus === "available"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : w.workerStatus === "reserved"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : w.workerStatus === "contracted"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-slate-100 text-slate-700 border-slate-200"
                      }`}>
                        {w.workerStatus === "published" || w.workerStatus === "available"
                          ? (isAr ? "متاحة للحجز" : "Available")
                          : w.workerStatus === "reserved"
                          ? (isAr ? "محجوزة" : "Reserved")
                          : w.workerStatus === "contracted"
                          ? (isAr ? "تم التعاقد" : "Contracted")
                          : (isAr ? "بانتظار الاعتماد" : "Under Review")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 mt-3 border-t border-slate-100 flex items-center gap-2">
            <Link
              href="/admin/workers"
              className="flex-1 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-blue-800 text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isAr ? "دليل كافة السير الذاتية" : "View All Candidates"}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/workers/new"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isAr ? "رفع سيرة" : "Add"}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
