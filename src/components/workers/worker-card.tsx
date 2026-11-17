"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Download,
  Play,
  ChevronLeft,
  ChevronRight,
  Eye,
  ShieldCheck,
  Check,
  Share2,
  X,
  Printer,
  Home,
  Briefcase,
  FileText,
  Globe,
  FileCheck2,
  Lock,
  Clock,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";

import { WorkerCV } from "@/types/worker";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { OfficialCvSheet } from "./official-cv-sheet";
import { BookingModal } from "./booking-modal";
import { ConsultantsModal } from "./consultants-modal";
import { showAlert } from "@/components/ui/sweet-alert";
import { VideoEmbed } from "@/components/ui/video-embed";

interface WorkerCardProps {
  worker: WorkerCV;
  viewMode?: "grid" | "list" | "sheet";
  onReserve?: (worker: WorkerCV) => void;
}

export const WorkerCard = React.memo(function WorkerCard({
  worker,
  viewMode = "grid",
  onReserve,
}: WorkerCardProps) {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showCvModal, setShowCvModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showConsultantModal, setShowConsultantModal] = useState(false);

  // If explicit sheet mode requested, render full official sheet directly
  if (viewMode === "sheet") {
    return <OfficialCvSheet worker={worker} showActions={true} />;
  }

  const displayName = locale === "en" ? worker.fullNameEn : worker.fullNameAr;
  const displayNationality =
    locale === "en" ? worker.nationalityEn : worker.nationalityAr;
  const displayProfession =
    locale === "en" ? worker.professionEn : worker.professionAr;

  const whatsappMessage =
    locale === "en"
      ? `Hello Kafaa Recruitment, I would like to inquire about and book candidate (${worker.fullNameEn || worker.fullNameAr}) code [${worker.referenceCode}] from (${worker.nationalityEn || worker.nationalityAr}).`
      : `السلام عليكم مكتب كفاءة للإستقدام، أود الاستفسار وحجز العاملة (${worker.fullNameAr || worker.fullNameEn}) بالكود [${worker.referenceCode}] من جنسية (${worker.nationalityAr}).`;
  const whatsappUrl = getWhatsAppUrl(whatsappMessage);

  // Religion formatted
  const religionDisplay =
    locale === "en"
      ? worker.religion === "muslim"
        ? "Muslim"
        : "Non-Muslim"
      : worker.religion === "muslim"
        ? "مسلم/ة"
        : "غير مسلم/ة";

  // Marital Status formatted
  const maritalDisplay =
    locale === "en"
      ? {
          single: "Single",
          married: "Married",
          divorced: "Divorced",
          widowed: "Widowed",
        }[worker.maritalStatus] || "Single"
      : {
          single: "عازبة",
          married: "متزوجة",
          divorced: "مطلقة",
          widowed: "أرملة",
        }[worker.maritalStatus] || "عازبة";

  // Absolute CV URL for QR code
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://kafaa.sa";
  const cvUrl = `${origin}/workers/${worker.id || worker.referenceCode}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
    cvUrl,
  )}&margin=2`;

  const isReserved = worker.status === "reserved";
  const isContracted = worker.status === "contracted";

  const handleReserveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isContracted) {
      showAlert({
        icon: "info",
        title: locale === "en" ? "Worker Contracted" : "العاملة متعاقد معها",
        text: locale === "en" 
          ? "This worker already has an active contract in Musaned. Please browse other available candidates." 
          : "تم إبرام العقد وتوثيق مساند لهذه العاملة بالفعل، يمكنك تصفح باقي السير المتاحة في الكتالوج.",
      });
      return;
    }

    if (isReserved) {
      showAlert({
        icon: "warning",
        title: locale === "en" ? "Worker Temporarily Reserved" : "العاملة محجوزة مؤقتاً لعميل آخر",
        text: locale === "en"
          ? "This candidate is currently on a 24-hour hold for another client. If the contract is not finalized in Musaned, she will become available again. You may check other available workers or inquire via WhatsApp."
          : "هذه العاملة محجوزة حالياً لمدة 24 ساعة لصالح عميل آخر لإتمام وتوثيق العقد عبر مساند. إذا لم يتم التأكيد ستعود متاحة تلقائياً في الموقع. بإمكانك حجز أي عاملة أخرى متاحة أو الاستفسار المباشر عبر واتساب.",
      });
      return;
    }

    if (onReserve) {
      onReserve(worker);
    } else {
      setShowBookingModal(true);
    }
  };


  // Build slides array for the candidate:
  // Slide 0: The Embedded Live CV Sheet!
  // Slide 1: Standing full-body photo (if exists)
  // Slide 2: Personal face photo
  // Slide 3: Passport scan (if exists)
  const slides: Array<{
    type: "cv_sheet" | "image";
    url?: string;
    title: string;
  }> = [{ type: "cv_sheet", title: locale === "en" ? "Official CV Sheet" : "السيرة الذاتية الرسمية" }];

  if (
    worker.standingPhotoUrl &&
    worker.standingPhotoUrl !== worker.personalPhotoUrl
  ) {
    slides.push({
      type: "image",
      url: worker.standingPhotoUrl,
      title: locale === "en" ? "Full-body Photo" : "صورة الوقوف الكاملة",
    });
  }

  if (worker.personalPhotoUrl) {
    slides.push({
      type: "image",
      url: worker.personalPhotoUrl,
      title: locale === "en" ? "Personal Portrait" : "صورة الوجه الشخصية",
    });
  }

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const handlePlayVideo = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (worker.videoUrl) {
      setShowVideoModal(true);
    } else {
      showAlert({
        title: locale === "en" ? "Interview Video" : "فيديو المقابلة",
        text:
          locale === "en"
            ? `The interview video for "${displayName}" is being prepared and uploaded by the overseas partner and will be available soon.`
            : `فيديو المقابلة للعاملة "${displayName}" قيد التجهيز والرفع من قبل المكتب الخارجي وسيتاح قريباً.`,
        icon: "info",
        confirmVariant: "teal",
      });
    }
  };

  const handleDownloadCv = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowCvModal(true);
  };

  return (
    <>
      {/* ============================================================ */}
      {/* THE CANDIDATE CARD (Matching Rawafid Najd Layout)            */}
      {/* ============================================================ */}
      <div className="bg-[#fcfdfd] dark:bg-[#0b2535] hover:bg-white dark:hover:bg-[#0e2f42] border border-slate-200/90 dark:border-[#144358] hover:border-[#207281]/40 dark:hover:border-teal-500/50 rounded-3xl p-3 sm:p-4 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative select-none">
        {/* ========================================================== */}
        {/* 1. Main Viewport: Holds the CV Sheet / Image Slider        */}
        {/* ========================================================== */}
        <div className="relative w-full aspect-[1/1.4] rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-xs group/viewport">
          {/* Slide 0: The Official Kafaa Embedded CV Sheet */}
          {slides[currentSlide]?.type === "cv_sheet" ? (
            <div
              onClick={() => setShowCvModal(true)}
              dir="ltr"
              className="w-full h-full flex flex-row overflow-hidden cursor-pointer"
              title={
                locale === "en"
                  ? "Click to view and print official CV"
                  : "انقر لتكبير وطباعة السيرة الذاتية الرسمية"
              }
            >
              {/* Left Column (Teal/Navy Sidebar) */}
              <div
                className="w-[30%] sm:w-[31%] shrink-0 text-white p-2 sm:p-2.5 flex flex-col justify-between items-center text-center overflow-hidden relative"
                style={{
                  background:
                    "linear-gradient(180deg, #134e5a 0%, #1c6b79 50%, #0a2c3d 100%)",
                }}
              >
                {/* Subtle Arabesque Watermark */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-10"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0l20 20-20 20L0 20z' fill='%23ffffff' fill-opacity='0.5'/%3E%3C/svg%3E")`,
                    backgroundSize: "24px 24px",
                  }}
                />

                <div className="relative z-1 w-full flex flex-col items-center">
                  {/* Portrait Photo in Elegant Border */}
                  <div className="relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl p-0.5 bg-gradient-to-b from-[#288596] via-[#207281] to-[#0a2c3d] shadow-md mb-2">
                    <div className="relative w-full h-full rounded-lg overflow-hidden bg-slate-900 border border-white/50">
                      <Image
                        src={worker.personalPhotoUrl}
                        alt=""
                        fill
                        className="object-cover object-top"
                        sizes="100px"
                      />
                    </div>
                  </div>

                  {/* Monthly Salary */}
                  <div className="w-full flex flex-col items-center">
                    <span className="text-[7.5px] sm:text-[8px] text-white/80 font-bold block mb-0.5">
                      {locale === "en" ? "Monthly Salary" : "الراتب الشهري"}
                    </span>
                    <div className="text-[11px] sm:text-xs font-black text-teal-300 leading-tight font-sans whitespace-nowrap">
                      {worker.monthlySalary
                        ? worker.monthlySalary.toLocaleString()
                        : "1,500"}{" "}
                      <span className="text-[8px] font-bold text-white">
                        {locale === "en" ? "SAR" : "ر.س"}
                      </span>
                    </div>
                  </div>

                  <div className="w-3/4 h-px bg-white/20 my-1 sm:my-1.5" />

                  {/* Contract */}
                  <div className="w-full flex flex-col items-center">
                    <span className="text-[7.5px] sm:text-[8px] text-white/80 font-bold block mb-0.5">
                      {locale === "en" ? "Contract" : "مدة التعاقد"}
                    </span>
                    <div className="text-[9.5px] sm:text-[10px] font-bold text-white whitespace-nowrap">
                      {locale === "en" ? "2 Years" : "سنتان"}
                    </div>
                  </div>
                </div>

                {/* Bottom QR Code Card */}
                <div className="relative z-1 w-full flex flex-col items-center mt-1">
                  <div className="bg-white p-1 rounded-lg shadow-sm border border-white/80 flex flex-col items-center">
                    <img
                      src={qrCodeUrl}
                      alt="QR"
                      className="w-10 h-10 sm:w-11 sm:h-11 object-contain"
                    />
                  </div>
                  <span className="text-[7px] font-bold text-white/90 mt-0.5 tracking-tight whitespace-nowrap">
                    {locale === "en" ? "Scan CV" : "مسح السيرة"}
                  </span>
                </div>
              </div>

              {/* Right Column (Tabular Info) with dynamic dir */}
              <div
                dir={locale === "en" ? "ltr" : "rtl"}
                className="w-[70%] sm:w-[69%] p-2.5 sm:p-3 bg-white flex flex-col justify-between text-start"
              >
                <div>
                  {/* Header: Kafaa Logo on top, Worker Name underneath */}
                  <div className="border-b border-slate-100 pb-1.5 mb-2">
                    {/* Top: Kafaa Logo */}
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="relative w-6 h-6 sm:w-7 sm:h-7 shrink-0">
                        <Image
                          src="/logo.png"
                          alt="كفاءة"
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] sm:text-[11px] font-black text-[#0a2c3d] leading-none">
                          {locale === "en" ? "Kafaa Recruitment" : "كـفـاءة للإستـقـدام"}
                        </span>
                        <span className="text-[7px] text-[#207281] font-bold leading-tight mt-0.5">
                          {locale === "en" ? "Musaned Lic: 4027836" : "ترخيص مساند: 4027836"}
                        </span>
                      </div>
                    </div>

                    {/* Underneath Logo: Candidate Name */}
                    <div className="mt-1">
                      <h4 className="font-black text-xs sm:text-[13px] text-slate-900 uppercase tracking-tight font-sans leading-snug break-words">
                        {worker.fullNameEn}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[8.5px] sm:text-[9px] font-extrabold text-[#207281]">
                          {locale === "en"
                            ? (worker.professionEn || "Domestic Worker")
                            : (worker.professionAr || "عاملة منزلية")}
                        </span>
                        {worker.fullNameAr && (
                          <>
                            <span className="text-slate-300 text-[8px]">•</span>
                            <span className="text-[8.5px] font-bold text-slate-600 truncate">
                              {worker.fullNameAr}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section 1: البيانات الشخصية */}
                  <div className="mb-2">
                    <div className="flex items-center gap-1 mb-1">
                      <div className="w-1 h-2.5 bg-[#207281] rounded-full" />
                      <span className="text-[8.5px] sm:text-[9px] font-black text-slate-800">
                        {locale === "en" ? "Personal Information" : "البيانات الشخصية"}
                      </span>
                    </div>

                    <div className="bg-[#f8fafb] rounded-lg border border-slate-200/80 p-1.5 grid grid-cols-2 gap-x-2 gap-y-1 text-[8px] sm:text-[8.5px]">
                      <div>
                        <span className="text-slate-400 block text-[7px]">
                          {locale === "en" ? "Nationality" : "الجنسية"}
                        </span>
                        <span className="font-extrabold text-[#0a2c3d] truncate block">
                          {locale === "en"
                            ? (worker.nationalityEn || worker.nationality)
                            : worker.nationalityAr}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[7px]">
                          {locale === "en" ? "Religion" : "الديانة"}
                        </span>
                        <span className="font-bold text-[#0a2c3d] truncate block">
                          {religionDisplay}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[7px]">
                          {locale === "en" ? "Age" : "السن"}
                        </span>
                        <span className="font-bold text-[#0a2c3d]">
                          {worker.age} {locale === "en" ? "Years" : "سنة"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[7px]">
                          {locale === "en" ? "Marital" : "الحالة"}
                        </span>
                        <span className="font-bold text-[#0a2c3d]">
                          {maritalDisplay}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[7px]">
                          {locale === "en" ? "Height" : "الطول"}
                        </span>
                        <span className="font-bold text-[#0a2c3d]">
                          {worker.heightCm ? `${worker.heightCm} ${locale === "en" ? "cm" : "سم"}` : "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[7px]">
                          {locale === "en" ? "Weight" : "الوزن"}
                        </span>
                        <span className="font-bold text-[#0a2c3d]">
                          {worker.weightKg ? `${worker.weightKg} ${locale === "en" ? "kg" : "كجم"}` : "-"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: وثيقة السفر */}
                  <div className="mb-2">
                    <div className="flex items-center gap-1 mb-1">
                      <div className="w-1 h-2.5 bg-[#207281] rounded-full" />
                      <span className="text-[8.5px] sm:text-[9px] font-black text-slate-800">
                        {locale === "en" ? "Travel Document" : "وثيقة السفر"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[8px] sm:text-[8.5px]">
                      <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-md p-1 sm:p-1.5 text-center">
                        <span className="text-[#207281] text-[7px] block font-bold">
                          {locale === "en" ? "Passport No." : "رقم الجواز"}
                        </span>
                        <span className="font-black text-[#0a2c3d] font-mono block truncate text-[8.5px] sm:text-[9px]">
                          {worker.passportNumber}
                        </span>
                      </div>
                      <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-md p-1 sm:p-1.5 text-center">
                        <span className="text-[#207281] text-[7px] block font-bold">
                          {locale === "en" ? "Origin" : "مكان القدوم"}
                        </span>
                        <span className="font-bold text-slate-800 block truncate text-[8.5px] sm:text-[9px]">
                          {locale === "en"
                            ? (worker.cityOfOriginEn || worker.nationalityEn || worker.nationality)
                            : (worker.cityOfOriginAr || worker.nationalityAr)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: المهارات */}
                  <div className="mb-1">
                    <div className="flex items-center gap-1 mb-1">
                      <div className="w-1 h-2.5 bg-[#207281] rounded-full" />
                      <span className="text-[8.5px] sm:text-[9px] font-black text-slate-800">
                        {locale === "en" ? "Core Skills" : "المهارات الأساسية"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {worker.skills?.cleaning && (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                          ✓ {locale === "en" ? "Cleaning" : "تنظيف"}
                        </span>
                      )}
                      {worker.skills?.washingIroning && (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                          ✓ {locale === "en" ? "Laundry" : "غسيل وكي"}
                        </span>
                      )}
                      {worker.skills?.cooking && (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                          ✓ {locale === "en" ? "Cooking" : "طبخ"}
                        </span>
                      )}
                      {worker.skills?.childCare && (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                          ✓ {locale === "en" ? "Childcare" : "أطفال"}
                        </span>
                      )}
                      {worker.skills?.elderlyCare && (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                          ✓ {locale === "en" ? "Elderly Care" : "كبار سن"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer in mini card */}
                <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[7px] text-slate-400">
                  <span>
                    {locale === "en" ? "Kafaa Recruitment (4027836)" : "كفاءة للإستقدام (4027836)"}
                  </span>
                  <span className="font-mono font-bold text-[#207281]">
                    {worker.referenceCode}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Slide 1+: Secondary Photos (Standing / Face / Passport) */
            <div
              onClick={() => setShowCvModal(true)}
              className="relative w-full h-full bg-slate-950 overflow-hidden cursor-pointer flex items-center justify-center"
            >
              {/* Blurred Ambient Backdrop */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <Image
                  src={slides[currentSlide]?.url || worker.personalPhotoUrl}
                  alt=""
                  fill
                  className="object-cover blur-xl opacity-35 scale-125 transition-all duration-500"
                />
              </div>

              {/* Sharp Image */}
              <Image
                src={slides[currentSlide]?.url || worker.personalPhotoUrl}
                alt={displayName}
                fill
                className="object-contain object-center relative z-1 group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, 33vw"
              />

              {/* Title Tag of the Slide */}
              <div className="absolute bottom-2.5 inset-x-2.5 z-10 flex items-center justify-between bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-[10px] font-bold">
                <span>{slides[currentSlide]?.title}</span>
                <span className="font-mono text-[9px] text-teal-300">
                  {currentSlide + 1} / {slides.length}
                </span>
              </div>
            </div>
          )}

          {/* Slider Navigation Arrows (shown cleanly on hover so they never obscure CV text) */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevSlide}
                className="absolute top-1/2 -translate-y-1/2 left-1.5 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center transition-all shadow-md cursor-pointer hover:scale-110 active:scale-95 opacity-0 group-hover/viewport:opacity-100"
                title={locale === "en" ? "Previous Photo" : "الصورة السابقة"}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleNextSlide}
                className="absolute top-1/2 -translate-y-1/2 right-1.5 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center transition-all shadow-md cursor-pointer hover:scale-110 active:scale-95 opacity-0 group-hover/viewport:opacity-100"
                title={locale === "en" ? "Next Photo" : "الصورة التالية"}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Slide Indicator Dots */}
          {slides.length > 1 && (
            <div className="absolute top-2.5 left-2.5 rtl:left-2.5 rtl:right-auto z-10 flex items-center gap-1 bg-black/50 backdrop-blur-xs px-2 py-1 rounded-full pointer-events-none">
              {slides.map((_, dotIdx) => (
                <span
                  key={dotIdx}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    currentSlide === dotIdx
                      ? "bg-white scale-125"
                      : "bg-white/40"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* ========================================================== */}
        {/* 2. Status Badge Under CV (متاحة للحجز / محجوزة مؤقتاً)       */}
        {/* ========================================================== */}
        <div className="pt-2.5 pb-0.5 flex items-center justify-center">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black shadow-xs ${
              worker.status === "reserved"
                ? "bg-amber-500 text-white shadow-amber-500/20"
                : worker.status === "contracted"
                  ? "bg-slate-600 text-white shadow-slate-600/20"
                  : "bg-emerald-500 text-white shadow-emerald-500/20"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            {worker.status === "reserved"
              ? locale === "en"
                ? "Temporarily Reserved"
                : "محجوزة مؤقتاً"
              : worker.status === "contracted"
                ? locale === "en"
                  ? "Contracted"
                  : "تم التعاقد"
                : locale === "en"
                  ? "Available for Booking"
                  : "متاحة للحجز"}
          </span>
        </div>

        {/* زر حجز رئيسي وواضح */}
        <div className="pt-2 px-1">
          <button
            type="button"
            onClick={handleReserveClick}
            className={`w-full py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all ${
              isReserved
                ? "bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 shadow-none cursor-pointer"
                : isContracted
                ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                : "bg-gradient-to-r from-[#207281] to-[#124254] hover:from-[#185864] hover:to-[#0a2c3d] text-white shadow-md shadow-[#207281]/25 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            }`}
          >
            {isReserved ? (
              <>
                <Lock className="w-3.5 h-3.5 text-amber-700" />
                <span>{locale === "en" ? "Reserved (Unavailable)" : "محجوزة مؤقتاً (غير متاحة)"}</span>
              </>
            ) : isContracted ? (
              <>
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>{locale === "en" ? "Contracted" : "تم التعاقد"}</span>
              </>
            ) : (
              <>
                <FileCheck2 className="w-4 h-4 text-teal-300" />
                <span>{locale === "en" ? "Reserve Now" : "حجز"}</span>
              </>
            )}
          </button>
        </div>


        {/* ========================================================== */}
        {/* 3. Middle Row: 3 Circular Action Buttons (Kafaa Identity)  */}
        {/* ========================================================== */}
        <div className="py-2.5 flex items-center justify-center gap-3.5 border-b border-slate-100">
          {/* Button 1: Video Interview Player */}
          <button
            type="button"
            onClick={handlePlayVideo}
            className="w-11 h-11 sm:w-11.5 sm:h-11.5 rounded-full bg-[#207281] hover:bg-[#185864] text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer group/btn"
            title={
              worker.videoUrl
                ? locale === "en"
                  ? "Watch Interview & Skills Video"
                  : "مشاهدة فيديو المقابلة والمهارات"
                : locale === "en"
                  ? "Interview Video (Uploading)"
                  : "فيديو المقابلة (قيد الرفع)"
            }
          >
            <Play className="w-5 h-5 fill-white ms-0.5 group-hover/btn:scale-110 transition-transform" />
          </button>

          {/* Button 2: Download / Print CV */}
          <button
            type="button"
            onClick={handleDownloadCv}
            className="w-11 h-11 sm:w-11.5 sm:h-11.5 rounded-full bg-[#207281] hover:bg-[#0a2c3d] text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer group/btn"
            title={
              locale === "en"
                ? "Download & Print Official CV (PDF)"
                : "تحميل وطباعة السيرة الذاتية الرسمية (PDF)"
            }
          >
            <Download className="w-5 h-5 group-hover/btn:-translate-y-0.5 transition-transform" />
          </button>

          {/* Button 3: Customer Care & Advisors Chat */}
          <button
            type="button"
            onClick={() => setShowConsultantModal(true)}
            className="w-11 h-11 sm:w-11.5 sm:h-11.5 rounded-full bg-[#207281] hover:bg-[#25D366] text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer group/btn"
            title={
              locale === "en"
                ? "Contact Kafaa Advisors Regarding This Worker (WhatsApp / Call)"
                : "تواصل مع مستشاري كفاءة حول هذه العاملة (واتساب / اتصال مباشر)"
            }
          >
            <WhatsAppIcon className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
          </button>
        </div>

        {/* ========================================================== */}
        {/* 4. Bottom Row: Profession & Nationality Badges (Kafaa)     */}
        {/* ========================================================== */}
        <div className="pt-2.5 flex items-center justify-between gap-2 text-xs">
          {/* Profession Pill */}
          <div className="flex items-center gap-1.5 text-[#207281] dark:text-[#2dd4bf] bg-[#f0f8f9] dark:bg-teal-950/50 px-2.5 py-1 rounded-xl text-[11px] font-bold border border-[#207281]/25 dark:border-teal-700/40 truncate">
            <Home className="w-3.5 h-3.5 text-[#207281] dark:text-[#2dd4bf] shrink-0" />
            <span className="truncate">{displayProfession}</span>
          </div>

          {/* Nationality Pill */}
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-xl text-[11px] font-bold border border-slate-200/80 dark:border-slate-700 shrink-0">
            {worker.flag ? (
              <img
                src={worker.flag}
                alt={displayNationality}
                className="w-4 h-3 rounded-xs object-cover border border-slate-300 dark:border-slate-600 shrink-0"
              />
            ) : (
              <Globe className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
            )}
            <span>{displayNationality}</span>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* FULL OFFICIAL CV MODAL (Zoom / Print / A4 Download)          */}
      {/* ============================================================ */}
      {showCvModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn print:static print:inset-auto print:bg-white print:p-0 print:m-0 print:overflow-visible print:backdrop-blur-none print:z-auto print:block">
          <div className="relative w-full max-w-4xl my-auto print:max-w-none print:w-full print:m-0 print:p-0">
            <OfficialCvSheet
              worker={worker}
              isModal={true}
              onClose={() => setShowCvModal(false)}
            />
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* VIDEO INTERVIEW MODAL                                        */}
      {/* ============================================================ */}
      {showVideoModal && worker.videoUrl && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-slate-900 rounded-3xl overflow-hidden border border-white/20 shadow-2xl">
            <div className="p-4 bg-slate-800 text-white flex items-center justify-between border-b border-slate-700">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-teal-400 fill-teal-400" />
                <span className="font-bold text-sm">
                  {locale === "en"
                    ? `Interview & Skills Video - ${displayName}`
                    : `فيديو المقابلة والمهارات - ${displayName}`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full aspect-video bg-black flex items-center justify-center">
              <VideoEmbed
                url={worker.videoUrl}
                title={displayName}
                autoPlay={true}
                className="w-full h-full"
              />
            </div>

            <div className="p-3 bg-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>
                {locale === "en"
                  ? `CV Code: ${worker.referenceCode}`
                  : `كود السيرة: ${worker.referenceCode}`}
              </span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>
                  {locale === "en"
                    ? "Reserve Worker After Video"
                    : "حجز العاملة بعد مشاهدة الفيديو"}
                </span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* FAST BOOKING MODAL (النافذة السريعة لحجز السيرة المباشر)       */}
      {/* ============================================================ */}
      {!onReserve && (
        <BookingModal
          worker={worker}
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
        />
      )}

      {/* ============================================================ */}
      {/* CONSULTANTS MODAL (نافذة مستشاري خدمة العملاء والمبيعات)      */}
      {/* ============================================================ */}
      {showConsultantModal && (
        <ConsultantsModal
          worker={worker}
          isOpen={showConsultantModal}
          onClose={() => setShowConsultantModal(false)}
        />
      )}
    </>
  );
});
