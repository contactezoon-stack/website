"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MessageCircle,
  Eye,
  Sparkles,
  Baby,
  Utensils,
  HeartHandshake,
  Clock,
  Share2,
  Check,
  ExternalLink,
  Award,
} from "lucide-react";
import { WorkerCV } from "@/types/worker";
import { useTranslation } from "@/i18n/context";

interface WorkerCardProps {
  worker: WorkerCV;
  viewMode?: "grid" | "list";
}

export function WorkerCard({ worker, viewMode = "grid" }: WorkerCardProps) {
  const { locale, direction } = useTranslation();
  const [copied, setCopied] = useState(false);

  const displayName = locale === "en" ? worker.fullNameEn : worker.fullNameAr;
  const displayNationality =
    locale === "en" ? worker.nationalityEn : worker.nationalityAr;
  const displayProfession =
    locale === "en" ? worker.professionEn : worker.professionAr;

  const handleCopyCode = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(worker.referenceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappMessage =
    locale === "en"
      ? `Hello Kafaa Office, I would like to inquire about reserving worker (${worker.fullNameEn}) with code [${worker.referenceCode}] from ${worker.nationalityEn}.`
      : `السلام عليكم مكتب كفاءة، أود الاستفسار وحجز العاملة (${worker.fullNameAr}) بالكود [${worker.referenceCode}] من جنسية (${worker.nationalityAr}).`;

  const whatsappUrl = `https://api.whatsapp.com/send?phone=966532986666&text=${encodeURIComponent(
    whatsappMessage,
  )}`;

  // Religion Arabic & English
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

  // Experience text
  const experienceBadge =
    worker.experienceType === "has_gcc_exp"
      ? locale === "en"
        ? `GCC Exp (${worker.experienceYears}y)`
        : `خبرة خليجية (${worker.experienceYears} سنوات)`
      : locale === "en"
      ? "First Timer (New)"
      : "جديدة (بدون خبرة)";

  if (viewMode === "list") {
    return (
      <div className="bg-white border border-[#e8edf0] hover:border-[#207281]/40 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row gap-6 items-stretch group">
        {/* Worker Image */}
        <div className="relative w-full md:w-56 h-64 md:h-auto rounded-2xl overflow-hidden shrink-0 bg-slate-100">
          <Image
            src={worker.personalPhotoUrl}
            alt={displayName}
            fill
            className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          {/* Status Badge */}
          <div className="absolute top-3 right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black shadow-xs ${
                worker.status === "available"
                  ? "bg-emerald-500 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              {worker.status === "available"
                ? locale === "en"
                  ? "Available"
                  : "متاحة للحجز"
                : locale === "en"
                ? "Reserved"
                : "محجوزة مؤقتاً"}
            </span>
          </div>

          {/* Reference code pill */}
          <button
            onClick={handleCopyCode}
            type="button"
            className="absolute bottom-3 right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto bg-black/60 hover:bg-black/80 backdrop-blur-md text-white px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title={locale === "en" ? "Copy Reference Code" : "نسخ رقم السيرة"}
          >
            <span>{worker.referenceCode}</span>
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Share2 className="w-3 h-3 text-white/70" />
            )}
          </button>
        </div>

        {/* Worker Content */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl" title={displayNationality}>
                  {worker.flagEmoji}
                </span>
                <span className="text-xs font-bold text-[#207281] bg-[#f0f8f9] px-2.5 py-0.5 rounded-full border border-[#207281]/20">
                  {displayNationality}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {displayProfession}
                </span>
              </div>

              {/* Experience badge */}
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  worker.experienceType === "has_gcc_exp"
                    ? "bg-amber-50 text-amber-800 border border-amber-200"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {experienceBadge}
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-[#0a2c3d] group-hover:text-[#207281] transition-colors">
              <Link href={`/workers/${worker.id}`}>{displayName}</Link>
            </h3>

            {/* Quick specifications grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4 py-3 border-y border-[#f1f5f7] text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">
                  {locale === "en" ? "Age" : "العمر"}
                </span>
                <span className="font-bold text-slate-700">
                  {worker.age} {locale === "en" ? "years" : "سنة"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">
                  {locale === "en" ? "Religion" : "الديانة"}
                </span>
                <span className="font-bold text-slate-700">{religionText}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">
                  {locale === "en" ? "Marital Status" : "الحالة الاجتماعية"}
                </span>
                <span className="font-bold text-slate-700">{maritalText}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">
                  {locale === "en" ? "Arabic Level" : "اللغة العربية"}
                </span>
                <span className="font-bold text-slate-700">
                  {worker.arabicLevel === "fluent"
                    ? locale === "en"
                      ? "Fluent"
                      : "ممتازة"
                    : worker.arabicLevel === "good"
                    ? locale === "en"
                      ? "Good"
                      : "جيدة"
                    : worker.arabicLevel === "basic"
                    ? locale === "en"
                      ? "Basic"
                      : "مبتدئة"
                    : locale === "en"
                    ? "None"
                    : "لا تجيد"}
                </span>
              </div>
            </div>

            {/* Skills chips */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {worker.skills.childCare && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-md border border-emerald-200/60">
                  <Baby className="w-3 h-3 text-emerald-600" />
                  {locale === "en" ? "Child Care" : "رعاية أطفال"}
                </span>
              )}
              {worker.skills.cooking && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-orange-50 text-orange-800 px-2.5 py-0.5 rounded-md border border-orange-200/60">
                  <Utensils className="w-3 h-3 text-orange-600" />
                  {locale === "en" ? "Cooking" : "طبخ"}
                </span>
              )}
              {worker.skills.cleaning && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-sky-50 text-sky-800 px-2.5 py-0.5 rounded-md border border-sky-200/60">
                  <Sparkles className="w-3 h-3 text-sky-600" />
                  {locale === "en" ? "Cleaning" : "تنظيف شامل"}
                </span>
              )}
              {worker.skills.elderlyCare && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-purple-50 text-purple-800 px-2.5 py-0.5 rounded-md border border-purple-200/60">
                  <HeartHandshake className="w-3 h-3 text-purple-600" />
                  {locale === "en" ? "Elderly Care" : "رعاية كبار سن"}
                </span>
              )}
            </div>
          </div>

          {/* Pricing & CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#f1f5f7]">
            <div className="flex items-baseline gap-3">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">
                  {locale === "en" ? "Recruitment Fee" : "تكلفة الاستقدام"}
                </span>
                <span className="text-lg font-black text-[#0a2c3d]">
                  {worker.recruitmentPrice.toLocaleString()}{" "}
                  <span className="text-xs font-bold text-[#207281]">
                    {locale === "en" ? "SAR" : "ر.س"}
                  </span>
                </span>
              </div>
              <span className="text-slate-300">|</span>
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">
                  {locale === "en" ? "Monthly Salary" : "الراتب الشهري"}
                </span>
                <span className="text-sm font-black text-slate-700">
                  {worker.monthlySalary.toLocaleString()}{" "}
                  <span className="text-[10px] font-bold text-slate-500">
                    {locale === "en" ? "SAR/mo" : "ر.س/شهر"}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/workers/${worker.id}`}
                className="px-4 py-2.5 rounded-xl border border-[#207281] text-[#207281] hover:bg-[#207281] hover:text-white transition-all text-xs font-black flex items-center gap-1.5 shadow-2xs"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{locale === "en" ? "Full Profile" : "عرض السيرة"}</span>
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white transition-all text-xs font-black flex items-center gap-1.5 shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-95"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white" />
                <span>{locale === "en" ? "Reserve on WhatsApp" : "حجز فوري"}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View (Compact Luxury Card for 3 per row)
  return (
    <div className="bg-white border border-[#e8edf0] hover:border-[#207281]/40 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group relative">
      {/* Top Media Container */}
      <div className="relative w-full h-48 sm:h-52 bg-slate-100 overflow-hidden select-none">
        <Image
          src={worker.personalPhotoUrl}
          alt={displayName}
          fill
          className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Subtle Ambient Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between z-1">
          {/* Status Badge */}
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black shadow-xs backdrop-blur-xs ${
              worker.status === "available"
                ? "bg-emerald-500/95 text-white"
                : "bg-amber-500/95 text-white"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {worker.status === "available"
              ? locale === "en"
                ? "Available"
                : "متاحة للحجز"
              : locale === "en"
              ? "Reserved"
              : "محجوزة مؤقتاً"}
          </span>

          {/* Wafid Medical Clearance Badge */}
          {worker.medicalFit && (
            <span className="inline-flex items-center gap-1 bg-white/90 backdrop-blur-md text-[#207281] px-2 py-0.5 rounded-full text-[9px] font-bold shadow-xs">
              <ShieldCheck className="w-3 h-3 text-[#207281]" />
              <span>{locale === "en" ? "Fit" : "لائق طبياً"}</span>
            </span>
          )}
        </div>

        {/* Bottom Details Overlay on Image */}
        <div className="absolute bottom-2.5 inset-x-2.5 flex items-end justify-between z-1 text-white gap-1.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-white/90 drop-shadow-sm mb-0.5">
              <span className="text-sm">{worker.flagEmoji}</span>
              <span className="truncate">{displayNationality}</span>
              <span className="text-white/50">•</span>
              <span className="shrink-0">
                {worker.age} {locale === "en" ? "yrs" : "سنة"}
              </span>
            </div>
            <h3 className="text-base font-black text-white drop-shadow-md leading-tight group-hover:text-[#ffe082] transition-colors truncate">
              <Link href={`/workers/${worker.id}`}>{displayName}</Link>
            </h3>
          </div>

          {/* Reference Code Chip */}
          <button
            onClick={handleCopyCode}
            type="button"
            className="bg-black/60 hover:bg-black/80 backdrop-blur-md text-white/90 hover:text-white px-2 py-1 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs shrink-0"
            title={locale === "en" ? "Click to copy code" : "انقر لنسخ الكود"}
          >
            <span>{worker.referenceCode}</span>
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Share2 className="w-3 h-3 text-white/70" />
            )}
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Key Attributes Row */}
          <div className="flex items-center justify-between gap-1.5 pb-2 mb-2 border-b border-[#f1f5f7] text-[11px]">
            <div className="flex items-center gap-1 min-w-0">
              <span className="text-slate-400 text-[10px] shrink-0">
                {locale === "en" ? "Job:" : "المهنة:"}
              </span>
              <span className="font-extrabold text-[#0a2c3d] truncate">
                {displayProfession}
              </span>
            </div>
            <span
              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                worker.experienceType === "has_gcc_exp"
                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {experienceBadge}
            </span>
          </div>

          {/* Personal Details Pills */}
          <div className="grid grid-cols-2 gap-1.5 text-[10px] mb-2 text-slate-600">
            <div className="bg-[#f8fafb] px-2 py-1 rounded-lg border border-slate-200/60 flex items-center justify-between">
              <span className="text-slate-400">
                {locale === "en" ? "Religion" : "الديانة"}
              </span>
              <span className="font-bold text-[#0a2c3d] truncate">{religionText}</span>
            </div>
            <div className="bg-[#f8fafb] px-2 py-1 rounded-lg border border-slate-200/60 flex items-center justify-between">
              <span className="text-slate-400">
                {locale === "en" ? "Status" : "الحالة"}
              </span>
              <span className="font-bold text-[#0a2c3d] truncate">{maritalText}</span>
            </div>
          </div>

          {/* Skill Badges */}
          <div className="flex flex-wrap gap-1 mb-2.5">
            {worker.skills.childCare && (
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded-md border border-emerald-200/50">
                <Baby className="w-2.5 h-2.5 text-emerald-600" />
                {locale === "en" ? "Children" : "أطفال"}
              </span>
            )}
            {worker.skills.cooking && (
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-orange-50 text-orange-800 px-1.5 py-0.5 rounded-md border border-orange-200/50">
                <Utensils className="w-2.5 h-2.5 text-orange-600" />
                {locale === "en" ? "Cooking" : "طبخ"}
              </span>
            )}
            {worker.skills.cleaning && (
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-sky-50 text-sky-800 px-1.5 py-0.5 rounded-md border border-sky-200/50">
                <Sparkles className="w-2.5 h-2.5 text-sky-600" />
                {locale === "en" ? "Cleaning" : "تنظيف"}
              </span>
            )}
            {worker.skills.elderlyCare && (
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-purple-50 text-purple-800 px-1.5 py-0.5 rounded-md border border-purple-200/50">
                <HeartHandshake className="w-2.5 h-2.5 text-purple-600" />
                {locale === "en" ? "Elderly" : "كبار سن"}
              </span>
            )}
          </div>
        </div>

        {/* Pricing and Action Highway */}
        <div className="pt-2 border-t border-[#f1f5f7]">
          {/* Price details */}
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <span className="text-[9px] font-bold text-slate-400 block">
                {locale === "en" ? "Recruitment Cost" : "تكلفة الاستقدام"}
              </span>
              <div className="font-black text-base text-[#0a2c3d] tracking-tight">
                {worker.recruitmentPrice.toLocaleString()}{" "}
                <span className="text-[10px] font-bold text-[#207281]">
                  {locale === "en" ? "SAR" : "ر.س"}
                </span>
              </div>
            </div>

            <div className="text-end">
              <span className="text-[9px] font-bold text-slate-400 block">
                {locale === "en" ? "Salary" : "الراتب"}
              </span>
              <div className="font-bold text-xs text-slate-700">
                {worker.monthlySalary.toLocaleString()}{" "}
                <span className="text-[9px] text-slate-400">
                  {locale === "en" ? "SAR" : "ر.س"}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href={`/workers/${worker.id}`}
              className="py-2 px-2 rounded-xl border border-[#207281] text-[#207281] hover:bg-[#207281] hover:text-white transition-all text-[11px] font-black flex items-center justify-center gap-1 shadow-2xs group-hover:border-[#207281]"
            >
              <Eye className="w-3 h-3" />
              <span>{locale === "en" ? "Details" : "التفاصيل"}</span>
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white transition-all text-[11px] font-black flex items-center justify-center gap-1 shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-95"
            >
              <MessageCircle className="w-3 h-3 fill-white" />
              <span>{locale === "en" ? "Reserve" : "حجز فوري"}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
