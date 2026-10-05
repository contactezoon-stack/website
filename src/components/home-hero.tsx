"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Search,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Check,
  MessageCircle,
  ChevronDown,
  Sparkles,
  Globe,
  Briefcase,
  UserCheck,
  Plane,
  Star,
  Clock,
  Headphones,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { HERO_POSTERS } from "./home-hero-pro-slider";

const COUNTRIES_OPTIONS = [
  {
    value: "",
    labelAr: "كافة الدول المتاحة",
    labelEn: "All Countries",
    flagUrl: "",
  },
  {
    value: "philippines",
    labelAr: "الفلبين",
    labelEn: "Philippines",
    flagUrl: "/flags/ph.svg",
  },
  {
    value: "indonesia",
    labelAr: "إندونيسيا",
    labelEn: "Indonesia",
    flagUrl: "/flags/id.svg",
  },
  {
    value: "srilanka",
    labelAr: "سيرلانكا",
    labelEn: "Sri Lanka",
    flagUrl: "/flags/lk.svg",
  },
  {
    value: "kenya",
    labelAr: "كينيا",
    labelEn: "Kenya",
    flagUrl: "/flags/ke.svg",
  },
  {
    value: "uganda",
    labelAr: "أوغندا",
    labelEn: "Uganda",
    flagUrl: "/flags/ug.svg",
  },
  {
    value: "ethiopia",
    labelAr: "إثيوبيا",
    labelEn: "Ethiopia",
    flagUrl: "/flags/et.svg",
  },
];

const PROFESSIONS_OPTIONS = [
  { value: "", labelAr: "كافة المهن", labelEn: "All Professions" },
  {
    value: "domestic_worker",
    labelAr: "عاملة منزلية",
    labelEn: "Domestic Worker",
  },
  { value: "nanny", labelAr: "مربية أطفال", labelEn: "Babysitter / Nanny" },
  { value: "cook", labelAr: "طباخة منزلية", labelEn: "Cook" },
  { value: "elderly_care", labelAr: "رعاية كبار سن", labelEn: "Elderly Care" },
];

const RELIGIONS_OPTIONS = [
  {
    value: "",
    labelAr: "الكل (مسلمة / غير مسلمة)",
    labelEn: "All (Muslim / Non-Muslim)",
  },
  { value: "muslim", labelAr: "مسلمة", labelEn: "Muslim" },
  { value: "non_muslim", labelAr: "غير مسلمة", labelEn: "Non-Muslim" },
];

