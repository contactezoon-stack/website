"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  UserCheck, 
  ArrowLeft, 
  ArrowRight,
  Eye, 
  Briefcase, 
  Languages, 
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import { useTranslation } from "@/i18n/context";

interface WorkerCard {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  nationalityAr: string;
  nationalityEn: string;
  flag: string;
  countryKey: string;
  photoUrl: string;
  age: number;
  profession: string;
  professionEn: string;
  salary: number;
  religion: "مسلمة" | "غير مسلمة";
  religionEn: "Muslim" | "Non-Muslim";
  experience: string;
  experienceEn: string;
  maritalStatus: string;
  maritalStatusEn: string;
  skills: string[];
  skillsEn: string[];
  languages: string[];
  languagesEn: string[];
}

const FEATURED_WORKERS: WorkerCard[] = [
  {
    id: "w-01",
    code: "KFR-PH-882",
    nameAr: "ماريا سانتوس",
    nameEn: "Maria Santos",
    nationalityAr: "الفلبين",
    nationalityEn: "Philippines",
    flag: "/flags/ph.svg",
    countryKey: "philippines",
    photoUrl: "/workers/maria-ph.jpg",
    age: 32,
    profession: "مربية أطفال وعاملة منزلية",
    professionEn: "Nanny & Housemaid",
    salary: 1500,
    religion: "غير مسلمة",
    religionEn: "Non-Muslim",
    experience: "خبرة 4 سنوات",
    experienceEn: "4 Years Experience",
    maritalStatus: "متزوجة (طفلان)",
    maritalStatusEn: "Married (2 kids)",
    skills: ["رعاية أطفال", "تعليم مبكر", "تنظيم المنزل", "طبخ خفيف"],
    skillsEn: ["Child Care", "Early Education", "Organizing", "Light Cooking"],
    languages: ["الإنجليزية (ممتاز)", "العربية (متوسط)"],
    languagesEn: ["English (Fluent)", "Arabic (Intermediate)"],
  },
  {
    id: "w-02",
    code: "KFR-ID-419",
    nameAr: "سيتي رقية",
    nameEn: "Siti Roqayah",
    nationalityAr: "إندونيسيا",
    nationalityEn: "Indonesia",
    flag: "/flags/id.svg",
    countryKey: "indonesia",
    photoUrl: "/workers/siti-id.jpg",
    age: 35,
    profession: "طباخة وتدبير منزلي",
    professionEn: "Cook & Housekeeper",
    salary: 1750,
    religion: "مسلمة",
    religionEn: "Muslim",
    experience: "5 سنوات بالسعودية",
    experienceEn: "5 Years in KSA",
    maritalStatus: "متزوجة",
    maritalStatusEn: "Married",
    skills: ["الطبخ الخليجي", "العناية بكبار السن", "النظافة الشاملة", "كي الملابس"],
    skillsEn: ["Gulf Cooking", "Elderly Care", "Deep Cleaning", "Ironing"],
    languages: ["العربية (ممتاز)", "الإندونيسية"],
    languagesEn: ["Arabic (Fluent)", "Indonesian"],
  },
  {
    id: "w-03",
    code: "KFR-ET-102",
    nameAr: "بيتلهيم هايلي",
    nameEn: "Betelhem Haile",
    nationalityAr: "إثيوبيا",
    nationalityEn: "Ethiopia",
    flag: "/flags/et.svg",
    countryKey: "ethiopia",
    photoUrl: "/workers/betelhem-et.jpg",
    age: 25,
    profession: "عاملة منزلية",
    professionEn: "Domestic Housemaid",
    salary: 1000,
    religion: "مسلمة",
    religionEn: "Muslim",
    experience: "سنتان بالأردن",
    experienceEn: "2 Years in Jordan",
    maritalStatus: "عزباء",
    maritalStatusEn: "Single",
    skills: ["تنظيف عميق", "غسيل وكي", "رعاية منزلية", "سرعة التعلم"],
    skillsEn: ["Deep Cleaning", "Laundry", "Home Care", "Quick Learner"],
    languages: ["العربية (مبتدئ)", "الأمهرية"],
    languagesEn: ["Arabic (Basic)", "Amharic"],
  },
  {
    id: "w-04",
    code: "KFR-KE-651",
    nameAr: "ميرسي ونجيرو",
    nameEn: "Mercy Wanjiru",
    nationalityAr: "كينيا",
    nationalityEn: "Kenya",
    flag: "/flags/ke.svg",
    countryKey: "kenya",
    photoUrl: "/workers/mercy-ke.jpg",
    age: 29,
    profession: "مربية أطفال",
    professionEn: "Babysitter & Nanny",
    salary: 1100,
    religion: "غير مسلمة",
    religionEn: "Non-Muslim",
    experience: "3 سنوات بالإمارات",
    experienceEn: "3 Years in UAE",
    maritalStatus: "عزباء",
    maritalStatusEn: "Single",
    skills: ["رعاية الرضع", "لغة إنجليزية للأطفال", "الأنشطة المدرسية", "نظافة"],
    skillsEn: ["Infant Care", "English for Kids", "School Activities", "Cleaning"],
    languages: ["الإنجليزية (طلاقة)", "السواحلية"],
    languagesEn: ["English (Fluent)", "Swahili"],
  },
  {
    id: "w-05",
    code: "KFR-UG-339",
    nameAr: "سارة أوتشيينغ",
    nameEn: "Sarah Ochieng",
    nationalityAr: "أوغندا",
    nationalityEn: "Uganda",
    flag: "/flags/ug.svg",
    countryKey: "uganda",
    photoUrl: "/workers/sarah-ug.jpg",
    age: 28,
    profession: "عاملة منزلية ومدبرة",
    professionEn: "Housemaid & Cleaner",
    salary: 1000,
    religion: "مسلمة",
    religionEn: "Muslim",
    experience: "أول مرة (جاهزة فوراً)",
    experienceEn: "First Time (Ready)",
    maritalStatus: "عزباء",
    maritalStatusEn: "Single",
    skills: ["أعمال البيت اليومية", "غسيل وكوي الملابس", "عناية بالأطفال", "تنظيم"],
    skillsEn: ["Daily Chores", "Washing & Ironing", "Childcare", "Organizing"],
    languages: ["الإنجليزية (جيد)", "العربية (أساسي)"],
    languagesEn: ["English (Good)", "Arabic (Basic)"],
  },
  {
    id: "w-06",
    code: "KFR-LK-904",
    nameAr: "بريانكا دي سيلفا",
    nameEn: "Priyanka De Silva",
    nationalityAr: "سيرلانكا",
    nationalityEn: "Sri Lanka",
    flag: "/flags/lk.svg",
    countryKey: "srilanka",
    photoUrl: "/workers/priyanka-lk.jpg",
    age: 36,
    profession: "طباخة ورعاية كبار سن",
    professionEn: "Cook & Elderly Care",
    salary: 1450,
    religion: "غير مسلمة",
    religionEn: "Non-Muslim",
    experience: "6 سنوات بالسعودية",
    experienceEn: "6 Years in KSA",
    maritalStatus: "متزوجة",
    maritalStatusEn: "Married",
    skills: ["الأكلات السعودية الشعبية", "رعاية صحية لكبار السن", "تدبير منزلي", "صبر وهدوء"],
    skillsEn: ["Saudi Cuisine", "Elderly Health Support", "Housekeeping", "Patient"],
    languages: ["العربية (تحدث بطلاقة)", "السنهالية"],
    languagesEn: ["Arabic (Fluent)", "Sinhalese"],
  },
];

