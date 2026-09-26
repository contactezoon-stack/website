"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  ChevronRight, 
  ChevronLeft, 
  ArrowLeft,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

export interface CampaignSlide {
  id: number;
  image: string;
  title: string;
  tag: string;
}

// 6 Uniform Aspect Ratio Official Kafaa Campaign Posters (HD 1080x1080)
const SLIDES: CampaignSlide[] = [
  { 
    id: 1, 
    image: "/imgs/campaign-hd-1.jpeg", 
    title: "زاويتك المفضلة جاهزة لروقان اليوم",
    tag: "راحة وضيافة"
  },
  { 
    id: 2, 
    image: "/imgs/campaign-hd-2.jpeg", 
    title: "مع كفاءة... خففي زحمة يومك",
    tag: "تسهيل المهام"
  },
  { 
    id: 3, 
    image: "/imgs/campaign-hd-3.jpeg", 
    title: "وأنتِ بمكانك... تجربة بيت فندقي 5 نجوم",
    tag: "خدمات فندقية"
  },
  { 
    id: 5, 
    image: "/imgs/campaign-hd-5.jpeg", 
    title: "التفاصيل تفرق! كفاءة تهتم بكل صغيرة وكبيرة",
    tag: "دقة وجودة"
  },
  { 
    id: 6, 
    image: "/imgs/campaign-hd-6.jpeg", 
    title: "بيتك دايم جاهز ويواجه الضيوف",
    tag: "جاهزية تامة"
  },
  { 
    id: 12, 
    image: "/imgs/campaign-hd-12.jpeg", 
    title: "ليست عاملة فقط... شريكة حياتك اليومية",
    tag: "استقرار الأسرة"
  },
];

const AUTOPLAY_INTERVAL = 4500;

export function HomeHeroSlider() {
  const { locale } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = SLIDES.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (idx: number) => {
    setCurrentIndex(idx);
  };

  // Autoplay
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        nextSlide();
      }, AUTOPLAY_INTERVAL);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, nextSlide]);

  // Touch Swipe for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) {
      nextSlide(); // Swipe Left in RTL
    } else if (distance < -50) {
      prevSlide(); // Swipe Right in RTL
    }
  };

  const current = SLIDES[currentIndex];

  return (
    <div 
      className="relative w-full max-w-[360px] sm:max-w-[400px] mx-auto select-none"
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Soft White Ambient Glow - NO dark shadows */}
      <div className="absolute -inset-2 bg-white/20 rounded-3xl blur-xl pointer-events-none" />

      {/* Pure White Luxury Card Frame - Clean & Bright */}
      <div className="relative bg-white rounded-3xl p-3 sm:p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.14)] border border-white/60">
        
        {/* Top Header inside Card */}
        {/* Clean Light Header info */}
        <div className="flex items-center justify-between px-2 pt-1 pb-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-[11px] font-bold border border-[#288596]/15">
            <span className="w-1.5 h-1.5 rounded-full bg-[#288596]" />
            <span>
              {locale === "en"
                ? (current.tag === "راحة وضيافة"
                    ? "Comfort & Hospitality"
                    : current.tag === "تسهيل المهام"
                    ? "Task Assistance"
                    : current.tag === "خدمات فندقية"
                    ? "5-Star Hospitality"
                    : current.tag === "دقة وجودة"
                    ? "Precision & Quality"
                    : current.tag === "جاهزية تامة"
                    ? "Always Ready"
                    : "Family Peace of Mind")
                : current.tag}
            </span>
          </div>

          <div className="text-[11px] font-mono font-bold text-slate-500">
            <span className="text-[#288596] font-extrabold">{currentIndex + 1}</span>
            <span className="text-slate-300 mx-1">/</span>
            <span>{totalSlides}</span>
          </div>
        </div>

        {/* Poster Image Container (Exact 4:5 ratio, 100% full poster visible, NO dark overlay) */}
        <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-[#eef5f6]">
          {SLIDES.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                  isActive 
                    ? "opacity-100 z-10 pointer-events-auto" 
                    : "opacity-0 z-0 pointer-events-none"
                }`}
                aria-hidden={!isActive}
              >
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  unoptimized
                  priority={idx < 2}
                  className="object-cover object-center [image-rendering:-webkit-optimize-contrast] contrast-[1.02] brightness-[1.01]"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>
            );
          })}

          {/* Floating Minimalist Next / Prev Buttons */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label={locale === "en" ? "Previous" : "السابق"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#288596] shadow-md flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer border border-slate-100"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label={locale === "en" ? "Next" : "التالي"}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#288596] shadow-md flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer border border-slate-100"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Light Footer Controls */}
        <div className="pt-3 px-1 flex items-center justify-between gap-3">
          {/* Slide Indicator Dots */}
          <div className="flex items-center gap-1.5">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`${locale === "en" ? "Slide" : "الشريحة"} ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex 
                    ? "w-6 bg-[#288596]" 
                    : "w-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>

          {/* Clean Explore Link */}
          <Link
            href="/workers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#288596] hover:text-[#1b6b77] transition-colors group"
          >
            <span>{locale === "en" ? "Book & Browse CVs" : "حجز واستعراض السير"}</span>
            <ArrowLeft className={`w-3.5 h-3.5 transition-transform group-hover:-translate-x-1 ${locale === "en" ? "rotate-180" : ""}`} />
          </Link>
        </div>

      </div>

      {/* Clean Floating Badge under card */}
      <div className="mt-3 flex items-center justify-center gap-2 text-white/90 text-xs font-medium">
        <ShieldCheck className="w-4 h-4 text-[#ffe082]" />
        <span>
          {locale === "en"
            ? "All campaigns and posters are certified and accredited via Musaned"
            : "جميع البوسترات والحملات موثقة ومعتمدة من مساند"}
        </span>
      </div>

    </div>
  );
}
