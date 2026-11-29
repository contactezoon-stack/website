"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import {
  ShieldCheck,
  Award,
  Layers,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  FileCheck2,
  Building2,
  HeartHandshake,
  CheckCircle2,
  Clock,
  Plane,
  Stethoscope,
  Users,
  Target,
  Compass,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";

export function AboutView() {
  const { t, locale, direction } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const ADVANTAGES = [
    {
      icon: ShieldCheck,
      color: "#207281",
      accentBg: "bg-[#207281]/10 text-[#207281]",
      titleAr: "عقود مساند الموثقة 100%",
      titleEn: "100% Musaned Verified Contracts",
      descAr:
        "جميع عقودنا نظامية وموثقة إلكترونياً عبر منصة مساند بإشراف مباشر من وزارة الموارد البشرية لضمان حقوق كافة الأطراف.",
      descEn:
        "All agreements are officially registered via Musaned under direct Ministry governance to secure rights for both employer and worker.",
    },
    {
      icon: Stethoscope,
      color: "#2ba0b5",
      accentBg: "bg-[#2ba0b5]/10 text-[#2ba0b5]",
      titleAr: "فحص طبي وتأهيلي دقيق",
      titleEn: "Strict Medical & Skill Vetting",
      descAr:
        "انتقاء دقيق للكوادر المفحوصة طبياً عبر مراكز Wafid المعتمدة دولياً، مع مطابقة الكفاءة والخبرة السابقة بدقة.",
      descEn:
        "Rigorous candidate screening through certified GCC Wafid medical centers and prior experience evaluations.",
    },
    {
      icon: Award,
      color: "#207281",
      accentBg: "bg-[#207281]/15 text-[#207281]",
      titleAr: "ضمان نظامي شامل 90 يوماً",
      titleEn: "Official 90-Day Full Warranty",
      descAr:
        "ضمان استبدال أو استرداد رسمي معتمد من أول يوم لوصول العاملة، لراحة بال تامة وأمان تعاقدي مطلق.",
      descEn:
        "Full replacement or refund warranty from arrival day, adhering strictly to Ministry regulatory standards.",
    },
    {
      icon: Plane,
      color: "#0a2c3d",
      accentBg: "bg-[#0a2c3d]/10 text-[#0a2c3d]",
      titleAr: "استقبال من المطار ونقل آمن",
      titleEn: "Airport Reception & Safe Transit",
      descAr:
        "فريقنا الميداني يتولى استقبال العاملة فور هبوطها بالمطار وإنهاء إجراءات الدخول ونقلها بأمان حتى باب العميل.",
      descEn:
        "Our team welcomes the worker directly upon airport arrival, finishes entry formalities, and provides doorstep transit.",
    },
    {
      icon: Users,
      color: "#207281",
      accentBg: "bg-[#207281]/10 text-[#207281]",
      titleAr: "مستشار استقدام خاص بطلبك",
      titleEn: "Dedicated Recruitment Consultant",
      descAr:
        "متابعة شخصية مستمرة وتحديثات منتظمة من مستشارك الخاص عبر الواتساب من لحظة التقديم حتى الاستلام.",
      descEn:
        "Continuous personal support with regular WhatsApp updates on your application progress until safe handover.",
    },
    {
      icon: Clock,
      color: "#f59e0b",
      accentBg: "bg-amber-50 text-amber-600",
      titleAr: "سرعة إنجاز قياسية",
      titleEn: "Record Turnaround Times",
      descAr:
        "شراكات موثوقة مع أفضل وكالات الإرسال الدولية تضمن سرعة إنهاء التأشيرة وحجز تذاكر الطيران بدون تأخير.",
      descEn:
        "Direct partnerships with premier sending agencies abroad ensuring swift visa issuance and flight bookings.",
    },
  ];

  const PILLARS = [
    {
      icon: Compass,
      tagAr: "رؤيتنا المستقبلية",
      tagEn: "Our Vision",
      titleAr: "الريادة الأولى في استقدام العمالة بالمملكة",
      titleEn: "Leading Domestic Recruitment in KSA",
      descAr:
        "أن نكون الخيار الأكثر أماناً وموثوقية للأسر السعودية عبر تقديم خدمات رقمية وميدانية متكاملة ترتقي بجودة الحياة المنزلية وتضمن استقرار الأسرة.",
      descEn:
        "To be the premier, most trusted recruitment partner for Saudi families by delivering digital, compliant services that elevate domestic comfort.",
    },
    {
      icon: Target,
      tagAr: "رسالتنا",
      tagEn: "Our Mission",
      titleAr: "استقدام موثوق يحفظ الحقوق بأعلى معايير الجودة",
      titleEn: "Reliable Sourcing Securing Mutual Rights",
      descAr:
        "توفير كوادر بشرية مدربة ومؤهلة مهنياً وسلوكياً وفق اشتراطات واحتياجات كل أسرة، مع الالتزام التام بالشفافية والأنظمة الحكومية الرسمية.",
      descEn:
        "Providing skilled, professionally vetted domestic talents tailored to each home, while upholding absolute transparency and regulatory compliance.",
    },
    {
      icon: Sparkles,
      tagAr: "قيمنا الجوهرية",
      tagEn: "Our Values",
      titleAr: "النزاهة، السرعة، ورعاية العميل المستمرة",
      titleEn: "Integrity, Speed, & Continuous Care",
      descAr:
        "الصدق في كافة التفاصيل، المتابعة بعد الوصول، الالتزام بالوعد الزمني، وتقديم تجربة استقدام سهلة ومريحة تغني العميل عن أي عناء.",
      descEn:
        "Uncompromising honesty, attentive post-arrival support, adherence to timelines, and delivering a hassle-free client journey.",
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-[#207281]/20 selection:text-[#207281]"
      dir={direction}
    >
      {/* 1. Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* 2. Majestic Hero Header */}
        <section className="bg-gradient-to-b from-[#071f2b] via-[#0a2c3d] to-[#164e63] text-white pt-28 sm:pt-36 pb-16 sm:pb-24 relative overflow-hidden">
          {/* Subtle Glowing Radial Mesh */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#207281]/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#207281]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:28px_28px] opacity-35 pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Breadcrumb Chip */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-white/90 text-xs font-mono mb-5 backdrop-blur-md border border-white/15 shadow-inner">
              <Link href="/" className="hover:text-teal-300 transition-colors">
                {t.nav.home}
              </Link>
              <span className="text-white/40">/</span>
              <span className="text-teal-300 font-bold">{t.nav.about}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto">
              {locale === "en" ? (
                <>
                  Pioneering Recruitment with{" "}
                  <span className="text-teal-300">Trust & Excellence</span>
                </>
              ) : (
                <>
                  ريادة وموثوقية في استقدام{" "}
                  <span className="text-teal-300">العمالة المنزلية</span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-2xl mx-auto text-sm sm:text-base text-white/85 leading-relaxed font-medium">
              {locale === "en"
                ? "Officially licensed by the Ministry of Human Resources (License #4027836). We bridge Saudi households with certified domestic talents under 100% Musaned regulatory protection."
                : "صرح سعودي مرخص رسمياً من وزارة الموارد البشرية والتنمية الاجتماعية برقم ترخيص 4027836. نربط الأسرة السعودية بكفاءات مؤهلة بعقود مساند الموثقة وضمان رسمي 90 يوماً."}
            </p>

            {/* Official Accreditation Badges */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 border border-white/20 backdrop-blur-md text-white shadow-xs">
                <ShieldCheck className="w-4 h-4 text-teal-300" />
                <span>{t.common.musanedLicense} 4027836</span>
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 border border-white/20 backdrop-blur-md text-white shadow-xs">
                <Building2 className="w-4 h-4 text-teal-300" />
                <span>
                  {locale === "en"
                    ? "Headquarters: Unaizah, Al-Qassim"
                    : "المقر الرئيسي: عنيزة، منطقة القصيم"}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 border border-white/20 backdrop-blur-md text-white shadow-xs">
                <FileCheck2 className="w-4 h-4 text-teal-300" />
                <span>
                  {locale === "en"
                    ? "100% Musaned Electronic Contracts"
                    : "عقود مساند الإلكترونية 100%"}
                </span>
              </span>
            </div>

            {/* 4 Stat Counters in Hero */}
            <div className="mt-14 max-w-5xl mx-auto">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl">
                <div
                  className={`grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x ${direction === "rtl" ? "md:divide-x-reverse" : ""} divide-white/15`}
                >
                  <div className="pt-2 md:pt-0">
                    <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                      1,850+
                    </div>
                    <p className="text-xs text-white/80 font-bold mt-2">
                      {t.home.stats.stat1}
                    </p>
                  </div>

                  <div className="pt-2 md:pt-0">
                    <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-teal-300 tracking-tight">
                      98.4%
                    </div>
                    <p className="text-xs text-white/80 font-bold mt-2">
                      {t.home.stats.stat2}
                    </p>
                  </div>

                  <div className="pt-2 md:pt-0">
                    <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-[#2bd0d9] tracking-tight">
                      90{" "}
                      <span className="text-xs font-bold font-sans text-white/70">
                        {locale === "en" ? "Days" : "يوماً"}
                      </span>
                    </div>
                    <p className="text-xs text-white/80 font-bold mt-2">
                      {t.home.stats.stat3}
                    </p>
                  </div>

                  <div className="pt-2 md:pt-0">
                    <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                      100%
                    </div>
                    <p className="text-xs text-white/80 font-bold mt-2">
                      {t.home.stats.stat4}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Company Identity & Rich Narrative */}
        <section className="py-16 sm:py-24 bg-white border-b border-[#e8edf0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Left Column: Visual Identity & Trust Card Composition */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[460px] bg-gradient-to-br from-[#0a2c3d] via-[#103d52] to-[#207281] rounded-3xl p-8 sm:p-10 text-white shadow-2xl overflow-hidden border border-slate-100">
                  <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#207281]/25 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-[#207281]/40 rounded-full blur-2xl pointer-events-none" />

                  {/* Logo Container */}
                  <div className="relative z-10 flex items-center justify-between pb-6 border-b border-white/15">
                    <div>
                      <h4 className="font-extrabold text-xl sm:text-2xl text-white">
                        {t.common.brandName}
                      </h4>
                      <p className="text-xs font-mono text-teal-300 uppercase tracking-wider font-bold mt-0.5">
                        {t.common.brandSubtitle}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center">
                      <ShieldCheck className="w-6 h-6 text-teal-300" />
                    </div>
                  </div>

                  {/* Key Accreditation Rows */}
                  <div className="relative z-10 space-y-4 py-6 border-b border-white/15 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">
                        {locale === "en"
                          ? "Ministry License"
                          : "ترخيص وزارة الموارد"}
                      </span>
                      <span className="font-mono font-bold text-white bg-white/15 px-2.5 py-1 rounded-md">
                        4027836
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-white/70">
                        {locale === "en" ? "Musaned Platform" : "منصة مساند"}
                      </span>
                      <span className="font-bold text-teal-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {locale === "en"
                            ? "Officially Certified"
                            : "معتمد وموثق 100%"}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-white/70">
                        {locale === "en"
                          ? "Commercial Register"
                          : "السجل التجاري"}
                      </span>
                      <span className="font-mono font-bold text-white">
                        1131317540
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-white/70">
                        {locale === "en"
                          ? "Official Guarantee"
                          : "الضمان النظامي"}
                      </span>
                      <span className="font-bold text-white">
                        {locale === "en"
                          ? "90-Day Full Protection"
                          : "90 يوماً استبدال أو استرداد"}
                      </span>
                    </div>
                  </div>

                  {/* Trust Quote */}
                  <div className="relative z-10 pt-6">
                    <p className="text-xs text-white/85 leading-relaxed italic">
                      &ldquo;
                      {locale === "en"
                        ? "We do not merely recruit; we curate a reliable and seamless partnership to bring harmony and assistance into your household."
                        : "لا نقتصر على إنهاء إجراءات الاستقدام، بل نبني علاقة ثقة مستمرة ونحرص على توفير الكادر الأنسب لخصوصية واستقرار منزلك."}
                      &rdquo;
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Detailed Narrative */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <span className="text-xs font-bold text-[#207281] bg-[#f0f8f9] px-4 py-1.5 rounded-full border border-[#207281]/20 mb-3 inline-block font-mono tracking-wide">
                    {locale === "en"
                      ? "ABOUT KAFAA RECRUITMENT"
                      : "من نحن ونهج عملنا"}
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight leading-tight">
                    {locale === "en"
                      ? "A Saudi Institution Committed to Redefining the Domestic Recruitment Standard"
                      : "صرح سعودي رائد يلتزم بالارتقاء بمعايير استقدام العمالة المنزلية"}
                  </h2>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-justify">
                  {t.home.about.desc1}
                </p>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-justify">
                  {t.home.about.desc2}
                </p>

                {/* 3 Pillar Features */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-[#f8fafb] border border-slate-200/80">
                    <div className="w-8 h-8 rounded-lg bg-[#207281]/10 text-[#207281] flex items-center justify-center mb-2">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-xs sm:text-sm text-[#0a2c3d]">
                      {locale === "en"
                        ? "100% Musaned Legal Protection"
                        : "حماية قانونية كاملة عبر مساند"}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {locale === "en"
                        ? "Direct digital contracts under the supervision of the Ministry of Human Resources."
                        : "عقود إلكترونية موثقة تحفظ حقوق صاحب العمل والعاملة بدون أي ثغرات."}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#f8fafb] border border-slate-200/80">
                    <div className="w-8 h-8 rounded-lg bg-[#207281]/15 text-[#207281] flex items-center justify-center mb-2">
                      <Award className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-xs sm:text-sm text-[#0a2c3d]">
                      {locale === "en"
                        ? "Comprehensive 90-Day Warranty"
                        : "ضمان نظامي مستمر لمدة 90 يوماً"}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {locale === "en"
                        ? "Instant replacement or refund options compliant with official bylaws."
                        : "استبدال رسمي معتمد أو استرداد فوري في حال عدم التوفيق أو الامتناع."}
                    </p>
                  </div>
                </div>

                {/* Action CTAs */}
                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href="/workers"
                    className="px-7 py-3.5 rounded-xl bg-[#207281] hover:bg-[#165662] text-white text-xs sm:text-sm font-bold transition-all shadow-md flex items-center gap-2 hover:scale-105 active:scale-95"
                  >
                    <span>
                      {locale === "en"
                        ? "Browse Available CVs"
                        : "استعراض السير الذاتية المتاحة"}
                    </span>
                    <ArrowIcon className="w-4 h-4 text-white" />
                  </Link>

                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#0a2c3d] hover:text-[#207281] border border-slate-200 text-xs sm:text-sm font-bold transition-all shadow-2xs flex items-center gap-2"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    <span>
                      {locale === "en"
                        ? "Instant WhatsApp Consultation"
                        : "استشارة فورية عبر واتساب"}
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Strategic Vision, Mission & Core Values Grid */}
        <section className="py-16 sm:py-20 bg-[#f8fafb] border-b border-[#e8edf0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold text-[#207281] bg-white px-4 py-1.5 rounded-full border border-[#207281]/20 mb-2 inline-block font-mono">
                {locale === "en"
                  ? "STRATEGIC FOUNDATIONS"
                  : "الركائز الاستراتيجية"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a2c3d] tracking-tight">
                {locale === "en"
                  ? "Vision, Mission & Core Values"
                  : "الرؤية والرسالة والقيم الجوهرية"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200/80 hover:border-[#207281] rounded-3xl p-7 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-13 h-13 rounded-2xl bg-[#f0f8f9] text-[#207281] flex items-center justify-center mb-5 group-hover:bg-[#207281] group-hover:text-white transition-all duration-300 shadow-2xs">
                        <Icon className="w-6 h-6" />
                      </div>

                      <span className="text-[11px] font-bold text-[#207281] font-mono block mb-1">
                        {locale === "en" ? pillar.tagEn : pillar.tagAr}
                      </span>

                      <h3 className="text-lg font-bold text-[#0a2c3d] group-hover:text-[#207281] transition-colors leading-snug mb-3">
                        {locale === "en" ? pillar.titleEn : pillar.titleAr}
                      </h3>

                      <p className="text-xs text-slate-500 leading-relaxed">
                        {locale === "en" ? pillar.descEn : pillar.descAr}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. 6 Competitive Advantages: Why Kafaa? */}
        <section className="py-16 sm:py-24 bg-white border-b border-[#e8edf0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
              <span className="text-xs font-bold text-[#207281] bg-[#f0f8f9] px-4 py-1.5 rounded-full border border-[#207281]/20 mb-2 inline-block font-mono">
                {locale === "en"
                  ? "WHY CHOOSE KAFAA"
                  : "لماذا يختارنا آلاف العملاء؟"}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
                {locale === "en"
                  ? "6 Reasons That Guarantee Peace of Mind"
                  : "6 مزايا حقيقية تضمن لك راحة البال التامة"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {ADVANTAGES.map((adv, idx) => {
                const Icon = adv.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 sm:p-7 rounded-3xl bg-[#f8fafb] border border-slate-200/80 hover:border-[#207281] hover:bg-white transition-all duration-300 shadow-2xs hover:shadow-lg group"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl ${adv.accentBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <h3 className="font-bold text-base text-[#0a2c3d] group-hover:text-[#207281] transition-colors mb-2">
                      {locale === "en" ? adv.titleEn : adv.titleAr}
                    </h3>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {locale === "en" ? adv.descEn : adv.descAr}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Grand Ready to Start CTA Banner */}
        <section className="py-14 bg-[#f8fafb]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-r from-[#0a2c3d] via-[#103d52] to-[#207281] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
              <div className="space-y-2 text-center md:text-start relative z-10">
                <span className="text-xs font-mono font-bold text-teal-300 uppercase tracking-wider block">
                  {locale === "en"
                    ? "CERTIFIED DOMESTIC TALENT"
                    : "استقدام موثوق وبدون تعقيد"}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {locale === "en"
                    ? "Ready to Select the Perfect Worker for Your Family?"
                    : "جاهز لاختيار العاملة الأنسب لاحتياجات أسرتك؟"}
                </h3>
                <p className="text-xs sm:text-sm text-white/80 max-w-xl">
                  {locale === "en"
                    ? "Browse through hundreds of verified profiles with video interviews and direct online contracting via Musaned."
                    : "تصفح السير الذاتية المتاحة الآن مع مقاطع الفيديو والفحوصات الطبية، وابدأ التعاقد الرسمي في دقائق."}
                </p>
              </div>

              <div className="relative z-10 shrink-0 flex flex-wrap gap-3 justify-center">
                <Link
                  href="/workers"
                  className="px-8 py-4 rounded-2xl bg-white hover:bg-slate-100 text-[#0a2c3d] font-black text-xs sm:text-sm transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <span>
                    {locale === "en"
                      ? "Browse Available CVs"
                      : "استعراض السير الذاتية"}
                  </span>
                  <ArrowIcon className="w-4 h-4 text-[#0a2c3d]" />
                </Link>

                <Link
                  href="/contact"
                  className="px-8 py-4 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs sm:text-sm transition-all backdrop-blur-xs flex items-center gap-2"
                >
                  <span>
                    {locale === "en" ? "Contact Our Team" : "تواصل معنا مباشرة"}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. Footer & Floating Support */}
      <Footer />
      <FloatingContact />
    </div>
  );
}
