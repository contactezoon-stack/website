"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { MOCK_TRACK_ORDERS } from "@/data/track-data";
import { TrackOrder } from "@/types/track";
import { useTranslation } from "@/i18n/context";
import {
  Search,
  CheckCircle2,
  Clock,
  Plane,
  ShieldCheck,
  FileCheck2,
  Building2,
  Calendar,
  MessageCircle,
  Phone,
  Sparkles,
  MapPin,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

export function TrackView() {
  const { locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<TrackOrder | null>(
    MOCK_TRACK_ORDERS[0],
  );
  const [searchError, setSearchError] = useState(false);

  const handleSearch = (searchVal?: string) => {
    const term = (searchVal !== undefined ? searchVal : query).trim();
    if (!term) return;

    setSearched(true);
    const found = MOCK_TRACK_ORDERS.find(
      (order) =>
        order.nationalId === term ||
        order.musanedContractNumber.toLowerCase() === term.toLowerCase() ||
        order.orderId.toLowerCase() === term.toLowerCase() ||
        order.workerReferenceCode.toLowerCase() === term.toLowerCase(),
    );

    if (found) {
      setSelectedOrder(found);
      setSearchError(false);
    } else {
      setSelectedOrder(null);
      setSearchError(true);
    }
  };

  const loadDemoOrder = (id: string) => {
    setQuery(id);
    handleSearch(id);
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] text-[#212529]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1">
        {/* 1. Header Banner */}
        <section className="relative pt-12 pb-16 bg-gradient-to-b from-[#0a2c3d] via-[#103d52] to-[#207281] text-white overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#cca04c]/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#288596]/20 blur-3xl pointer-events-none" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-1">
            <nav className="inline-flex items-center gap-2 text-xs text-white/70 mb-4 bg-white/10 px-4 py-1 rounded-full backdrop-blur-xs">
              <Link href="/" className="hover:text-white transition-colors">
                {locale === "en" ? "Home" : "الرئيسية"}
              </Link>
              <span>/</span>
              <span className="text-white font-bold">
                {locale === "en" ? "Order Tracking" : "تتبع الطلبات بالهوية"}
              </span>
            </nav>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              {locale === "en"
                ? "Track Your Recruitment Application Status"
                : "تتبع حالة طلب الاستقدام بالهوية الوطنية"}
            </h1>

            <p className="mt-4 text-xs sm:text-base text-white/85 max-w-2xl mx-auto leading-relaxed font-medium">
              {locale === "en"
                ? "Transparent digital tracking for all 5 official recruitment stages from Musaned contract until your worker arrives safely at the airport."
                : "نظام رقمي شفاف يتيح لك متابعة مراحل طلبك الـ 5 المعتمدة لحظة بلحظة، من توثيق مساند وحتى وصول واستلام العاملة المنزلية."}
            </p>

            {/* Search Input Box */}
            <div className="mt-8 max-w-2xl mx-auto bg-white rounded-3xl p-2.5 sm:p-3 shadow-2xl border border-white/20 flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full">
                <Search className="w-5 h-5 text-slate-400 absolute top-1/2 -translate-y-1/2 rtl:right-4 rtl:left-auto ltr:left-4 ltr:right-auto" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder={
                    locale === "en"
                      ? "Enter 10-digit National ID or Musaned Contract #"
                      : "أدخل رقم الهوية الوطنية (10 أرقام) أو رقم عقد مساند..."
                  }
                  className="w-full rtl:pr-11 rtl:pl-4 ltr:pl-11 ltr:pr-4 py-3 bg-transparent text-xs sm:text-sm font-bold text-slate-800 focus:outline-hidden"
                />
              </div>

              <button
                type="button"
                onClick={() => handleSearch()}
                className="w-full sm:w-auto px-6 py-3.5 bg-[#207281] hover:bg-[#185864] text-white rounded-2xl text-xs sm:text-sm font-black transition-all shadow-md flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>{locale === "en" ? "Query Status" : "استعلام فوري"}</span>
              </button>
            </div>

            {/* Fast Demo Query Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-white/90">
              <span className="text-[11px] text-white/70">
                {locale === "en" ? "Fast Demo Queries:" : "نماذج تجريبية سريعة:"}
              </span>
              <button
                type="button"
                onClick={() => loadDemoOrder("1084928172")}
                className="bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-1 rounded-full text-[11px] font-bold text-white transition-all cursor-pointer"
              >
                {locale === "en"
                  ? "Flight Stage (Gassim Airport - Maria)"
                  : "مرحلة حجز الطيران (القصيم - ماريا)"}
              </button>
              <button
                type="button"
                onClick={() => loadDemoOrder("1092837465")}
                className="bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-1 rounded-full text-[11px] font-bold text-white transition-all cursor-pointer"
              >
                {locale === "en"
                  ? "Medical & Visa Stage (Riyadh - Siti)"
                  : "مرحلة الفحص والتأشيرة (الرياض - سيتي)"}
              </button>
            </div>
          </div>
        </section>

        {/* 2. Order Tracking Results */}
        <section className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {selectedOrder ? (
            <div className="space-y-8">
              {/* Order High-Impact Summary Card */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sm:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-3 h-full bg-[#207281]" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                  {/* Client & Contract Info */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-2">
                      <span className="text-xs font-mono font-bold text-[#207281] bg-[#f0f8f9] px-3 py-1 rounded-xl border border-[#207281]/20">
                        {locale === "en" ? "Contract:" : "عقد مساند:"}{" "}
                        {selectedOrder.musanedContractNumber}
                      </span>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                        {locale === "en" ? "Active Order" : "طلب نشط وموثق"}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black text-[#0a2c3d]">
                      {locale === "en"
                        ? selectedOrder.clientNameEn
                        : selectedOrder.clientNameAr}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {locale === "en" ? "National ID:" : "الهوية الوطنية:"}{" "}
                      <span className="font-mono font-bold text-slate-700">
                        {selectedOrder.nationalId.slice(0, 3)}****
                        {selectedOrder.nationalId.slice(-3)}
                      </span>{" "}
                      • {locale === "en" ? "Contract Date:" : "تاريخ التعاقد:"}{" "}
                      <span className="font-bold">{selectedOrder.contractDate}</span>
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
                        {locale === "en"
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

                {/* Worker Quick Preview & Assigned Advisor Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                  {/* Worker Preview */}
                  <div className="flex items-center gap-4 bg-[#f8fafb] p-4 rounded-2xl border border-slate-200/70">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white shadow-xs">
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
                      <div className="font-mono text-xs text-slate-500 font-bold mt-0.5" dir="ltr">
                        {selectedOrder.advisorPhone}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`https://api.whatsapp.com/send?phone=${selectedOrder.advisorWhatsapp}&text=${encodeURIComponent(
                          `السلام عليكم ${selectedOrder.advisorNameAr}، أود الاستفسار عن حالة طلبي بعقد مساند رقم [${selectedOrder.musanedContractNumber}].`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center transition-transform hover:scale-105"
                        title={locale === "en" ? "Chat on WhatsApp" : "محادثة واتساب"}
                      >
                        <MessageCircle className="w-5 h-5 fill-white" />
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
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 font-medium">
                  <MapPin className="w-4 h-4 text-[#207281] shrink-0" />
                  <span>
                    {locale === "en" ? "Destination Airport:" : "مطار الوصول المحدد:"}{" "}
                    <strong className="text-[#0a2c3d]">
                      {locale === "en"
                        ? selectedOrder.arrivalAirportEn
                        : selectedOrder.arrivalAirportAr}
                    </strong>
                    {selectedOrder.flightNumber && ` (${selectedOrder.flightNumber})`}
                  </span>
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
            <div className="bg-white rounded-3xl border border-dashed border-red-200 p-12 text-center max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-[#0a2c3d]">
                {locale === "en"
                  ? "No Active Order Found"
                  : "لم يتم العثور على طلب بهذا الرقم"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-6 leading-relaxed">
                {locale === "en"
                  ? "Please verify the 10-digit National ID or Musaned Contract Number and try again, or test with our quick demo buttons above."
                  : "يرجى التأكد من كتابة رقم الهوية الوطنية (10 أرقام) أو رقم عقد مساند بشكل صحيح، أو تجربة أحد النماذج السريعة بالأعلى."}
              </p>
              <button
                type="button"
                onClick={() => loadDemoOrder("1084928172")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{locale === "en" ? "Load Sample Active Order" : "عرض نموذج طلب تجريبي نشط"}</span>
              </button>
            </div>
          ) : null}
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
                href="https://api.whatsapp.com/send?phone=966532986666"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black shadow-md flex items-center gap-2 transition-transform hover:scale-105"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>{locale === "en" ? "Chat via WhatsApp" : "تواصل مع المتابعة عبر واتساب"}</span>
              </a>

              <a
                href="tel:0163637171"
                className="px-6 py-3.5 rounded-2xl bg-[#0a2c3d] hover:bg-[#207281] text-white text-xs font-black shadow-md flex items-center gap-2 transition-transform hover:scale-105"
              >
                <Phone className="w-4 h-4" />
                <span>{locale === "en" ? "Call Unified Line: 0163637171" : "اتصال بالهاتف الموحد: 0163637171"}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
