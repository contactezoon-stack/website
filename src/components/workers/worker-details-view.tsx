"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { WorkerCV } from "@/types/worker";
import { MOCK_WORKERS } from "@/data/workers-data";
import { WorkerCard } from "./worker-card";
import { useTranslation } from "@/i18n/context";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MessageCircle,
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
  LayoutGrid,
} from "lucide-react";
import { OfficialCvSheet } from "./official-cv-sheet";

interface WorkerDetailsViewProps {
  worker: WorkerCV;
}

export function WorkerDetailsView({ worker }: WorkerDetailsViewProps) {
  const { locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<"photo" | "video">("photo");
  const [viewMode, setViewMode] = useState<"official_cv" | "interactive">("official_cv");
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  // Booking Form State
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientIdNumber, setClientIdNumber] = useState("");
  const [clientCity, setClientCity] = useState("عنيزة");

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

  const handlePrint = () => {
    window.print();
  };

  const whatsappMessage =
    locale === "en"
      ? `Hello Kafaa Office, I would like to reserve worker (${worker.fullNameEn}) with code [${worker.referenceCode}] from ${worker.nationalityEn}.`
      : `السلام عليكم مكتب كفاءة، أود حجز العاملة (${worker.fullNameAr}) بالكود [${worker.referenceCode}] من جنسية (${worker.nationalityAr}).`;

  const whatsappUrl = `https://api.whatsapp.com/send?phone=966532986666&text=${encodeURIComponent(
    whatsappMessage,
  )}`;

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSubmitted(true);
  };

  // Religion text
  const religionText =
    worker.religion === "muslim"
      ? locale === "en"
        ? "Muslim"
        : "مسلمة"
      : locale === "en"
      ? "Non-Muslim"
      : "غير مسلمة";

  // Marital Status
  const maritalText = {
    single: locale === "en" ? "Single" : "عزباء",
    married: locale === "en" ? "Married" : "متزوجة",
    divorced: locale === "en" ? "Divorced" : "مطلقة",
    widowed: locale === "en" ? "Widowed" : "أرملة",
  }[worker.maritalStatus];

  // Similar workers
  const similarWorkers = MOCK_WORKERS.filter(
    (w) => w.id !== worker.id && w.nationality === worker.nationality,
  ).slice(0, 3);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] text-[#212529]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1 py-8 sm:py-12">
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
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-[#207281] hover:border-[#207281] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                title={locale === "en" ? "Print CV" : "طباعة السيرة"}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{locale === "en" ? "Print" : "طباعة"}</span>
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
                <FileText className="w-4 h-4 text-[#ffe082]" />
                <span>نموذج السيرة الرسمية المعتمدة (مساند)</span>
                <span className="hidden sm:inline-block bg-amber-400 text-slate-950 text-[10px] px-1.5 py-0.5 rounded-md font-bold">
                  A4 الرسمي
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
                <span>العرض الرقمي التفاعلي والمقابلة</span>
              </button>
            </div>
          </div>

          {viewMode === "official_cv" ? (
            <div className="max-w-5xl mx-auto mb-12">
              <OfficialCvSheet worker={worker} showActions={true} />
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
                        ? `Video Interview (${worker.videoDuration})`
                        : `فيديو المقابلة (${worker.videoDuration})`}
                    </span>
                  </button>
                </div>

                {/* Display Media */}
                <div className="relative w-full h-[430px] rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
                  {activeTab === "photo" ? (
                    <>
                      <Image
                        src={worker.personalPhotoUrl}
                        alt={displayName}
                        fill
                        priority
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
                            <span className="text-xs text-white/70 mt-1">
                              {locale === "en"
                                ? `Duration: ${worker.videoDuration} min`
                                : `المدة: ${worker.videoDuration} دقيقة`}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-black">
                          <p className="text-sm text-slate-300 mb-4">
                            {locale === "en"
                              ? "Video Interview Playing"
                              : "جاري تشغيل فيديو المقابلة الرسمية"}
                          </p>
                          <div className="w-full max-w-xs bg-slate-800 rounded-full h-2 overflow-hidden mb-6">
                            <div className="bg-[#207281] h-full w-2/3 animate-pulse" />
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsVideoPlaying(false)}
                            className="text-xs font-bold text-slate-400 hover:text-white underline cursor-pointer"
                          >
                            {locale === "en" ? "Close Video" : "إغلاق الفيديو"}
                          </button>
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
                      {worker.recruitmentPrice.toLocaleString()}{" "}
                      <span className="text-sm font-bold text-[#207281]">
                        {locale === "en" ? "SAR (VAT Incl.)" : "ر.س شامل الضريبة"}
                      </span>
                    </div>
                  </div>

                  <div className="text-end">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      {locale === "en" ? "Monthly Salary" : "الراتب الشهري"}
                    </span>
                    <div className="text-lg font-black text-slate-700">
                      {worker.monthlySalary.toLocaleString()}{" "}
                      <span className="text-xs font-bold text-slate-500">
                        {locale === "en" ? "SAR" : "ر.س"}
                      </span>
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
                    onClick={() => setShowBookingModal(true)}
                    className="w-full py-3.5 px-4 rounded-2xl bg-[#207281] hover:bg-[#185864] text-white text-sm font-black transition-all shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>
                      {locale === "en"
                        ? "Reserve Worker via Musaned"
                        : "حجز العاملة والتعاقد عبر مساند"}
                    </span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-black transition-all shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>
                      {locale === "en"
                        ? "Instant WhatsApp Consultation"
                        : "محادثة فورية للاستفسار وحجز السيرة"}
                    </span>
                  </a>

                  <a
                    href="tel:0163637171"
                    className="w-full py-3 px-4 rounded-2xl bg-[#f8fafb] hover:bg-slate-100 text-[#0a2c3d] text-xs font-bold transition-all border border-slate-200 flex items-center justify-center gap-2"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#207281]" />
                    <span>
                      {locale === "en"
                        ? "Call Unified Office Line: 0163637171"
                        : "اتصال بالهاتف الموحد: 0163637171"}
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
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200/60">
                      {locale === "en" ? "Wafid Medical Fit" : "لائق طبياً Wafid"}
                    </span>
                  </div>

                  <span className="text-xs font-bold text-slate-500">
                    {locale === "en" ? "Passport:" : "رقم الجواز:"}{" "}
                    <span className="font-mono text-slate-800 font-bold">
                      {worker.passportNumber.slice(0, 3)}****
                      {worker.passportNumber.slice(-2)}
                    </span>
                  </span>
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
                      {worker.age} {locale === "en" ? "Years" : "سنة"}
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
                      {worker.heightCm} سم | {worker.weightKg} كجم
                    </span>
                  </div>

                  <div className="bg-[#f8fafb] p-3.5 rounded-2xl border border-slate-200/70">
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {locale === "en" ? "Education Level" : "المستوى التعليمي"}
                    </span>
                    <span className="text-xs font-bold text-[#0a2c3d] block mt-0.5 leading-snug">
                      {locale === "en"
                        ? worker.educationLevelEn
                        : worker.educationLevelAr}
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
                          <span className="text-xs font-black text-[#207281] bg-white px-2.5 py-0.5 rounded-lg border border-slate-200">
                            {exp.durationYears} {locale === "en" ? "Years" : "سنوات"}
                          </span>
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
                      {locale === "en"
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

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => {
                setShowBookingModal(false);
                setBookingSubmitted(false);
              }}
              className="absolute top-5 right-5 rtl:right-auto rtl:left-5 text-slate-400 hover:text-slate-700 text-lg font-bold"
            >
              ✕
            </button>

            {!bookingSubmitted ? (
              <>
                <div className="mb-6">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#207281] text-xs font-bold mb-2">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>{locale === "en" ? "Musaned Fast Booking" : "حجز إلكتروني مبدئي"}</span>
                  </div>
                  <h3 className="text-xl font-black text-[#0a2c3d]">
                    {locale === "en" ? `Reserve ${worker.fullNameEn}` : `حجز العاملة ${worker.fullNameAr}`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {locale === "en"
                      ? `Code: [${worker.referenceCode}] - ${worker.recruitmentPrice} SAR via Musaned`
                      : `كود السيرة: [${worker.referenceCode}] - تكلفة الاستقدام: ${worker.recruitmentPrice} ر.س عبر مساند`}
                  </p>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {locale === "en" ? "Client Full Name *" : "الاسم الثلاثي للعميل *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={locale === "en" ? "Mohammed Al-Otaibi" : "مثال: محمد عبدالله العتيبي"}
                      className="w-full px-3.5 py-2.5 bg-[#f8fafb] border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-[#207281]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {locale === "en" ? "Mobile Phone Number *" : "رقم الجوال للتواصل وتوثيق مساند *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="05XXXXXXXX"
                      className="w-full px-3.5 py-2.5 bg-[#f8fafb] border border-slate-200 rounded-xl font-mono font-medium focus:outline-hidden focus:border-[#207281]"
                      dir="ltr"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        {locale === "en" ? "National ID / Iqama *" : "رقم الهوية الوطنية / الإقامة *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={clientIdNumber}
                        onChange={(e) => setClientIdNumber(e.target.value)}
                        placeholder="1XXXXXXXXX"
                        className="w-full px-3.5 py-2.5 bg-[#f8fafb] border border-slate-200 rounded-xl font-mono font-medium focus:outline-hidden focus:border-[#207281]"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        {locale === "en" ? "City / Destination *" : "مدينة العميل / الوصول *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={clientCity}
                        onChange={(e) => setClientCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#f8fafb] border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-[#207281]"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 text-[11px] leading-relaxed">
                    {locale === "en"
                      ? "Reservation puts a 24-hour hold on the CV while our customer representative issues your official Musaned contract."
                      : "يتم حجز السيرة الذاتية مؤقتاً لمدة 24 ساعة، ويتواصل معك مستشار كفاءة لإصدار العقد الرسمي وتوثيقه عبر منصة مساند."}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#207281] hover:bg-[#185864] text-white rounded-xl font-black text-xs transition-all shadow-md mt-2 cursor-pointer"
                  >
                    {locale === "en" ? "Confirm Hold & Send to Musaned Team" : "تأكيد حجز السيرة وإرسال الطلب"}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-[#0a2c3d]">
                  {locale === "en" ? "Reservation Confirmed Successfully!" : "تم تسجيل طلب حجز السيرة بنجاح!"}
                </h3>
                <p className="text-xs text-slate-500 mt-2 mb-6 max-w-sm mx-auto leading-relaxed">
                  {locale === "en"
                    ? `Thank you ${clientName}. Worker [${worker.referenceCode}] is on hold for you. Our advisor will contact you on ${clientPhone} immediately.`
                    : `شكراً لك أ. ${clientName}، تم حجز العاملة [${worker.referenceCode}] لصالحك مبدئياً، وسيتواصل معك مستشار خدمة العملاء على رقمك (${clientPhone}) لإتمام التوثيق عبر مساند.`}
                </p>

                <div className="flex flex-col gap-2">
                  <a
                    href={`https://api.whatsapp.com/send?phone=966532986666&text=${encodeURIComponent(
                      `السلام عليكم، قمت بحجز العاملة (${worker.fullNameAr}) بالكود [${worker.referenceCode}]، باسم (${clientName}) وجوال (${clientPhone})، أرجو تأكيد الحجز وإرسال العقد عبر مساند.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl font-black text-xs flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>{locale === "en" ? "Open WhatsApp Confirmation" : "تأكيد الطلب الفوري عبر واتساب"}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setShowBookingModal(false);
                      setBookingSubmitted(false);
                    }}
                    className="w-full py-2.5 text-slate-500 hover:text-slate-700 text-xs font-bold"
                  >
                    {locale === "en" ? "Close" : "إغلاق النافذة"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
      <FloatingContact />
    </div>
  );
}
