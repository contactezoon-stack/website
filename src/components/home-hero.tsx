"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Headphones,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { HERO_POSTERS } from "./home-hero-pro-slider";
import { isUnoptimizedImageSrc } from "@/lib/utils/image";

export function HomeHero() {
  const { t, locale, direction } = useTranslation();
  const { settings: { heroBannerImages } } = useSystemSettings();
  const router = useRouter();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  // Resolve slides: use custom uploaded banners if available, otherwise default curated posters
  const validUploadedImages = Array.isArray(heroBannerImages)
    ? heroBannerImages.filter(
        (img) => typeof img === "string" && img.trim().length > 0,
      )
    : [];

  const slides =
    validUploadedImages.length > 0
      ? validUploadedImages.map((img, idx) => ({
          id: `custom-${idx}`,
          image: img,
        }))
      : HERO_POSTERS.map((poster) => ({
          id: `default-${poster.id}`,
          image: poster.image,
        }));

  const [currentSlide, setCurrentSlide] = useState(0);
  const [previousSlide, setPreviousSlide] = useState(0);
  const [loadedImages, setLoadedImages] = useState<ReadonlySet<string>>(() => new Set());
  const [isPaused, setIsPaused] = useState(false);
  const requestedSlide = currentSlide < slides.length ? currentSlide : 0;
  const activeSlide = loadedImages.has(slides[requestedSlide].image)
    ? requestedSlide
    : previousSlide < slides.length ? previousSlide : 0;

  // Synchronized Auto-Slider (only runs when there is more than 1 slide)
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;

    const timer = setTimeout(() => {
      setPreviousSlide(activeSlide);
      setCurrentSlide((requestedSlide + 1) % slides.length);
    }, 5500);

    return () => clearTimeout(timer);
  }, [slides.length, isPaused, activeSlide, requestedSlide]);

  return (
    <section
      className="relative overflow-hidden bg-[#061f2b] text-white w-full min-h-[500px] h-[clamp(520px,80vw,920px)] max-h-[100dvh] flex items-center justify-center pt-20 pb-16 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-28 transition-all duration-300"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 1. High-Performance Background Slider / Static Banner */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              activeSlide === idx ? "opacity-100 z-1" : "opacity-0 z-0"
            }`}
          >
            {(idx === activeSlide || idx === requestedSlide || loadedImages.has(slide.image)) && (
              <Image
                src={slide.image}
                alt=""
                fill
                loading="eager"
                fetchPriority={idx === 0 ? "high" : "low"}
                unoptimized={isUnoptimizedImageSrc(slide.image)}
                sizes="100vw"
                className="object-cover object-center"
                onLoad={() => {
                  setLoadedImages((images) => images.has(slide.image) ? images : new Set([...images, slide.image]));
                }}
              />
            )}
          </div>
        ))}

        {/* Ambient Teal Glows */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#061822]/75 via-[#061822]/45 to-[#061822]/85 z-2" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(32,114,129,0.25)_0%,transparent_55%)] z-2" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_80%,rgba(40,133,150,0.18)_0%,transparent_55%)] z-2" />
      </div>

      {/* 2. Hero Center Content: Royal Badge, Title & 3 Solid Luxury Buttons */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 z-10 w-full text-center my-auto">
        <div className="space-y-5 sm:space-y-7 lg:space-y-8 flex flex-col items-center">
          {/* Main Title: شركة كفاءة للاستقدام */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-white leading-tight drop-shadow-[0_4px_35px_rgba(0,0,0,0.9)] tracking-tight">
            {locale === "en" ? (
              <>Kafaa Recruitment Company</>
            ) : (
              <>شركة كفاءة للاستقدام</>
            )}
          </h1>

          {/* 3 High-Impact Solid Action Buttons (Compact & Sleek on Mobile) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 lg:gap-5 pt-1 sm:pt-2 w-full max-w-[270px] sm:max-w-none">
            {/* Button 1: Browse CVs / Request Worker */}
            <Link
              href="/workers"
              className="w-full sm:w-auto min-h-[44px] justify-center px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 lg:py-3.5 rounded-xl sm:rounded-2xl bg-[#207281] hover:!bg-white hover:!text-[#207281] text-white text-xs sm:text-sm lg:text-base font-bold sm:font-black shadow-[0_8px_20px_rgba(32,114,129,0.35)] hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 cursor-pointer group "
            >
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white group-hover:!text-[#207281] shrink-0" />
              <span className="text-white group-hover:!text-[#207281] transition-colors duration-300 whitespace-nowrap">
                {t.home.hero.btnRequest ||
                  (locale === "en" ? "Browse CVs" : "طلب استقدام (تصفح السير)")}
              </span>
              <ArrowIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/90 group-hover:!text-[#207281] group-hover:translate-x-[-3px] rtl:group-hover:translate-x-[-3px] transition-all duration-300 shrink-0" />
            </Link>

            {/* Button 2: Track Order */}
            <Link
              href="/track"
              className="w-full sm:w-auto min-h-[44px] justify-center px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 lg:py-3.5 rounded-xl sm:rounded-2xl bg-[#207281] hover:!bg-white hover:!text-[#207281] text-white text-xs sm:text-sm lg:text-base font-bold shadow-[0_6px_16px_rgba(0,0,0,0.3)] hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 cursor-pointer group "
            >
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white stroke-[2.5] group-hover:!text-[#207281] shrink-0" />
              <span className="text-white group-hover:!text-[#207281] transition-colors duration-300 whitespace-nowrap">
                {t.home.hero.btnTrack ||
                  (locale === "en"
                    ? "Track Order (Visa / Musaned)"
                    : "تتبع الطلب (تأشيرة / مساند)")}
              </span>
            </Link>

            {/* Button 3: Instant Consultation */}
            <button
              type="button"
              dir={direction}
              onClick={() => {
                const section = document.getElementById("customer-service");
                if (section) {
                  section.scrollIntoView({ behavior: "smooth" });
                } else {
                  router.push("/contact");
                }
              }}
              className="w-full sm:w-auto min-h-[44px] justify-center px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 lg:py-3.5 rounded-xl sm:rounded-2xl bg-[#207281] hover:!bg-white hover:!text-[#207281] text-white text-xs sm:text-sm lg:text-base font-bold shadow-[0_6px_16px_rgba(0,0,0,0.3)] hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer group "
            >
              <Headphones className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white group-hover:!text-[#207281] shrink-0" />
              <span className="text-white group-hover:!text-[#207281] transition-colors duration-300 whitespace-nowrap">
                {locale === "en" ? "Instant Consultation" : "استشارة فورية"}
              </span>
            </button>
          </div>

          {/* Slider Indicators (Only displayed if more than 1 image is configured) */}
          {slides.length > 1 && (
            <div className="pt-2 sm:pt-3 flex items-center justify-center gap-1">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setPreviousSlide(activeSlide);
                    setCurrentSlide(idx);
                  }}
                  aria-pressed={activeSlide === idx}
                  className="p-2.5 cursor-pointer flex items-center justify-center min-w-[44px] min-h-[44px]"
                  aria-label={
                    locale === "en"
                      ? `Show slide ${idx + 1}`
                      : `عرض الشريحة ${idx + 1}`
                  }
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all duration-300 ${
                      activeSlide === idx
                        ? "w-9 bg-[#207281]"
                        : "w-2.5 bg-white/40 hover:bg-white/75"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
