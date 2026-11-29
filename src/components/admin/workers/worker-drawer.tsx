"use client";

import React, { useState } from "react";
import { WorkerCV } from "@/types/worker";
import { WorkerStatusBadge } from "./worker-status-badge";
import {
  X,
  User,
  CreditCard,
  MapPin,
  Calendar,
  Baby,
  HeartHandshake,
  Utensils,
  Sparkles,
  Shirt,
  HeartPulse,
  Briefcase,
  DollarSign,
  Check,
  ExternalLink,
  Play,
  FileText,
  FileDown,
  Printer,
  ShieldCheck,
  Languages,
  CheckCircle2,
} from "lucide-react";
import { OfficialCvSheet } from "@/components/workers/official-cv-sheet";
import { useTranslation } from "@/context/translation-context";

interface WorkerDrawerProps {
  worker: WorkerCV | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (
    workerId: string,
    status: Exclude<WorkerCV["status"], "available">,
  ) => Promise<void>;
  userRole?: string;
}

export function WorkerDrawer({
  worker,
  isOpen,
  onClose,
  onStatusChange,
  userRole = "admin",
}: WorkerDrawerProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [activeMediaTab, setActiveMediaTab] = useState<
    "personal" | "standing" | "passport" | "video"
  >("personal");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showCvSheetModal, setShowCvSheetModal] = useState(false);

  if (!isOpen || !worker) return null;

  const handleStatusSelect = async (
    newStatus: Exclude<WorkerCV["status"], "available">,
  ) => {
    if (!onStatusChange) return;
    try {
      setIsUpdatingStatus(true);
      await onStatusChange(worker.id, newStatus);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handlePrintCv = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" dir={direction}>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div
        className={`fixed inset-y-0 ${isAr ? "start-0" : "end-0"} max-w-full flex pl-0 md:pl-10`}
      >
        <div className="w-screen max-w-2xl bg-white border-e border-slate-200 text-slate-800 shadow-2xl flex flex-col">
          {/* Drawer Header */}
          <div className="p-6 border-b border-slate-200 bg-white sticky top-0 z-20 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={worker.personalPhotoUrl || "/placeholder-avatar.png"}
                  alt={isAr ? worker.fullNameAr : worker.fullNameEn}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#207281]/30 border border-slate-100 shadow-md"
                />
                <img
                  src={worker.flag}
                  alt={isAr ? worker.nationalityAr : worker.nationality}
                  className="absolute -bottom-1 -end-1 w-6 h-4 rounded-sm object-cover border border-white shadow-md"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-slate-900">
                    {isAr
                      ? worker.fullNameAr
                      : worker.fullNameEn || worker.fullNameAr}
                  </h2>
                  <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#207281]/10 text-[#207281] font-mono font-bold">
                    {worker.referenceCode}
                  </span>
                </div>
                <p className="text-sm text-slate-500 font-sans mt-0.5 font-medium">
                  {isAr ? worker.fullNameEn : worker.fullNameAr}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <WorkerStatusBadge status={worker.status} size="sm" />
                  <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {isAr
                      ? worker.nationalityAr
                      : worker.nationality || worker.nationalityAr}{" "}
                    -{" "}
                    {isAr
                      ? worker.cityOfOriginAr
                      : worker.cityOfOriginEn || worker.cityOfOriginAr}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              title={isAr ? "إغلاق النافذة" : "Close drawer"}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc]">
            {/* 1. Media Viewer */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#207281]" />
                  {isAr
                    ? "ملفات ووسائط العاملة المعتمدة (Cloudflare R2)"
                    : "Approved Worker Media (Cloudflare R2)"}
                </h3>
                <span className="text-xs text-slate-500 font-medium">
                  {isAr ? "4 وسائط أساسية" : "4 Primary Media Files"}
                </span>
              </div>

              {/* Media Tabs */}
              <div className="grid grid-cols-4 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("personal")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "personal"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {isAr ? "صورة الوجه" : "Face Photo"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("standing")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "standing"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {isAr ? "صورة الوقوف" : "Full Photo"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("passport")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "passport"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {isAr ? "صورة الجواز" : "Passport Scan"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("video")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "video"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {isAr ? "فيديو المقابلة" : "Interview Video"}
                </button>
              </div>

              {/* Active Media Display */}
              <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center min-h-[260px]">
                {activeMediaTab === "personal" && (
                  <img
                    src={worker.personalPhotoUrl}
                    alt={isAr ? "صورة الوجه" : "Face Photo"}
                    className="max-h-[300px] w-auto object-contain rounded-lg"
                  />
                )}
                {activeMediaTab === "standing" && (
                  <img
                    src={worker.standingPhotoUrl || worker.personalPhotoUrl}
                    alt={isAr ? "صورة الوقوف كاملة" : "Full Standing Photo"}
                    className="max-h-[300px] w-auto object-contain rounded-lg"
                  />
                )}
                {activeMediaTab === "passport" &&
                  (worker.passportPhotoUrl ? (
                    <img
                      src={worker.passportPhotoUrl}
                      alt={isAr ? "صورة جواز السفر" : "Passport Scan"}
                      className="max-h-[300px] w-auto object-contain rounded-lg"
                    />
                  ) : (
                    <div className="text-center p-6 text-slate-400 text-xs">
                      {isAr
                        ? "لا تتوفر صورة لجواز السفر حالياً"
                        : "No passport scan available currently"}
                    </div>
                  ))}
                {activeMediaTab === "video" &&
                  (worker.videoUrl ? (
                    <video
                      controls
                      className="max-h-[300px] w-full rounded-lg bg-black"
                      src={worker.videoUrl}
                    >
                      {isAr
                        ? "متصفحك لا يدعم تشغيل الفيديو"
                        : "Your browser does not support video playback"}
                    </video>
                  ) : (
                    <div className="text-center p-6 text-slate-400 text-xs">
                      {isAr
                        ? "لا يتوفر فيديو مقابلة مسجل لهذه السيرة"
                        : "No interview video recorded for this CV"}
                    </div>
                  ))}
              </div>
            </div>

            {/* 2. Personal & Passport Details */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-[#207281]" />
                {isAr
                  ? "البيانات الشخصية ووثائق السفر"
                  : "Personal & Travel Documents"}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "رقم الجواز" : "Passport No."}
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm tracking-wide bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 inline-block">
                    {worker.passportNumber}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "العمر" : "Age"}
                  </span>
                  <span className="text-slate-900 font-bold text-sm">
                    {worker.age} {isAr ? "سنة" : "yrs"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "الديانة" : "Religion"}
                  </span>
                  <span className="text-slate-800 font-bold">
                    {worker.religion === "muslim"
                      ? isAr
                        ? "مسلمة ☪️"
                        : "Muslim ☪️"
                      : isAr
                        ? "غير مسلمة ✝️"
                        : "Non-Muslim ✝️"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "الحالة الاجتماعية" : "Marital Status"}
                  </span>
                  <span className="text-slate-800 font-bold">
                    {worker.maritalStatus === "single"
                      ? isAr
                        ? "عزباء"
                        : "Single"
                      : worker.maritalStatus === "married"
                        ? isAr
                          ? "متزوجة"
                          : "Married"
                        : worker.maritalStatus === "divorced"
                          ? isAr
                            ? "مطلقة"
                            : "Divorced"
                          : isAr
                            ? "أرملة"
                            : "Widowed"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "عدد الأطفال" : "Number of Kids"}
                  </span>
                  <span className="text-slate-800 font-bold">
                    {worker.numberOfKids} {isAr ? "أطفال" : "kids"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "الطول / الوزن" : "Height / Weight"}
                  </span>
                  <span className="text-slate-800 font-bold">
                    {worker.heightCm
                      ? `${worker.heightCm} ${isAr ? "سم" : "cm"}`
                      : "-"}{" "}
                    /{" "}
                    {worker.weightKg
                      ? `${worker.weightKg} ${isAr ? "كجم" : "kg"}`
                      : "-"}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "المؤهل الدراسي" : "Education Level"}
                  </span>
                  <span className="text-slate-800 font-bold">
                    {isAr
                      ? worker.educationLevelAr
                      : worker.educationLevelEn || worker.educationLevelAr}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">
                    {isAr ? "وكالة التعاقد" : "Recruitment Agency"}
                  </span>
                  <span className="text-slate-800 font-bold">
                    {worker.agencyName ||
                      (isAr ? "مكتب خارجي معتمد" : "Approved External Agency")}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Language Proficiencies */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Languages className="w-4 h-4 text-[#207281]" />
                {isAr ? "إتقان اللغات" : "Language Proficiency"}
              </h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <span className="text-slate-600 font-medium">
                    {isAr ? "اللغة العربية" : "Arabic Language"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    {worker.arabicLevel === "fluent"
                      ? isAr
                        ? "طلاقة ممتازة"
                        : "Fluent"
                      : worker.arabicLevel === "good"
                        ? isAr
                          ? "جيد جداً"
                          : "Good"
                        : worker.arabicLevel === "basic"
                          ? isAr
                            ? "مبادئ بسيطة"
                            : "Basic"
                          : isAr
                            ? "لا تجيد"
                            : "None"}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <span className="text-slate-600 font-medium">
                    {isAr ? "اللغة الإنجليزية" : "English Language"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold border border-blue-200">
                    {worker.englishLevel === "fluent"
                      ? isAr
                        ? "طلاقة تامة"
                        : "Fluent"
                      : worker.englishLevel === "good"
                        ? isAr
                          ? "مستوى متقدم"
                          : "Advanced / Good"
                        : worker.englishLevel === "basic"
                          ? isAr
                            ? "مستوى متوسط"
                            : "Basic / Intermediate"
                          : isAr
                            ? "لا تجيد"
                            : "None"}
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Musaned Skills Checklist */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#207281]" />
                {isAr
                  ? "المهارات والقدرات المنزلية (مطابقة لمنصة مساند)"
                  : "Domestic Skills & Capabilities (Musaned Compliant)"}
              </h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.childCare ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <Baby className="w-4 h-4 text-emerald-600" />
                    {isAr ? "رعاية الأطفال" : "Baby & Child Care"}
                  </span>
                  {worker.skills.childCare ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.elderlyCare ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-emerald-600" />
                    {isAr ? "رعاية كبار السن" : "Elderly Care"}
                  </span>
                  {worker.skills.elderlyCare ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.cooking ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-emerald-600" />
                    {isAr ? "الطبخ وإعداد الوجبات" : "Cooking & Meals"}
                  </span>
                  {worker.skills.cooking ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.desireToLearnCooking ? "bg-amber-50/70 border-amber-200 text-amber-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-amber-600" />
                    {isAr
                      ? "الرغبة في تعلم الطبخ السعودي"
                      : "Willing to Learn Saudi Cuisine"}
                  </span>
                  {worker.skills.desireToLearnCooking ? (
                    <Check className="w-4 h-4 text-amber-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.cleaning ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    {isAr ? "التنظيف والترتيب المنزلي" : "House Cleaning"}
                  </span>
                  {worker.skills.cleaning ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.washingIroning ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <Shirt className="w-4 h-4 text-emerald-600" />
                    {isAr ? "الغسيل والكي" : "Laundry & Ironing"}
                  </span>
                  {worker.skills.washingIroning ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.infantsCare ? "bg-blue-50/70 border-blue-200 text-blue-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <Baby className="w-4 h-4 text-blue-600" />
                    {isAr ? "العناية بالرضع حديثي الولادة" : "Newborn Care"}
                  </span>
                  {worker.skills.infantsCare ? (
                    <Check className="w-4 h-4 text-blue-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.specialNeedsCare ? "bg-rose-50/70 border-rose-200 text-rose-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                >
                  <span className="flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-rose-600" />
                    {isAr
                      ? "رعاية ذوي الاحتياجات الخاصة"
                      : "Special Needs Care"}
                  </span>
                  {worker.skills.specialNeedsCare ? (
                    <Check className="w-4 h-4 text-rose-600" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </div>
              </div>
            </div>

            {/* 5. Work Experience */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#207281]" />
                {isAr
                  ? "سجل الخبرات العملية السابقة"
                  : "Previous Work Experience"}
              </h3>
              {worker.workExperience && worker.workExperience.length > 0 ? (
                <div className="space-y-3">
                  {worker.workExperience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                        <span>
                          {isAr
                            ? exp.positionAr || exp.position
                            : exp.position || exp.positionAr}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                          {exp.durationYears} {isAr ? "سنوات" : "years"}
                        </span>
                      </div>
                      <p className="text-slate-600 font-medium">
                        {isAr
                          ? exp.countryAr || exp.country
                          : exp.country || exp.countryAr}
                      </p>
                      {exp.notes && (
                        <p className="text-slate-500 mt-1 italic">
                          {exp.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                  {isAr
                    ? "لا توجد خبرات سابقة مسجلة (استقدام لأول مرة - First Timer)"
                    : "No previous experience recorded (First Timer)"}
                </div>
              )}
            </div>

            {/* 6. Pricing & Financials (Admin Only) */}
            {userRole === "admin" && (
              <div className="bg-emerald-50/40 border border-emerald-200 rounded-2xl p-5 shadow-2xs">
                <h3 className="text-sm font-bold text-emerald-800 mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  {isAr
                    ? "البيانات المالية والتسعير (خاص بالإدارة)"
                    : "Financials & Pricing (Admin Only)"}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 bg-white rounded-xl border border-emerald-200/80 shadow-2xs">
                    <span className="text-slate-500 block mb-1 font-medium">
                      {isAr
                        ? "سعر الاستقدام الشامل للضريبة"
                        : "Total Recruitment Fee (Inc. VAT)"}
                    </span>
                    <span className="text-lg font-black text-emerald-700">
                      {worker.recruitmentPrice?.toLocaleString()}{" "}
                      {isAr ? "ر.س" : "SAR"}
                    </span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-emerald-200/80 shadow-2xs">
                    <span className="text-slate-500 block mb-1 font-medium">
                      {isAr
                        ? "الراتب الشهري المقترح"
                        : "Suggested Monthly Salary"}
                    </span>
                    <span className="text-lg font-black text-slate-900">
                      {worker.monthlySalary} {isAr ? "ر.س" : "SAR"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer Actions */}
          <div className="p-5 border-t border-slate-200 bg-white sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCvSheetModal(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0a2c3d] to-[#207281] hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-2xs cursor-pointer ring-1 ring-white/10"
              >
                <FileDown className="w-4 h-4 text-teal-300" />
                <span>
                  {isAr
                    ? "تحميل / طباعة السيرة PDF (معتمدة)"
                    : "Official CV (PDF)"}
                </span>
              </button>

              {worker.generatedCvPdfUrl && (
                <a
                  href={worker.generatedCvPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 transition border border-emerald-200 cursor-pointer"
                  title={
                    isAr
                      ? "فتح ملف سيرة مساند الرسمي المرفوع سحابياً"
                      : "Open official Musaned CV file"
                  }
                >
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>{isAr ? "سيرة مساند الأصلية" : "Musaned CV"}</span>
                </a>
              )}
            </div>

            {(userRole === "admin" || userRole === "employee") && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-bold">
                  {isAr ? "تغيير الحالة:" : "Change Status:"}
                </span>
                <select
                  disabled={isUpdatingStatus}
                  value={worker.status}
                  onChange={(e) =>
                    handleStatusSelect(
                      e.target.value as Exclude<WorkerCV["status"], "available">,
                    )
                  }
                  aria-label={
                    isAr ? "تغيير حالة السيرة الذاتية" : "Change CV status"
                  }
                  className="bg-slate-50 border border-slate-300 text-xs rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#207281] font-bold cursor-pointer"
                >
                  <option value="published">
                    {isAr ? "متاحة للعرض (Published)" : "Published / Available"}
                  </option>
                  <option value="pending_admin_review">
                    {isAr
                      ? "بانتظار الاعتماد (Pending Review)"
                      : "Pending Review"}
                  </option>
                  <option value="approved_ready">
                    {isAr ? "معتمدة وجاهزة (Approved)" : "Approved & Ready"}
                  </option>
                  <option value="reserved">
                    {isAr ? "محجوزة لعميل (Reserved)" : "Reserved for Client"}
                  </option>
                  <option value="contracted">
                    {isAr ? "تم إبرام العقد (Contracted)" : "Contract Signed"}
                  </option>
                  <option value="draft">
                    {isAr ? "مسودة (Draft)" : "Draft"}
                  </option>
                  <option value="archived">
                    {isAr ? "أرشفة السيرة (Archived)" : "Archive CV"}
                  </option>
                  <option value="rejected">
                    {isAr ? "رفض السيرة (Rejected)" : "Reject CV"}
                  </option>
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Official Certified CV PDF Modal */}
      {showCvSheetModal && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
          <div className="relative w-full max-w-4xl my-auto">
            <OfficialCvSheet
              worker={worker}
              isModal={true}
              maskPassport={false}
              onClose={() => setShowCvSheetModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
