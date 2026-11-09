"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  UserCheck,
  FileCheck2,
  Stethoscope,
  HeartHandshake,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

interface ServiceItem {
  id: string;
  step: string;
  badge: string;
  title: string;
  desc: string;
  linkText: string;
  linkUrl: string;
  icon: React.ElementType;
  accentColor: string;
  accentBg: string;
  tagsAr: string[];
  tagsEn: string[];
}

export function HomeServices() {
  const { t, locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const SERVICES: ServiceItem[] = [
    {
      id: "selection",
      step: "01",
      badge: t.home.services.s1.badge,
      title: t.home.services.s1.title,
      desc: t.home.services.s1.desc,
      linkText: t.home.services.s1.linkText,
      linkUrl: "/workers",
      icon: UserCheck,
      accentColor: "#207281",
      accentBg: "bg-[#207281]/10 text-[#207281]",
      tagsAr: ["سير محدثة يومياً", "فيديو المقابلة", "مطابقة الاحتياج"],
      tagsEn: ["Updated Daily CVs", "Video Interviews", "Skill Matching"],
    },
    {
      id: "contract",
      step: "02",
      badge: t.home.services.s2.badge,
      title: t.home.services.s2.title,
      desc: t.home.services.s2.desc,
      linkText: t.home.services.s2.linkText,
      linkUrl: "/procedures",
      icon: FileCheck2,
      accentColor: "#0a2c3d",
      accentBg: "bg-[#0a2c3d]/10 text-[#0a2c3d]",
      tagsAr: ["توثيق مساند 100%", "سداد إلكتروني آمن", "حفظ الحقوق"],
      tagsEn: ["100% Musaned", "Secure E-Payment", "Legal Rights"],
    },
    {
      id: "processing",
      step: "03",
      badge: t.home.services.s3.badge,
      title: t.home.services.s3.title,
      desc: t.home.services.s3.desc,
      linkText: t.home.services.s3.linkText,
      linkUrl: "/requirements",
      icon: Stethoscope,
      accentColor: "#2ba0b5",
      accentBg: "bg-[#2ba0b5]/10 text-[#2ba0b5]",
      tagsAr: ["فحص طبي Wafid", "تصديق العقود", "إصدار التأشيرة"],
      tagsEn: ["Wafid Medical", "Embassy Clearances", "Visa Clearance"],
    },
    {
      id: "delivery",
      step: "04",
      badge: t.home.services.s4.badge,
      title: t.home.services.s4.title,
      desc: t.home.services.s4.desc,
      linkText: t.home.services.s4.linkText,
      linkUrl: "/track",
      icon: HeartHandshake,
      accentColor: "#837c50",
      accentBg: "bg-[#837c50]/15 text-[#837c50]",
      tagsAr: ["استقبال من المطار", "توصيل للعميل", "ضمان 90 يوماً"],
      tagsEn: ["Airport Welcome", "Direct Delivery", "90-Day Warranty"],
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-[#f8fafb] dark:bg-[#071a24] border-b border-[#e8edf0] dark:border-slate-800 transition-colors duration-300" id="services" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white dark:bg-[#0b2535] text-[#288596] dark:text-teal-300 text-xs font-mono font-bold mb-3 border border-[#288596]/20 dark:border-teal-500/30 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-[#288596] dark:text-teal-400" />
            <span>{t.home.services.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
            {t.home.services.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-3 leading-relaxed font-medium">
            {t.home.services.subtitle}
          </p>
        </div>

        {/* 4 Luxury Interactive Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICES.map((srv, idx) => {
            const Icon = srv.icon;
            const tags = locale === "en" ? srv.tagsEn : srv.tagsAr;

            return (
              <motion.div
                key={srv.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-slate-200/80 dark:border-slate-700/80 hover:border-[#207281] dark:hover:border-teal-400 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Top Subtle Color Accent Bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1.5 transition-all duration-300"
                  style={{ backgroundColor: srv.accentColor }}
                />

                <div>
                  {/* Step & Icon Header */}
                  <div className="flex items-center justify-between gap-4 mb-5 pt-1">
                    <div
                      className={`w-13 h-13 rounded-2xl ${srv.accentBg} flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    <span className="font-mono text-2xl sm:text-3xl font-black text-slate-200 dark:text-slate-700 group-hover:text-slate-300 dark:group-hover:text-slate-600 transition-colors select-none">
                      {srv.step}
                    </span>
                  </div>

                  {/* Badge & Title */}
                  <span className="text-[11px] font-bold text-[#288596] dark:text-teal-400 block mb-1.5 font-mono">
                    {srv.badge}
                  </span>
                  <h3 className="font-black text-lg sm:text-xl text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors leading-snug mb-3">
                    {srv.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-4 mb-5">
                    {srv.desc}
                  </p>

                  {/* Feature Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 rounded-md px-2 py-0.5"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5 text-[#288596] dark:text-teal-400" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <Link
                  href={srv.linkUrl}
                  className="w-full py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/90 group-hover:bg-[#207281] text-[#0a2c3d] dark:text-slate-200 group-hover:text-white border border-slate-200/80 dark:border-slate-700 group-hover:border-[#207281] text-xs font-bold transition-all duration-300 flex items-center justify-between shadow-2xs group-hover:shadow-sm"
                >
                  <span>{srv.linkText}</span>
                  <ArrowIcon className="w-3.5 h-3.5 group-hover:translate-x-[-3px] transition-transform" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Official Governance Trust Strip */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-bold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#288596] dark:text-teal-400" />
            <span>{locale === "en" ? "Licensed by Ministry of Human Resources (#4027836)" : "مرخص رسمياً من وزارة الموارد البشرية (ترخيص 4027836)"}</span>
          </div>

          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#0a2c3d] dark:text-slate-200" />
            <span>{locale === "en" ? "100% Certified Musaned Digital Contracts" : "عقود إلكترونية موثقة 100% عبر منصة مساند"}</span>
          </div>

          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#837c50] dark:text-amber-400" />
            <span>{locale === "en" ? "90-Day Official Replacement Warranty" : "ضمان نظامي معتمد لمدة 90 يوماً"}</span>
          </div>
        </div>

      </div>
    </section>
  );
}