export function HomeHero() {
  const router = useRouter();
  const { t, locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [country, setCountry] = useState("");
  const [profession, setProfession] = useState("");
  const [religion, setReligion] = useState("");
  const [openSelect, setOpenSelect] = useState<
    "country" | "profession" | "religion" | null
  >(null);

  const formRef = useRef<HTMLFormElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setOpenSelect(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Synchronized Hero Slider State (Both for Background & Foreground Showcase)
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideDuration = 5500;

  React.useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_POSTERS.length);
    }, slideDuration);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (country) params.set("nationality", country);
    if (profession) params.set("profession", profession);
    if (religion) params.set("religion", religion);

    router.push(`/workers?${params.toString()}`);
  };

  const selectedCountry = COUNTRIES_OPTIONS.find((c) => c.value === country);
  const selectedProfession = PROFESSIONS_OPTIONS.find(
    (p) => p.value === profession,
  );
  const selectedReligion = RELIGIONS_OPTIONS.find((r) => r.value === religion);

  return (
    <section className="relative overflow-hidden bg-[#061f2b] text-white pt-10 pb-16 lg:pt-16 lg:pb-28">
      {/* 1. Ultra-Smooth High-Performance Background Slider (خفيف وسريع جداً على المعالج والكرت) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {HERO_POSTERS.map((poster, idx) => (
          <div
            key={poster.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              currentSlide === idx ? "opacity-100 z-1" : "opacity-0 z-0"
            }`}
          >
            <Image
              src={poster.image}
              alt={t.common.brandName}
              fill
              priority={idx === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        ))}

        {/* Sophisticated Vertical Gradient Veil: Keeps poster photography vibrant & visible while ensuring 100% text contrast without GPU filters */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#061f2b]/75 via-[#061f2b]/35 to-[#061f2b]/90 z-2" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,31,43,0.25)_0%,rgba(6,31,43,0.7)_100%)] z-2" />

        {/* Ambient Warm Golden & Teal Glows via lightweight CSS Gradients (No heavy blur filters) */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(32,114,129,0.2)_0%,transparent_55%)] z-2" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_80%,rgba(204,160,76,0.14)_0%,transparent_55%)] z-2" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="items-center">
          {/* Centered Hero Content & CTAs */}
          <div className="text-center space-y-6 flex flex-col items-center max-w-4xl mx-auto">
            {/* Header Official Accreditation Badge */}
            <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-[#061f2b]/70 backdrop-blur-md border border-[#cca04c]/40 text-xs sm:text-sm shadow-[0_4px_15px_rgba(0,0,0,0.3)] mx-auto">
              <ShieldCheck className="w-4 h-4 text-[#ffe082] shrink-0" />
              <span className="font-bold text-white tracking-wide">
                {t.home.hero.badgeBrand || "مكتب كفاءة للإستقدام"}
              </span>
              <span className="text-white/40">|</span>
              <span className="text-[#ffe082] font-mono font-bold">
                {t.home.hero.badgeMusaned || "معتمد من مساند ترخيص رقم 4027836"}
              </span>
            </div>

            {/* Grand Headline (Clean, Powerful, High-Contrast Typography) */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-tight sm:leading-[1.2] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] tracking-tight">
              {locale === "en" ? (
                <>
                  Premier <span className="text-[#CB9F4C]">Domestic Worker</span> Recruitment in Saudi Arabia with High Standards
                </>
              ) : (
                <>
                  أفضل مكتب <span className="text-[#CB9F4C]">استقدام</span> العمالة
                  المنزلية بالمملكة بمعايير دولية ومهنية عالية
                </>
              )}
            </h1>

            {/* 3 Prominent, High-Impact Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2 w-full">
              {/* Primary Button: Request Recruitment / Browse CVs */}
              <Link
                href="/workers"
                className="px-7 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-white hover:bg-slate-50 text-[#0b3140] text-xs sm:text-sm font-black shadow-[0_10px_25px_rgba(0,0,0,0.3)] hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer group border border-white/80"
              >
                <span>
                  {t.home.hero.btnRequest || "طلب استقدام (تصفح السير)"}
                </span>
                <ArrowIcon className="w-4 h-4 text-[#0b3140] group-hover:translate-x-[-3px] rtl:group-hover:translate-x-[-3px] transition-transform" />
              </Link>

              {/* Secondary Button: Track Order by Visa or Musaned */}
              <Link
                href="/track"
                className="px-6 sm:px-7 py-3.5 sm:py-4 bg-[#cb9f4c] rounded-2xl text-black text-xs sm:text-sm font-bold shadow-[0_10px_25px_rgba(0,0,0,0.3)] hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer group "
              >
                <Search className="w-4 h-4 text-slate-950" />
                <span>{t.home.hero.btnTrack || "تتبع الطلب (تأشيرة / مساند)"}</span>
              </Link>

              {/* Third Button: Instant Consultation - Smoothly scrolls to Customer Service & Sales section */}
              <button
                type="button"
                onClick={() => {
                  const section = document.getElementById("customer-service");
                  if (section) {
                    section.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="px-5 sm:px-6 py-3.5 sm:py-4 rounded-2xl bg-[#061f2b]/70 hover:bg-[#061f2b]/90 text-white text-xs sm:text-sm font-bold border border-white/20 backdrop-blur-md transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <Headphones className="w-4 h-4 text-[#ffe082]" />
                <span>{locale === "en" ? "Instant Consultation" : "استشارة فورية"}</span>
              </button>
            </div>

            {/* Interactive Background Slide Switcher Indicators */}
            <div className="pt-2 flex items-center justify-center gap-2">
              {HERO_POSTERS.map((poster, idx) => (
                <button
                  key={poster.id}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    currentSlide === idx
                      ? "w-8 bg-[#cca04c] shadow-[0_0_12px_rgba(204,160,76,0.9)]"
                      : "w-2.5 bg-white/35 hover:bg-white/60"
                  }`}
                  title={locale === "en" ? poster.titleEn : poster.titleAr}
                  aria-label={
                    locale === "en"
                      ? `Show slide ${idx + 1}`
                      : `عرض الشريحة ${idx + 1}`
                  }
                />
              ))}
            </div>
          </div>
        </div>

        {/* 2. Elevated Quick CV Search Bar (Directly below hero) */}
        <div className="mt-8 sm:mt-14 max-w-5xl mx-auto px-1 sm:px-0">
          <form
            ref={formRef}
            onSubmit={handleSearch}
            className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.18)] text-[#212529] border border-slate-100 space-y-3.5 sm:space-y-4"
          >
            {/* Search Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-bold border-b border-slate-100 pb-3">
              <span className="flex items-center gap-2 text-[#207281] text-sm font-black">
                <Search className="w-4 h-4 text-[#207281] shrink-0" />
                <span>
                  {locale === "en"
                    ? "Quick Search in Available Worker CVs"
                    : "البحث الفوري في السير الذاتية الجاهزة للحجز"}
                </span>
              </span>
              <span className="text-slate-400 font-medium text-[11px]">
                {locale === "en"
                  ? "Daily live updates of verified CVs"
                  : "تحديث يومي فوري للسير الذاتية المعتمدة"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              {/* Country Select (Custom Luxury Dropdown) */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-bold text-[#0a2c3d] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#207281]"></span>
                  <span>
                    {locale === "en"
                      ? "Recruitment Country"
                      : "دولة الاستقدام (الجنسية)"}
                  </span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenSelect(openSelect === "country" ? null : "country")}
                    className={`w-full relative flex items-center justify-between rounded-xl border text-xs sm:text-sm font-bold ps-12 pe-4 py-3.5 transition-all shadow-2xs cursor-pointer text-start ${
                      openSelect === "country"
                        ? "bg-white border-[#207281] ring-3 ring-[#207281]/15 text-[#207281]"
                        : "bg-[#f8fafc] border-slate-200 text-slate-800 hover:bg-white hover:border-[#207281]"
                    }`}
                  >
                    <div className="absolute start-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[#207281]/10 flex items-center justify-center pointer-events-none text-[#207281]">
                      <Globe className="w-4 h-4 text-[#207281]" />
                    </div>
                    <div className="flex items-center gap-2.5 truncate">
                      {selectedCountry?.flagUrl && (
                        <div className="relative w-5 h-3.5 rounded-[2px] overflow-hidden shrink-0 border border-slate-200/90 shadow-2xs">
                          <Image src={selectedCountry.flagUrl} alt={selectedCountry.labelAr} fill className="object-cover" />
                        </div>
                      )}
                      <span className="truncate">
                        {selectedCountry
                          ? locale === "en"
                            ? selectedCountry.labelEn
                            : selectedCountry.labelAr
                          : locale === "en"
                            ? "All Available Countries"
                            : "كافة الدول المتاحة"}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        openSelect === "country" ? "rotate-180 text-[#207281]" : ""
                      }`}
                    />
                  </button>

                  {openSelect === "country" && (
                    <div className="absolute bottom-[calc(100%+8px)] inset-x-0 bg-white rounded-2xl border border-slate-100 shadow-[0_-15px_45px_rgba(0,0,0,0.18)] z-50 py-2 max-h-[380px] overflow-y-auto divide-y divide-slate-50">
                      {COUNTRIES_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setCountry(opt.value);
                            setOpenSelect(null);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-all text-start cursor-pointer rounded-xl mx-auto max-w-[96%] ${
                            country === opt.value
                              ? "bg-[#207281]/10 text-[#207281] font-black"
                              : "text-slate-700 hover:bg-[#207281]/5 hover:text-[#207281]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {opt.flagUrl ? (
                              <div className="relative w-5 h-3.5 rounded-[2px] overflow-hidden shrink-0 border border-slate-200 shadow-2xs">
                                <Image src={opt.flagUrl} alt={opt.labelAr} fill className="object-cover" />
                              </div>
                            ) : (
                              <Globe className="w-4 h-4 text-[#207281] shrink-0" />
                            )}
                            <span>{locale === "en" ? opt.labelEn : opt.labelAr}</span>
                            {locale !== "en" && opt.labelEn && opt.value !== "" && (
                              <span className="text-[11px] text-slate-400 font-sans font-normal">
                                ({opt.labelEn})
                              </span>
                            )}
                          </div>
                          {country === opt.value && (
                            <Check className="w-4 h-4 text-[#207281] shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Profession Select (Custom Luxury Dropdown) */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-bold text-[#0a2c3d] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#207281]"></span>
                  <span>
                    {locale === "en" ? "Profession" : "المهنة المطلوبة"}
                  </span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenSelect(openSelect === "profession" ? null : "profession")}
                    className={`w-full relative flex items-center justify-between rounded-xl border text-xs sm:text-sm font-bold ps-12 pe-4 py-3.5 transition-all shadow-2xs cursor-pointer text-start ${
                      openSelect === "profession"
                        ? "bg-white border-[#207281] ring-3 ring-[#207281]/15 text-[#207281]"
                        : "bg-[#f8fafc] border-slate-200 text-slate-800 hover:bg-white hover:border-[#207281]"
                    }`}
                  >
                    <div className="absolute start-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[#207281]/10 flex items-center justify-center pointer-events-none text-[#207281]">
                      <Briefcase className="w-4 h-4 text-[#207281]" />
                    </div>
                    <span className="truncate">
                      {selectedProfession
                        ? locale === "en"
                          ? selectedProfession.labelEn
                          : selectedProfession.labelAr
                        : locale === "en"
                          ? "All Professions"
                          : "كافة المهن"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        openSelect === "profession" ? "rotate-180 text-[#207281]" : ""
                      }`}
                    />
                  </button>

                  {openSelect === "profession" && (
                    <div className="absolute bottom-[calc(100%+8px)] inset-x-0 bg-white rounded-2xl border border-slate-100 shadow-[0_-15px_45px_rgba(0,0,0,0.18)] z-50 py-2 max-h-[300px] overflow-y-auto divide-y divide-slate-50">
                      {PROFESSIONS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setProfession(opt.value);
                            setOpenSelect(null);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-all text-start cursor-pointer rounded-xl mx-auto max-w-[96%] ${
                            profession === opt.value
                              ? "bg-[#207281]/10 text-[#207281] font-black"
                              : "text-slate-700 hover:bg-[#207281]/5 hover:text-[#207281]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span>{locale === "en" ? opt.labelEn : opt.labelAr}</span>
                            {locale !== "en" && opt.labelEn && opt.value !== "" && (
                              <span className="text-[11px] text-slate-400 font-sans font-normal">
                                ({opt.labelEn})
                              </span>
                            )}
                          </div>
                          {profession === opt.value && (
                            <Check className="w-4 h-4 text-[#207281] shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Religion Select (Custom Luxury Dropdown) */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-bold text-[#0a2c3d] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#207281]"></span>
                  <span>{locale === "en" ? "Religion" : "الديانة"}</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenSelect(openSelect === "religion" ? null : "religion")}
                    className={`w-full relative flex items-center justify-between rounded-xl border text-xs sm:text-sm font-bold ps-12 pe-4 py-3.5 transition-all shadow-2xs cursor-pointer text-start ${
                      openSelect === "religion"
                        ? "bg-white border-[#207281] ring-3 ring-[#207281]/15 text-[#207281]"
                        : "bg-[#f8fafc] border-slate-200 text-slate-800 hover:bg-white hover:border-[#207281]"
                    }`}
                  >
                    <div className="absolute start-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[#207281]/10 flex items-center justify-center pointer-events-none text-[#207281]">
                      <UserCheck className="w-4 h-4 text-[#207281]" />
                    </div>
                    <span className="truncate">
                      {selectedReligion
                        ? locale === "en"
                          ? selectedReligion.labelEn
                          : selectedReligion.labelAr
                        : locale === "en"
                          ? "All (Muslim / Non-Muslim)"
                          : "الكل (مسلمة / غير مسلمة)"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        openSelect === "religion" ? "rotate-180 text-[#207281]" : ""
                      }`}
                    />
                  </button>

                  {openSelect === "religion" && (
                    <div className="absolute bottom-[calc(100%+8px)] inset-x-0 bg-white rounded-2xl border border-slate-100 shadow-[0_-15px_45px_rgba(0,0,0,0.18)] z-50 py-2 max-h-[220px] overflow-y-auto divide-y divide-slate-50">
                      {RELIGIONS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setReligion(opt.value);
                            setOpenSelect(null);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-all text-start cursor-pointer rounded-xl mx-auto max-w-[96%] ${
                            religion === opt.value
                              ? "bg-[#207281]/10 text-[#207281] font-black"
                              : "text-slate-700 hover:bg-[#207281]/5 hover:text-[#207281]"
                          }`}
                        >
                          <span>{locale === "en" ? opt.labelEn : opt.labelAr}</span>
                          {religion === opt.value && (
                            <Check className="w-4 h-4 text-[#207281] shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Strip */}
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <span className="text-xs text-slate-500 font-medium">
                {locale === "en"
                  ? "Instant booking with verified Musaned contract within minutes"
                  : "حجز فوري ومباشر وتوثيق العقد عبر مساند خلال دقائق"}
              </span>

              <button
                type="submit"
                className="w-full sm:w-auto bg-[#207281] hover:bg-[#185864] text-white px-8 py-3.5 rounded-xl text-xs sm:text-sm font-black transition-all shadow-md hover:shadow-lg hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4 text-white" />
                <span>
                  {locale === "en"
                    ? "Search Available CVs"
                    : "ابحث في السير المتاحة"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
