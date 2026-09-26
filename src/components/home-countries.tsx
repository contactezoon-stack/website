"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, ArrowLeft, ArrowRight } from "lucide-react";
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

  return (
    <section className="py-20 bg-[#f8fafb] border-b border-[#e8edf0]" id="packages" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white text-[#288596] text-xs font-mono font-bold border border-[#288596]/20 shadow-2xs">
            {t.home.countries.badge}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0a2c3d] tracking-tight">
            {t.home.countries.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
            {t.home.countries.subtitle}
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {PACKAGES.map((pkg) => {
            const countryName = locale === "en" ? pkg.countryEn : pkg.countryAr;

            return (
              <motion.div
                key={pkg.id}
                whileHover={{ y: -7, transition: { duration: 0.25, ease: "easeOut" } }}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-[#207281]/40 transition-shadow duration-300 flex flex-col justify-between group relative overflow-hidden"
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

                {/* Order Now CTA Button */}
                <Link
                  href={`/workers?country=${pkg.id}`}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0a2c3d] hover:bg-[#207281] text-white text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-xs hover:shadow-md hover:scale-[1.01]"
                >
                  <span>{t.home.countries.orderNow}</span>
                  <FileText className="w-4 h-4" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Guarantee Banner */}
        <div className="mt-10 sm:mt-12 text-center">
          <div className="text-xs text-slate-500 font-medium flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 leading-relaxed">
            <span>{t.home.countries.disclaimer}</span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <Link
              href="/workers"
              className="text-[#288596] font-bold hover:underline inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{t.home.countries.browseCvs}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
