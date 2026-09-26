"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Search,
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  ChevronDown,
  Sparkles,
  FileText,
  Globe,
  Briefcase,
  UserCheck,
} from "lucide-react";
import { HomeHeroSlider } from "./home-hero-slider";
import { useTranslation } from "@/i18n/context";

export function HomeHero() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const [country, setCountry] = useState("");
  const [profession, setProfession] = useState("");
  const [religion, setReligion] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (country) params.set("nationality", country);
    if (profession) params.set("profession", profession);
    if (religion) params.set("religion", religion);

    router.push(`/workers?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden bg-[#207281] text-white pt-14 pb-20 lg:pt-18 lg:pb-32">
      {/* Official Kafaa Background with Line-Art Vector Illustrations & Waves */}
      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/bg-header.png"
          alt="خلفية كفاءة للإستقدام"
          fill
          className="object-cover object-center"
          priority
        />
        {/* Transparent tint to keep headline typography super readable while letting all small illustrations shine through */}
        <div className="absolute inset-0 bg-[#207281]/35" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8">
        {/* Split Grid: 7 cols content on right (RTL), 5 cols Campaign Slider on left */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Right Column: Hero Content & CTAs (7 cols) */}
          <div className="lg:col-span-7 text-center lg:text-start space-y-6 flex flex-col items-center lg:items-start">
            {/* Header Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-xs shadow-sm mx-auto lg:mx-0">
              <ShieldCheck className="w-4 h-4 text-white" />
              <span className="font-bold text-white tracking-wide">
                {t.home.hero.badgeBrand}
              </span>
              <span className="text-white/40">|</span>
              <span className="text-[#ffe082] font-mono font-bold">
                {t.home.hero.badgeMusaned}
              </span>
            </div>

            {/* Grand Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-black tracking-tight leading-[1.25] text-white">
              {t.home.hero.title1}{" "}
              <br className="hidden sm:inline" />
              <span className="text-[#ffe082] drop-shadow-xs">
                {t.home.hero.titleHighlight}
              </span>{" "}
              {t.home.hero.title2}
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base lg:text-lg text-white/95 leading-relaxed font-medium max-w-2xl mx-auto lg:mx-0">
              {t.home.hero.subtitle}
            </p>

            {/* 2 Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2 w-full">
              {/* Primary Button in Crisp White on #288596 */}
              <Link
                href="/workers"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#288596] text-xs sm:text-sm font-black shadow-[0_6px_20px_rgba(0,0,0,0.15)] hover:scale-105 transition-all flex items-center gap-2"
              >
                <ArrowLeft className={`w-4 h-4 text-[#288596] ${locale === "en" ? "rotate-180" : ""}`} />
                <span>{t.home.hero.btnRequest}</span>
              </Link>

              {/* Amber Gold Button */}
              <Link
                href="/track"
                className="px-6 py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#b08e4c] text-white text-xs sm:text-sm font-black shadow-[0_6px_20px_rgba(197,160,89,0.3)] hover:scale-105 transition-all flex items-center gap-2"
              >
                <Search className="w-4 h-4 text-white" />
                <span>{t.home.hero.btnTrack}</span>
              </Link>
            </div>

            {/* Quick Trust Highlights */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-white/90 w-full">
              {t.home.hero.guarantees.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#ffe082]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Left Column: Interactive Campaign Slider (5 cols) */}
          <div className="lg:col-span-5 flex justify-center py-4">
            <HomeHeroSlider />
          </div>
        </div>

        {/* Floating Quick Search Bar (Directly below hero) */}
        <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl p-5 sm:p-6 shadow-2xl text-[#212529] border border-white/30 space-y-4"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[#837c50] font-mono">
              <span className="flex items-center gap-1.5 text-[#288596]">
                <Search className="w-4 h-4 shrink-0" />
                <span>
                  {locale === "en"
                    ? "Quick Search in Available Worker CVs"
                    : "البحث السريع في السير الذاتية الجاهزة للحجز الفوري"}
                </span>
              </span>
              <span className="text-[#5c727d] font-normal hidden sm:inline">
                {locale === "en" ? "Daily updates of available CVs" : "تحديث يومي للسير المتوفرة"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Country Select */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#0a2c3d] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#288596]"></span>
                  <span>{locale === "en" ? "Recruitment Country" : "دولة الاستقدام (الجنسية)"}</span>
                </label>
                <div className="relative group rounded-xl border border-slate-200 bg-[#f8fafc] hover:bg-white hover:border-[#288596] focus-within:bg-white focus-within:border-[#288596] focus-within:ring-3 focus-within:ring-[#288596]/15 transition-all shadow-2xs">
                  <div className="absolute start-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#288596]/10 flex items-center justify-center pointer-events-none text-[#288596]">
                    <Globe className="w-4 h-4 text-[#288596]" />
                  </div>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-transparent text-slate-800 text-xs sm:text-sm font-bold ps-13 pe-9 py-3.5 appearance-none cursor-pointer focus:outline-hidden"
                  >
                    <option value="">{locale === "en" ? "All Available Countries" : "كافة الدول المتاحة"}</option>
                    <option value="philippines">{locale === "en" ? "Philippines" : "الفلبين (Philippines)"}</option>
                    <option value="indonesia">{locale === "en" ? "Indonesia" : "إندونيسيا (Indonesia)"}</option>
                    <option value="ethiopia">{locale === "en" ? "Ethiopia" : "إثيوبيا (Ethiopia)"}</option>
                    <option value="kenya">{locale === "en" ? "Kenya" : "كينيا (Kenya)"}</option>
                    <option value="uganda">{locale === "en" ? "Uganda" : "أوغندا (Uganda)"}</option>
                    <option value="srilanka">{locale === "en" ? "Sri Lanka" : "سيرلانكا (Sri Lanka)"}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-[#288596] transition-colors" />
                </div>
              </div>

              {/* Profession Select */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#0a2c3d] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#288596]"></span>
                  <span>{locale === "en" ? "Profession" : "المهنة المطلوبة"}</span>
                </label>
                <div className="relative group rounded-xl border border-slate-200 bg-[#f8fafc] hover:bg-white hover:border-[#288596] focus-within:bg-white focus-within:border-[#288596] focus-within:ring-3 focus-within:ring-[#288596]/15 transition-all shadow-2xs">
                  <div className="absolute start-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#288596]/10 flex items-center justify-center pointer-events-none text-[#288596]">
                    <Briefcase className="w-4 h-4 text-[#288596]" />
                  </div>
                  <select
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    className="w-full bg-transparent text-slate-800 text-xs sm:text-sm font-bold ps-13 pe-9 py-3.5 appearance-none cursor-pointer focus:outline-hidden"
                  >
                    <option value="">{locale === "en" ? "All Professions" : "كافة المهن"}</option>
                    <option value="domestic_worker">{locale === "en" ? "Housemaid" : "عاملة منزلية"}</option>
                    <option value="nanny">{locale === "en" ? "Babysitter / Nanny" : "مربية أطفال"}</option>
                    <option value="cook">{locale === "en" ? "Cook" : "طباخة منزلية"}</option>
                    <option value="elderly_care">{locale === "en" ? "Elderly Care" : "رعاية كبار سن"}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-[#288596] transition-colors" />
                </div>
              </div>

              {/* Religion Select */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#0a2c3d] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#288596]"></span>
                  <span>{locale === "en" ? "Religion" : "الديانة"}</span>
                </label>
                <div className="relative group rounded-xl border border-slate-200 bg-[#f8fafc] hover:bg-white hover:border-[#288596] focus-within:bg-white focus-within:border-[#288596] focus-within:ring-3 focus-within:ring-[#288596]/15 transition-all shadow-2xs">
                  <div className="absolute start-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#288596]/10 flex items-center justify-center pointer-events-none text-[#288596]">
                    <UserCheck className="w-4 h-4 text-[#288596]" />
                  </div>
                  <select
                    value={religion}
                    onChange={(e) => setReligion(e.target.value)}
                    className="w-full bg-transparent text-slate-800 text-xs sm:text-sm font-bold ps-13 pe-9 py-3.5 appearance-none cursor-pointer focus:outline-hidden"
                  >
                    <option value="">{locale === "en" ? "All (Muslim / Non-Muslim)" : "الكل (مسلمة / غير مسلمة)"}</option>
                    <option value="muslim">{locale === "en" ? "Muslim" : "مسلمة"}</option>
                    <option value="non_muslim">{locale === "en" ? "Non-Muslim" : "غير مسلمة"}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-[#288596] transition-colors" />
                </div>
              </div>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <span className="text-xs text-slate-500 font-medium">
                {locale === "en"
                  ? "Instant booking with verified Musaned contract within minutes"
                  : "حجز فوري ومباشر وتوثيق العقد عبر مساند خلال دقائق"}
              </span>

              <button
                type="submit"
                className="w-full sm:w-auto bg-[#288596] hover:bg-[#207281] text-white px-8 py-3.5 rounded-xl text-xs sm:text-sm font-black transition-all shadow-[0_4px_16px_rgba(40,133,150,0.35)] hover:shadow-lg hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4 text-white" />
                <span>{locale === "en" ? "Search Available CVs" : "ابحث في السير المتاحة"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
