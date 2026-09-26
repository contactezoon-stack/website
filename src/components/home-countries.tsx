"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Users, Sparkles } from "lucide-react";
import { useTranslation } from "@/i18n/context";

interface PackageCard {
  id: string;
  countryAr: string;
  countryEn: string;
  flag: string;
  accentColor: string;
  priceMuslim: string;
  priceNonMuslim: string;
  duration: string;
}

const PACKAGES: PackageCard[] = [
  {
    id: "philippines",
    countryAr: "الفلبين",
    countryEn: "Philippines",
    flag: "/flags/ph.svg",
    accentColor: "#0038a8",
    priceMuslim: "13996",
    priceNonMuslim: "13996",
    duration: "30 - 45 يوم",
  },
  {
    id: "ethiopia",
    countryAr: "إثيوبيا",
    countryEn: "Ethiopia",
    flag: "/flags/et.svg",
    accentColor: "#eab308",
    priceMuslim: "3396",
    priceNonMuslim: "3396",
    duration: "20 - 30 يوم",
  },
  {
    id: "kenya",
    countryAr: "كينيا",
    countryEn: "Kenya",
    flag: "/flags/ke.svg",
    accentColor: "#dc2626",
    priceMuslim: "4996",
    priceNonMuslim: "4996",
    duration: "25 - 35 يوم",
  },
  {
    id: "srilanka",
    countryAr: "سيرلانكا",
    countryEn: "Sri Lanka",
    flag: "/flags/lk.svg",
    accentColor: "#8d153a",
    priceMuslim: "12996",
    priceNonMuslim: "12996",
    duration: "30 - 45 يوم",
  },
  {
    id: "uganda",
    countryAr: "أوغندا",
    countryEn: "Uganda",
    flag: "/flags/ug.svg",
    accentColor: "#f59e0b",
    priceMuslim: "4996",
    priceNonMuslim: "4996",
    duration: "25 - 35 يوم",
  },
  {
    id: "indonesia",
    countryAr: "إندونيسيا",
    countryEn: "Indonesia",
    flag: "/flags/id.svg",
    accentColor: "#ce1126",
    priceMuslim: "15996",
    priceNonMuslim: "15996",
    duration: "30 - 40 يوم",
  },
];

