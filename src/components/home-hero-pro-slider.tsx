"use client";

import React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  CheckCircle2,
  Star,
  Plane,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Award,
  Users,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

export interface HeroPosterItem {
  id: number;
  image: string;
  titleAr: string;
  titleEn: string;
  tagAr: string;
  tagEn: string;
  badge1: {
    icon: React.ComponentType<{
      className?: string;
      style?: React.CSSProperties;
    }>;
    labelAr: string;
    subAr: string;
    labelEn: string;
    subEn: string;
    color: string;
  };
  badge2: {
    icon: React.ComponentType<{
      className?: string;
      style?: React.CSSProperties;
    }>;
    labelAr: string;
    subAr: string;
    labelEn: string;
    subEn: string;
    color: string;
  };
  pillTextAr: string;
  pillTextEn: string;
}

export const HERO_POSTERS: HeroPosterItem[] = [
  {
    id: 1,
    image: "/imgs/hero/hero-poster-4.jpg",
    titleAr: "وقتك صار ملكك وبيتك في أيد أمينة",
    titleEn: "Your Time & Home in Safe Hands",
    tagAr: "راحة الأسرة",
    tagEn: "Family Peace",
    badge1: {
      icon: ShieldCheck,
      labelAr: "ضمان 90 يوماً رسمي",
      subAr: "معتمد وفق منصة مساند",
      labelEn: "90 Days Official Warranty",
      subEn: "Musaned Platform Certified",
      color: "#2dd4bf",
    },
    badge2: {
      icon: Star,
      labelAr: "4.9 / 5.0 تقييم ممتاز",
      subAr: "أكثر من 12,000 أسرة مستفيدة",
      labelEn: "4.9 / 5.0 Rating",
      subEn: "+12,000 Happy Families",
      color: "#f59e0b",
    },
    pillTextAr: "استقطبي مساعدتك الحين",
    pillTextEn: "Recruit Your Helper Now",
  },
  {
    id: 2,
    image: "/imgs/hero/hero-poster-3.jpg",
    titleAr: "استقدم اليوم عاملة منزلية موثوقة",
    titleEn: "Recruit Trusted Domestic Helpers",
    tagAr: "عمالة موثوقة",
    tagEn: "Trusted Workers",
    badge1: {
      icon: CheckCircle2,
      labelAr: "فحص طبي Wafid سليم 100%",
      subAr: "مراكز فحص دولية معتمدة",
      labelEn: "100% Wafid Medical Clearance",
      subEn: "Accredited Health Centers",
      color: "#34d399",
    },
    badge2: {
      icon: Award,
      labelAr: "خبرات وكفاءة مهنية",
      subAr: "سير ذاتية جاهزة للحجز الفوري",
      labelEn: "Verified Experience",
      subEn: "Instant Booking Ready",
      color: "#60a5fa",
    },
    pillTextAr: "سير مختارة ومفحوصة",
    pillTextEn: "Selected & Verified CVs",
  },
  {
    id: 3,
    image: "/imgs/hero/hero-poster-2.jpg",
    titleAr: "بـ 30 يوم فقط وبدون ما تطلعين من البيت",
    titleEn: "In 30 Days Online From Home",
    tagAr: "سرعة قياسية",
    tagEn: "Fast Processing",
    badge1: {
      icon: Plane,
      labelAr: "وصول واستقبال بالمطار",
      subAr: "إجراءات إلكترونية ميسرة وسريعة",
      labelEn: "Airport Reception",
      subEn: "Fast Electronic Process",
      color: "#38bdf8",
    },
    badge2: {
      icon: HeartHandshake,
      labelAr: "عقود مساند الموثقة 100%",
      subAr: "حماية تعاقدية ومالية شاملة",
      labelEn: "100% Musaned Protection",
      subEn: "Full Financial & Legal Rights",
      color: "#fbbf24",
    },
    pillTextAr: "اطلبي مساعدتك أونلاين",
    pillTextEn: "Order Online Easily",
  },
  {
    id: 4,
    image: "/imgs/hero/hero-poster-1.jpg",
    titleAr: "رحلة مع الإحترافية والجودة في الاستقدام",
    titleEn: "Professionalism & Quality Journey",
    tagAr: "جودة معتمدة",
    tagEn: "Accredited Quality",
    badge1: {
      icon: ShieldCheck,
      labelAr: "ترخيص مساند: 4027836",
      subAr: "شركة كفاءة المعتمدة رسمياً",
      labelEn: "License: 4027836",
      subEn: "Official Accredited Agency",
      color: "#2dd4bf",
    },
    badge2: {
      icon: Sparkles,
      labelAr: "معايير دولية ومهنية",
      subAr: "متابعة مستمرة طوال العقد",
      labelEn: "International Standards",
      subEn: "Continuous Follow-up",
      color: "#34d399",
    },
    pillTextAr: "رحلة استقدام موثوقة وميسرة",
    pillTextEn: "Smooth Recruitment Journey",
  },
  {
    id: 5,
    image: "/imgs/hero/hero-poster-5.jpg",
    titleAr: "اتصل بنا اليوم للحصول على استشارة مجانية",
    titleEn: "Free Consultation Available Today",
    tagAr: "استشارة فورية",
    tagEn: "Instant Advisory",
    badge1: {
      icon: PhoneCall,
      labelAr: "استشارة مجانية فورية",
      subAr: "مساعدة في اختيار السيرة الأنسب",
      labelEn: "Free Instant Advisory",
      subEn: "Find the Perfect CV",
      color: "#38bdf8",
    },
    badge2: {
      icon: Users,
      labelAr: "مستشار متابعة مخصص",
      subAr: "دعم فوري طوال فترة العقد",
      labelEn: "Dedicated Advisor",
      subEn: "Always Here to Help",
      color: "#f59e0b",
    },
    pillTextAr: "فريق كفاءة بخدمتك دائماً",
    pillTextEn: "Kafaa Team at Your Service",
  },
];