export function HomeWorkers() {
  const { t, locale, direction } = useTranslation();
  const [selectedTab, setSelectedTab] = useState("all");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const filteredWorkers = selectedTab === "all" 
    ? FEATURED_WORKERS 
    : FEATURED_WORKERS.filter(w => w.countryKey === selectedTab);

  const handleScroll = useCallback(() => {
    if (scrollContainerRef.current) {
      const { scrollLeft } = scrollContainerRef.current;
      const cardWidth = 320;
      const index = Math.round(Math.abs(scrollLeft) / cardWidth);
      setActiveSlideIndex(Math.min(Math.max(index, 0), filteredWorkers.length - 1));
    }
  }, [filteredWorkers.length]);

  const scroll = (scrollDir: "next" | "prev") => {
    if (scrollContainerRef.current) {
      const isRtl = direction === "rtl";
      const factor = isRtl ? (scrollDir === "next" ? -320 : 320) : (scrollDir === "next" ? 320 : -320);
      scrollContainerRef.current.scrollBy({ left: factor, behavior: "smooth" });
    }
  };

  const scrollToCard = (index: number) => {
    if (scrollContainerRef.current) {
      const isRtl = direction === "rtl";
      scrollContainerRef.current.scrollTo({
        left: (isRtl ? -1 : 1) * index * 320,
        behavior: "smooth"
      });
      setActiveSlideIndex(index);
    }
  };

  return (
    <section className="py-20 bg-[#fbfcfc] border-b border-[#e8edf0]" id="workers" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 text-center md:text-start">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-xs font-mono font-bold mb-2 border border-[#288596]/20 mx-auto md:mx-0">
              <UserCheck className="w-4 h-4 text-[#288596]" />
              {locale === "en" ? "CVs Ready for Immediate Contracting" : "السير الذاتية الجاهزة للتعاقد الفوري"}
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
              {locale === "en" ? "Elite Qualified Candidates, Selected with Care" : "نخبة الكفاءات المؤهلة والمختارة بعناية"}
            </h2>
            <p className="text-xs sm:text-sm text-[#5c727d] mt-2 max-w-xl leading-relaxed mx-auto md:mx-0">
              {locale === "en"
                ? "All profiles verified with introduction videos & direct electronic booking via Musaned"
                : "جميع السير محدثة مع إمكانية مشاهدة الفيديو التعريفي وتوثيق الحجز عبر منصة مساند"}
            </p>
          </div>

          <Link
            href="/workers"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#288596] hover:text-[#1e6b7a] bg-white px-4 py-2.5 rounded-xl border border-[#e8edf0] hover:border-[#288596]/40 shadow-2xs transition-all shrink-0 self-center md:self-end"
          >
            <span>{locale === "en" ? `View All Profiles (${FEATURED_WORKERS.length * 8}+ CVs)` : `عرض كافة السير (${FEATURED_WORKERS.length * 8}+ سيرة)`}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          <button
            onClick={() => setSelectedTab("all")}
            className={`px-4 py-2 text-xs rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedTab === "all"
                ? "bg-[#288596] text-white shadow-[0_4px_12px_rgba(40,133,150,0.25)]"
                : "bg-white border border-[#e8edf0] text-[#5c727d] hover:text-[#0a2c3d] hover:bg-[#f0f8f9]"
            }`}
          >
            {locale === "en" ? "All Nationalities" : "كافة الجنسيات"}
          </button>
          <button
            onClick={() => setSelectedTab("philippines")}
            className={`px-3.5 py-2 text-xs rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedTab === "philippines"
                ? "bg-[#288596] text-white shadow-[0_4px_12px_rgba(40,133,150,0.25)]"
                : "bg-white border border-[#e8edf0] text-[#5c727d] hover:text-[#0a2c3d] hover:bg-[#f0f8f9]"
            }`}
          >
            <div className="relative w-4 h-3 rounded-2xs overflow-hidden border border-black/10 shrink-0">
              <Image src="/flags/ph.svg" alt={locale === "en" ? "Philippines" : "الفلبين"} fill unoptimized className="object-cover" />
            </div>
            <span>{locale === "en" ? "Philippines" : "الفلبين"}</span>
          </button>
          <button
            onClick={() => setSelectedTab("indonesia")}
            className={`px-3.5 py-2 text-xs rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedTab === "indonesia"
                ? "bg-[#288596] text-white shadow-[0_4px_12px_rgba(40,133,150,0.25)]"
                : "bg-white border border-[#e8edf0] text-[#5c727d] hover:text-[#0a2c3d] hover:bg-[#f0f8f9]"
            }`}
          >
            <div className="relative w-4 h-3 rounded-2xs overflow-hidden border border-black/10 shrink-0">
              <Image src="/flags/id.svg" alt={locale === "en" ? "Indonesia" : "إندونيسيا"} fill unoptimized className="object-cover" />
            </div>
            <span>{locale === "en" ? "Indonesia" : "إندونيسيا"}</span>
          </button>
          <button
            onClick={() => setSelectedTab("ethiopia")}
            className={`px-3.5 py-2 text-xs rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedTab === "ethiopia"
                ? "bg-[#288596] text-white shadow-[0_4px_12px_rgba(40,133,150,0.25)]"
                : "bg-white border border-[#e8edf0] text-[#5c727d] hover:text-[#0a2c3d] hover:bg-[#f0f8f9]"
            }`}
          >
            <div className="relative w-4 h-3 rounded-2xs overflow-hidden border border-black/10 shrink-0">
              <Image src="/flags/et.svg" alt={locale === "en" ? "Ethiopia" : "إثيوبيا"} fill unoptimized className="object-cover" />
            </div>
            <span>{locale === "en" ? "Ethiopia" : "إثيوبيا"}</span>
          </button>
          <button
            onClick={() => setSelectedTab("kenya")}
            className={`px-3.5 py-2 text-xs rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedTab === "kenya"
                ? "bg-[#288596] text-white shadow-[0_4px_12px_rgba(40,133,150,0.25)]"
                : "bg-white border border-[#e8edf0] text-[#5c727d] hover:text-[#0a2c3d] hover:bg-[#f0f8f9]"
            }`}
          >
            <div className="relative w-4 h-3 rounded-2xs overflow-hidden border border-black/10 shrink-0">
              <Image src="/flags/ke.svg" alt={locale === "en" ? "Kenya" : "كينيا"} fill unoptimized className="object-cover" />
            </div>
            <span>{locale === "en" ? "Kenya" : "كينيا"}</span>
          </button>
          <button
            onClick={() => setSelectedTab("uganda")}
            className={`px-3.5 py-2 text-xs rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedTab === "uganda"
                ? "bg-[#288596] text-white shadow-[0_4px_12px_rgba(40,133,150,0.25)]"
                : "bg-white border border-[#e8edf0] text-[#5c727d] hover:text-[#0a2c3d] hover:bg-[#f0f8f9]"
            }`}
          >
            <div className="relative w-4 h-3 rounded-2xs overflow-hidden border border-black/10 shrink-0">
              <Image src="/flags/ug.svg" alt={locale === "en" ? "Uganda" : "أوغندا"} fill unoptimized className="object-cover" />
            </div>
            <span>{locale === "en" ? "Uganda" : "أوغندا"}</span>
          </button>
          <button
            onClick={() => setSelectedTab("srilanka")}
            className={`px-3.5 py-2 text-xs rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedTab === "srilanka"
                ? "bg-[#288596] text-white shadow-[0_4px_12px_rgba(40,133,150,0.25)]"
                : "bg-white border border-[#e8edf0] text-[#5c727d] hover:text-[#0a2c3d] hover:bg-[#f0f8f9]"
            }`}
          >
            <div className="relative w-4 h-3 rounded-2xs overflow-hidden border border-black/10 shrink-0">
              <Image src="/flags/lk.svg" alt={locale === "en" ? "Sri Lanka" : "سيرلانكا"} fill unoptimized className="object-cover" />
            </div>
            <span>{locale === "en" ? "Sri Lanka" : "سيرلانكا"}</span>
          </button>
        </div>

        {/* Mobile Swipeable Slider & Desktop Grid */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-6 pt-1 px-4 -mx-4 scroll-smooth no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-7 md:p-0 md:m-0 md:overflow-visible"
        >
          {filteredWorkers.map((worker) => {
            const displayName = locale === "en" ? worker.nameEn : worker.nameAr;
            const displayNationality = locale === "en" ? worker.nationalityEn : worker.nationalityAr;
            const displayProfession = locale === "en" ? worker.professionEn : worker.profession;
            const displayExperience = locale === "en" ? worker.experienceEn : worker.experience;
            const displayReligion = locale === "en" ? worker.religionEn : worker.religion;
            const displayMarital = locale === "en" ? worker.maritalStatusEn : worker.maritalStatus;
            const displaySkills = locale === "en" ? worker.skillsEn : worker.skills;
            const displayLangs = locale === "en" ? worker.languagesEn : worker.languages;

            return (
              <div
                key={worker.id}
                className="w-[85vw] sm:w-[340px] shrink-0 snap-center md:w-auto md:shrink bg-white border border-slate-200/80 hover:border-[#288596] rounded-3xl overflow-hidden shadow-xs hover:shadow-[0_16px_36px_rgba(40,133,150,0.12)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group"
              >
                <div>
                  {/* Photo Container: Clean portrait proportion (4:4.5) framing the worker beautifully */}
                  <div className="relative aspect-[4/4.5] w-full bg-slate-100 overflow-hidden">
                    <Image
                      src={worker.photoUrl}
                      alt={displayName}
                      fill
                      unoptimized
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-103"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    {/* Gradient Overlay for bottom text clarity */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                    {/* Top Bar inside image */}
                    <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between">
                      {/* Nationality Tag */}
                      <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-xs text-[#0a2c3d] font-bold border border-white/60 shadow-xs flex items-center gap-1.5">
                        <div className="relative w-4 h-3 rounded-xs overflow-hidden border border-black/10 shrink-0">
                          <Image
                            src={worker.flag}
                            alt={displayNationality}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <span>{displayNationality}</span>
                      </span>

                      {/* Status Badge */}
                      <span className="px-3 py-1 rounded-full bg-emerald-600/90 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1.5 shadow-xs border border-emerald-400/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        <span>{locale === "en" ? "Available" : "متاحة للحجز"}</span>
                      </span>
                    </div>

                    {/* Bottom Bar inside image */}
                    <div className="absolute bottom-3 inset-x-3.5 flex items-center justify-between text-xs text-white">
                      <span className="px-2.5 py-1 bg-black/45 backdrop-blur-md rounded-lg font-mono font-bold border border-white/15 text-[11px]">
                        {worker.code}
                      </span>
                      <span className="px-3 py-1 bg-[#288596]/90 backdrop-blur-md rounded-lg font-bold text-xs shadow-xs border border-white/20">
                        {displayExperience}
                      </span>
                    </div>
                  </div>

                  {/* Card Details Body */}
                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Name, Subtitle & Monthly Salary */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-extrabold text-lg text-[#0a2c3d] leading-snug group-hover:text-[#288596] transition-colors">
                          {displayName}
                        </h3>
                        <p className="text-xs text-slate-400 font-medium">
                          {locale === "en" ? worker.nameAr : worker.nameEn}
                        </p>
                      </div>

                      <div className={direction === "rtl" ? "text-left shrink-0" : "text-right shrink-0"}>
                        <span className="text-[10px] text-slate-400 block font-bold">
                          {locale === "en" ? "Monthly Salary" : "الراتب الشهري"}
                        </span>
                        <span className="text-base font-black text-[#288596] font-mono">
                          {worker.salary} <span className="text-xs font-sans text-slate-500 font-normal">{locale === "en" ? "SAR" : "ر.س"}</span>
                        </span>
                      </div>
                    </div>

                    {/* Profession Pill */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#f0f8f9] text-[#288596] text-xs font-bold border border-[#288596]/15">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>{displayProfession}</span>
                    </div>

                    {/* Clean Specs Strip */}
                    <div className="grid grid-cols-3 gap-2 py-3 px-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 text-center">
                      <div>
                        <span className="text-[11px] text-slate-400 block mb-0.5">{locale === "en" ? "Age" : "العمر"}</span>
                        <strong className="text-xs font-bold text-[#0a2c3d] font-mono">{worker.age} {locale === "en" ? "yrs" : "سنة"}</strong>
                      </div>
                      <div className="border-x border-slate-200/60">
                        <span className="text-[11px] text-slate-400 block mb-0.5">{locale === "en" ? "Religion" : "الديانة"}</span>
                        <strong className="text-xs font-bold text-[#0a2c3d]">{displayReligion}</strong>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block mb-0.5">{locale === "en" ? "Status" : "الحالة"}</span>
                        <strong className="text-xs font-bold text-[#0a2c3d] truncate block">{displayMarital}</strong>
                      </div>
                    </div>

                    {/* Skills tags */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {displaySkills.slice(0, 3).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-slate-100/90 text-slate-600 text-[11px] font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                      {displaySkills.length > 3 && (
                        <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-400 text-[10px] font-bold font-mono">
                          +{displaySkills.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Language Bar */}
                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1 border-t border-slate-100">
                      <Languages className="w-3.5 h-3.5 text-[#288596] shrink-0" />
                      <span className="truncate">{locale === "en" ? "Languages" : "اللغات"}: {displayLangs.join(" • ")}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="p-5 sm:p-6 pt-0 grid grid-cols-12 gap-2.5">
                  <Link
                    href={`/workers/${worker.id}`}
                    className="col-span-4 flex items-center justify-center gap-1.5 py-2.5 px-2 bg-slate-50 hover:bg-slate-100 text-[#0a2c3d] text-xs font-bold rounded-xl transition-all border border-slate-200 hover:border-slate-300"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span>{locale === "en" ? "Preview" : "معاينة"}</span>
                  </Link>

                  <Link
                    href={`/workers/${worker.id}#book`}
                    className="col-span-8 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#288596] hover:bg-[#1f6f7d] text-white text-xs font-bold rounded-xl transition-all shadow-sm hover:shadow-md hover:scale-[1.01]"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{locale === "en" ? "Book Now" : "حجز فوري ومباشر"}</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile-Only Slider Controls & Indicator Dots */}
        <div className="flex md:hidden items-center justify-between pt-2 pb-1 px-2 border-t border-slate-100 mt-2">
          {/* Progress Dots */}
          <div className="flex items-center gap-1.5">
            {filteredWorkers.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToCard(idx)}
                aria-label={`${locale === "en" ? "CV" : "سيرة"} ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlideIndex === idx ? "w-6 bg-[#288596]" : "w-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>

          {/* Swipe Hint & Navigation Arrows */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium">
              {locale === "en" ? "Swipe to browse" : "اسحب للتصفح"}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scroll("prev")}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#288596] shadow-xs active:scale-95 cursor-pointer"
                aria-label={locale === "en" ? "Previous" : "السابق"}
              >
                {direction === "rtl" ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => scroll("next")}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#288596] shadow-xs active:scale-95 cursor-pointer"
                aria-label={locale === "en" ? "Next" : "التالي"}
              >
                {direction === "rtl" ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 text-center bg-white p-5 rounded-2xl border border-[#e8edf0] shadow-2xs max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5 text-[#0a2c3d]">
            <ShieldCheck className="w-5 h-5 text-[#288596] shrink-0" />
            <span className="font-bold">
              {locale === "en"
                ? "Looking for specific qualifications or experience for your family?"
                : "هل تبحث عن مواصفات أو خبرات مخصصة لأسرتك؟"}
            </span>
          </div>

          <Link
            href="/workers"
            className="text-[#288596] hover:text-[#1e6b7a] font-bold inline-flex items-center gap-1 shrink-0"
          >
            <span>{locale === "en" ? "Use Advanced Filters" : "استخدم الفلترة المتقدمة"}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}