export function HomeCountries() {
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
    setActiveSlideIndex(Math.min(Math.max(index, 0), PACKAGES.length - 1));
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
    <section className="py-16 sm:py-20 bg-[#f8fafb] border-b border-[#e8edf0]" id="packages" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with Desktop Navigation Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl space-y-2.5 text-center md:text-start">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white text-[#288596] text-xs font-mono font-bold border border-[#288596]/20 shadow-2xs">
              {t.home.countries.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
              {t.home.countries.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
              {t.home.countries.subtitle}
            </p>
          </div>

          {/* Desktop Carousel Controls & Direct CV Link */}
          <div className="flex items-center gap-2.5 self-center md:self-end">
            <Link
              href="/packages"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#f0f8f9] hover:bg-[#e4f3f5] text-[#288596] border border-[#288596]/30 text-xs font-bold shadow-2xs hover:shadow-md transition-all"
            >
              <span>{locale === "en" ? "All Packages & Pricing" : "جدول الأسعار والتفاصيل"}</span>
            </Link>

            <Link
              href="/workers"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#288596] text-[#288596] hover:text-white border border-[#288596]/30 text-xs font-bold shadow-2xs hover:shadow-md transition-all group"
            >
              <Users className="w-4 h-4 text-[#288596] group-hover:text-white transition-colors" />
              <span>{t.home.countries.browseCvs}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>

            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "right" : "left")}
                aria-label="السابق"
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#0a2c3d] hover:border-[#288596] hover:text-[#288596] hover:bg-[#f0f8f9] flex items-center justify-center shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "left" : "right")}
                aria-label="التالي"
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#0a2c3d] hover:border-[#288596] hover:text-[#288596] hover:bg-[#f0f8f9] flex items-center justify-center shadow-2xs active:scale-95 transition-all cursor-pointer"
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
          {PACKAGES.map((pkg) => {
            const countryName = locale === "en" ? pkg.countryEn : pkg.countryAr;

            return (
              <motion.div
                key={pkg.id}
                whileHover={{ y: -7, transition: { duration: 0.25, ease: "easeOut" } }}
                className="snap-center shrink-0 w-[85vw] max-w-[340px] sm:w-[350px] lg:w-auto bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-[#207281]/40 transition-shadow duration-300 flex flex-col justify-between group relative overflow-hidden"
              >
                <div>
                  {/* Card Top: Country Name & Flag */}
                  <div className="flex items-start justify-between gap-4 pb-4">
                    {/* Flag Container */}
                    <div className="relative w-20 h-16 sm:w-24 sm:h-18 rounded-2xl overflow-hidden shadow-xs border border-slate-100 shrink-0 bg-slate-50">
                      <Image
                        src={pkg.flag}
                        alt={countryName}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>

                    {/* Nationality & Country Name */}
                    <div className={`flex flex-col ${direction === "rtl" ? "text-right items-end" : "text-left items-start"}`}>
                      <span className="text-xs text-slate-400 font-bold block mb-1">
                        {t.home.countries.nationality}
                      </span>
                      <h3 className="font-black text-2xl text-[#0a2c3d] tracking-tight leading-none">
                        {countryName}
                      </h3>
                      <div
                        className="h-1 w-10 rounded-full mt-2"
                        style={{ backgroundColor: pkg.accentColor }}
                      />
                    </div>
                  </div>

                  {/* Recruitment Fees Box (Two Columns: Non-Muslim / Muslim) */}
                  <div className="border border-dashed border-slate-200 rounded-2xl p-4 my-5 grid grid-cols-2 divide-x divide-x-reverse divide-slate-100 bg-slate-50/60">
                    {/* Non-Muslim */}
                    <div className="text-center px-2">
                      <span className="text-[10px] text-slate-400 font-sans block mb-1">
                        {t.home.countries.recruitmentFees}
                      </span>
                      <span className="text-xs font-bold text-slate-700 block mb-1.5">
                        {t.home.countries.nonMuslim}
                      </span>
                      <div className="font-mono text-xl sm:text-2xl font-black text-[#0a2c3d] flex items-center justify-center gap-0.5">
                        <span className="text-xs font-sans font-bold text-[#288596]">{locale === "en" ? "SAR" : "﷼"}</span>
                        <span>{pkg.priceNonMuslim}</span>
                      </div>
                    </div>

                    {/* Muslim */}
                    <div className="text-center px-2">
                      <span className="text-[10px] text-slate-400 font-sans block mb-1">
                        {t.home.countries.recruitmentFees}
                      </span>
                      <span className="text-xs font-bold text-[#0a2c3d] block mb-1.5">
                        {t.home.countries.muslim}
                      </span>
                      <div className="font-mono text-xl sm:text-2xl font-black text-[#0a2c3d] flex items-center justify-center gap-0.5">
                        <span className="text-xs font-sans font-bold text-[#288596]">{locale === "en" ? "SAR" : "﷼"}</span>
                        <span>{pkg.priceMuslim}</span>
                      </div>
                    </div>
                  </div>

                  {/* Checklist Requirements */}
                  <div className="space-y-2.5 mb-6">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#0a2c3d] flex items-center justify-center text-white shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-600 font-medium leading-snug">
                        {t.home.countries.termsNotice}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#0a2c3d] flex items-center justify-center text-white shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-600 font-medium leading-snug">
                        {t.home.countries.vatIncluded}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Now & Browse CVs CTA Button */}
                <Link
                  href={`/workers?nationality=${pkg.id}`}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0a2c3d] hover:bg-[#207281] text-white text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-xs hover:shadow-md hover:scale-[1.01]"
                >
                  <Users className="w-4 h-4 text-[#ffe082]" />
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
            {PACKAGES.map((pkg, idx) => (
              <button
                key={pkg.id}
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
              {activeSlideIndex + 1} / {PACKAGES.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "right" : "left")}
                aria-label="السابق"
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-[#0a2c3d] hover:border-[#288596] hover:text-[#288596] flex items-center justify-center shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll(direction === "rtl" ? "left" : "right")}
                aria-label="التالي"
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
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[#ffe082] rounded-full blur-3xl opacity-20 pointer-events-none" />

          {/* Left Text / Info */}
          <div className="space-y-1.5 text-center md:text-start relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#ffe082] text-xs font-bold border border-white/15 mb-1 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#ffe082]" />
              <span>{locale === "en" ? "Over 150+ Verified CVs Ready" : "أكثر من 150+ سيرة ذاتية مفحوصة ومحدثة"}</span>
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
              className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-4.5 rounded-2xl bg-white hover:bg-[#ffe082] text-[#0a2c3d] font-black text-sm sm:text-base transition-all duration-300 flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 group"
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
