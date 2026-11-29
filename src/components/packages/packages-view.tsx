"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { HomeCountries } from "@/components/home-countries";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  Users,
  ArrowLeft,
  ArrowRight,
  Clock,
  Wallet,
  Phone,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { CountryFlag } from "@/components/ui/country-flag";
import { canonicalizeNationality } from "@/lib/utils/nationality";
import type { PublicPricingPackage } from "@/types/country";

interface PackagesViewProps {
  initialPackages?: PublicPricingPackage[];
}

const PACKAGES_TABLE = [
  {
    countryAr: "الفلبين",
    countryEn: "Philippines",
    flag: "🇵🇭",
    recruitmentPrice: "13,996",
    salary: "1,500",
    duration: "30 - 45 يوم",
    durationEn: "30 - 45 Days",
    professionsAr: "عاملة منزلية، مربية أطفال، طباخة",
    professionsEn: "Domestic Worker, Nanny, Cook",
    popularSkill: "اللغة الإنجليزية ورعاية الأطفال",
    popularSkillEn: "English Fluency & Child Care",
    nationalityId: "philippines",
  },
  {
    countryAr: "إندونيسيا",
    countryEn: "Indonesia",
    flag: "🇮🇩",
    recruitmentPrice: "14,500",
    salary: "1,500",
    duration: "30 - 40 يوم",
    durationEn: "30 - 40 Days",
    professionsAr: "عاملة منزلية، طباخة منزلية",
    professionsEn: "Domestic Worker, Home Cook",
    popularSkill: "الطبخ الخليجي والتنظيف الشامل",
    popularSkillEn: "GCC Cooking & Complete Cleaning",
    nationalityId: "indonesia",
  },
  {
    countryAr: "سيرلانكا",
    countryEn: "Sri Lanka",
    flag: "🇱🇰",
    recruitmentPrice: "12,996",
    salary: "1,125 - 1,500",
    duration: "30 - 45 يوم",
    durationEn: "30 - 45 Days",
    professionsAr: "عاملة منزلية، رعاية كبار سن",
    professionsEn: "Domestic Worker, Elderly Care",
    popularSkill: "الخبرة والهدوء ورعاية المسنين",
    popularSkillEn: "Experience, Calm Demeanor & Senior Care",
    nationalityId: "srilanka",
  },
  {
    countryAr: "كينيا",
    countryEn: "Kenya",
    flag: "🇰🇪",
    recruitmentPrice: "4,996",
    salary: "1,000",
    duration: "25 - 35 يوم",
    durationEn: "25 - 35 Days",
    professionsAr: "عاملة منزلية، مربية أطفال",
    professionsEn: "Domestic Worker, Nanny",
    popularSkill: "اللغة الإنجليزية والنشاط العالي",
    popularSkillEn: "English Skills & High Activity",
    nationalityId: "kenya",
  },
  {
    countryAr: "أوغندا",
    countryEn: "Uganda",
    flag: "🇺🇬",
    recruitmentPrice: "4,996",
    salary: "900 - 1,000",
    duration: "25 - 35 يوم",
    durationEn: "25 - 35 Days",
    professionsAr: "عاملة منزلية، مساعدة غسيل وتنظيف",
    professionsEn: "Domestic Worker, Laundry & Cleaning",
    popularSkill: "التكلفة الاقتصادية وسرعة الإنجاز",
    popularSkillEn: "Economic Cost & Fast Processing",
    nationalityId: "uganda",
  },
  {
    countryAr: "إثيوبيا",
    countryEn: "Ethiopia",
    flag: "🇪🇹",
    recruitmentPrice: "3,396",
    salary: "900 - 1,000",
    duration: "20 - 30 يوم",
    durationEn: "20 - 30 Days",
    professionsAr: "عاملة منزلية، أعمال التدبير المنزلي",
    professionsEn: "Domestic Worker, Housekeeping",
    popularSkill: "أقل تكلفة وأسرع مدة وصول",
    popularSkillEn: "Lowest Cost & Fastest Arrival",
    nationalityId: "ethiopia",
  },
];

