"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, 
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

const SERVICE_META = [
  { linkUrl: "/workers", image: "/imgs/campaign-hd-2.jpeg" },
  { linkUrl: "#steps", image: "/imgs/campaign-hd-4.jpeg" },
  { linkUrl: "#requirements", image: "/imgs/campaign-hd-5.jpeg" },
  { linkUrl: "/track", image: "/imgs/campaign-hd-11.jpeg" },
];

export function HomeServices() {
  const { t, locale, direction } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);

  const servicesData = [
    { ...t.home.services.s1, ...SERVICE_META[0] },
    { ...t.home.services.s2, ...SERVICE_META[1] },
    { ...t.home.services.s3, ...SERVICE_META[2] },
    { ...t.home.services.s4, ...SERVICE_META[3] },
  ];

  const current = servicesData[activeIndex];
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section className="py-20 bg-[#f8fafb] border-b border-[#e8edf0]" id="services" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 text-center md:text-start">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-xs font-mono font-bold mb-2 border border-[#288596]/20 mx-auto md:mx-0">
              <ShieldCheck className="w-4 h-4 text-[#288596]" />
              <span>{t.home.services.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
              {t.home.services.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#5c727d] mt-2 max-w-xl leading-relaxed mx-auto md:mx-0">
              {t.home.services.subtitle}
            </p>
          </div>

          {/* Carousel Navigation Buttons */}
          <div className="flex items-center justify-center md:justify-start gap-2">
            <button
              onClick={() => setActiveIndex((prev) => (prev > 0 ? prev - 1 : servicesData.length - 1))}
              className="w-10 h-10 rounded-xl bg-white border border-[#e8edf0] hover:border-[#288596] text-[#0a2c3d] hover:text-[#288596] flex items-center justify-center transition-all shadow-2xs cursor-pointer"
              aria-label={locale === "en" ? "Previous" : "السابق"}
            >
              {direction === "rtl" ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setActiveIndex((prev) => (prev < servicesData.length - 1 ? prev + 1 : 0))}
              className="w-10 h-10 rounded-xl bg-white border border-[#e8edf0] hover:border-[#288596] text-[#0a2c3d] hover:text-[#288596] flex items-center justify-center transition-all shadow-2xs cursor-pointer"
              aria-label={locale === "en" ? "Next" : "التالي"}
            >
              {direction === "rtl" ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Active Service Showcase Card */}
        <div className="bg-white rounded-3xl border border-[#e8edf0] p-6 sm:p-10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              {/* Text Information (7 cols) */}
              <div className="lg:col-span-7 space-y-4 text-center lg:text-start flex flex-col items-center lg:items-start">
                <span className="inline-block px-3 py-1 rounded-full bg-[#f0f8f9] text-[#207281] text-xs font-mono font-bold">
                  {current.badge}
                </span>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0a2c3d]">
                  {current.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#5c727d] leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {current.desc}
                </p>

                <div className="pt-4 flex justify-center lg:justify-start w-full">
                  <Link
                    href={current.linkUrl}
                    className="inline-flex items-center gap-2 bg-[#207281] hover:bg-[#165662] text-white px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-[0_4px_14px_rgba(32,114,129,0.25)] hover:scale-105"
                  >
                    <span>{current.linkText}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Service Image (5 cols) */}
              <div className="lg:col-span-5 relative aspect-[4/5] w-full max-w-[420px] mx-auto rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-white">
                <Image
                  src={current.image}
                  alt={current.title}
                  fill
                  unoptimized
                  className="object-cover object-center transition-all duration-500 [image-rendering:-webkit-optimize-contrast]"
                  sizes="(max-width: 768px) 100vw, 420px"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Indicator Dots */}
          <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-[#f0f4f5]">
            {servicesData.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeIndex === idx ? "w-8 bg-[#288596]" : "w-2 bg-[#d0d7de]"
                }`}
                aria-label={`${locale === "en" ? "Service" : "خدمة"} ${idx + 1}`}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
