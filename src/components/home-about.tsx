"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Layers,
  ArrowLeft,
  ArrowRight,
  Headphones,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";

export function HomeAbout() {
  const { t, locale, direction } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section
      className="py-16 sm:py-20 bg-white border-b border-[#e8edf0]"
      id="about"
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Main Mockup Layout: Worker Graphic & Text Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Worker Graphic */}
          <div className="lg:col-span-6 flex justify-center items-center order-2 lg:order-1">
            <div className="relative w-full max-w-[650px] lg:max-w-none h-[400px] sm:h-[480px] lg:h-[560px] xl:h-[620px] lg:scale-110 xl:scale-115 transform-gpu transition-transform">
              <Image
                src="/imgs/about-worker.png"
                alt={locale === "en" ? "Kafaa Recruitment Company - Qualified & Trusted Domestic Labor" : "شركة كفاءة للاستقدام - كوادر مؤهلة وموثوقة"}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain object-center"
              />
            </div>
          </div>

          {/* Text Content */}
          <div className="lg:col-span-6 space-y-6 order-1 lg:order-2">
            {/* Title & Official Licensing Paragraph */}
            <div>
              <span className="text-xs font-bold text-[#288596] bg-[#f0f8f9] px-3.5 py-1 rounded-full border border-[#288596]/15 mb-3 inline-block font-mono">
                {t.home.about.badge}
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0a2c3d] tracking-tight">
                {locale === "en" ? "About Kafaa" : "من نحن"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-4 text-justify">
                {t.home.about.desc1}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5 text-justify">
                {t.home.about.desc2}
              </p>
            </div>

            {/* Vision & Mission Highlight Blocks */}
            <div className="space-y-5 pt-2">
              {/* Vision */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#e7f5f7] border border-[#288596]/30 flex items-center justify-center text-[#288596] shrink-0 shadow-2xs">
                  <Layers className="w-6 h-6 text-[#288596]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0a2c3d]">
                    {locale === "en" ? "Our Vision" : "رؤيتنا"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                    {locale === "en"
                      ? "To be the leading recruitment agency in Saudi Arabia, exceeding client expectations through unmatched service quality, transparency, and dedication."
                      : "أن نصبح مكتب رائد في مجال الاستقدام في المملكة العربية السعودية بما يتجاوز توقعات عملاؤنا من خلال تقديم أفضل الخدمات في مجالنا بالاعتماد على الشفافية والجودة والاحترافية بالعمل."}
                  </p>
                </div>
              </div>

              {/* Mission */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#e7f5f7] border border-[#288596]/30 flex items-center justify-center text-[#288596] shrink-0 shadow-2xs">
                  <Layers className="w-6 h-6 text-[#288596]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0a2c3d]">
                    {locale === "en" ? "Our Mission" : "رسالتنا"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                    {locale === "en"
                      ? "Delivering seamless, reliable recruitment solutions adhering to Ministry of Human Resources standards while safeguarding all rights through Musaned."
                      : "تقديم حلول استقدام مرنة وموثوقة تتوافق مع اشتراطات وزارة الموارد البشرية وتضمن حقوق الطرفين عبر منصة مساند الرسمية."}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/workers"
                className="px-6 py-3 rounded-xl bg-[#288596] hover:bg-[#1e6b7a] text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 hover:scale-105"
              >
                <span>{locale === "en" ? "Browse Available CVs" : "استعراض السير الذاتية المتاحة"}</span>
                <ArrowIcon className="w-4 h-4 text-white" />
              </Link>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-[#0a2c3d] hover:text-[#288596] border border-slate-200 hover:border-[#288596] text-xs font-bold transition-all shadow-2xs flex items-center gap-2"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>{locale === "en" ? "WhatsApp Consultation" : "استشارة استقدام عبر واتساب"}</span>
              </a>
            </div>
          </div>
        </div>

        {/* 4 Official Achievement Metrics in a Sleek Integrated Box */}
        <div className="mt-14 pt-10 border-t border-[#e8edf0]">
          <div className="bg-[#f8fafb] border border-[#e8edf0] rounded-2xl p-6 sm:p-8 shadow-2xs">
            <div className={`grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x ${direction === "rtl" ? "md:divide-x-reverse" : ""} divide-[#e8edf0]`}>
              
              {/* Stat 1: 1,850+ */}
              <div className="pt-3 md:pt-0">
                <div className="font-mono text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] tracking-tight">
                  1,850+
                </div>
                <p className="text-xs text-[#5c727d] font-bold mt-1.5">
                  {t.home.stats.stat1}
                </p>
              </div>

              {/* Stat 2: 98.4% */}
              <div className="pt-3 md:pt-0">
                <div className="font-mono text-2xl sm:text-3xl lg:text-4xl font-black text-[#288596] tracking-tight">
                  98.4%
                </div>
                <p className="text-xs text-[#5c727d] font-bold mt-1.5">
                  {t.home.stats.stat2}
                </p>
              </div>

              {/* Stat 3: 90 Days */}
              <div className="pt-3 md:pt-0">
                <div className="font-mono text-2xl sm:text-3xl lg:text-4xl font-black text-[#207281] tracking-tight">
                  90 <span className="text-xs font-bold font-sans text-slate-500">{locale === "en" ? "Days" : "يوماً"}</span>
                </div>
                <p className="text-xs text-[#5c727d] font-bold mt-1.5">
                  {t.home.stats.stat3}
                </p>
              </div>

              {/* Stat 4: 100% */}
              <div className="pt-3 md:pt-0">
                <div className="font-mono text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] tracking-tight">
                  100%
                </div>
                <p className="text-xs text-[#5c727d] font-bold mt-1.5">
                  {t.home.stats.stat4}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
