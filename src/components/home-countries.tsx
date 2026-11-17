"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Users, Sparkles } from "lucide-react";
import { useTranslation } from "@/i18n/context";

import { CountryFlag } from "@/components/ui/country-flag";
import type { PublicPricingPackage } from "@/types/country";
import { trackViewCandidateOrPackage } from "@/lib/tracking/pixel-events";
import { canonicalizeNationality } from "@/lib/utils/nationality";

export const FALLBACK_PACKAGES: PublicPricingPackage[] = [
  {
    id: "ph",
    code: "PH",
    countryAr: "الفلبين",
    countryEn: "Philippines",
    nationalityAr: "فلبينية",
    nationalityEn: "Filipino",
    flag: "https://flagcdn.com/ph.svg",
    flagEmoji: "🇵🇭",
    accentColor: "#0038a8",
    price: 14490,
    formattedPrice: "14,490",
    priceMuslim: "14,490",
    priceNonMuslim: "14,490",
    salary: 1500,
    formattedSalary: "1,500",
    duration: "30 - 45 يوم",
    durationEn: "30 - 45 Days",
    professionsAr: "عاملة منزلية، مربية أطفال، طباخة",
    professionsEn: "Domestic Worker, Nanny, Cook",
    popularSkill: "اللغة الإنجليزية ورعاية الأطفال",
    popularSkillEn: "English Fluency & Child Care",
  },
  {
    id: "et",
    code: "ET",
    countryAr: "إثيوبيا",
    countryEn: "Ethiopia",
    nationalityAr: "إثيوبية",
    nationalityEn: "Ethiopian",
    flag: "https://flagcdn.com/et.svg",
    flagEmoji: "🇪🇹",
    accentColor: "#eab308",
    price: 6900,
    formattedPrice: "6,900",
    priceMuslim: "6,900",
    priceNonMuslim: "6,900",
    salary: 1000,
    formattedSalary: "1,000",
    duration: "25 - 35 يوم",
    durationEn: "25 - 35 Days",
    professionsAr: "عاملة منزلية، مساعدة عامة",
    professionsEn: "Domestic Worker, General Helper",
    popularSkill: "سرعة الوصول وتكلفة اقتصادية",
    popularSkillEn: "Fast Processing & Low Cost",
  },
  {
    id: "ke",
    code: "KE",
    countryAr: "كينيا",
    countryEn: "Kenya",
    nationalityAr: "كينية",
    nationalityEn: "Kenyan",
    flag: "https://flagcdn.com/ke.svg",
    flagEmoji: "🇰🇪",
    accentColor: "#dc2626",
    price: 8500,
    formattedPrice: "8,500",
    priceMuslim: "8,500",
    priceNonMuslim: "8,500",
    salary: 1100,
    formattedSalary: "1,100",
    duration: "30 - 40 يوم",
    durationEn: "30 - 40 Days",
    professionsAr: "عاملة منزلية، مربية أطفال",
    professionsEn: "Domestic Worker, Nanny",
    popularSkill: "اللغة الإنجليزية والنشاط العالي",
    popularSkillEn: "English Skills & High Activity",
  },
  {
    id: "ug",
    code: "UG",
    countryAr: "أوغندا",
    countryEn: "Uganda",
    nationalityAr: "أوغندية",
    nationalityEn: "Ugandan",
    flag: "https://flagcdn.com/ug.svg",
    flagEmoji: "🇺🇬",
    accentColor: "#f59e0b",
    price: 7500,
    formattedPrice: "7,500",
    priceMuslim: "7,500",
    priceNonMuslim: "7,500",
    salary: 1000,
    formattedSalary: "1,000",
    duration: "30 - 40 يوم",
    durationEn: "30 - 40 Days",
    professionsAr: "عاملة منزلية، مساعدة غسيل وتنظيف",
    professionsEn: "Domestic Worker, Laundry & Cleaning",
    popularSkill: "التكلفة الاقتصادية وسرعة الإنجاز",
    popularSkillEn: "Economic Cost & Fast Processing",
  },
  {
    id: "id",
    code: "ID",
    countryAr: "إندونيسيا",
    countryEn: "Indonesia",
    nationalityAr: "إندونيسية",
    nationalityEn: "Indonesian",
    flag: "https://flagcdn.com/id.svg",
    flagEmoji: "🇮🇩",
    accentColor: "#ce1126",
    price: 17500,
    formattedPrice: "17,500",
    priceMuslim: "17,500",
    priceNonMuslim: "17,500",
    salary: 1750,
    formattedSalary: "1,750",
    duration: "45 - 60 يوم",
    durationEn: "45 - 60 Days",
    professionsAr: "عاملة منزلية، طباخة منزلية",
    professionsEn: "Domestic Worker, Home Cook",
    popularSkill: "الطبخ الخليجي والتنظيف الشامل",
    popularSkillEn: "GCC Cooking & Complete Cleaning",
  },
  {
    id: "lk",
    code: "LK",
    countryAr: "سريلانكا",
    countryEn: "Sri Lanka",
    nationalityAr: "سريلانكية",
    nationalityEn: "Sri Lankan",
    flag: "https://flagcdn.com/lk.svg",
    flagEmoji: "🇱🇰",
    accentColor: "#8d153a",
    price: 12500,
    formattedPrice: "12,500",
    priceMuslim: "12,500",
    priceNonMuslim: "12,500",
    salary: 1300,
    formattedSalary: "1,300",
    duration: "35 - 45 يوم",
    durationEn: "35 - 45 Days",
    professionsAr: "عاملة منزلية، رعاية كبار سن",
    professionsEn: "Domestic Worker, Elderly Care",
    popularSkill: "الخبرة والهدوء ورعاية المسنين",
    popularSkillEn: "Experience, Calm Demeanor & Senior Care",
  },
];

