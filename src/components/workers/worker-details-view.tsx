"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { WorkerCV } from "@/types/worker";
import { maleMaritalAr } from "@/lib/saned/map";
import { WorkerCard } from "./worker-card";
import { useTranslation } from "@/i18n/context";
import { isUnoptimizedImageSrc } from "@/lib/utils/image";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Phone,
  Share2,
  Printer,
  Sparkles,
  Baby,
  Utensils,
  HeartHandshake,
  Clock,
  MapPin,
  FileCheck2,
  Award,
  Video,
  Play,
  Check,
  Building2,
  User,
  AlertCircle,
  Lock,
  FileText,
  FileDown,
  LayoutGrid,
  Loader2,
} from "lucide-react";
import { OfficialCvSheet } from "./official-cv-sheet";
import { BookingModal } from "./booking-modal";
import { showAlert } from "@/components/ui/sweet-alert";
import { VideoEmbed } from "@/components/ui/video-embed";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useSystemSettings } from "@/context/settings-context";


interface WorkerDetailsViewProps {
  worker: WorkerCV;
  isStaff?: boolean;
}

export function WorkerDetailsView({ worker, isStaff = false }: WorkerDetailsViewProps) {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl, contactPhone } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<"photo" | "video">("photo");
  const [viewMode, setViewMode] = useState<"official_cv" | "interactive">("official_cv");
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const displayName = locale === "en" ? worker.fullNameEn : worker.fullNameAr;
  const displayNationality =
    locale === "en" ? worker.nationalityEn : worker.nationalityAr;
  const displayProfession =
    locale === "en" ? worker.professionEn : worker.professionAr;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCvPdf = () => {
    if (viewMode === "official_cv") {
      const btn = document.getElementById("official-cv-print-btn");
      if (btn) {
        btn.click();
        return;
      }
    }
    setViewMode("official_cv");
    setTimeout(() => {
      const btn = document.getElementById("official-cv-print-btn");
      if (btn) {
        btn.click();
      } else {
        window.print();
      }
    }, 200);
  };

  const whatsappMessage =
    locale === "en"
      ? `Hello Kafaa Office, I would like to reserve worker (${worker.fullNameEn}) with code [${worker.referenceCode}] from ${worker.nationalityEn}.`
      : `السلام عليكم مكتب كفاءة، أود حجز العاملة (${worker.fullNameAr}) بالكود [${worker.referenceCode}] من جنسية (${worker.nationalityAr}).`;

  const whatsappUrl = getWhatsAppUrl(whatsappMessage);

  const isReserved = worker.status === "reserved";
  const isContracted = worker.status === "contracted";
  const isUnavailable = isReserved || isContracted;

  const handleReserveClick = () => {
    if (isContracted) {
      showAlert({
        icon: "info",
        title: locale === "en" ? "Worker Contracted" : "العاملة متعاقد معها",
        text:
          locale === "en"
            ? "This worker already has an active contract in Musaned. Please browse other available candidates."
            : "تم إبرام العقد وتوثيق مساند لهذه العاملة بالفعل، يمكنك تصفح باقي السير المتاحة في الكتالوج.",
      });
      return;
    }

    if (isReserved) {
      showAlert({
        icon: "warning",
        title:
          locale === "en"
            ? "Worker Temporarily Reserved"
            : "العاملة محجوزة مؤقتاً لعميل آخر",
        text:
          locale === "en"
            ? "This candidate is currently on a 24-hour hold for another client. If the contract is not finalized in Musaned, she will become available again. You may check other available workers or inquire via WhatsApp."
            : "هذه العاملة محجوزة حالياً لمدة 24 ساعة لصالح عميل آخر لإتمام وتوثيق العقد عبر مساند. إذا لم يتم التأكيد ستعود متاحة تلقائياً في الموقع. بإمكانك حجز أي عاملة أخرى متاحة أو الاستفسار المباشر عبر واتساب.",
      });
      return;
    }

    setShowBookingModal(true);
  };


  // Religion text
  const religionText =
    worker.religion === "unknown"
      ? "-"
      : worker.religion === "muslim"
      ? locale === "en"
        ? "Muslim"
        : "مسلمة"
      : locale === "en"
      ? "Non-Muslim"
      : "غير مسلمة";

  // Marital Status
  const maritalText = (locale === "ar" && maleMaritalAr(worker)) || {
    single: locale === "en" ? "Single" : "عزباء",
    married: locale === "en" ? "Married" : "متزوجة",
    divorced: locale === "en" ? "Divorced" : "مطلقة",
    widowed: locale === "en" ? "Widowed" : "أرملة",
    unknown: "-",
  }[worker.maritalStatus];

  // Similar workers (from live DB only; no synthetic mock fallback)
  const similarWorkers: WorkerCV[] = [];

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] text-[#212529]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1 pt-24 sm:pt-28 pb-8 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Navigation & Breadcrumbs */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Link href="/" className="hover:text-[#207281] transition-colors">
                {locale === "en" ? "Home" : "الرئيسية"}
              </Link>
              <span>/</span>
              <Link
                href="/workers"
                className="hover:text-[#207281] transition-colors"
              >
                {locale === "en" ? "Workers Catalog" : "كتالوج السير الذاتية"}
              </Link>
              <span>/</span>
              <span className="text-[#0a2c3d] font-bold">{displayName}</span>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-[#207281] hover:border-[#207281] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                title={locale === "en" ? "Share Link" : "مشاركة الرابط"}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{locale === "en" ? "Copied!" : "تم النسخ"}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{locale === "en" ? "Share" : "مشاركة"}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadCvPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#0a2c3d] to-[#207281] hover:brightness-110 text-white text-xs font-bold transition-all shadow-2xs cursor-pointer ring-1 ring-[#207281]/30 hover:scale-[1.02]"
                title={locale === "en" ? "Download Official Certified CV PDF" : "تحميل السيرة الذاتية الرسمية المعتمدة PDF"}
              >
                <FileDown className="w-3.5 h-3.5 text-teal-300" />
                <span>{locale === "en" ? "Official CV PDF" : "تحميل السيرة PDF (معتمدة)"}</span>
              </button>

              <Link
                href="/workers"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#207281] text-white hover:bg-[#185864] text-xs font-bold transition-all shadow-2xs"
              >
                <ArrowIcon className="w-3.5 h-3.5" />
                <span>{locale === "en" ? "Back to Catalog" : "العودة للكتالوج"}</span>
              </Link>
            </div>
          </div>

          {/* View Mode Switcher: Official Musaned CV vs Interactive Digital View */}
          <div className="flex items-center justify-center gap-2 mb-8 no-print">
            <div className="inline-flex p-1.5 bg-slate-100/90 rounded-2xl border border-slate-200/80 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("official_cv")}
                className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                  viewMode === "official_cv"
                    ? "bg-[#094e4a] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4 text-teal-300" />
                <span>
                  {locale === "en"
                    ? "Certified Official CV (Musaned)"
                    : "نموذج السيرة الرسمية المعتمدة (مساند)"}
                </span>
                <span className="hidden sm:inline-block bg-[#207281] text-white text-[10px] px-1.5 py-0.5 rounded-md font-bold">
                  {locale === "en" ? "Official A4" : "A4 الرسمي"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("interactive")}
                className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                  viewMode === "interactive"
                    ? "bg-[#207281] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>
                  {locale === "en"
                    ? "Interactive Digital View & Video"
                    : "العرض الرقمي التفاعلي والمقابلة"}
                </span>
              </button>
            </div>
          </div>

          {viewMode === "official_cv" ? (
            <div className="max-w-5xl mx-auto mb-12">
              <OfficialCvSheet worker={worker} showActions={true} maskPassport={!isStaff} />
            </div>
          ) : (
            /* Main Worker Profile Grid */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Media Gallery & Sticky Booking Card (lg: 5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Media Card */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-4 overflow-hidden">
                {/* Media Switcher Tabs */}
                <div className="flex items-center gap-2 p-1 bg-[#f8fafb] rounded-2xl mb-4 border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("photo");
                      setIsVideoPlaying(false);
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      activeTab === "photo"
                        ? "bg-white text-[#207281] shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <span>{locale === "en" ? "Official Photo" : "الصورة الشخصية"}</span>
                  </button>

                  {(!worker.saned || worker.videoUrl) && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("video")}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      activeTab === "video"
                        ? "bg-white text-[#207281] shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Video className="w-3.5 h-3.5 text-[#207281]" />
                    <span>
                      {locale === "en"
                        ? `Video Interview${worker.videoDuration ? ` (${worker.videoDuration})` : ""}`
                        : `فيديو المقابلة${worker.videoDuration ? ` (${worker.videoDuration})` : ""}`}
                    </span>
                  </button>
                  )}
                </div>

                {/* Display Media */}
                <div className="relative w-full h-[430px] rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
                  {activeTab === "photo" ? (
                    <>
                      <Image
                        src={worker.personalPhotoUrl}
                        alt={displayName}
                        fill
                        preload
                        unoptimized={isUnoptimizedImageSrc(worker.personalPhotoUrl)}
                        className="object-cover object-top"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                      {/* Status badge */}
                      <div className="absolute top-3.5 right-3.5 rtl:right-3.5 rtl:left-auto ltr:left-3.5 ltr:right-auto">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black text-white shadow-md ${
                          worker.status === "reserved" ? "bg-amber-500" : "bg-emerald-500"
                        }`}>
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                          <span>
                            {worker.status === "reserved"
                              ? locale === "en"
                                ? "Temporarily Reserved"
                                : "محجوزة مؤقتاً"
                              : locale === "en"
                              ? "Available for Booking"
                              : "متاحة للحجز"}
                          </span>
                        </span>
                      </div>

                      {/* Code Badge */}
                      <div className="absolute bottom-3.5 inset-x-3.5 flex items-center justify-between text-white">
                        <span className="font-mono text-sm font-bold bg-black/60 backdrop-blur-md px-3 py-1 rounded-xl">
                          {worker.referenceCode}
                        </span>
                        <span className="text-xs bg-white/20 backdrop-blur-md px-3 py-1 rounded-xl font-bold">
                          {worker.flagEmoji} {displayNationality}
                        </span>
                      </div>
                    </>
                  ) : (
                    /* Video Player Simulation */
                    <div className="relative w-full h-full bg-slate-950 flex flex-col items-center justify-center text-white p-6 text-center">
                      {!isVideoPlaying ? (
                        <>
                          <Image
                            src={worker.personalPhotoUrl}
                            alt={displayName}
                            fill
                            unoptimized={isUnoptimizedImageSrc(worker.personalPhotoUrl)}
                            className="object-cover object-top opacity-40 blur-xs"
                          />
                          <div className="relative z-1 flex flex-col items-center">
                            <button
                              type="button"
                              onClick={() => setIsVideoPlaying(true)}
                              className="w-16 h-16 rounded-full bg-[#207281] hover:bg-[#288596] text-white flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all cursor-pointer mb-4"
                            >
                              <Play className="w-7 h-7 fill-white translate-x-0.5" />
                            </button>
                            <span className="text-sm font-bold">
                              {locale === "en"
                                ? "Watch Skill Interview Video"
                                : "مشاهدة فيديو المقابلة والمهارات"}
                            </span>
                            {worker.videoDuration && (
                              <span className="text-xs text-white/70 mt-1">
                                {locale === "en"
                                  ? `Duration: ${worker.videoDuration} min`
                                  : `المدة: ${worker.videoDuration} دقيقة`}
                              </span>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="relative w-full h-full bg-black flex flex-col items-center justify-center">
                          <div className="absolute top-3 start-3 z-20">
                            <button
                              type="button"
                              onClick={() => setIsVideoPlaying(false)}
                              className="px-3 py-1.5 rounded-full bg-black/80 hover:bg-black text-white text-xs font-bold transition-all cursor-pointer shadow-lg flex items-center gap-1.5 border border-white/20"
                            >
                              <span>✕</span>
                              <span>{locale === "en" ? "Close Video" : "إغلاق الفيديو"}</span>
                            </button>
                          </div>
                          <VideoEmbed
                            url={worker.videoUrl}
                            title={displayName}
                            autoPlay={true}
                            className="w-full h-full"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Reservation & Musaned Pricing Card */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sticky top-24">
                <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-[#f1f5f7]">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      {locale === "en"
                        ? "Musaned Recruitment Fee"
                        : "تكلفة الاستقدام عبر مساند"}
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-[#0a2c3d] tracking-tight">
                      {worker.recruitmentPrice ? (
                        <>
                          {worker.recruitmentPrice.toLocaleString()}{" "}
                          <span className="text-sm font-bold text-[#207281]">
                            {locale === "en" ? "SAR (VAT Incl.)" : "ر.س شامل الضريبة"}
                          </span>
                        </>
                      ) : (
                        <span className="text-lg">{locale === "en" ? "Contact us" : "تواصل معنا للسعر"}</span>
                      )}
                    </div>
                  </div>

                  <div className="text-end">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      {locale === "en" ? "Monthly Salary" : "الراتب الشهري"}
                    </span>
                    <div className="text-lg font-black text-slate-700">
                      {worker.monthlySalary ? (
                        <>
                          {worker.monthlySalary.toLocaleString()}{" "}
                          <span className="text-xs font-bold text-slate-500">
                            {locale === "en" ? "SAR" : "ر.س"}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-bold">{locale === "en" ? "Ask the office" : "يُحدد مع المكتب"}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delivery duration notice */}
                <div className="flex items-center gap-2 text-xs font-bold text-[#207281] bg-[#f0f8f9] px-3.5 py-2.5 rounded-xl border border-[#207281]/20 mb-5">
                  <Clock className="w-4 h-4 shrink-0 text-[#207281]" />
                  <span>
                    {locale === "en"
                      ? `Estimated arrival: ${worker.musanedDurationDays}`
                      : `مدة الوصول المتوقعة: ${worker.musanedDurationDays} وفق مساند`}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleReserveClick}
                    className={`w-full py-3.5 px-4 rounded-2xl text-sm font-black transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                      isReserved
                        ? "bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300"
                        : isContracted
                        ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                        : "bg-[#207281] hover:bg-[#185864] text-white hover:shadow-md hover:scale-[1.01] active:scale-95"
                    }`}
                  >
                    {isReserved ? (
                      <>
                        <Lock className="w-4 h-4 text-amber-700" />
                        <span>
                          {locale === "en"
                            ? "Temporarily Reserved (Unavailable)"
                            : "محجوزة مؤقتاً (غير متاحة للحجز)"}
                        </span>
                      </>
                    ) : isContracted ? (
                      <>
                        <Lock className="w-4 h-4 text-slate-400" />
                        <span>
                          {locale === "en"
                            ? "Worker Contracted"
                            : "تم التعاقد مع العاملة"}
                        </span>
                      </>
                    ) : (
                      <>
                        <FileCheck2 className="w-4 h-4" />
                        <span>
                          {locale === "en"
                            ? "Reserve Worker via Musaned"
                            : "حجز العاملة والتعاقد عبر مساند"}
                        </span>
                      </>
                    )}
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-black transition-all shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2"
                  >
                    <WhatsAppIcon className="w-4 h-4 fill-white" />
                    <span>
                      {locale === "en"
                        ? "Instant WhatsApp Consultation"
                        : "محادثة فورية للاستفسار وحجز السيرة"}
                    </span>
                  </a>

                  {/* Official Certified CV PDF Download Button */}
                  <button
                    type="button"
                    onClick={handleDownloadCvPdf}
                    className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 text-[#0a2c3d] hover:text-[#207281] text-xs font-bold transition-all border border-[#207281]/30 hover:border-[#207281] flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 text-[#207281]" />
                    <span>
                      {locale === "en"
                        ? "Download Official Certified CV (PDF)"
                        : "تحميل / طباعة السيرة الذاتية PDF المعتمدة"}
                    </span>
                  </button>

                  <a
                    href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                    className="w-full py-3 px-4 rounded-2xl bg-[#f8fafb] hover:bg-slate-100 text-[#0a2c3d] text-xs font-bold transition-all border border-slate-200 flex items-center justify-center gap-2"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#207281]" />
                    <span>
                      {locale === "en"
                        ? `Call Unified Office Line: ${contactPhone}`
                        : `اتصال بالهاتف الموحد: ${contactPhone}`}
                    </span>
                  </a>
                </div>

                {/* 100% Musaned Protection Notice */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5 text-[11px] text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {locale === "en"
                      ? "Guaranteed transactions with 90-day warranty and full Musaned compliance."
                      : "تعاقد رسمي موثق 100% بإشراف وزارة الموارد البشرية ومنصة مساند."}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Comprehensive Details & Matrix (lg: 7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Header Overview Card */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black text-[#207281] bg-[#f0f8f9] px-3 py-1 rounded-xl border border-[#207281]/25">
                      {worker.referenceCode}
                    </span>
                    {worker.medicalFit && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200/60">
                      {locale === "en" ? "Wafid Medical Fit" : "لائق طبياً Wafid"}
                    </span>
                    )}
                  </div>

                  {!worker.saned && (
                  <span className="text-xs font-bold text-slate-500">
                    {locale === "en" ? "Passport:" : "رقم الجواز:"}{" "}
                    <span className="font-mono text-slate-800 font-bold">
                      {worker.passportNumber.slice(0, 3)}****
                      {worker.passportNumber.slice(-2)}
                    </span>
                  </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-[#0a2c3d] tracking-tight">
                  {displayName}
                </h1>
                <p className="text-sm font-bold text-[#207281] mt-1">
                  {displayProfession}
                </p>

                {/* Detailed Specifications Table */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
                  <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/70">
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {locale === "en" ? "Nationality" : "الجنسية"}
                    </span>
                    <span className="text-sm font-extrabold text-[#0a2c3d] flex items-center gap-1.5 mt-0.5">
                      <span>{worker.flagEmoji}</span>
                      <span>{displayNationality}</span>
                    </span>
                  </div>

                  <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/70">
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {locale === "en" ? "Age" : "العمر"}
                    </span>
                    <span className="text-sm font-extrabold text-[#0a2c3d] block mt-0.5">
                      {worker.age ? `${worker.age} ${locale === "en" ? "Years" : "سنة"}` : "-"}
                    </span>
                  </div>

                  <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/70">
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {locale === "en" ? "Religion" : "الديانة"}
                    </span>
                    <span className="text-sm font-extrabold text-[#0a2c3d] block mt-0.5">
                      {religionText}
                    </span>
                  </div>

                  <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/70">
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {locale === "en" ? "Marital Status" : "الحالة الاجتماعية"}
                    </span>
                    <span className="text-sm font-extrabold text-[#0a2c3d] block mt-0.5">
                      {maritalText}{" "}
                      {worker.numberOfKids > 0 &&
                        `(${worker.numberOfKids} ${
                          locale === "en" ? "children" : "أطفال"
                        })`}
                    </span>
                  </div>

                  <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/70">
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {locale === "en" ? "Height & Weight" : "الطول والوزن"}
                    </span>
                    <span className="text-sm font-extrabold text-[#0a2c3d] block mt-0.5 font-mono">
                      {worker.heightCm ? `${worker.heightCm} ${locale === "en" ? "cm" : "سم"}` : "-"} | {worker.weightKg ? `${worker.weightKg} ${locale === "en" ? "kg" : "كجم"}` : "-"}
                    </span>
                  </div>

                  <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/70">
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {locale === "en" ? "Education Level" : "المستوى التعليمي"}
                    </span>
                    <span className="text-xs font-bold text-[#0a2c3d] block mt-0.5 leading-snug">
                      {locale === "en"
                        ? worker.educationLevelEn || "-"
                        : worker.educationLevelAr || "-"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Language Competencies */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sm:p-8">
                <h3 className="text-base font-extrabold text-[#0a2c3d] mb-4">
                  {locale === "en"
                    ? "Language Competencies"
                    : "إتقان اللغات ومستوى التواصل"}
                </h3>

                {worker.saned ? (
                <p className="text-sm font-bold text-[#0a2c3d]">{worker.saned.languages.join("، ") || "-"}</p>
                ) : (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-700">
                        {locale === "en" ? "Arabic Language" : "اللغة العربية"}
                      </span>
                      <span className="text-[#207281]">
                        {worker.arabicLevel === "fluent"
                          ? locale === "en"
                            ? "Fluent (85%)"
                            : "طلاقة كاملة (85%)"
                          : worker.arabicLevel === "good"
                          ? locale === "en"
                            ? "Good (60%)"
                            : "جيدة (60%)"
                          : worker.arabicLevel === "basic"
                          ? locale === "en"
                            ? "Basic Words (30%)"
                            : "كلمات أساسية (30%)"
                          : locale === "en"
                          ? "None (0%)"
                          : "لا تجيد (0%)"}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-[#207281] h-full rounded-full transition-all duration-500"
                        style={{
                          width:
                            worker.arabicLevel === "fluent"
                              ? "85%"
                              : worker.arabicLevel === "good"
                              ? "60%"
                              : worker.arabicLevel === "basic"
                              ? "30%"
                              : "5%",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-700">
                        {locale === "en" ? "English Language" : "اللغة الإنجليزية"}
                      </span>
                      <span className="text-[#207281]">
                        {worker.englishLevel === "fluent"
                          ? locale === "en"
                            ? "Fluent (95%)"
                            : "ممتازة جداً (95%)"
                          : worker.englishLevel === "good"
                          ? locale === "en"
                            ? "Good (70%)"
                            : "جيدة (70%)"
                          : worker.englishLevel === "basic"
                          ? locale === "en"
                            ? "Basic (35%)"
                            : "مبتدئة (35%)"
                          : locale === "en"
                          ? "None (0%)"
                          : "لا تجيد"}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-[#207281] h-full rounded-full transition-all duration-500"
                        style={{
                          width:
                            worker.englishLevel === "fluent"
                              ? "95%"
                              : worker.englishLevel === "good"
                              ? "70%"
                              : worker.englishLevel === "basic"
                              ? "35%"
                              : "5%",
                        }}
                      />
                    </div>
                  </div>
                </div>
                )}
              </div>

              {/* 3. Skills Matrix (مصفوفة المهارات) */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sm:p-8">
                <h3 className="text-base font-extrabold text-[#0a2c3d] mb-4">
                  {locale === "en"
                    ? "Verified Skills & Housekeeping Capabilities"
                    : "مصفوفة المهارات والأعمال المنزلية المجازة"}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div
                    className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                      worker.skills.childCare
                        ? "bg-emerald-50/60 border-emerald-200/80 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Baby className="w-4 h-4 text-emerald-600" />
                      <span className="font-bold">
                        {locale === "en" ? "Child Care & Supervision" : "رعاية ومجالسة الأطفال"}
                      </span>
                    </div>
                    {worker.skills.childCare ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span>-</span>
                    )}
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                      worker.skills.cooking
                        ? "bg-emerald-50/60 border-emerald-200/80 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Utensils className="w-4 h-4 text-orange-600" />
                      <span className="font-bold">
                        {locale === "en" ? "Cooking & Food Prep" : "إعداد الوجبات والطبخ"}
                      </span>
                    </div>
                    {worker.skills.cooking ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span>-</span>
                    )}
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                      worker.skills.cleaning
                        ? "bg-emerald-50/60 border-emerald-200/80 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-sky-600" />
                      <span className="font-bold">
                        {locale === "en" ? "General House Cleaning" : "تنظيف وترتيب المنزل"}
                      </span>
                    </div>
                    {worker.skills.cleaning ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span>-</span>
                    )}
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                      worker.skills.washingIroning
                        ? "bg-emerald-50/60 border-emerald-200/80 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-indigo-600" />
                      <span className="font-bold">
                        {locale === "en" ? "Washing & Ironing" : "غسيل وكي الملابس"}
                      </span>
                    </div>
                    {worker.skills.washingIroning ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span>-</span>
                    )}
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                      worker.skills.elderlyCare
                        ? "bg-emerald-50/60 border-emerald-200/80 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <HeartHandshake className="w-4 h-4 text-purple-600" />
                      <span className="font-bold">
                        {locale === "en" ? "Elderly Care & Support" : "رعاية كبار السن"}
                      </span>
                    </div>
                    {worker.skills.elderlyCare ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span>-</span>
                    )}
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                      worker.skills.infantsCare
                        ? "bg-emerald-50/60 border-emerald-200/80 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Baby className="w-4 h-4 text-pink-600" />
                      <span className="font-bold">
                        {locale === "en" ? "Infants Care (0-2y)" : "العناية بالرضع"}
                      </span>
                    </div>
                    {worker.skills.infantsCare ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span>-</span>
                    )}
                  </div>

                  {worker.saned?.otherSkills.map((skill) => (
                    <div key={skill} className="p-3.5 rounded-2xl border flex items-center justify-between bg-emerald-50/60 border-emerald-200/80 text-emerald-900">
                      <span className="font-bold">{skill}</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Previous Work Experience (سجل الخبرات السابقة) */}
              <div className="bg-white rounded-3xl border border-[#e8edf0] shadow-sm p-6 sm:p-8">
                <h3 className="text-base font-extrabold text-[#0a2c3d] mb-4">
                  {locale === "en"
                    ? "Previous Work Experience"
                    : "سجل وسنوات الخبرة العملية السابقة"}
                </h3>

                {worker.workExperience.length > 0 ? (
                  <div className="space-y-3">
                    {worker.workExperience.map((exp, idx) => (
                      <div
                        key={idx}
                        className="bg-[#f8fafb] rounded-2xl p-4 border border-slate-200/70"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-extrabold text-sm text-[#0a2c3d]">
                            {locale === "en" ? exp.country : exp.countryAr}
                          </span>
                          {exp.durationYears > 0 && (
                          <span className="text-xs font-black text-[#207281] bg-white px-2.5 py-0.5 rounded-lg border border-slate-200">
                            {exp.durationYears} {locale === "en" ? "Years" : "سنوات"}
                          </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-slate-600 mb-1">
                          {locale === "en" ? exp.position : exp.positionAr}
                        </p>
                        {exp.notes && (
                          <p className="text-xs text-slate-500">{exp.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-[#f8fafb] rounded-2xl p-5 text-center border border-slate-200/70">
                    <p className="text-xs font-bold text-slate-600">
                      {worker.saned
                        ? worker.experienceType === "has_gcc_exp"
                          ? [worker.experienceYears ? `${locale === "en" ? "Years of experience" : "سنوات الخبرة"}: ${worker.experienceYears}` : "", worker.saned.experienceText].filter(Boolean).join("، ")
                          : worker.experienceType === "first_timer"
                          ? locale === "en" ? "First time working abroad." : "أول مرة تعمل في الخارج."
                          : locale === "en" ? "No previous experience is mentioned in the CV." : "لم تُذكر خبرة سابقة في السيرة."
                        : locale === "en"
                        ? "First-Timer (No previous overseas employment - underwent local orientation training)."
                        : "عاملة جديدة أول مرة (لم يسبق لها العمل بالخارج، خضعت لدورة تأهيل وتدريب شاملة في بلدها)."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          )}

          {/* Similar Recommended Workers */}
          {similarWorkers.length > 0 && (
            <section className="mt-16 pt-12 border-t border-slate-200">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="text-xs font-bold text-[#207281] font-mono block mb-1">
                    {locale === "en" ? "RECOMMENDED CHOICES" : "خيارات مشابهة"}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0a2c3d]">
                    {locale === "en"
                      ? `Other Available Workers from ${displayNationality}`
                      : `سير ذاتية أخرى متاحة من ${displayNationality}`}
                  </h2>
                </div>

                <Link
                  href="/workers"
                  className="text-xs font-black text-[#207281] hover:underline"
                >
                  {locale === "en" ? "View All Catalog" : "عرض كافة السير"}
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {similarWorkers.map((similar) => (
                  <WorkerCard key={similar.id} worker={similar} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Fast Booking Modal */}
      <BookingModal
        worker={worker}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
      />

      <Footer />
      <FloatingContact />
    </div>
  );
}
