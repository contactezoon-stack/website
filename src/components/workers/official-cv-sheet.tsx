"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { WorkerCV } from "@/types/worker";
import { maleMaritalAr } from "@/lib/saned/map";
import {
  Printer,
  Share2,
  Check,
  X,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  FileDown,
  Download,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { isUnoptimizedImageSrc } from "@/lib/utils/image";

interface OfficialCvSheetProps {
  worker: WorkerCV;
  onClose?: () => void;
  isModal?: boolean;
  showActions?: boolean;
  maskPassport?: boolean;
}

export function OfficialCvSheet({
  worker,
  onClose,
  isModal = false,
  showActions = true,
  maskPassport = true,
}: OfficialCvSheetProps) {
  const maskedPassport = (() => {
    const p = (worker.passportNumber || "").trim();
    if (!maskPassport || p.length <= 4) return p;
    return `${p.slice(0, 2)}****${p.slice(-2)}`;
  })();
  const [copied, setCopied] = useState(false);
  const cvRef = useRef<HTMLDivElement>(null);
  const { locale } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();

  // Absolute CV URL for QR Code and sharing
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://kafaa.sa";
  const cvUrl = `${origin}/workers/${worker.id || worker.referenceCode}`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    cvUrl
  )}&margin=4`;

  const handlePrint = () => {
    const printElem = document.getElementById("official-cv-sheet-print");
    if (!printElem) {
      window.print();
      return;
    }

    // Create an isolated hidden iframe to guarantee EXACTLY 1 Page A4 with zero background clutter
    const iframe = document.createElement("iframe");
    iframe.id = "cv-print-iframe";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      return;
    }

    let stylesHtml = "";
    document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
      stylesHtml += node.outerHTML;
    });

    const candidateTitle = `${worker.fullNameAr || worker.fullNameEn} (${worker.referenceCode})`;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8" />
          <title>كفاءة للإستقدام - سيرة ذاتية ${candidateTitle}</title>
          ${stylesHtml}
          <style>
            @page {
              size: A4 portrait;
              margin: 6mm 5mm;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: #ffffff !important;
              width: 100% !important;
              height: 100% !important;
              overflow: visible !important;
            }
            #official-cv-sheet-print {
              display: flex !important;
              flex-direction: row !important;
              width: 100% !important;
              max-width: 100% !important;
              height: auto !important;
              max-height: 282mm !important;
              min-height: 0 !important;
              border: 1.5px solid #cbd5e1 !important;
              border-radius: 12px !important;
              overflow: hidden !important;
              box-shadow: none !important;
              margin: 0 auto !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            .no-print, [data-no-print="true"], .print\\:hidden {
              display: none !important;
            }
          </style>
        </head>
        <body>
          ${printElem.outerHTML}
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1500);
    }, 350);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(cvUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappMessage =
    locale === "en"
      ? `Hello Kafaa Recruitment, I would like to inquire about and book the candidate (${worker.fullNameEn || worker.fullNameAr}) with reference code [${worker.referenceCode}] from (${worker.nationalityEn || worker.nationalityAr}). Link: ${cvUrl}`
      : `السلام عليكم مكتب كفاءة للإستقدام، أود الاستفسار وحجز العاملة (${worker.fullNameAr || worker.fullNameEn}) بالكود المرجعي [${worker.referenceCode}] من جنسية (${worker.nationalityAr}). الرابط: ${cvUrl}`;
  const whatsappUrl = getWhatsAppUrl(whatsappMessage);

  // Religion formatted
  const religionDisplay =
    worker.religion === "unknown" ? "-" : worker.religion === "muslim" ? "مسلم/ة" : "غير مسلم/ة";

  // Marital Status formatted
  const maritalDisplay = maleMaritalAr(worker) || {
    single: "عازبة",
    married: "متزوجة",
    divorced: "مطلقة",
    widowed: "أرملة",
    unknown: "-",
  }[worker.maritalStatus] || "عازبة";

  // Education formatted
  const educationDisplay =
    worker.educationLevelAr || worker.educationLevelEn || (worker.saned ? "-" : "ثانوية عامة");

  // Real skills array based strictly on database input
  const allSkills = [
    {
      name: "التنظيف المنزلي",
      hasSkill: !!worker.skills?.cleaning,
      label: worker.skills?.cleaning ? "تجيد (نعم)" : "لا تجيد",
    },
    {
      name: "الغسيل والكي",
      hasSkill: !!worker.skills?.washingIroning,
      label: worker.skills?.washingIroning ? "تجيد (نعم)" : "لا تجيد",
    },
    {
      name: "الطبخ وإعداد الوجبات",
      hasSkill: !!worker.skills?.cooking,
      label: worker.skills?.cooking ? "تجيد (نعم)" : "لا تجيد",
    },
    {
      name: "تعلم الطبخ السعودي",
      hasSkill: worker.skills?.desireToLearnCooking !== false,
      label: worker.skills?.desireToLearnCooking !== false ? "مستعدة وترغب" : "لا ترغب",
    },
    {
      name: "رعاية الأطفال",
      hasSkill: !!worker.skills?.childCare,
      label: worker.skills?.childCare ? "تجيد (نعم)" : "لا تجيد",
    },
    {
      name: "رعاية كبار السن",
      hasSkill: !!worker.skills?.elderlyCare,
      label: worker.skills?.elderlyCare ? "تجيد (نعم)" : "لا تجيد",
    },
    {
      name: "العناية بالمواليد والرضع",
      hasSkill: !!worker.skills?.infantsCare,
      label: worker.skills?.infantsCare ? "تجيد (نعم)" : "لا تجيد",
    },
    {
      name: "رعاية ذوي الاحتياجات",
      hasSkill: !!worker.skills?.specialNeedsCare,
      label: worker.skills?.specialNeedsCare ? "تجيد (نعم)" : "لا تجيد",
    },
  ];
  // A CV from Saned lists what she can do; what it doesn't mention isn't a «no».
  const skillsList = worker.saned
    ? [
        ...allSkills.filter((skill) => skill.hasSkill && skill.name !== "تعلم الطبخ السعودي"),
        ...worker.saned.otherSkills.map((name) => ({ name, hasSkill: true, label: "تجيد (نعم)" })),
      ]
    : allSkills;

  return (
    <div className={`relative ${isModal ? "p-1 sm:p-4 max-w-5xl w-full mx-auto" : "w-full"}`}>
      {/* Top Action Bar */}
      {showActions && (
        <div className="no-print print:hidden mb-3 sm:mb-4 flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3 bg-white p-3 sm:p-3.5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-xs font-bold text-slate-800 leading-snug">
                {locale === "en"
                  ? "Official Certified CV Form - Kafaa"
                  : "نموذج السيرة الرسمية المعتمدة - كفاءة"}
              </span>
              <span className="text-xs font-mono font-bold text-[#185a66] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/20 whitespace-nowrap shrink-0">
                {worker.referenceCode}
              </span>
            </div>

            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label={locale === "en" ? "Close" : "إغلاق"}
                className="md:hidden min-w-[44px] min-h-[44px] -my-1 -me-1 flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Print / Download PDF Button */}
            <button
              type="button"
              id="official-cv-print-btn"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#103d52] to-[#207281] hover:brightness-110 text-white text-xs font-bold transition-all shadow-xs cursor-pointer ring-1 ring-white/20 hover:scale-[1.02] whitespace-nowrap"
              title={locale === "en" ? "Print or Save as Official PDF" : "طباعة أو حفظ كملف PDF رسمي معتمد"}
            >
              <FileDown className="w-4 h-4 text-teal-300 shrink-0" />
              <span>{locale === "en" ? "Download PDF" : "طباعة / PDF"}</span>
            </button>

            {/* Official Musaned PDF Button */}
            {worker.generatedCvPdfUrl && (
              <a
                href={worker.generatedCvPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-all border border-emerald-200 cursor-pointer shadow-2xs whitespace-nowrap"
                title={locale === "en" ? "View Official Musaned CV" : "عرض سيرة مساند الرسمية"}
              >
                <FileText className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>{locale === "en" ? "Musaned CV" : "سيرة مساند"}</span>
              </a>
            )}

            {/* Share / Copy */}
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700">
                    {locale === "en" ? "Copied" : "تم النسخ"}
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{locale === "en" ? "Copy Link" : "نسخ الرابط"}</span>
                </>
              )}
            </button>

            {/* WhatsApp Booking */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white text-xs font-bold transition-all shadow-xs whitespace-nowrap"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 fill-white shrink-0" />
              <span>{locale === "en" ? "Book Now" : "حجز فوري"}</span>
            </a>

            {/* Close button on desktop */}
            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label={locale === "en" ? "Close" : "إغلاق"}
                className="hidden md:flex min-w-[44px] min-h-[44px] items-center justify-center text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* THE OFFICIAL CV SHEET CONTAINER                                */}
      {/* Outer is LTR so Left Sidebar is strictly on the LEFT!          */}
      {/* ============================================================== */}
      <div
        id="official-cv-sheet-print"
        ref={cvRef}
        dir="ltr"
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col md:flex-row md:min-h-[820px] print:flex-row print:shadow-none print:border print:border-slate-300 print:m-0 print:p-0 print:rounded-xl print:w-full print:max-h-[282mm]"
      >
        {/* ========================================================== */}
        {/* LEFT COLUMN: Kafaa Luxury Teal/Navy Sidebar with Arabesque */}
        {/* ========================================================== */}
        <div
          className="relative w-full md:w-[270px] lg:w-[290px] shrink-0 text-white p-4 sm:p-5 md:p-6 flex flex-col justify-between items-center text-center overflow-hidden print:w-[220px] print:p-3 print:shrink-0 print:flex print:flex-col print:justify-between"
          style={{
            background: "linear-gradient(180deg, #134e5a 0%, #1c6b79 50%, #0a2c3d 100%)",
            WebkitPrintColorAdjust: "exact",
            printColorAdjust: "exact",
          }}
        >
          {/* Subtle Arabesque Watermark Pattern */}
          <div
            className="absolute inset-0 pointer-events-none opacity-15"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='%23ffffff' fill-opacity='0.6' fill-rule='evenodd'/%3E%3Cpath d='M30 10l20 20-20 20-20-20z' fill='%23ffffff' fill-opacity='0.3'/%3E%3C/svg%3E")`,
              backgroundSize: "40px 40px",
              backgroundRepeat: "repeat",
            }}
          />

          <div className="relative z-10 w-full flex flex-row md:flex-col items-center gap-4 md:gap-0">
            {/* Worker Portrait in Elegant Frame */}
            <div className="relative w-24 h-28 sm:w-28 sm:h-34 md:w-44 md:h-52 shrink-0 rounded-2xl p-1 bg-gradient-to-b from-[#288596] via-[#207281] to-[#0a2c3d] shadow-2xl md:mb-6 print:w-36 print:h-44 print:mb-2.5">
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-900 border-2 border-white/50">
                <Image
                  src={worker.personalPhotoUrl}
                  alt={worker.fullNameAr || worker.fullNameEn}
                  fill
                  unoptimized={isUnoptimizedImageSrc(worker.personalPhotoUrl)}
                  className="object-cover object-top"
                  sizes="220px"
                  priority
                />
              </div>
            </div>

            <div className="flex-1 md:w-full flex flex-col items-start text-start md:items-center md:text-center min-w-0">
              {/* Monthly Salary */}
              <div className="w-full md:text-center mb-2.5 md:mb-5 print:mb-2">
                <span className="text-white/85 text-xs font-bold block mb-0.5 md:mb-1 tracking-wide print:text-[10px] print:mb-0.5">
                  الراتب الشهري
                </span>
                <div className="text-xl sm:text-2xl font-black text-white tracking-tight drop-shadow-sm font-sans print:text-lg">
                  {worker.monthlySalary ? `${worker.monthlySalary.toLocaleString()} ريال / شهر` : "يُحدد مع المكتب"}
                </div>
              </div>

              {/* Divider */}
              <div className="w-full md:w-3/4 h-px bg-white/20 mb-2.5 md:mb-5 print:mb-2" />

              {/* Contract Duration */}
              <div className="w-full md:text-center md:mb-4 print:mb-2">
                <span className="text-white/85 text-xs font-bold block mb-0.5 md:mb-1 tracking-wide print:text-[10px] print:mb-0.5">
                  مدة التعاقد
                </span>
                <div className="text-lg md:text-xl font-extrabold text-white tracking-tight print:text-base">
                  سنتان
                </div>
              </div>
            </div>
          </div>

          {/* Bottom QR Code Card */}
          <div className="relative z-10 w-full flex flex-row md:flex-col items-center justify-center md:justify-end mt-3 pt-3 border-t border-white/15 md:border-0 md:pt-0 md:mt-4 print:mt-1">
            <div className="bg-white p-2 md:p-3.5 rounded-xl md:rounded-2xl shadow-xl border border-white/90 flex flex-row md:flex-col items-center gap-2.5 md:gap-0 print:p-2 print:rounded-xl">
              <div className="w-12 h-12 md:w-28 md:h-28 relative shrink-0 print:w-20 print:h-20">
                <img
                  src={qrCodeUrl}
                  alt="QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xs font-black text-[#134e5a] md:mt-2 tracking-tight print:text-[9px] print:mt-1">
                مسح للوصول للسيرة الذاتية
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================== */}
        {/* RIGHT COLUMN: Official Musaned Formatted Tables (RTL)      */}
        {/* ========================================================== */}
        <div dir="rtl" className="flex-1 p-4 sm:p-6 md:p-8 bg-white flex flex-col justify-between print:p-3.5 print:justify-between">
          <div>
            {/* Header: Official Kafaa Logo on Top, Candidate Name Underneath */}
            <div className="border-b border-slate-200/80 pb-4 md:pb-5 mb-5 md:mb-6 print:pb-2 print:mb-2">
              {/* Top Bar: Kafaa Logo, Musaned License, Reference Code & Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100 print:pb-1.5 print:mb-1.5">
                <div className="flex items-center gap-3 print:gap-2">
                  <div className="relative w-11 h-11 md:w-12 md:h-12 flex items-center justify-center shrink-0 print:w-9 print:h-9">
                    <Image
                      src="/logo.png"
                      alt="كفاءة للإستقدام"
                      width={48}
                      height={48}
                      className="object-contain w-auto h-9 md:h-10 print:h-8"
                      priority
                    />
                  </div>
                  <div className="text-start">
                    <h2 className="text-base md:text-lg font-black text-[#0a2c3d] leading-tight print:text-sm">
                      كـفـاءة للإستـقـدام
                    </h2>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#185a66] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/25 print:text-[8px] print:px-1.5 print:py-0">
                        <ShieldCheck className="w-3 h-3 text-[#207281] print:w-2.5 print:h-2.5" />
                        <span>ترخيص مساند: 4027836</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold print:text-[9px] print:px-2 print:py-0.5 ${
                      worker.status === "reserved"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : worker.status === "contracted"
                        ? "bg-slate-100 text-slate-700 border border-slate-200"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        worker.status === "reserved"
                          ? "bg-amber-500"
                          : worker.status === "contracted"
                          ? "bg-slate-500"
                          : "bg-emerald-500"
                      } animate-pulse`}
                    />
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
              </div>

              {/* Underneath Logo: Candidate Name & Profession */}
              <div className="text-start">
                <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase font-sans leading-tight break-words print:text-lg">
                  {worker.fullNameEn}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 print:mt-0.5">
                  <span className="text-base font-extrabold text-[#185a66] print:text-xs">
                    {worker.professionAr || "عاملة منزلية"}
                  </span>
                  {worker.fullNameAr && worker.fullNameAr !== worker.fullNameEn && worker.fullNameAr !== worker.professionAr && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="text-sm font-bold text-slate-700 print:text-xs">
                        {worker.fullNameAr}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ========================================================== */}
            {/* SECTION 1: البيانات الشخصية (Personal Information)         */}
            {/* ========================================================== */}
            <div className="mb-6 print:mb-2">
              <div className="flex items-center gap-2 mb-3 print:mb-1">
                <div className="w-1.5 h-4 bg-[#207281] rounded-full print:h-3" />
                <h3 className="text-sm font-black text-slate-900 print:text-xs">
                  البيانات الشخصية
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              <div className="bg-[#fafbfc] rounded-xl border border-slate-200/90 p-4 print:p-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-6 text-xs print:gap-y-1 print:gap-x-4 print:text-[10px]">
                  {/* Column 1 */}
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">الجنسية</span>
                    <span className="font-extrabold text-[#0a2c3d] text-sm print:text-xs">
                      {worker.nationalityAr}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">الديانة</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {religionDisplay}
                    </span>
                  </div>

                  {!worker.saned && (
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">تاريخ الميلاد</span>
                    <span className="font-bold text-[#0a2c3d] font-mono">
                      {worker.dateOfBirth || "-"}
                    </span>
                  </div>
                  )}

                  {/* Column 2 */}
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">السن</span>
                    <span className="font-extrabold text-[#0a2c3d]">
                      {worker.age ? `${worker.age} سنة` : "-"}
                    </span>
                  </div>

                  {!worker.saned && (
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">مكان الميلاد / القدوم</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.cityOfOriginAr || worker.cityOfOriginEn || worker.nationalityAr}
                    </span>
                  </div>
                  )}

                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">الوزن</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.weightKg ? `${worker.weightKg} كجم` : "-"}
                    </span>
                  </div>

                  {/* Column 3 */}
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">الحالة الاجتماعية</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {maritalDisplay}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">عدد الاطفال</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.saned ? (worker.saned.children ?? "-") : (worker.numberOfKids ?? 0)}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">التعليم</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {educationDisplay}
                    </span>
                  </div>

                  {/* Column 4 */}
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">الطول</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.heightCm ? `${worker.heightCm} سم` : "-"}
                    </span>
                  </div>

                  {worker.saned ? (
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">اللغات</span>
                    <span className="font-bold text-[#0a2c3d]">{worker.saned.languages.join("، ") || "-"}</span>
                  </div>
                  ) : (
                  <>
                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">اللغة العربية</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.arabicLevel === "fluent"
                        ? "ممتازة"
                        : worker.arabicLevel === "good"
                        ? "جيدة جداً"
                        : worker.arabicLevel === "basic"
                        ? "مبادئ بسيطة"
                        : "لا تجيد"}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-600 block text-xs mb-0.5 font-medium print:text-[9px]">اللغة الإنجليزية</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.englishLevel === "fluent"
                        ? "ممتازة (Fluent)"
                        : worker.englishLevel === "good"
                        ? "جيدة جداً"
                        : worker.englishLevel === "basic"
                        ? "مبادئ بسيطة"
                        : "لا تجيد"}
                    </span>
                  </div>
                  </>
                  )}
                </div>
              </div>
            </div>

            {/* ========================================================== */}
            {/* SECTION 2: تفاصيل جواز السفر والوثائق (Real Fields Only)   */}
            {/* ========================================================== */}
            {!worker.saned && (
            <div className="mb-6 print:mb-2">
              <div className="flex items-center gap-2 mb-3 print:mb-1">
                <div className="w-1.5 h-4 bg-[#207281] rounded-full print:h-3" />
                <h3 className="text-sm font-black text-slate-900 print:text-xs">
                  تفاصيل وثيقة السفر والهوية
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 print:gap-1.5">
                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center print:p-1.5">
                  <span className="text-[#185a66] text-xs font-bold block mb-1 print:text-[8px] print:mb-0">
                    رقم جواز السفر
                  </span>
                  <span className="font-black text-[#0a2c3d] text-xs sm:text-sm font-mono tracking-wider print:text-[11px]" dir="ltr">
                    {maskedPassport}
                  </span>
                </div>

                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center print:p-1.5">
                  <span className="text-[#185a66] text-xs font-bold block mb-1 print:text-[8px] print:mb-0">
                    مكان الإصدار / الإقامة
                  </span>
                  <span className="font-bold text-slate-800 text-xs truncate block print:text-[10px]">
                    {worker.cityOfOriginAr || worker.cityOfOriginEn || worker.nationalityAr}
                  </span>
                </div>

                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center print:p-1.5">
                  <span className="text-[#185a66] text-xs font-bold block mb-1 print:text-[8px] print:mb-0">
                    رقم الهوية / الحدود
                  </span>
                  <span className="font-bold text-slate-800 text-xs font-mono print:text-[10px]">
                    {worker.workerNationalId || "غير محدد"}
                  </span>
                </div>

                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center print:p-1.5">
                  <span className="text-[#185a66] text-xs font-bold block mb-1 print:text-[8px] print:mb-0">
                    الرمز المرجعي للكود
                  </span>
                  <span className="font-bold text-[#0a2c3d] text-xs font-mono print:text-[10px]">
                    {worker.referenceCode}
                  </span>
                </div>
              </div>
            </div>
            )}

            {/* ========================================================== */}
            {/* SECTION 3: المهارات الفعلية المسجلة (Exact Database Skills) */}
            {/* ========================================================== */}
            {skillsList.length > 0 && (
            <div className="mb-6 print:mb-2">
              <div className="flex items-center gap-2 mb-3 print:mb-1">
                <div className="w-1.5 h-4 bg-[#207281] rounded-full print:h-3" />
                <h3 className="text-sm font-black text-slate-900 print:text-xs">
                  المهارات والقدرات الفعلية المسجلة
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-200">
                  {skillsList.map((skill, sIdx) => (
                    <div
                      key={sIdx}
                      className="bg-white p-3 flex flex-col items-center justify-between text-center gap-1.5 print:p-1 print:gap-0.5"
                    >
                      <span className="text-slate-700 font-bold text-xs print:text-[9px]">
                        {skill.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-bold print:text-[8px] print:px-1.5 print:py-0 ${
                          skill.hasSkill
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {skill.hasSkill ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 print:w-2.5 print:h-2.5" />
                        ) : (
                          <XCircle className="w-3 h-3 text-slate-500 shrink-0 print:w-2.5 print:h-2.5" />
                        )}
                        <span>{skill.label}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            )}

            {/* ========================================================== */}
            {/* SECTION 4: الخبرات السابقة المسجلة (Real Experience Only)  */}
            {/* ========================================================== */}
            <div className="mb-4 print:mb-1.5">
              <div className="flex items-center gap-2 mb-3 print:mb-1">
                <div className="w-1.5 h-4 bg-[#207281] rounded-full print:h-3" />
                <h3 className="text-sm font-black text-slate-900 print:text-xs">
                  الخبرة العملية السابقة
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              {worker.workExperience && worker.workExperience.length > 0 ? (
                <div className="rounded-xl overflow-hidden border border-slate-200">
                  <table className="w-full text-xs text-center border-collapse print:text-[10px]">
                    <thead>
                      <tr className="bg-[#1b6371] text-white">
                        <th className="py-2 px-3 font-bold border-l border-[#247c8d] print:py-1 print:px-2">
                          الدولة
                        </th>
                        <th className="py-2 px-3 font-bold border-l border-[#247c8d] print:py-1 print:px-2">
                          المسمى والمهنة
                        </th>
                        <th className="py-2 px-3 font-bold print:py-1 print:px-2">
                          المدة المسجلة
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {worker.workExperience.map((exp, idx) => (
                        <tr
                          key={idx}
                          className="bg-white text-slate-800 font-bold border-t border-slate-200"
                        >
                          <td className="py-2.5 px-3 border-l border-slate-200 bg-[#fafbfc] print:py-1 print:px-2">
                            {exp.countryAr || exp.country}
                          </td>
                          <td className="py-2.5 px-3 border-l border-slate-200 bg-[#fafbfc] print:py-1 print:px-2">
                            {exp.positionAr || exp.position || "عاملة منزلية"}
                          </td>
                          <td className="py-2.5 px-3 bg-[#fafbfc] print:py-1 print:px-2">
                            {exp.durationYears ? `${exp.durationYears} ${exp.durationYears === 1 ? "سنة" : "سنوات"}` : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-[#fafbfc] border border-slate-200 rounded-xl p-3.5 text-center print:p-2">
                  <span className="font-extrabold text-sm text-[#0a2c3d] block mb-1 print:text-xs print:mb-0.5">
                    {worker.experienceType === "unknown"
                      ? "لم تُذكر خبرة سابقة في السيرة"
                      : worker.experienceType === "has_gcc_exp"
                      ? "خبرات عمل مهنية سابقة"
                      : "استقدام لأول مرة (جديدة بدون خبرات سابقة)"}
                  </span>
                  <p className="text-xs text-slate-500 print:text-[10px]">
                    {worker.saned
                      ? [worker.experienceYears ? `سنوات الخبرة: ${worker.experienceYears}` : "", worker.saned.experienceText].filter(Boolean).join("، ")
                      : worker.experienceType === "has_gcc_exp"
                      ? `خبرة مهنية مسجلة لمدة ${worker.experienceYears || 2} سنوات.`
                      : "عاملة جديدة مؤهلة ومدربة وخضعت للفحص الطبي المعتمد قبل الاستقدام."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer note in document */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-medium print:pt-1 print:text-[8px]">
            <span>مكتب كفاءة للإستقدام - القصيم، عنيزة | معتمد من وزارة الموارد البشرية ومنصة مساند (ترخيص 4027836)</span>
            <span className="font-mono font-bold text-[#185a66] whitespace-nowrap">كود: {worker.referenceCode}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