interface HomeCountriesProps {
  initialPackages?: PublicPricingPackage[];
}

export function HomeCountries({ initialPackages }: HomeCountriesProps) {
  const packagesList =
    initialPackages && initialPackages.length > 0
      ? initialPackages
      : FALLBACK_PACKAGES;
  const { t, locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const handleScroll = (scrollDir: "left" | "right") => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const cardWidth = container.firstElementChild?.clientWidth || 320;
    const scrollAmount = cardWidth + 20;

    if (direction === "rtl") {
      const delta = scrollDir === "left" ? scrollAmount : -scrollAmount;
      container.scrollBy({ left: delta, behavior: "smooth" });
    } else {
      const delta = scrollDir === "left" ? -scrollAmount : scrollAmount;
      container.scrollBy({ left: delta, behavior: "smooth" });
    }
  };

  const onScroll = () => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const cardWidth = container.firstElementChild?.clientWidth || 320;
    const scrollLeft = Math.abs(container.scrollLeft);
    const index = Math.round(scrollLeft / (cardWidth + 20));
    setActiveSlideIndex(Math.min(Math.max(index, 0), packagesList.length - 1));
  };

  const scrollToCard = (idx: number) => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const card = container.children[idx] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveSlideIndex(idx);
    }
  };

  return (
    <section
      className="relative z-20 -mt-16 sm:-mt-24 lg:-mt-28 pt-12 pb-16 sm:pt-16 sm:pb-20 bg-[#f8fafb] dark:bg-[#061822] rounded-t-[2.5rem] sm:rounded-t-[3.5rem] lg:rounded-t-[4rem] border-t-2 border-[#207281]/30 dark:border-[#207281]/40 shadow-[0_-25px_60px_rgba(0,0,0,0.35)] border-b border-[#e8edf0] dark:border-slate-800 transition-colors duration-300"
      id="packages"
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Decorative Top Accent Handle */}
        <div className="w-12 sm:w-16 h-1 sm:h-1.5 bg-[#207281]/30 dark:bg-slate-700 rounded-full mx-auto mb-6 sm:mb-8" />
        
        {/* Section Header with Desktop Navigation Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl space-y-2.5 text-center md:text-start">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white dark:bg-slate-800 text-[#288596] dark:text-teal-300 text-xs font-mono font-bold border border-[#288596]/20 dark:border-slate-700 shadow-2xs">
              {t.home.countries.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
              {t.home.countries.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              {t.home.countries.subtitle}
            </p>
          </div>

          {/* Desktop Carousel Controls & Direct CV Link */}
          <div className="flex items-center gap-2.5 self-center md:self-end">
            <Link
              href="/packages"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#f0f8f9] dark:bg-slate-800 hover:bg-[#e4f3f5] dark:hover:bg-slate-700 text-[#288596] dark:text-teal-300 border border-[#288596]/30 dark:border-slate-700 text-xs font-bold shadow-2xs hover:shadow-md transition-all"
            >
              <span>{locale === "en" ? "All Packages & Pricing" : "جدول الأسعار والتفاصيل"}</span>
            </Link>

            <Link
              href="/workers"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#288596] dark:hover:bg-[#288596] text-[#288596] dark:text-teal-300 hover:text-white dark:hover:text-white border border-[#288596]/30 dark:border-slate-700 text-xs font-bold shadow-2xs hover:shadow-md transition-all group"
            >
              <Users className="w-4 h-4 text-[#288596] dark:text-teal-300 group-hover:text-white transition-colors" />
              <span>{t.home.countries.browseCvs}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>

            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "right" : "left")}
                aria-label={locale === "en" ? "Previous" : "السابق"}
                className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0a2c3d] dark:text-white hover:border-[#288596] hover:text-[#288596] flex items-center justify-center shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "left" : "right")}
                aria-label={locale === "en" ? "Next" : "التالي"}
                className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0a2c3d] dark:text-white hover:border-[#288596] hover:text-[#288596] flex items-center justify-center shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Packages Horizontal Swipe Slider on Mobile / Tablet & Grid-Carousel on Desktop */}
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className="flex lg:grid lg:grid-cols-3 gap-5 lg:gap-7 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 px-1 -mx-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden items-stretch"
        >
          {packagesList.map((pkg) => {
            const countryName = locale === "en" ? pkg.countryEn : pkg.countryAr;

            return (
              <motion.div
                key={pkg.code || pkg.id}
                whileHover={{ y: -7, transition: { duration: 0.25, ease: "easeOut" } }}
                className="snap-center shrink-0 w-[85vw] max-w-[340px] sm:w-[350px] lg:w-auto bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-slate-200/80 dark:border-slate-700/60 shadow-xs hover:shadow-xl hover:border-[#207281]/40 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
              >
                <div>
                  {/* Card Top: Country Name & Flag */}
                  <div className="flex items-start justify-between gap-4 pb-4">
                    {/* Official Country Flag */}
                    <div className="relative w-20 h-16 sm:w-24 sm:h-18 rounded-2xl overflow-hidden shadow-xs border border-slate-100 dark:border-slate-700 shrink-0 bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                      <CountryFlag
                        code={pkg.code}
                        name={countryName}
                        emoji={pkg.flagEmoji}
                        format="svg"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Nationality & Country Name */}
                    <div className={`flex flex-col ${direction === "rtl" ? "text-right items-end" : "text-left items-start"}`}>
                      <span className="text-xs text-slate-400 font-bold block mb-1">
                        {t.home.countries.nationality}
                      </span>
                      <h3 className="font-black text-2xl text-[#0a2c3d] dark:text-white tracking-tight leading-none">
                        {countryName}
                      </h3>
                      <div
                        className="h-1 w-10 rounded-full mt-2"
                        style={{ backgroundColor: pkg.accentColor }}
                      />
                    </div>
                  </div>

                  {/* Recruitment Fees Box (Two Columns: Non-Muslim / Muslim) */}
                  <div className="border border-dashed border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 my-5 grid grid-cols-2 divide-x divide-x-reverse divide-slate-100 dark:divide-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
                    {/* Non-Muslim */}
                    <div className="text-center px-2">
                      <span className="text-[10px] text-slate-400 dark:text-slate-300 font-sans block mb-1">
                        {t.home.countries.recruitmentFees}
                      </span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1.5">
                        {t.home.countries.nonMuslim}
                      </span>
                      <div className="font-mono text-xl sm:text-2xl font-black text-[#0a2c3d] dark:text-white flex items-center justify-center gap-0.5">
                        <span className="text-xs font-sans font-bold text-[#288596] dark:text-[#2dd4bf]">{locale === "en" ? "SAR" : "﷼"}</span>
                        <span>{pkg.priceNonMuslim || pkg.formattedPrice}</span>
                      </div>
                    </div>

                    {/* Muslim */}
                    <div className="text-center px-2">
                      <span className="text-[10px] text-slate-400 dark:text-slate-300 font-sans block mb-1">
                        {t.home.countries.recruitmentFees}
                      </span>
                      <span className="text-xs font-bold text-[#0a2c3d] dark:text-slate-200 block mb-1.5">
                        {t.home.countries.muslim}
                      </span>
                      <div className="font-mono text-xl sm:text-2xl font-black text-[#0a2c3d] dark:text-white flex items-center justify-center gap-0.5">
                        <span className="text-xs font-sans font-bold text-[#288596] dark:text-[#2dd4bf]">{locale === "en" ? "SAR" : "﷼"}</span>
                        <span>{pkg.priceMuslim || pkg.formattedPrice}</span>
                      </div>
                    </div>
                  </div>

                  {/* Checklist Requirements */}
                  <div className="space-y-2.5 mb-6">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#0a2c3d] dark:bg-[#207281] flex items-center justify-center text-white shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-white dark:text-teal-200" />
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-200 font-medium leading-snug">
                        {t.home.countries.termsNotice}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#0a2c3d] dark:bg-[#207281] flex items-center justify-center text-white shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-white dark:text-teal-200" />
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-200 font-medium leading-snug">
                        {t.home.countries.vatIncluded}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Now & Browse CVs CTA Button */}
                <Link
                  href={`/workers?nationality=${encodeURIComponent(canonicalizeNationality(pkg.code || pkg.id || pkg.nationalityAr || pkg.countryAr))}`}
                  onClick={() => trackViewCandidateOrPackage(`Package - ${pkg.countryAr}`)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0a2c3d] dark:bg-[#165662] hover:bg-[#207281] dark:hover:bg-[#207281] text-white text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-xs hover:shadow-md hover:scale-[1.01] border border-transparent dark:border-teal-400/30"
                >
                  <Users className="w-4 h-4 text-teal-300" />
                  <span>{locale === "en" ? `Browse ${pkg.countryEn} CVs` : `تصفح سير ${pkg.countryAr} واطلب`}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile / Tablet Progress Indicator Dots and Slider Nav Controls */}
        <div className="flex lg:hidden items-center justify-between pt-4 pb-1 px-2 border-t border-slate-200/80 mt-2">
          {/* Progress Dots */}
          <div className="flex items-center gap-1.5">
            {packagesList.map((pkg, idx) => (
              <button
                key={pkg.code || pkg.id}
                type="button"
                onClick={() => scrollToCard(idx)}
                aria-label={`${locale === "en" ? pkg.countryEn : pkg.countryAr} (${idx + 1})`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlideIndex === idx ? "w-6 bg-[#288596]" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          {/* Swipe Hint & Navigation Arrows */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 font-mono">
              {activeSlideIndex + 1} / {packagesList.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "right" : "left")}
                aria-label={locale === "en" ? "Previous" : "السابق"}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-[#0a2c3d] hover:border-[#288596] hover:text-[#288596] flex items-center justify-center shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "left" : "right")}
                aria-label={locale === "en" ? "Next" : "التالي"}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-[#0a2c3d] hover:border-[#288596] hover:text-[#288596] flex items-center justify-center shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Prominent "Browse All CVs" Luxury CTA Banner */}
        <div className="mt-8 sm:mt-12 bg-gradient-to-r from-[#0a2c3d] via-[#124255] to-[#207281] text-white rounded-3xl p-6 sm:p-9 shadow-lg border border-[#207281]/30 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          {/* Subtle decorative glow */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#207281] rounded-full blur-3xl opacity-40 pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[#207281] rounded-full blur-3xl opacity-20 pointer-events-none" />

          {/* Left Text / Info */}
          <div className="space-y-1.5 text-center md:text-start relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-teal-300 text-xs font-bold border border-white/15 mb-1 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>{locale === "en" ? "Over 150 Verified CVs Ready" : "أكثر من 150 سيرة ذاتية مفحوصة ومحدثة"}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {locale === "en" ? "Looking to Browse All Available Domestic Worker CVs?" : "ترغب في تصفح جميع السير الذاتية المتاحة؟"}
            </h3>
            <p className="text-xs sm:text-sm text-white/80 max-w-xl">
              {locale === "en"
                ? "Browse candidate video interviews, medical checkups, and detailed skill sets directly online."
                : "شاهد السير الذاتية الكاملة، مقاطع الفيديو التعريفية، والمهارات المعتمدة قبل اتخاذ قرارك."}
            </p>
          </div>

          {/* Right Action Button - Highly Prominent */}
          <div className="relative z-10 shrink-0 w-full md:w-auto">
            <Link
              href="/workers"
              className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-4.5 rounded-2xl bg-white hover:bg-slate-100 text-[#0a2c3d] font-black text-sm sm:text-base transition-all duration-300 flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 group"
            >
              <Users className="w-5 h-5 text-[#207281] group-hover:scale-110 transition-transform" />
              <span>{t.home.countries.browseCvs}</span>
              <ArrowIcon className="w-4 h-4 text-[#0a2c3d] group-hover:translate-x-[-3px] transition-transform" />
            </Link>
          </div>
        </div>

        {/* Small Official Disclaimer */}
        <p className="mt-4 text-center text-[11px] text-slate-400 font-medium">
          {t.home.countries.disclaimer}
        </p>

      </div>
    </section>
  );
}
