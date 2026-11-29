"use client";

import React from "react";
import Image from "next/image";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { useTranslation } from "@/i18n/context";

interface Partner {
  id: string;
  name: string;
  nameEn: string;
  role: string;
  roleEn: string;
  logo: string;
  alt: string;
  width: number;
  height: number;
}

const partners: Partner[] = [
  {
    id: "musaned",
    name: "منصة مساند",
    nameEn: "Musaned Platform",
    role: "توثيق العقود والدفع الإلكتروني",
    roleEn: "Contract Documentation & E-Payment",
    logo: "/partners/musaned.svg",
    alt: "شعار منصة مساند لخدمات استقدام العمالة المنزلية",
    width: 276,
    height: 155,
  },
  {
    id: "hrsd",
    name: "وزارة الموارد البشرية",
    nameEn: "Ministry of Human Resources",
    role: "ترخيص واعتماد نشاط الاستقدام",
    roleEn: "Recruitment Licensing & Regulation",
    logo: "/partners/hrsd.svg",
    alt: "شعار وزارة الموارد البشرية والتنمية الاجتماعية",
    width: 250,
    height: 250,
  },
  {
    id: "mofa",
    name: "وزارة الخارجية",
    nameEn: "Ministry of Foreign Affairs",
    role: "تصديق وتفويض التأشيرات",
    roleEn: "Visa Attestation & Delegation",
    logo: "/partners/mofa.svg",
    alt: "شعار وزارة الخارجية السعودية",
    width: 250,
    height: 250,
  },
  {
    id: "absher",
    name: "منصة أبشر",
    nameEn: "Absher Platform",
    role: "الربط والتوثيق الحكومي",
    roleEn: "Government Integration & Verification",
    logo: "/partners/absher.svg",
    alt: "شعار منصة أبشر للخدمات الإلكترونية",
    width: 411,
    height: 316,
  },
];

export function HomePartners() {
  const { t, locale, direction } = useTranslation();

  return (
    <section
      className="py-14 sm:py-16 bg-[#eef4f3] dark:bg-[#071a24] border-b border-[#d8e6e8] dark:border-slate-800 transition-colors duration-300"
      id="partners"
      dir={direction}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Header Label */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center gap-2 bg-white/95 dark:bg-[#0b2535] backdrop-blur-xs px-4 py-1.5 rounded-full border border-[#288596]/30 dark:border-[#144358] shadow-sm mb-2">
            <ShieldCheck className="w-5 h-5 text-[#288596] dark:text-[#2dd4bf]" />
            <span className="text-xs sm:text-base font-bold text-[#0a2c3d] dark:text-white tracking-wide">
              {locale === "en"
                ? "Supervised & Certified by Official Government Platforms"
                : "تحت إشراف وتوثيق المنصات والجهات الحكومية الرسمية"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 font-medium max-w-xl mx-auto">
            {locale === "en"
              ? "Accredited and licensed to deliver trusted domestic worker recruitment adhering to Kingdom standards"
              : "معتمدون ومرخصون لتقديم خدمات الاستقدام الموثوقة وفق أعلى المعايير الرسمية في المملكة"}
          </p>
        </div>

        {/* 4 Large Static Official Logos */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="bg-white dark:bg-[#0b2535] rounded-2xl p-5 sm:p-6 border border-[#d8e6e8] border-t-2 border-t-[#207281]/30 dark:border-[#144358] dark:border-t-[#2ba0b5] shadow-[0_4px_16px_-4px_rgba(10,44,61,0.06)] hover:shadow-lg hover:border-[#288596]/60 hover:border-t-[#207281] dark:hover:border-[#2ba0b5] transition-all duration-300 flex flex-col items-center justify-between group"
            >
              {/* Logo Container (Clean & Balanced in both modes) */}
              <div className="h-20 sm:h-24 md:h-28 w-full flex items-center justify-center p-3 bg-white/80 dark:bg-slate-100/90 rounded-xl shadow-xs border border-transparent dark:border-white/20">
                <Image
                  src={partner.logo}
                  alt={partner.alt}
                  width={partner.width}
                  height={partner.height}
                  unoptimized
                  priority
                  className="max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105 [image-rendering:-webkit-optimize-contrast]"
                />
              </div>

              {/* Title & Role */}
              <div className="mt-4 text-center w-full pt-3 border-t border-slate-100 dark:border-[#144358] flex flex-col items-center">
                <div className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#0a2c3d] dark:text-white group-hover:text-[#288596] dark:group-hover:text-[#2dd4bf] transition-colors">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#288596] dark:text-[#2dd4bf] shrink-0" />
                  <span className="truncate max-w-[180px]">
                    {locale === "en" ? partner.nameEn : partner.name}
                  </span>
                </div>
                <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-300 mt-1 font-semibold">
                  {locale === "en" ? partner.roleEn : partner.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
