"use client";

import React, { useState, useEffect, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { TrackOrder } from "@/types/track";
import { useTranslation } from "@/i18n/context";
import { getTrackOrderByQueryAction } from "@/lib/actions/track";
import {
  Search,
  CheckCircle2,
  Clock,
  Plane,
  ShieldCheck,
  FileCheck2,
  Building2,
  Calendar,
  Phone,
  Sparkles,
  MapPin,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Loader2,
  BellRing,
  Stethoscope,
  FileBadge,
  Eye,
  X,
  Database,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useSystemSettings } from "@/context/settings-context";

export function TrackView() {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl, contactPhone } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<TrackOrder | null>(null);
  const [searchError, setSearchError] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [arrivalPhotoModalOpen, setArrivalPhotoModalOpen] = useState(false);

  // 1. Search handler via Server Action
  const handleSearch = (searchVal?: string) => {
    const term = (searchVal !== undefined ? searchVal : query).trim();
    if (!term) return;

    startTransition(async () => {
      const res = await getTrackOrderByQueryAction(term);
      if (res.success && res.data) {
        setSelectedOrder(res.data);
        setSearchError(false);
      } else {
        setSelectedOrder(null);
        setSearchError(true);
      }
    });
  };

  // 2. Check for URL search param on mount (e.g. /track?q=1300894211)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlQuery =
        params.get("q") || params.get("visa") || params.get("contract");
      if (urlQuery && urlQuery.trim()) {
        const clean = urlQuery.trim();
        setQuery(clean);
        handleSearch(clean);
      }
    }
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] text-[#212529]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1">
        {/* 1. Header Banner */}
        <section className="relative pt-28 sm:pt-32 pb-16 bg-gradient-to-b from-[#0a2c3d] via-[#103d52] to-[#207281] text-white overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#cca04c]/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#288596]/20 blur-3xl pointer-events-none" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-1">
            <nav className="inline-flex items-center gap-2 text-xs text-white/80 mb-4 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-xs border border-white/15">
              <Link href="/" className="hover:text-white transition-colors">
                {locale === "en" ? "Home" : "الرئيسية"}
              </Link>
              <span>/</span>
              <span className="text-white font-bold">
                {locale === "en"
                  ? "Order Tracking (Visa / Musaned)"
                  : "تتبع الطلبات (رقم التأشيرة / عقد مساند)"}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {locale === "en"
                  ? "Live Database Sync"
                  : "مربوط بقاعدة البيانات الحية"}
              </span>
            </nav>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              {locale === "en"
                ? "Track Recruitment Status by Visa or Musaned Contract"
                : "تتبع حالة طلب الاستقدام برقم التأشيرة أو عقد مساند"}
            </h1>

            <p className="mt-4 text-xs sm:text-base text-white/90 max-w-2xl mx-auto leading-relaxed font-medium">
              {locale === "en"
                ? "Live digital tracking for all 5 official recruitment stages using your Visa Number or Musaned Contract Number."
                : "نظام رقمي فوري يتيح لك متابعة مراحل طلبك الـ 5 المعتمدة برقم التأشيرة أو رقم عقد مساند: الفحص الطبي، إصدار الوكالة، ختم التأشيرة، وجدولة الاستقبال في المطار."}
            </p>

            {/* Search Input Box */}
            <div className="mt-8 max-w-2xl mx-auto bg-white rounded-3xl p-2.5 sm:p-3 shadow-2xl flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full">
                <Search className="w-5 h-5 text-slate-400 absolute top-1/2 -translate-y-1/2 rtl:right-4 rtl:left-auto ltr:left-4 ltr:right-auto pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder={
                    locale === "en"
                      ? "Enter Visa Number or Musaned Contract (e.g. 1300894211 or MSN-894211)..."
                      : "أدخل رقم التأشيرة أو رقم عقد مساند (مثال: 1300894211 أو MSN-894211)..."
                  }
                  style={{ border: "none", outline: "none", boxShadow: "none" }}
                  className="no-focus-ring w-full rtl:pr-11 rtl:pl-4 ltr:pl-11 ltr:pr-4 py-3 bg-transparent text-xs sm:text-sm font-bold text-slate-800 border-0 border-none outline-none shadow-none focus:outline-none focus:ring-0"
                />
              </div>

              <button
                type="button"
                onClick={() => handleSearch()}
                disabled={isPending}
                className="w-full sm:w-auto px-6 py-3.5 bg-[#207281] hover:bg-[#185864] text-white rounded-2xl text-xs sm:text-sm font-black transition-all shadow-md flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-75"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {locale === "en"
                        ? "Searching DB..."
                        : "جاري الاستعلام..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>
                      {locale === "en" ? "Query Status" : "استعلام فوري"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* 2. Order Tracking Results */}
        <section className="py-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {isPending ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-16 text-center">
              <Loader2 className="w-10 h-10 text-[#207281] animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-bold text-[#0a2c3d]">
                {locale === "en"
                  ? "Querying Live Contract Operations..."
                  : "جاري استرجاع بيانات العقد ومراحل التشغيل..."}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {locale === "en"
                  ? "Connecting to Neon PostgreSQL"
                  : "مزامنة لحظية مباشرة مع قاعدة البيانات"}
              </p>
            </div>
          ) : selectedOrder ? (
            <div className="space-y-8">
              {/* Airport Reception Alert Scheduled Banner (تنبيه فوري عند جدولة الاستقبال بالمطار) */}
              {selectedOrder.isAirportReceptionScheduled && (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-[#cca04c] to-amber-600 text-slate-900 p-6 sm:p-7 shadow-lg border-2 border-amber-300 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/15 rounded-full blur-2xl pointer-events-none" />

                  <div className="relative z-1 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0 shadow-md">
                        <BellRing className="w-6 h-6 animate-bounce" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-slate-900 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            {locale === "en"
                              ? "Urgent Official Alert"
                              : "تنبيه رسمي مباشر"}
                          </span>
                          <span className="text-xs font-bold text-slate-900/80 font-mono">
                            {locale === "en"
                              ? "Scheduled Reception"
                              : "تمت جدولة الاستقبال في المطار"}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-black text-slate-950">
                          {locale === "en"
                            ? `Worker Arrival Scheduled at ${selectedOrder.arrivalAirportEn}`
                            : `تمت جدولة استقبال العاملة بمطار ${selectedOrder.arrivalAirportAr}`}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-900/90 mt-1 font-medium leading-relaxed max-w-2xl">
                          {locale === "en"
                            ? `Arrival Date: ${selectedOrder.estimatedArrivalDate} ${selectedOrder.arrivalTime ? `at ${selectedOrder.arrivalTime}` : ""}. Kafaa field airport team will be stationed to welcome the worker, complete procedures, and handle handover.`
                            : `موعد الوصول المؤكد: ${selectedOrder.estimatedArrivalDate} ${selectedOrder.arrivalTime ? `في تمام الساعة ${selectedOrder.arrivalTime}` : ""}. فريق كفاءة الميداني بالمطار سيكون في انتظار وصول العاملة لإنهاء الإجراءات والتسليم الفوري.`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
                      <a
                        href={`https://api.whatsapp.com/send?phone=${selectedOrder.advisorWhatsapp}&text=${encodeURIComponent(
                          locale === "en"
                            ? `Hello, regarding the arrival and airport reception of worker [${selectedOrder.workerNameEn || selectedOrder.workerNameAr}] at [${selectedOrder.arrivalAirportEn || selectedOrder.arrivalAirportAr}] on [${selectedOrder.estimatedArrivalDate}], I would like to coordinate with the reception team.`
                            : `السلام عليكم، بخصوص موعد استقبال العاملة [${selectedOrder.workerNameAr}] في [${selectedOrder.arrivalAirportAr}] بتاريخ [${selectedOrder.estimatedArrivalDate}]، أود التنسيق مع فريق الاستقبال.`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 md:flex-initial px-4 py-2.5 bg-slate-950 hover:bg-slate-900 text-amber-300 rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 transition-transform hover:scale-105"
                      >
                        <WhatsAppIcon className="w-4 h-4 fill-amber-300 text-amber-300" />
                        <span>
                          {locale === "en"
                            ? "Coordinate Reception"
                            : "تنسيق الاستقبال (واتساب)"}
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Order High-Impact Summary Card */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sm:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-3 h-full bg-[#207281]" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                  {/* Client & Contract Info */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-2">
                      {selectedOrder.visaNumber && (
                        <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-3 py-1 rounded-xl border border-amber-300 flex items-center gap-1.5">
                          <span>
                            {locale === "en" ? "Visa No:" : "رقم التأشيرة:"}
                          </span>
                          <span className="font-extrabold">
                            {selectedOrder.visaNumber}
                          </span>
                        </span>
                      )}
                      <span className="text-xs font-mono font-bold text-[#207281] bg-[#f0f8f9] px-3 py-1 rounded-xl border border-[#207281]/20">
                        {locale === "en" ? "Musaned Contract:" : "عقد مساند:"}{" "}
                        {selectedOrder.musanedContractNumber}
                      </span>
                      {selectedOrder.isLiveDatabase && (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200 flex items-center gap-1.5">
                          <Database className="w-3.5 h-3.5 text-emerald-600" />
                          <span>
                            {locale === "en"
                              ? "Neon DB Live"
                              : "سجل موثق في قاعدة البيانات"}
                          </span>
                        </span>
                      )}
                      <span className="text-xs font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-xl border border-teal-200">
                        {locale === "en" ? "Active Order" : "معاملة نشطة"}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black text-[#0a2c3d]">
                      {locale === "en"
                        ? selectedOrder.clientNameEn
                        : selectedOrder.clientNameAr}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2">
                      {selectedOrder.visaNumber && (
                        <>
                          <span>
                            {locale === "en" ? "Visa:" : "رقم التأشيرة:"}{" "}
                            <span className="font-mono font-bold text-slate-700">
                              {selectedOrder.visaNumber}
                            </span>
                          </span>
                          <span>•</span>
                        </>
                      )}
                      <span>
                        {locale === "en" ? "Musaned Contract:" : "عقد مساند:"}{" "}
                        <span className="font-mono font-bold text-slate-700">
                          {selectedOrder.musanedContractNumber}
                        </span>
                      </span>
                      <span>•</span>
                      <span>
                        {locale === "en" ? "Contract Date:" : "تاريخ التعاقد:"}{" "}
                        <span className="font-bold">
                          {selectedOrder.contractDate}
                        </span>
                      </span>
                    </p>
                  </div>

                  {/* Countdown & Arrival City */}
                  <div className="bg-[#f8fafb] p-4 rounded-2xl border border-slate-200/80 flex items-center gap-4 shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-[#207281] text-white flex items-center justify-center shrink-0">
                      <Plane className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">
                        {locale === "en"
                          ? "Estimated Days to Arrival"
                          : "المدة المتبقية للوصول"}
                      </span>
                      <div className="text-xl font-black text-[#0a2c3d]">
                        {selectedOrder.daysRemaining === 0
                          ? locale === "en"
                            ? "Arrived / Today"
                            : "وصلت / اليوم"
                          : locale === "en"
                            ? `~${selectedOrder.daysRemaining} Days`
                            : `حوالي ${selectedOrder.daysRemaining} أيام`}
                      </div>
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {locale === "en"
                          ? `Arrival ~ ${selectedOrder.estimatedArrivalDate}`
                          : `الموعد التقديري: ${selectedOrder.estimatedArrivalDate}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4 Core Questions Instant Live Status Grid (التحديثات الفورية للعميل) */}
                <div className="py-6 border-b border-slate-100">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-black text-[#0a2c3d] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#cca04c]" />
                      {locale === "en"
                        ? "Instant Live Inquiries & Real-time Progress"
                        : "لوحة الاستعلام الفوري عن الأسئلة الجوهرية للطلب"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {locale === "en"
                        ? "Updated directly from Operations"
                        : "محدثة لحظياً وفق سجلات العمليات"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Q1: Medical Check Status */}
                    <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4 text-[#207281]" />
                          {locale === "en"
                            ? "1. Medical Check?"
                            : "1. الفحص الطبي"}
                        </span>
                        {selectedOrder.isMedicalFit ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <CheckCircle className="w-3 h-3" />
                            {locale === "en" ? "Fit" : "لائق طبياً"}
                          </span>
                        ) : selectedOrder.medicalStatus === "unfit" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                            <XCircle className="w-3 h-3" />
                            {locale === "en" ? "Unfit" : "غير لائق"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" />
                            {locale === "en" ? "In Progress" : "قيد الإجراء"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#0a2c3d] leading-snug">
                        {locale === "en"
                          ? selectedOrder.isMedicalFit
                            ? "Passed Wafid Medical Examination"
                            : "Medical Examination In Progress"
                          : selectedOrder.medicalStatusAr ||
                            "لائق طبياً 100% معتمد عبر Wafid"}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {locale === "en"
                          ? "Wafid Ministry Clearance"
                          : "معتمد من منصة وافد الصحية"}
                      </span>
                    </div>

                    {/* Q2: Wekala Status */}
                    <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#207281]" />
                          {locale === "en"
                            ? "2. Agency Wekala?"
                            : "2. الوكالة والتفويض"}
                        </span>
                        {selectedOrder.isWekalaIssued ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <CheckCircle className="w-3 h-3" />
                            {locale === "en" ? "Issued" : "صدرت الوكالة"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" />
                            {locale === "en" ? "Processing" : "قيد الإصدار"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#0a2c3d] leading-snug">
                        {locale === "en"
                          ? selectedOrder.isWekalaIssued
                            ? `Electronic Wekala Done ${selectedOrder.wekalaNumber ? `(#${selectedOrder.wekalaNumber})` : ""}`
                            : "Awaiting Agency Wekala Issuance"
                          : selectedOrder.wekalaStatusAr ||
                            "تم إصدار الوكالة الخارجية وتفويض المكتب"}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {locale === "en"
                          ? "Authorized Sender Agency"
                          : "مكتب الإرسال المعتمد في بلد الاستقدام"}
                      </span>
                    </div>

                    {/* Q3: Visa Stamping Status */}
                    <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                          <FileBadge className="w-4 h-4 text-[#207281]" />
                          {locale === "en"
                            ? "3. Visa Stamping?"
                            : "3. ختم التأشيرة"}
                        </span>
                        {selectedOrder.isVisaStamped ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <CheckCircle className="w-3 h-3" />
                            {locale === "en" ? "Stamped" : "تم الختم بالسفارة"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" />
                            {locale === "en" ? "At Embassy" : "لدى السفارة"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#0a2c3d] leading-snug">
                        {locale === "en"
                          ? selectedOrder.isVisaStamped
                            ? "Visa Successfully Stamped at Saudi Embassy"
                            : "Passport Submitted for Visa Stamping"
                          : selectedOrder.visaStampingStatusAr ||
                            "تم ختم التأشيرة بالسفارة السعودية بنجاح"}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {locale === "en"
                          ? "Official Consulate Endorsement"
                          : "قنصلية المملكة في بلد الاستقدام"}
                      </span>
                    </div>

                    {/* Q4: Flight Itinerary & Airport */}
                    <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                          <Plane className="w-4 h-4 text-[#207281]" />
                          {locale === "en"
                            ? "4. Flight & Airport"
                            : "4. رحلة الطيران ومطار الوصول"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-full">
                          {selectedOrder.arrivalTime || "مجدولة"}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#0a2c3d] leading-snug">
                        {locale === "en"
                          ? selectedOrder.arrivalAirportEn
                          : selectedOrder.arrivalAirportAr}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {selectedOrder.travelDate
                          ? locale === "en"
                            ? `Flight: ${selectedOrder.travelDate}`
                            : `تاريخ الرحلة: ${selectedOrder.travelDate}`
                          : locale === "en"
                            ? "Itinerary Confirmed"
                            : "خط السير والتذكرة مؤكدة"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Worker Quick Preview & Assigned Advisor Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                  {/* Worker Card with Arrival Photo preview */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#f8fafb] p-4 rounded-2xl border border-slate-200/70">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 border-white shadow-xs bg-slate-200">
                        <Image
                          src={selectedOrder.workerPhotoUrl}
                          alt={selectedOrder.workerNameAr}
                          fill
                          className="object-cover object-top"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold mb-0.5">
                          <span>{selectedOrder.workerFlag}</span>
                          <span>
                            {locale === "en"
                              ? selectedOrder.workerNationalityEn
                              : selectedOrder.workerNationalityAr}
                          </span>
                          <span>•</span>
                          <span className="font-mono text-[#207281]">
                            {selectedOrder.workerReferenceCode}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-sm text-[#0a2c3d]">
                          {locale === "en"
                            ? selectedOrder.workerNameEn
                            : selectedOrder.workerNameAr}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {locale === "en"
                            ? selectedOrder.professionEn
                            : selectedOrder.professionAr}
                        </p>
                      </div>
                    </div>

                    {/* View Full Photo Button */}
                    <button
                      type="button"
                      onClick={() => setArrivalPhotoModalOpen(true)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#207281] hover:text-[#207281] text-slate-700 text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>
                        {locale === "en" ? "Arrival Photo" : "صورة الوصول"}
                      </span>
                    </button>
                  </div>

                  {/* Assigned Customer Care Representative */}
                  <div className="flex items-center justify-between gap-4 bg-[#f8fafb] p-4 rounded-2xl border border-slate-200/70">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block mb-0.5">
                        {locale === "en"
                          ? "Dedicated Follow-up Specialist"
                          : "مستشار المتابعة المخصص لطلبك"}
                      </span>
                      <h4 className="font-extrabold text-sm text-[#0a2c3d]">
                        {locale === "en"
                          ? selectedOrder.advisorNameEn
                          : selectedOrder.advisorNameAr}
                      </h4>
                      <div
                        className="font-mono text-xs text-slate-500 font-bold mt-0.5"
                        dir="ltr"
                      >
                        {selectedOrder.advisorPhone}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`https://api.whatsapp.com/send?phone=${selectedOrder.advisorWhatsapp}&text=${encodeURIComponent(
                          locale === "en"
                            ? `Hello ${selectedOrder.advisorNameEn || selectedOrder.advisorNameAr}, I would like to inquire about my recruitment application status under Musaned contract [${selectedOrder.musanedContractNumber}].`
                            : `السلام عليكم ${selectedOrder.advisorNameAr}، أود الاستفسار عن حالة طلبي بعقد مساند رقم [${selectedOrder.musanedContractNumber}].`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center transition-transform hover:scale-105"
                        title={
                          locale === "en" ? "Chat on WhatsApp" : "محادثة واتساب"
                        }
                      >
                        <WhatsAppIcon className="w-5 h-5 fill-white" />
                      </a>
                      <a
                        href={`tel:${selectedOrder.advisorPhone}`}
                        className="w-10 h-10 rounded-xl bg-[#0a2c3d] hover:bg-[#207281] text-white flex items-center justify-center transition-transform hover:scale-105"
                        title={locale === "en" ? "Direct Call" : "اتصال هاتفي"}
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Airport info note */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#207281] shrink-0" />
                    <span>
                      {locale === "en"
                        ? "Destination Airport:"
                        : "مطار الوصول المحدد:"}{" "}
                      <strong className="text-[#0a2c3d]">
                        {locale === "en"
                          ? selectedOrder.arrivalAirportEn
                          : selectedOrder.arrivalAirportAr}
                      </strong>
                      {selectedOrder.flightNumber &&
                        ` (${selectedOrder.flightNumber})`}
                    </span>
                  </div>

                  {selectedOrder.arrivalTime && (
                    <span className="text-[#207281] font-bold">
                      {locale === "en" ? "Arrival Time: " : "موعد الوصول: "}
                      {selectedOrder.arrivalTime}
                    </span>
                  )}
                </div>
              </div>

              {/* 5-Stages Interactive Timeline */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sm:p-8">
                <div className="mb-8">
                  <span className="text-xs font-bold text-[#207281] font-mono block mb-1">
                    {locale === "en"
                      ? "OFFICIAL 5-STAGE WORKFLOW"
                      : "المسار الزمني لمراحل الاستقدام الـ 5"}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-[#0a2c3d]">
                    {locale === "en"
                      ? "Real-time Government & Operational Progress"
                      : "تتبع الإجراءات الحكومية والتشغيلية المعتمدة"}
                  </h3>
                </div>

                <div className="relative pl-6 rtl:pl-0 rtl:pr-6 space-y-8 before:absolute before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 rtl:before:right-2.5 ltr:before:left-2.5">
                  {selectedOrder.steps.map((step) => {
                    const isCompleted = step.status === "completed";
                    const isCurrent = step.status === "current";

                    return (
                      <div key={step.id} className="relative group">
                        {/* Status Icon Marker */}
                        <div
                          className={`absolute -top-0.5 rtl:-right-6 ltr:-left-6 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            isCompleted
                              ? "bg-emerald-500 text-white shadow-xs"
                              : isCurrent
                                ? "bg-[#207281] text-white ring-4 ring-[#207281]/20 shadow-md"
                                : "bg-slate-100 text-slate-400 border border-slate-300"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 fill-white text-emerald-500" />
                          ) : (
                            <span>{step.stepNumber}</span>
                          )}
                        </div>

                        {/* Step Card Content */}
                        <div
                          className={`rounded-2xl p-5 border transition-all ${
                            isCurrent
                              ? "bg-[#f0f8f9] border-[#207281]/40 shadow-xs"
                              : isCompleted
                                ? "bg-white border-slate-200/90"
                                : "bg-slate-50/60 border-slate-200/60 opacity-80"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <h4
                              className={`text-base font-extrabold ${
                                isCurrent
                                  ? "text-[#207281]"
                                  : isCompleted
                                    ? "text-[#0a2c3d]"
                                    : "text-slate-500"
                              }`}
                            >
                              {locale === "en" ? step.titleEn : step.titleAr}
                            </h4>

                            <div className="flex items-center gap-2">
                              {step.completedDate && (
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {step.completedDate}
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                                  isCompleted
                                    ? "bg-emerald-100 text-emerald-800"
                                    : isCurrent
                                      ? "bg-[#207281] text-white"
                                      : "bg-slate-200 text-slate-600"
                                }`}
                              >
                                {isCompleted
                                  ? locale === "en"
                                    ? "Completed"
                                    : "مكتملة بنجاح"
                                  : isCurrent
                                    ? locale === "en"
                                      ? "In Progress Now"
                                      : "المرحلة الحالية"
                                    : locale === "en"
                                      ? "Upcoming"
                                      : "مرحلة قادمة"}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">
                            {locale === "en"
                              ? step.descriptionEn
                              : step.descriptionAr}
                          </p>

                          {(step.notesAr || step.notesEn) && (
                            <div className="mt-3 p-3 bg-white rounded-xl border border-slate-200/70 text-xs font-medium text-[#207281] flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-[#207281] shrink-0" />
                              <span>
                                {locale === "en" ? step.notesEn : step.notesAr}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : searchError ? (
            /* Search Not Found State */
            <div className="bg-white rounded-3xl border border-dashed border-red-200 p-12 text-center max-w-lg mx-auto shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-[#0a2c3d]">
                {locale === "en"
                  ? "No Active Order Found in Database"
                  : "لم يتم العثور على عقد بهذا الرقم في قاعدة البيانات"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                {locale === "en"
                  ? "Please verify the Visa Number or Musaned Contract Number and try again."
                  : "يرجى التأكد من كتابة رقم التأشيرة أو رقم عقد مساند بشكل صحيح والمحاولة مرة أخرى."}
              </p>
            </div>
          ) : (
            /* Pre-search Guidance State */
            <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-8 sm:p-12 text-center max-w-3xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-[#f0f8f9] text-[#207281] flex items-center justify-center mx-auto mb-5 border border-[#207281]/20">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#0a2c3d]">
                {locale === "en"
                  ? "Track Your Recruitment Journey in Real Time"
                  : "تتبع مسار طلبك ومراحل الاستقدام خطوة بخطوة"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed">
                {locale === "en"
                  ? "Enter your Visa Number or Musaned Contract Number above to view live progress from medical fitness to airport arrival."
                  : "يرجى إدخال رقم التأشيرة أو رقم عقد مساند في مربع البحث أعلاه لمتابعة التحديثات المباشرة لمراحل استقدام العاملة حتى موعد الوصول والاستلام."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-slate-100 text-start">
                <div className="bg-[#f8fafb] p-4 rounded-2xl border border-slate-200/70">
                  <div className="w-8 h-8 rounded-xl bg-teal-100 text-[#207281] flex items-center justify-center font-bold text-xs mb-3">
                    1
                  </div>
                  <h4 className="text-xs font-black text-[#0a2c3d]">
                    {locale === "en" ? "Enter Number" : "أدخل الرقم"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                    {locale === "en"
                      ? "Visa number or Musaned contract code"
                      : "رقم التأشيرة الصادرة أو رقم عقد مساند"}
                  </p>
                </div>

                <div className="bg-[#f8fafb] p-4 rounded-2xl border border-slate-200/70">
                  <div className="w-8 h-8 rounded-xl bg-teal-100 text-[#207281] flex items-center justify-center font-bold text-xs mb-3">
                    2
                  </div>
                  <h4 className="text-xs font-black text-[#0a2c3d]">
                    {locale === "en" ? "Live Query" : "استعلام فوري"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                    {locale === "en"
                      ? "Instant live sync with recruitment database"
                      : "مزامنة مباشرة مع سجلات ومراحل التشغيل"}
                  </p>
                </div>

                <div className="bg-[#f8fafb] p-4 rounded-2xl border border-slate-200/70">
                  <div className="w-8 h-8 rounded-xl bg-teal-100 text-[#207281] flex items-center justify-center font-bold text-xs mb-3">
                    3
                  </div>
                  <h4 className="text-xs font-black text-[#0a2c3d]">
                    {locale === "en" ? "Full Tracking" : "تتبع المراحل الخمس"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                    {locale === "en"
                      ? "From medical check to airport reception"
                      : "الفحص، الوكالة، التأشيرة، وجدولة المطار"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. Assistance & Inquiry Highway */}
        <section className="py-14 bg-white border-t border-[#e8edf0]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h3 className="text-2xl font-black text-[#0a2c3d] tracking-tight">
              {locale === "en"
                ? "Need Immediate Assistance with Your Contract?"
                : "هل لديك استفسار عاجل حول سير معاملتك؟"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-6 max-w-lg mx-auto">
              {locale === "en"
                ? "Our support representatives are ready Saturday through Thursday to assist and provide exact updates."
                : "فريق متابعة العمليات في كفاءة متاح لمساعدتك والإجابة على أي تحديث يخص فحص أو تأشيرة أو رحلة عاملتك."}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black shadow-md flex items-center gap-2 transition-transform hover:scale-105"
              >
                <WhatsAppIcon className="w-4 h-4 fill-white" />
                <span>
                  {locale === "en"
                    ? "Chat via WhatsApp"
                    : "تواصل مع المتابعة عبر واتساب"}
                </span>
              </a>

              <a
                href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                className="px-6 py-3.5 rounded-2xl bg-[#0a2c3d] hover:bg-[#207281] text-white text-xs font-black shadow-md flex items-center gap-2 transition-transform hover:scale-105"
              >
                <Phone className="w-4 h-4" />
                <span>
                  {locale === "en"
                    ? "Call Unified Line: 0163637171"
                    : "اتصال بالهاتف الموحد: 0163637171"}
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Arrival Photo Modal (بطاقة وصورة وصول العاملة) */}
      {arrivalPhotoModalOpen && selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setArrivalPhotoModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-gradient-to-r from-[#0a2c3d] to-[#207281] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedOrder.workerFlag}</span>
                <div>
                  <h4 className="font-extrabold text-sm">
                    {locale === "en"
                      ? selectedOrder.workerNameEn
                      : selectedOrder.workerNameAr}
                  </h4>
                  <span className="text-[11px] text-white/80 font-mono">
                    {selectedOrder.workerReferenceCode}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setArrivalPhotoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full h-96 bg-slate-900">
              <Image
                src={
                  selectedOrder.standingPhotoUrl || selectedOrder.workerPhotoUrl
                }
                alt={selectedOrder.workerNameAr}
                fill
                className="object-contain"
              />
            </div>

            <div className="p-4 bg-[#f8fafb] border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <div>
                <span className="font-bold text-[#0a2c3d]">
                  {locale === "en"
                    ? selectedOrder.professionEn
                    : selectedOrder.professionAr}
                </span>
                <span className="block text-[11px] text-slate-400">
                  {selectedOrder.arrivalAirportAr}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setArrivalPhotoModalOpen(false)}
                className="px-4 py-2 bg-[#207281] text-white rounded-xl font-bold hover:bg-[#185864] transition-colors cursor-pointer"
              >
                {locale === "en" ? "Close" : "إغلاق"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <FloatingContact />
    </div>
  );
}
