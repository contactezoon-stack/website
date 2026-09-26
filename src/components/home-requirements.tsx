"use client";

import React from "react";
import Image from "next/image";
import { FileText, CreditCard, UserCheck, ShieldCheck } from "lucide-react";
import { useTranslation } from "@/i18n/context";

const REQUIREMENTS = [
  {
    step: "01",
    titleAr: "وجود هوية وطنية أو إقامة سارية ومربوطة بحساب «أبشر»",
    titleEn: "Valid Saudi National ID or Iqama linked to active Absher account",
    descAr: "لضمان التحقق من أهلية صاحب العمل وإتمام الربط الإلكتروني المباشر مع منصة مساند.",
    descEn: "To verify employer eligibility and establish direct digital linking with the official Musaned platform.",
    icon: UserCheck,
  },
  {
    step: "02",
    titleAr: "سداد مبلغ 2,000 ريال قيمة التأشيرة عبر المدفوعات الحكومية «سداد»",
    titleEn: "Payment of SAR 2,000 visa fee via SADAD government payment system",
    descAr: "من خلال الحساب البنكي لصاحب العمل تحت بند المدفوعات الحكومية - استقدام العمالة المنزلية.",
    descEn: "Through your online banking under Government Payments - Domestic Worker Recruitment Visa.",
    icon: CreditCard,
  },
  {
    step: "03",
    titleAr: "إرفاق شهادة تعريف بالراتب أو كشف حساب بنكي حديث",
    titleEn: "Salary certificate or recent bank statement",
    descAr: "لإثبات القدرة المالية للمستقدم وفق اشتراطات وضوابط وزارة الموارد البشرية والتنمية الاجتماعية.",
    descEn: "To verify financial solvency adhering to Ministry of Human Resources regulations.",
    icon: FileText,
  },
];

export function HomeRequirements() {
  const { t, locale, direction } = useTranslation();

  return (
    <section className="py-20 bg-white border-b border-[#e8edf0]" id="requirements" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Column: Requirements Checklist (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-xs font-mono font-bold mb-2 border border-[#288596]/20">
                {t.home.requirements.badge}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
                {t.home.requirements.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5c727d] mt-2">
                {t.home.requirements.subtitle}
              </p>
            </div>

            <div className="space-y-4">
              {REQUIREMENTS.map((req, idx) => {
                const Icon = req.icon;
                const title = locale === "en" ? req.titleEn : req.titleAr;
                const desc = locale === "en" ? req.descEn : req.descAr;

                return (
                  <div
                    key={idx}
                    className="bg-[#fbfcfc] hover:bg-[#f0f8f9]/50 border border-[#e8edf0] hover:border-[#288596]/50 rounded-2xl p-5 flex items-start gap-4 transition-all duration-300 shadow-2xs group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white border border-[#e8edf0] group-hover:border-[#288596] flex items-center justify-center text-[#288596] shrink-0 shadow-2xs">
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base text-[#0a2c3d] leading-snug">
                          {title}
                        </h3>
                        <span className="font-mono text-2xl font-black text-[#288596]/30 group-hover:text-[#288596] transition-colors shrink-0">
                          {req.step}
                        </span>
                      </div>
                      <p className="text-xs text-[#5c727d] leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column: Image with Floating Card (5 cols) */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/5] w-full max-w-[420px] mx-auto rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-white group">
              <Image
                src="/imgs/campaign-hd-9.jpeg"
                alt={locale === "en" ? "Official recruitment requirements & guidelines" : "كفاءة - اشتراطات ومتطلبات الاستقدام الرسمية"}
                fill
                unoptimized
                className="object-cover object-center group-hover:scale-102 transition-transform duration-500 [image-rendering:-webkit-optimize-contrast]"
                sizes="(max-width: 768px) 100vw, 420px"
              />
            </div>

            {/* Floating Luxury Badge */}
            <div className={`absolute -bottom-6 ${direction === "rtl" ? "-right-6 sm:right-6" : "-left-6 sm:left-6"} bg-white p-5 rounded-2xl shadow-xl border border-[#e8edf0] max-w-xs space-y-1.5`}>
              <div className="flex items-center gap-2 text-[#288596] font-bold text-xs">
                <ShieldCheck className="w-5 h-5 text-[#288596]" />
                <span>{locale === "en" ? "Seamless Digital Procedures" : "إجراءات إلكترونية ميسرة"}</span>
              </div>
              <p className="text-[11px] text-[#5c727d] leading-relaxed font-medium">
                {locale === "en"
                  ? "Kafaa's consultants guide you step-by-step to issue your visa and prepare all necessary documentation."
                  : "فريق مكتب كفاءة جاهز لمعاونتكم خطوة بخطوة في استخراج التأشيرة وتجهيز كافة المستندات المطلوبة."}
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