interface HomeHeroProSliderProps {
  currentIndex: number;
  onSelectIndex: (idx: number) => void;
  onNext: () => void;
  onPrev: () => void;
  isPaused: boolean;
  slideDuration: number;
}

export function HomeHeroProSlider({
  currentIndex,
  onSelectIndex,
  onNext,
  onPrev,
  isPaused,
  slideDuration,
}: HomeHeroProSliderProps) {
  const { locale, direction } = useTranslation();
  const slide = HERO_POSTERS[currentIndex];
  const BadgeIcon1 = slide.badge1.icon;
  const BadgeIcon2 = slide.badge2.icon;

  const PrevIcon = direction === "rtl" ? ChevronRight : ChevronLeft;
  const NextIcon = direction === "rtl" ? ChevronLeft : ChevronRight;

  return (
    <div className="relative w-full max-w-[430px] sm:max-w-[460px] flex flex-col items-center select-none">
      {/* 1. Main Visual Frame Container */}
      <div className="relative w-full aspect-square flex items-center justify-center">
        {/* Petrol Teal Circular Aura Behind Poster */}
        <div className="absolute w-[300px] sm:w-[360px] h-[300px] sm:h-[360px] rounded-full bg-gradient-to-tr from-[#207281] via-[#2ba0b5] to-[#14532d] shadow-[0_20px_60px_rgba(32,114,129,0.35)] -z-0 opacity-90 transition-all duration-700" />

        {/* Outer Ring Border */}
        <div className="absolute w-[330px] sm:w-[400px] h-[330px] sm:h-[400px] rounded-full border-2 border-white/20 -z-0 pointer-events-none" />

        {/* Poster Showcase Container with Animated Crossfade */}
        <div className="relative w-[300px] sm:w-[360px] h-[300px] sm:h-[360px] rounded-3xl overflow-hidden border-4 border-white/35 shadow-2xl z-10 bg-[#061f2b]">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="absolute inset-0 w-full h-full"
            >
              <Image
                src={slide.image}
                alt={locale === "en" ? slide.titleEn : slide.titleAr}
                fill
                sizes="(max-width: 768px) 300px, 360px"
                preload={currentIndex === 0}
                className="object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Top-Start Floating Trust Badge */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`badge1-${slide.id}`}
            initial={{ opacity: 0, y: -12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.9 }}
            transition={{ duration: 0.35 }}
            className="absolute -top-3 start-0 bg-white/95 backdrop-blur-md text-slate-800 p-2.5 sm:p-3 rounded-2xl shadow-xl border border-slate-200 z-20 flex items-center gap-2.5 max-w-[210px]"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
              style={{ backgroundColor: "#207281", color: slide.badge1.color }}
            >
              <BadgeIcon1
                className="w-5 h-5"
                style={{ color: slide.badge1.color }}
              />
            </div>
            <div className="text-start">
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                {locale === "en" ? slide.badge1.subEn : slide.badge1.subAr}
              </span>
              <span className="text-xs font-black text-[#0a2c3d] block leading-tight">
                {locale === "en" ? slide.badge1.labelEn : slide.badge1.labelAr}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom-End Floating Trust Badge */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`badge2-${slide.id}`}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="absolute -bottom-3 end-0 bg-white/95 backdrop-blur-md text-slate-800 p-2.5 sm:p-3 rounded-2xl shadow-xl border border-slate-200 z-20 flex items-center gap-2.5 max-w-[220px]"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
              style={{ backgroundColor: "#0a2c3d", color: slide.badge2.color }}
            >
              <BadgeIcon2
                className="w-5 h-5"
                style={{ color: slide.badge2.color }}
              />
            </div>
            <div className="text-start">
              <span className="text-xs font-black text-[#0a2c3d] block leading-tight">
                {locale === "en" ? slide.badge2.labelEn : slide.badge2.labelAr}
              </span>
              <span className="text-[10px] text-slate-500 font-medium block">
                {locale === "en" ? slide.badge2.subEn : slide.badge2.subAr}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Center Pill Tag */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`pill-${slide.id}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-5 start-7 bg-[#061f2b]/90 backdrop-blur-md text-white px-3 py-1.5 rounded-full border border-white/20 text-[11px] font-bold z-20 flex items-center gap-1.5 shadow-lg"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-400" />
            <span>{locale === "en" ? slide.pillTextEn : slide.pillTextAr}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2. Interactive Navigation Controls (Numbered Badges with Progress Bar & Arrows) */}
      <div className="mt-6 w-full flex items-center justify-between gap-2.5 px-2 z-20">
        {/* Previous Button */}
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous Slide"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/25 active:scale-95 text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shadow-sm shrink-0"
        >
          <PrevIcon className="w-4 h-4" />
        </button>

        {/* Slide Indicators with Progress Line */}
        <div className="flex-1 flex items-center justify-center gap-1.5">
          {HERO_POSTERS.map((s, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`relative px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 overflow-hidden ${
                  isActive
                    ? "bg-white text-[#0a2c3d] shadow-md shadow-black/20"
                    : "bg-white/10 hover:bg-white/20 text-white/70 hover:text-white border border-white/15"
                }`}
              >
                <span className="font-mono text-[10px] opacity-75">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="hidden sm:inline text-[10px]">
                  {locale === "en" ? s.tagEn : s.tagAr}
                </span>

                {/* Active Slide Countdown Progress Bar */}
                {isActive && !isPaused && (
                  <motion.div
                    key={`bar-${currentIndex}`}
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{
                      duration: slideDuration / 1000,
                      ease: "linear",
                    }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#207281]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          type="button"
          onClick={onNext}
          aria-label="Next Slide"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/25 active:scale-95 text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shadow-sm shrink-0"
        >
          <NextIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
