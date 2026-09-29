"use client";

import React from "react";
import { 
  FileSearch, 
  FileCheck2, 
  Stethoscope, 
  PlaneTakeoff, 
  ArrowLeft,
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/i18n/context";

const STEPS = [
  {
    step: "01",
    titleAr: "اختيار السيرة الذاتية",
    titleEn: "Worker Selection & Interview Video",
    descAr: "تصفح كتالوج السير المعتمدة، واستعراض المقابلة المصورة (فيديو)، ومطابقة المهارات مع متطلبات أسرتك.",
    descEn: "Browse verified worker CVs, watch practical interview videos, and match skills to your household needs.",
    icon: FileSearch,
    badgeAr: "اختيار دقيق",
    badgeEn: "Accurate Selection",
  },
  {
    step: "02",
    titleAr: "توثيق العقد عبر مساند",
    titleEn: "Official Musaned Contract",
    descAr: "إصدار العقد الرسمي الإلكتروني ودفع الرسوم عبر منصة مساند الحكومية المعتمدة لضمان حقوق الطرفين 100%.",
    descEn: "Issue official electronic contract and secure fee payment via the government Musaned platform.",
    icon: FileCheck2,
    badgeAr: "حماية حكومية",
    badgeEn: "Government Protection",
  },
  {
    step: "03",
    titleAr: "الفحص الطبي والتأشيرة",
    titleEn: "Wafid Medical & Visa Clearance",
    descAr: "إجراء الفحص الطبي المعتمد (Wafid) وإنهاء تصريح السفر من السفارة السعودية وإصدار التأشيرة الرسمية.",
    descEn: "Certified GCC Wafid medical examinations and swift work visa issuance through the Saudi Embassy.",
    icon: Stethoscope,
    badgeAr: "فحص معتمد",
    badgeEn: "Certified Screening",
  },
  {
    step: "04",
    titleAr: "حجز الطيران والاستقبال",
    titleEn: "Flight Booking & Airport Handover",
    descAr: "تأكيد رحلة الطيران، وإشعار صاحب العمل بموعد الوصول، واستقبال العاملة وتسليمها رسمياً مع بدء ضمان الـ 90 يوماً.",
    descEn: "Flight confirmation, airport reception, and official doorstep handover with active 90-day warranty.",
    icon: PlaneTakeoff,
    badgeAr: "تسليم موثق",
    badgeEn: "Verified Delivery",
  },
];

export function HomeSteps() {
  const { t, locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section className="py-20 bg-white border-b border-[#e8edf0]" id="steps" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-xs font-mono font-bold mb-3 border border-[#288596]/20">
            <CheckCircle2 className="w-4 h-4 text-[#288596]" />
            <span>{t.home.steps.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
            {t.home.steps.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5c727d] mt-3 leading-relaxed max-w-xl mx-auto">
            {t.home.steps.subtitle}
          </p>
        </div>

        {/* Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((s, idx) => {
            const IconComponent = s.icon;
            const title = locale === "en" ? s.titleEn : s.titleAr;
            const desc = locale === "en" ? s.descEn : s.descAr;
            const badge = locale === "en" ? s.badgeEn : s.badgeAr;

            return (
              <div
                key={idx}
                className="group bg-white hover:bg-[#fbfcfc] border border-[#e8edf0] hover:border-[#288596] rounded-2xl p-6 relative flex flex-col justify-between transition-all duration-300 hover:shadow-[0_8px_30px_rgba(40,133,150,0.08)] hover:-translate-y-1"
              >
                <div>
                  {/* Step Number & Badge */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono text-4xl font-black text-[#288596]/25 group-hover:text-[#288596] transition-colors">
                      {s.step}
                    </span>
                    <span className="px-2.5 py-1 bg-[#f0f8f9] border border-[#288596]/15 text-[11px] font-bold text-[#288596] rounded-full">
                      {badge}
                    </span>
                  </div>

                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-[#f0f8f9] flex items-center justify-center text-[#288596] mb-5 border border-[#288596]/20">
                    <IconComponent className="w-6 h-6" />
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-extrabold text-lg text-[#0a2c3d] mb-2 leading-tight">
                    {title}
                  </h3>
                  <p className="text-xs text-[#5c727d] leading-relaxed font-medium">
                    {desc}
                  </p>
                </div>

                <div className="mt-6 pt-3.5 border-t border-[#f0f4f5] flex items-center gap-2 text-xs text-[#288596] font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{locale === "en" ? "Supervised Milestone" : "مرحلة خاضعة للإشراف المباشر"}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Callout */}
        <div className="mt-12 text-center">
          <Link
            href="/track"
            className="inline-flex items-center gap-2.5 bg-[#f0f8f9] hover:bg-[#e2f1f3] text-[#0a2c3d] px-6 py-3 rounded-xl border border-[#288596]/25 text-xs font-bold transition-all shadow-2xs"
          >
            <span>
              {locale === "en"
                ? "Already have an ongoing application? Track your order progress now by Visa or Musaned"
                : "لديك طلب استقدام جاري بالفعل؟ تتبع مسار طلبك الآن برقم التأشيرة أو مساند"}
            </span>
            <ArrowIcon className="w-4 h-4 text-[#288596]" />
          </Link>
        </div>

      </div>
    </section>
  );
}