export function PackagesView({ initialPackages }: PackagesViewProps = {}) {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  type PackageRow = Omit<
    Partial<PublicPricingPackage>,
    "salary" | "recruitmentPrice"
  > &
    Omit<
      Partial<(typeof PACKAGES_TABLE)[number]>,
      "salary" | "recruitmentPrice"
    > & {
      countryAr: string;
      countryEn: string;
      salary?: number | string;
      recruitmentPrice?: number | string | null;
      duration: string;
    };
  const tableData: PackageRow[] =
    initialPackages && initialPackages.length > 0
      ? (initialPackages as PackageRow[])
      : (PACKAGES_TABLE as PackageRow[]);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] dark:bg-[#061822] text-[#212529] dark:text-[#f1fdff]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Banner */}
        <section className="relative pt-28 sm:pt-32 pb-16 bg-gradient-to-b from-[#0a2c3d] via-[#103d52] to-[#207281] text-white overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#207281]/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#288596]/20 blur-3xl pointer-events-none" />

          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-1">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-white/70 mb-6">
              <Link href="/" className="hover:text-white transition-colors">
                {locale === "en" ? "Home" : "الرئيسية"}
              </Link>
              <span className="text-white/40">/</span>
              <span className="text-white font-bold">
                {locale === "en"
                  ? "Official Recruitment Packages"
                  : "باقات الاستقدام المعتمدة"}
              </span>
            </nav>

            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-teal-300 text-xs font-mono font-bold mb-4 backdrop-blur-md shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                <span>
                  {locale === "en"
                    ? "CERTIFIED RECRUITMENT PACKAGES & PRICING | MUSANED LICENSE 4027836"
                    : "باقات الاستقدام المعتمدة والأسعار الرسمية | ترخيص مساند 4027836"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {locale === "en"
                  ? "Approved Domestic Worker Packages & Pricing"
                  : "باقات ودول الاستقدام المعتمدة والأسعار الرسمية"}
              </h1>

              <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed font-medium max-w-2xl">
                {locale === "en"
                  ? "Explore all approved domestic worker packages across authorized countries with regulated pricing by Musaned, complete transparency, and a certified 90-day warranty."
                  : "استعرض باقات استقدام العمالة المنزلية من كافة الدول المعتمدة بأسعار رسمية موثقة عبر منصة مساند وبضمان شامل لمدة 90 يوماً وتوثيق حكومي 100%."}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-6 pt-6 border-t border-white/15 text-xs text-white/90">
                <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "90-Day Official Warranty"
                      : "ضمان 90 يوماً معتمد"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
                  <FileCheck2 className="w-3.5 h-3.5 text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "100% Musaned Contracts"
                      : "عقود مساند الموثقة 100%"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "Fixed Official Pricing"
                      : "أسعار رسمية سقف مساند"}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Country Packages Carousel */}
        <HomeCountries initialPackages={initialPackages} />

        {/* 3. Comprehensive Packages Comparison Table */}
        <section className="py-16 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#f0f8f9] dark:bg-teal-950/40 text-[#207281] dark:text-[#2dd4bf] text-xs font-bold border border-[#207281]/20 dark:border-teal-700/40 shadow-2xs mb-3">
              {locale === "en"
                ? "FULL PRICE & DURATION BREAKDOWN"
                : "جدول المقارنة الشامل لكافة الباقات"}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] dark:text-white">
              {locale === "en"
                ? "Compare Recruitment Packages by Country"
                : "مقارنة تفصيلية بين باقات الدول المعتمدة"}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {locale === "en"
                ? "All recruitment fees include Musaned platform processing and VAT, with zero hidden fees."
                : "جميع الأسعار شاملة الضريبة ورسوم منصة مساند الرسمية، دون أي مبالغ إضافية أو مخفية."}
            </p>
          </div>

          <div className="bg-white dark:bg-[#0b2535] rounded-3xl border border-[#e8edf0] dark:border-[#144358] shadow-sm overflow-hidden overflow-x-auto">
            <table
              className="w-full min-w-[780px] text-xs sm:text-sm text-start"
              dir={direction}
            >
              <thead>
                <tr className="bg-[#f0f8f9] dark:bg-[#071f2d] text-[#0a2c3d] dark:text-white font-black border-b border-slate-200 dark:border-[#144358]">
                  <th className="py-4 px-5 text-start">
                    {locale === "en" ? "Country" : "دولة الاستقدام"}
                  </th>
                  <th className="py-4 px-5 text-start">
                    {locale === "en" ? "Recruitment Cost" : "تكلفة الاستقدام"}
                  </th>
                  <th className="py-4 px-5 text-start">
                    {locale === "en" ? "Monthly Salary" : "الراتب الشهري"}
                  </th>
                  <th className="py-4 px-5 text-start">
                    {locale === "en" ? "Duration" : "مدة الوصول التقريبية"}
                  </th>
                  <th className="py-4 px-5 text-start">
                    {locale === "en" ? "Key Skills" : "أبرز المهارات"}
                  </th>
                  <th className="py-4 px-5 text-center">
                    {locale === "en" ? "Available CVs" : "السير الذاتية"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#144358] font-medium text-slate-700 dark:text-slate-200">
                {tableData.map((pkg, idx) => (
                  <tr
                    key={pkg.code || idx}
                    className="hover:bg-slate-50 dark:hover:bg-[#0f2f42] transition-colors"
                  >
                    <td className="py-4 px-5 font-bold text-[#0a2c3d] dark:text-white">
                      <div className="flex items-center gap-2">
                        {pkg.code ? (
                          <div className="w-7 h-5 rounded overflow-hidden border border-slate-200 dark:border-[#144358] shrink-0 flex items-center justify-center bg-slate-50 dark:bg-slate-800">
                            <CountryFlag
                              code={pkg.code}
                              format="svg"
                              emoji={pkg.flagEmoji}
                              name={
                                locale === "en" ? pkg.countryEn : pkg.countryAr
                              }
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <span className="text-xl">{pkg.flag}</span>
                        )}
                        <span>
                          {locale === "en" ? pkg.countryEn : pkg.countryAr}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className="text-xs text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-700/50 px-2 py-0.5 rounded">
                            {locale === "en" ? "Muslim" : "مسلمة"}
                          </span>
                          <span className="font-extrabold text-[#0a2c3d] dark:text-white font-mono text-xs sm:text-sm">
                            {pkg.priceMuslim ||
                              pkg.formattedPrice ||
                              pkg.recruitmentPrice}
                            <span className="text-xs text-slate-600 dark:text-slate-300 font-sans font-bold mr-1">
                              {locale === "en" ? "SAR" : "ر.س"}
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 font-medium">
                          <span className="text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
                            {locale === "en" ? "Non-Muslim" : "غير مسلمة"}
                          </span>
                          <span className="font-bold text-slate-700 dark:text-slate-200 font-mono text-xs sm:text-sm">
                            {pkg.priceNonMuslim ||
                              pkg.formattedPrice ||
                              pkg.recruitmentPrice}
                            <span className="text-xs text-slate-600 dark:text-slate-300 font-sans font-bold mr-1">
                              {locale === "en" ? "SAR" : "ر.س"}
                            </span>
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5 font-bold text-slate-800 dark:text-white">
                      {pkg.formattedSalary || pkg.salary}{" "}
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        {locale === "en" ? "SAR/mo" : "ر.س"}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full border border-transparent dark:border-slate-700">
                        <Clock className="w-3.5 h-3.5 text-[#207281] dark:text-[#2dd4bf]" />
                        <span>
                          {locale === "en"
                            ? pkg.durationEn || pkg.duration
                            : pkg.duration}
                        </span>
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-700 dark:text-slate-300 text-xs">
                      {locale === "en"
                        ? pkg.popularSkillEn || pkg.popularSkill
                        : pkg.popularSkill}
                    </td>
                    <td className="py-4 px-5 text-center">
                      <Link
                        href={`/workers?nationality=${encodeURIComponent(canonicalizeNationality(pkg.code || pkg.id || pkg.nationalityAr || pkg.countryAr))}`}
                        className="inline-flex items-center justify-center gap-1 min-h-[44px] py-2 px-3.5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white text-xs font-bold transition-all shadow-2xs"
                      >
                        <span>
                          {locale === "en" ? "View CVs" : "عرض السير"}
                        </span>
                        <ArrowIcon className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. CTA Strip */}
        <section className="py-14 bg-gradient-to-r from-[#0a2c3d] via-[#103d52] to-[#207281] text-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="max-w-2xl text-center lg:text-start">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-teal-300 text-xs font-mono font-bold mb-3 backdrop-blur-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {locale === "en"
                      ? "OFFICIAL RECRUITMENT PARTNER"
                      : "شريكك المعتمد لاستقدام آمن وموثوق"}
                  </span>
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {locale === "en"
                    ? "Ready to Choose Your Domestic Worker?"
                    : "هل ترغب في استشارة مخصصة لاختيار الباقة الأنسب لأسرتك؟"}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-white/85 leading-relaxed">
                  {locale === "en"
                    ? "Browse through hundreds of certified worker profiles, watch skill interview videos, and secure your contract via Musaned."
                    : "فريق مستشاري كفاءة للإستقدام يسعد بتقديم النصح والمقارنة بين الجنسيات حسب ميزانيتك وطبيعة أسرتك."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <a
                  href={getWhatsAppUrl(
                    locale === "en"
                      ? "Hello Kafaa Recruitment, I would like to inquire about recruitment packages."
                      : "السلام عليكم مكتب كفاءة، أود الاستفسار عن باقات الاستقدام",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white" />
                  <span>
                    {locale === "en"
                      ? "Chat on WhatsApp"
                      : "تواصل عبر الواتساب"}
                  </span>
                </a>

                <Link
                  href="/workers"
                  className="py-3 px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0a2c3d] font-black text-xs sm:text-sm transition-all flex items-center gap-2 shadow-md"
                >
                  <span>
                    {locale === "en"
                      ? "Explore Available CVs"
                      : "تصفح كتالوج السير الذاتية"}
                  </span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
