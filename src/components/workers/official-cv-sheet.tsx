"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { WorkerCV } from "@/types/worker";
import {
  Printer,
  Share2,
  Check,
  MessageCircle,
  X,
  ShieldCheck,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface OfficialCvSheetProps {
  worker: WorkerCV;
  onClose?: () => void;
  isModal?: boolean;
  showActions?: boolean;
}

export function OfficialCvSheet({
  worker,
  onClose,
  isModal = false,
  showActions = true,
}: OfficialCvSheetProps) {
  const [copied, setCopied] = useState(false);
  const cvRef = useRef<HTMLDivElement>(null);

  // Absolute CV URL for QR Code and sharing
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://kafaa.sa";
  const cvUrl = `${origin}/workers/${worker.id || worker.referenceCode}`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    cvUrl
  )}&margin=4`;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(cvUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappMessage = `السلام عليكم مكتب كفاءة للإستقدام، أود الاستفسار وحجز العاملة (${worker.fullNameAr || worker.fullNameEn}) بالكود المرجعي [${worker.referenceCode}] من جنسية (${worker.nationalityAr}). الرابط: ${cvUrl}`;
  const whatsappUrl = `https://api.whatsapp.com/send?phone=966532986666&text=${encodeURIComponent(
    whatsappMessage
  )}`;

  // Religion formatted
  const religionDisplay =
    worker.religion === "muslim" ? "مسلم/ة" : "غير مسلم/ة";

  // Marital Status formatted
  const maritalDisplay = {
    single: "عازبة",
    married: "متزوجة",
    divorced: "مطلقة",
    widowed: "أرملة",
  }[worker.maritalStatus] || "عازبة";

  // Education formatted
  const educationDisplay =
    worker.educationLevelAr || worker.educationLevelEn || "ثانوية عامة";

  // Real skills array based strictly on database input
  const skillsList = [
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

  return (
    <div className={`relative ${isModal ? "p-1 sm:p-4 max-w-5xl w-full mx-auto" : "w-full"}`}>
      {/* Top Action Bar */}
      {showActions && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-800">
              نموذج السيرة الرسمية المعتمدة - مكتب كفاءة للإستقدام
            </span>
            <span className="text-[11px] font-mono font-bold text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/20">
              {worker.referenceCode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0a2c3d] hover:bg-[#124258] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة / PDF</span>
            </button>

            {/* Share / Copy */}
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">تم النسخ</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>نسخ الرابط</span>
                </>
              )}
            </button>

            {/* WhatsApp Booking */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold transition-all shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-white" />
              <span>حجز فوري</span>
            </a>

            {/* Close button if modal */}
            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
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
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col md:flex-row print:shadow-none print:border-none print:m-0 print:p-0 print:rounded-none"
        style={{ minHeight: "820px" }}
      >
        {/* ========================================================== */}
        {/* LEFT COLUMN: Kafaa Luxury Teal/Navy Sidebar with Arabesque */}
        {/* ========================================================== */}
        <div
          className="relative w-full md:w-[270px] lg:w-[290px] shrink-0 text-white p-6 flex flex-col justify-between items-center text-center overflow-hidden print:w-[260px]"
          style={{
            background: "linear-gradient(180deg, #134e5a 0%, #1c6b79 50%, #0a2c3d 100%)",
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

          <div className="relative z-10 w-full flex flex-col items-center">
            {/* Worker Portrait in Golden Oval/Curved Frame */}
            <div className="relative w-40 h-48 sm:w-44 sm:h-52 rounded-2xl p-1 bg-gradient-to-b from-[#e5c378] via-[#c59b27] to-[#966f33] shadow-2xl mb-6">
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-900 border-2 border-white/50">
                <Image
                  src={worker.personalPhotoUrl}
                  alt={worker.fullNameAr || worker.fullNameEn}
                  fill
                  className="object-cover object-top"
                  sizes="220px"
                  priority
                />
              </div>
            </div>

            {/* Monthly Salary */}
            <div className="w-full text-center mb-5">
              <span className="text-white/80 text-xs font-bold block mb-1 tracking-wide">
                الراتب الشهري
              </span>
              <div className="text-2xl font-black text-white tracking-tight drop-shadow-sm font-sans">
                {worker.monthlySalary.toLocaleString()} ريال / شهر
              </div>
            </div>

            {/* Divider */}
            <div className="w-3/4 h-px bg-white/20 mb-5" />

            {/* Contract Duration */}
            <div className="w-full text-center mb-4">
              <span className="text-white/80 text-xs font-bold block mb-1 tracking-wide">
                مدة التعاقد
              </span>
              <div className="text-xl font-extrabold text-white tracking-tight">
                2 سنوات
              </div>
            </div>
          </div>

          {/* Bottom QR Code Card */}
          <div className="relative z-10 w-full flex flex-col items-center mt-4">
            <div className="bg-white p-3.5 rounded-2xl shadow-xl border border-white/90 flex flex-col items-center">
              <div className="w-28 h-28 relative">
                <img
                  src={qrCodeUrl}
                  alt="QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-[11px] font-black text-[#134e5a] mt-2 tracking-tight">
                مسح للوصول للسيرة الذاتية
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================== */}
        {/* RIGHT COLUMN: Official Musaned Formatted Tables (RTL)      */}
        {/* ========================================================== */}
        <div dir="rtl" className="flex-1 p-6 sm:p-8 bg-white flex flex-col justify-between">
          <div>
            {/* Header: Official Kafaa Logo on Top, Candidate Name Underneath */}
            <div className="border-b border-slate-200/80 pb-5 mb-6">
              {/* Top Bar: Kafaa Logo, Musaned License, Reference Code & Status */}
              <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                    <Image
                      src="/logo.png"
                      alt="كفاءة للإستقدام"
                      width={48}
                      height={48}
                      className="object-contain w-auto h-10"
                      priority
                    />
                  </div>
                  <div className="text-start">
                    <h2 className="text-lg font-black text-[#0a2c3d] leading-tight">
                      كـفـاءة للإستـقـدام
                    </h2>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/25">
                        <ShieldCheck className="w-3 h-3 text-[#207281]" />
                        <span>ترخيص مساند: 4027836</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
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
                      ? "محجوزة مؤقتاً"
                      : worker.status === "contracted"
                      ? "تم التعاقد"
                      : "متاحة للحجز"}
                  </span>
                </div>
              </div>

              {/* Underneath Logo: Candidate Name & Profession */}
              <div className="text-start">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase font-sans leading-tight">
                  {worker.fullNameEn}
                </h1>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-base font-extrabold text-[#966f33]">
                    {worker.professionAr || "عاملة منزلية"}
                  </span>
                  {worker.fullNameAr && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="text-sm font-bold text-slate-700">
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
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-4 bg-[#966f33] rounded-full" />
                <h3 className="text-sm font-black text-slate-900">
                  البيانات الشخصية
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              <div className="bg-[#fafbfc] rounded-xl border border-slate-200/90 p-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-6 text-xs">
                  {/* Column 1 */}
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">الجنسية</span>
                    <span className="font-extrabold text-[#0a2c3d] text-sm">
                      {worker.nationalityAr}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">الديانة</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {religionDisplay}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">تاريخ الميلاد</span>
                    <span className="font-bold text-[#0a2c3d] font-mono">
                      {worker.dateOfBirth || "-"}
                    </span>
                  </div>

                  {/* Column 2 */}
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">السن</span>
                    <span className="font-extrabold text-[#0a2c3d]">
                      {worker.age} سنة
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">مكان الميلاد / القدوم</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.cityOfOriginAr || worker.cityOfOriginEn || worker.nationalityAr}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">الوزن</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.weightKg ? `${worker.weightKg} كجم` : "-"}
                    </span>
                  </div>

                  {/* Column 3 */}
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">الحالة الاجتماعية</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {maritalDisplay}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">عدد الاطفال</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.numberOfKids ?? 0}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">التعليم</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {educationDisplay}
                    </span>
                  </div>

                  {/* Column 4 */}
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">الطول</span>
                    <span className="font-bold text-[#0a2c3d]">
                      {worker.heightCm ? `${worker.heightCm} سم` : "-"}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">اللغة العربية</span>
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
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">اللغة الإنجليزية</span>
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
                </div>
              </div>
            </div>

            {/* ========================================================== */}
            {/* SECTION 2: تفاصيل جواز السفر والوثائق (Real Fields Only)   */}
            {/* ========================================================== */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-4 bg-[#966f33] rounded-full" />
                <h3 className="text-sm font-black text-slate-900">
                  تفاصيل وثيقة السفر والهوية
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center">
                  <span className="text-[#207281] text-[10px] font-bold block mb-1">
                    رقم جواز السفر
                  </span>
                  <span className="font-black text-[#0a2c3d] text-xs sm:text-sm font-mono tracking-wider">
                    {worker.passportNumber}
                  </span>
                </div>

                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center">
                  <span className="text-[#207281] text-[10px] font-bold block mb-1">
                    مكان الإصدار / الإقامة
                  </span>
                  <span className="font-bold text-slate-800 text-xs truncate block">
                    {worker.cityOfOriginAr || worker.cityOfOriginEn || worker.nationalityAr}
                  </span>
                </div>

                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center">
                  <span className="text-[#207281] text-[10px] font-bold block mb-1">
                    رقم الهوية / الحدود
                  </span>
                  <span className="font-bold text-slate-800 text-xs font-mono">
                    {worker.workerNationalId || "غير محدد"}
                  </span>
                </div>

                <div className="bg-[#f0f6f6] border border-[#d5e7e8] rounded-xl p-3 text-center">
                  <span className="text-[#207281] text-[10px] font-bold block mb-1">
                    الرمز المرجعي للكود
                  </span>
                  <span className="font-bold text-[#0a2c3d] text-xs font-mono">
                    {worker.referenceCode}
                  </span>
                </div>
              </div>
            </div>

            {/* ========================================================== */}
            {/* SECTION 3: المهارات الفعلية المسجلة (Exact Database Skills) */}
            {/* ========================================================== */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-4 bg-[#966f33] rounded-full" />
                <h3 className="text-sm font-black text-slate-900">
                  المهارات والقدرات الفعلية المسجلة
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-200">
                  {skillsList.map((skill, sIdx) => (
                    <div
                      key={sIdx}
                      className="bg-white p-3 flex flex-col items-center justify-between text-center gap-1.5"
                    >
                      <span className="text-slate-600 font-bold text-xs">
                        {skill.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                          skill.hasSkill
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-slate-100 text-slate-400 border border-slate-200"
                        }`}
                      >
                        {skill.hasSkill ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-3 h-3 text-slate-400 shrink-0" />
                        )}
                        <span>{skill.label}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ========================================================== */}
            {/* SECTION 4: الخبرات السابقة المسجلة (Real Experience Only)  */}
            {/* ========================================================== */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-4 bg-[#966f33] rounded-full" />
                <h3 className="text-sm font-black text-slate-900">
                  الخبرة العملية السابقة
                </h3>
                <div className="flex-1 border-b border-dashed border-slate-300" />
              </div>

              {worker.workExperience && worker.workExperience.length > 0 ? (
                <div className="rounded-xl overflow-hidden border border-slate-200">
                  <table className="w-full text-xs text-center border-collapse">
                    <thead>
                      <tr className="bg-[#1b6371] text-white">
                        <th className="py-2 px-3 font-bold border-l border-[#247c8d]">
                          الدولة
                        </th>
                        <th className="py-2 px-3 font-bold border-l border-[#247c8d]">
                          المسمى والمهنة
                        </th>
                        <th className="py-2 px-3 font-bold">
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
                          <td className="py-2.5 px-3 border-l border-slate-200 bg-[#fafbfc]">
                            {exp.countryAr || exp.country}
                          </td>
                          <td className="py-2.5 px-3 border-l border-slate-200 bg-[#fafbfc]">
                            {exp.positionAr || exp.position || "عاملة منزلية"}
                          </td>
                          <td className="py-2.5 px-3 bg-[#fafbfc]">
                            {exp.durationYears} {exp.durationYears === 1 ? "سنة" : "سنوات"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-[#fafbfc] border border-slate-200 rounded-xl p-3.5 text-center">
                  <span className="font-extrabold text-sm text-[#0a2c3d] block mb-1">
                    {worker.experienceType === "has_gcc_exp"
                      ? "خبرة سابقة بدول الخليج العربي"
                      : "استقدام لأول مرة (جديدة بدون خبرة سابقة بالخليج)"}
                  </span>
                  <p className="text-xs text-slate-500">
                    {worker.experienceType === "has_gcc_exp"
                      ? `خبرة مسجلة لمدة ${worker.experienceYears || 2} سنوات في دول الخليج.`
                      : "عاملة جديدة مؤهلة ومدربة وخضعت للفحص الطبي المعتمد قبل الاستقدام."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer note in document */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>مكتب كفاءة للإستقدام - القصيم، عنيزة | معتمد من وزارة الموارد البشرية ومنصة مساند (ترخيص 4027836)</span>
            <span className="font-mono font-bold text-[#207281]">كود: {worker.referenceCode}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
