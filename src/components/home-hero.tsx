"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Headphones,
  ShieldCheck,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { HERO_POSTERS } from "./home-hero-pro-slider";

interface HomeHeroProps {
  heroBannerImages?: string[];
}

export function HomeHero({ heroBannerImages = [] }: HomeHeroProps) {
  const { t, locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  // Resolve slides: use custom uploaded banners if available, otherwise default curated posters
  const validUploadedImages = Array.isArray(heroBannerImages)
    ? heroBannerImages.filter((img) => typeof img === "string" && img.trim().length > 0)
    : [];

  const slides =
    validUploadedImages.length > 0
      ? validUploadedImages.map((img, idx) => ({
          id: `custom-${idx}`,
          image: img,
          titleAr: "شركة كفاءة للاستقدام",
          titleEn: "Kafaa Recruitment Company",
        }))
      : HERO_POSTERS.map((poster) => ({
          id: `default-${poster.id}`,
          image: poster.image,
          titleAr: poster.titleAr,
          titleEn: poster.titleEn,
        }));

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideDuration = 5500;

  // Reset currentSlide if slides change and index becomes out of bounds
  useEffect(() => {
    if (currentSlide >= slides.length) {
      setCurrentSlide(0);
    }
  }, [slides.length, currentSlide]);

  // Synchronized Auto-Slider (only runs when there is more than 1 slide)
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, slideDuration);

    return () => clearInterval(timer);
  }, [slides.length, isPaused, slideDuration]);

  return (
    <section
      className="relative overflow-hidden bg-[#061f2b] text-white min-h-[620px] sm:min-h-[75vh] lg:min-h-[84vh] flex items-center justify-center pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pt-44 lg:pb-28"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 1. High-Performance Background Slider / Static Banner */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              currentSlide === idx ? "opacity-100 z-1" : "opacity-0 z-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={locale === "en" ? slide.titleEn : slide.titleAr}
              fill
              priority={idx === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        ))}

        {/* Sophisticated Vertical Gradient Veil: Keeps photography visible while ensuring 100% text contrast & subduing background flyer text */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#061f2b]/92 via-[#061f2b]/70 to-[#061f2b]/95 z-2" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,31,43,0.5)_0%,rgba(6,31,43,0.85)_100%)] z-2" />
        <div className="absolute inset-0 backdrop-blur-[1.5px] z-2" />

        {/* Ambient Warm Golden & Teal Glows */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(32,114,129,0.25)_0%,transparent_55%)] z-2" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_80%,rgba(204,160,76,0.22)_0%,transparent_55%)] z-2" />
      </div>

      {/* 2. Hero Center Content: Royal Badge, Title & 3 Solid Luxury Buttons */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 z-10 w-full text-center my-auto">
        <div className="space-y-5 sm:space-y-8 flex flex-col items-center">
          {/* Royal Accreditation Pill (Pure Frosted Glass - Clean 1-Line on Mobile) */}
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-white/12 backdrop-blur-xl shadow-[0_4px_25px_rgba(0,0,0,0.35)] select-none max-w-full">
            <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#cca04c] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-[#cca04c]"></span>
            </span>
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#ffe082] shrink-0" />
            <span className="text-[9.5px] xs:text-[11px] sm:text-xs md:text-sm font-bold text-white tracking-wide text-center">
              {locale === "en"
                ? "Licensed by Musaned Platform #4027836 • HRSD Ministry Supervised"
                : "مرخص رسمياً عبر منصة مساند برقم 4027836 • إشراف وزارة الموارد البشرية"}
            </span>
          </div>

          {/* Main Title: شركة كفاءة للاستقدام (With Golden Radiance) */}
          <h1 className="text-3xl sm:text-5xl lg:text-7xl xl:text-8xl font-black text-white leading-[1.18] drop-shadow-[0_4px_35px_rgba(0,0,0,0.95)] tracking-tight">
            {locale === "en" ? (
              <>
                Kafaa <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#cca04c] via-[#ffe082] to-[#cca04c]">Recruitment</span> Company
              </>
            ) : (
              <>
                شركة <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#cca04c] via-[#ffe082] to-[#cca04c]">كفاءة</span> للاستقدام
              </>
            )}
          </h1>

          {/* 3 High-Impact Solid Action Buttons (NO UGLY WIRE BORDERS - Mobile Uniform Width) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 pt-2 w-full max-w-sm sm:max-w-none">
            {/* Button 1: Browse CVs / Request Worker (Pure Solid White Fill) */}
            <Link
              href="/workers"
              className="w-full sm:w-auto justify-center px-6 sm:px-10 py-3.5 sm:py-4.5 rounded-2xl bg-white hover:bg-slate-50 text-[#071f2b] text-sm sm:text-base font-black shadow-[0_15px_35px_rgba(0,0,0,0.45)] hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2.5 cursor-pointer group"
            >
              <span>
                {t.home.hero.btnRequest || (locale === "en" ? "Browse CVs" : "طلب استقدام (تصفح السير)")}
              </span>
              <ArrowIcon className="w-4 h-4 text-[#071f2b] group-hover:translate-x-[-3px] rtl:group-hover:translate-x-[-3px] transition-transform" />
            </Link>

            {/* Button 2: Track Order (Solid Warm Gold Gradient - No Border) */}
            <Link
              href="/track"
              className="w-full sm:w-auto justify-center px-6 sm:px-9 py-3.5 sm:py-4.5 bg-gradient-to-r from-[#cca04c] to-[#e5a93c] hover:from-[#d8ab55] hover:to-[#efa838] rounded-2xl text-slate-950 text-sm sm:text-base font-black shadow-[0_15px_35px_rgba(204,160,76,0.35)] hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2.5 cursor-pointer group"
            >
              <Search className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              <span>
                {t.home.hero.btnTrack || (locale === "en" ? "Track Order (Visa / Musaned)" : "تتبع الطلب (تأشيرة / مساند)")}
              </span>
            </Link>

            {/* Button 3: Instant Consultation (Frosted Ambient Glass - No Harsh Wire Border) */}
            <button
              type="button"
              onClick={() => {
                const section = document.getElementById("customer-service");
                if (section) {
                  section.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="w-full sm:w-auto justify-center px-6 sm:px-8 py-3.5 sm:py-4.5 rounded-2xl bg-white/12 hover:bg-white/20 text-white text-sm sm:text-base font-bold backdrop-blur-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2.5 shadow-[0_15px_35px_rgba(0,0,0,0.25)] cursor-pointer"
            >
              <Headphones className="w-4 h-4 text-[#ffe082]" />
              <span>{locale === "en" ? "Instant Consultation" : "استشارة فورية"}</span>
            </button>
          </div>

          {/* Slider Indicators (Only displayed if more than 1 image is configured) */}
          {slides.length > 1 && (
            <div className="pt-3 sm:pt-4 flex items-center justify-center gap-2.5">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    currentSlide === idx
                      ? "w-9 bg-[#cca04c] shadow-[0_0_14px_rgba(204,160,76,0.9)]"
                      : "w-2.5 bg-white/40 hover:bg-white/75"
                  }`}
                  aria-label={
                    locale === "en"
                      ? `Show slide ${idx + 1}`
                      : `عرض الشريحة ${idx + 1}`
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
