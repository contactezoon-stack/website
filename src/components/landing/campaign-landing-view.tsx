"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Phone,
  Clock,
  Sparkles,
  ChevronDown,
  Star,
  FileCheck,
  Send,
  Loader2,
  Lock,
  User,
  MapPin,
  Briefcase,
  Globe,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { BrandLogo } from "@/components/brand-logo";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { submitCampaignLeadAction } from "@/lib/actions/campaign-leads";
import {
  trackLeadConversion,
  trackContactWhatsApp,
  trackViewCandidateOrPackage,
} from "@/lib/tracking/pixel-events";
import { HomeCountries, FALLBACK_PACKAGES } from "@/components/home-countries";
import type { PublicPricingPackage } from "@/types/country";

const COUNTRY_CALLING_CODES = [
  {
    code: "+966",
    countryAr: "المملكة العربية السعودية",
    countryEn: "Saudi Arabia",
    shortNameAr: "السعودية",
    shortNameEn: "KSA",
    flag: "🇸🇦",
    placeholder: "05XXXXXXXX",
  },
  {
    code: "+971",
    countryAr: "الإمارات العربية المتحدة",
    countryEn: "UAE",
    shortNameAr: "الإمارات",
    shortNameEn: "UAE",
    flag: "🇦🇪",
    placeholder: "05XXXXXXXX",
  },
  {
    code: "+965",
    countryAr: "دولة الكويت",
    countryEn: "Kuwait",
    shortNameAr: "الكويت",
    shortNameEn: "Kuwait",
    flag: "🇰🇼",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+974",
    countryAr: "دولة قطر",
    countryEn: "Qatar",
    shortNameAr: "قطر",
    shortNameEn: "Qatar",
    flag: "🇶🇦",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+973",
    countryAr: "مملكة البحرين",
    countryEn: "Bahrain",
    shortNameAr: "البحرين",
    shortNameEn: "Bahrain",
    flag: "🇧🇭",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+968",
    countryAr: "سلطنة عُمان",
    countryEn: "Oman",
    shortNameAr: "عُمان",
    shortNameEn: "Oman",
    flag: "🇴🇲",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+20",
    countryAr: "جمهورية مصر العربية",
    countryEn: "Egypt",
    shortNameAr: "مصر",
    shortNameEn: "Egypt",
    flag: "🇪🇬",
    placeholder: "01XXXXXXXXX",
  },
  {
    code: "+962",
    countryAr: "المملكة الأردنية الهاشمية",
    countryEn: "Jordan",
    shortNameAr: "الأردن",
    shortNameEn: "Jordan",
    flag: "🇯🇴",
    placeholder: "07XXXXXXXX",
  },
];

const PROFESSIONS = [
  {
    id: "domestic_worker",
    labelAr: "عاملة منزلية",
    labelEn: "Domestic Worker",
    icon: "🧹",
  },
  {
    id: "nanny",
    labelAr: "مربية أطفال",
    labelEn: "Nanny / Childcare",
    icon: "👶",
  },
  { id: "cook", labelAr: "طباخة منزلية", labelEn: "House Cook", icon: "🍳" },
  {
    id: "elderly_care",
    labelAr: "رعاية كبار السن",
    labelEn: "Elderly Care",
    icon: "👵",
  },
];

const POPULAR_CITIES = [
  { ar: "الرياض", en: "Riyadh" },
  { ar: "جدة", en: "Jeddah" },
  { ar: "عنيزة / القصيم", en: "Unaizah / Qassim" },
  { ar: "الدمام", en: "Dammam" },
  { ar: "مكة المكرمة", en: "Makkah" },
  { ar: "المدينة المنورة", en: "Madinah" },
  { ar: "بريدة", en: "Buraidah" },
  { ar: "الخبر", en: "Khobar" },
  { ar: "أبها", en: "Abha" },
  { ar: "حائل", en: "Hail" },
  { ar: "تبوك", en: "Tabuk" },
];

const FAQS = [
  {
    qAr: "هل الاستقدام مضمون ومعتمد رسمياً من الوزارة؟",
    qEn: "Is recruitment guaranteed and officially licensed by the Ministry?",
    aAr: "نعم 100%، شركة كفاءة مرخصة ومسجلة رسمياً عبر منصة مساند برقم ترخيص 4027836 بإشراف مباشر من وزارة الموارد البشرية والتنمية الاجتماعية.",
    aEn: "Yes 100%. Kafaa is officially licensed and registered on Musaned platform under license No. 4027836 with direct supervision from the Ministry of Human Resources.",
  },
  {
    qAr: "ما هي تفاصيل الضمان الشامل لمدة 90 يوماً؟",
    qEn: "What are the details of the comprehensive 90-day guarantee?",
    aAr: "الضمان يشمل حماية نظامية كاملة واستبدال فوري أو استرجاع التكلفة في حالات (رفض العمل، الهروب، المرض وعدم اللياقة الطبية، أو الحمل).",
    aEn: "The guarantee provides full statutory protection with immediate replacement or cost refund in cases of (refusal to work, runaway, illness/medical unfitness, or pregnancy).",
  },
  {
    qAr: "كيف يتم سداد الرسوم وتوثيق العقد؟",
    qEn: "How are fees paid and contracts authenticated?",
    aAr: "يتم توثيق العقد وسداد التكاليف حصرياً وبشكل رقمي آمن 100% عبر الحساب الموحد في منصة مساند الرسمية لضمان حقوقك المالية.",
    aEn: "Contracts are documented and payments processed exclusively and securely through Musaned's unified escrow account to protect all financial rights.",
  },
  {
    qAr: "كم يستغرق وصول العاملة المنزلية؟",
    qEn: "How long does it take for the domestic worker to arrive?",
    aAr: "تتراوح المدة بحسب الجنسية بين 20 إلى 45 يوماً عمل بفضل شراكاتنا المباشرة مع نخبة وكالات الإرسال الخارجية المعتمدة.",
    aEn: "The duration ranges between 20 to 45 business days depending on the country, backed by our direct partnerships with accredited overseas agencies.",
  },
];

interface CampaignLandingViewProps {
  initialPackages?: PublicPricingPackage[];
}

export function CampaignLandingView({
  initialPackages,
}: CampaignLandingViewProps = {}) {
  const { locale, setLocale, direction } = useTranslation();
  const { getWhatsAppUrl, whatsappDisplay, contactPhone } = useSystemSettings();

  const packagesList =
    initialPackages && initialPackages.length > 0
      ? initialPackages
      : FALLBACK_PACKAGES;

  const [fullName, setFullName] = useState("");
  const [callingCode, setCallingCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [isCallingCodeOpen, setIsCallingCodeOpen] = useState(false);
  const [nationality, setNationality] = useState(
    packagesList[0]?.countryAr || "الفلبين",
  );
  const [profession, setProfession] = useState("domestic_worker");
  const [city, setCity] = useState("الرياض");
  const [notes, setNotes] = useState("");
  const [createdTrackingCode, setCreatedTrackingCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const selectedCallingCodeObj =
    COUNTRY_CALLING_CODES.find((c) => c.code === callingCode) ||
    COUNTRY_CALLING_CODES[0];

  const handleWhatsAppClick = (source: string) => {
    trackContactWhatsApp(source);
  };

  const handleCopyTrackingCode = (code: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanDigits = phone.trim().replace(/\D/g, "");
    if (!cleanDigits || cleanDigits.length < 8) {
      setErrorMessage(
        locale === "en"
          ? "Please enter a valid mobile number to confirm your offer"
          : "يرجى إدخال رقم جوال صحيح للتواصل وتوثيق العقد",
      );
      return;
    }

    const normalizedPhone = cleanDigits.startsWith("0")
      ? cleanDigits.slice(1)
      : cleanDigits;
    const fullPhone = `${callingCode}${normalizedPhone}`;

    const profObj = PROFESSIONS.find((p) => p.id === profession);
    const profLabel = profObj ? profObj.labelAr : profession;

    setIsSubmitting(true);

    try {
      const res = await submitCampaignLeadAction({
        fullName,
        phone: fullPhone,
        targetNationality: nationality,
        profession: profLabel,
        city,
        notes,
        campaignSlug: "offer",
      });

      if (!res.success) {
        setErrorMessage(
          res.error ||
            (locale === "en"
              ? "Unable to send inquiry, please try again."
              : "تعذر إرسال الطلب، يرجى المحاولة مرة أخرى."),
        );
        setIsSubmitting(false);
        return;
      }

      if (res.trackingCode) {
        setCreatedTrackingCode(res.trackingCode);
      }

      // Track lead conversion
      trackLeadConversion({
        name: fullName,
        phone: fullPhone,
        nationality,
        profession: profLabel,
        source: "campaign_landing_page",
      });

      setSubmittedSuccess(true);
      setIsSubmitting(false);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (locale === "en"
            ? "An unexpected error occurred. Please contact us via WhatsApp."
            : "حدث خطأ غير متوقع، يرجى التواصل عبر الواتساب."),
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f8fafb] text-[#061f2b] font-sans antialiased selection:bg-[#207281]/30 selection:text-[#061f2b] pb-24 sm:pb-0"
      dir={direction}
    >
      {/* 1. Header (Clean, Focused, High Trust) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group select-none">
            <BrandLogo isScrolled={true} isDark={false} />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:border-[#207281] hover:text-[#207281] transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#207281]" />
              <span>{locale === "ar" ? "English" : "العربية"}</span>
            </button>

            {/* Live WhatsApp Button */}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleWhatsAppClick("header_whatsapp")}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-md hover:scale-105 active:scale-95 transition-all group"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
              </span>
              <WhatsAppIcon className="w-4 h-4 fill-current" />
              <span className="hidden xs:inline font-mono">
                {whatsappDisplay}
              </span>
              <span className="xs:hidden">
                {locale === "en" ? "Chat" : "واتساب"}
              </span>
            </a>

            {/* Direct Phone Call Button */}
            <a
              href={`tel:${contactPhone.replace(/\s+/g, "")}`}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition-all active:scale-95"
            >
              <Phone className="w-4 h-4 text-[#207281]" />
              <span>{locale === "en" ? "Direct Call" : "اتصال مباشر"}</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. Main Hero + Lead Form Grid */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061f2b] via-[#092b3a] to-[#103d52] text-white pt-10 sm:pt-14 pb-16 sm:pb-20">
        {/* Ambient Decorative Glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#207281]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#207281]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className=" gap-8 items-center">
            {/* Copy & Trust Pillars (7 Cols) */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-start">
              {/* High-Converting Main Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight drop-shadow-md">
                {locale === "en" ? (
                  <>
                    Recruit Your Qualified Domestic Worker with Full{" "}
                    <span className="text-teal-300">90-Day Guarantee</span> &
                    Documented Digital Procedures
                  </>
                ) : (
                  <>
                    استقدم عاملتك المنزلية المؤهلة بضمان شامل{" "}
                    <span className="text-teal-300">90 يوماً</span> وإجراءات
                    رقمية موثقة
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-200 font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {locale === "en"
                  ? "Choose from elite certified CVs (Philippines, Indonesia, Kenya, Uganda, Ethiopia, Sri Lanka) with thorough medical screening, specialized training, and 100% digital contract protection via Musaned."
                  : "اختر من بين نخبة السير الذاتية المعتمدة (الفلبين، إندونيسيا، كينيا، أوغندا، إثيوبيا، سريلانكا) مع فحص طبي وتدريب متقدم وتوثيق عقد إلكتروني 100% عبر منصة مساند."}
              </p>

              {/* 4 Trust Feature Badges */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#207281]/30 flex items-center justify-center text-teal-300 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      {locale === "en" ? "90-Day Guarantee" : "ضمان 90 يوماً"}
                    </h4>
                    <p className="text-[11px] text-white/70">
                      {locale === "en"
                        ? "Replacement or refund"
                        : "استبدال أو استرجاع نظامي"}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#207281]/30 flex items-center justify-center text-teal-300 shrink-0">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      {locale === "en" ? "100% Musaned" : "عقود مساند 100%"}
                    </h4>
                    <p className="text-[11px] text-white/70">
                      {locale === "en"
                        ? "Official legal protection"
                        : "توثيق رسمي وحماية لحقوقك"}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      {locale === "en" ? "Medical Clearance" : "فحص وتأهيل طبي"}
                    </h4>
                    <p className="text-[11px] text-white/70">
                      {locale === "en"
                        ? "Wafid health screening"
                        : "كشف سريري وتدريب منزلي"}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      {locale === "en" ? "Fast Arrival" : "سرعة في الوصول"}
                    </h4>
                    <p className="text-[11px] text-white/70">
                      {locale === "en"
                        ? "Daily flight follow-up"
                        : "متابعة يومية حتى المطار"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Available Packages / Nationalities Showcase (Bilingual Component) */}
      <HomeCountries initialPackages={initialPackages} />

      {/* 4. Social Proof & Statistics Bar */}
      <section className="bg-slate-900 text-white py-12 border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-teal-400 font-mono">
                +1000
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                {locale === "en"
                  ? "Verified Contracts"
                  : "عقد استقدام موثق بنجاح"}
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-teal-400 font-mono">
                {locale === "en" ? "90 Days" : "90 يوماً"}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                {locale === "en"
                  ? "Official Guarantee & Replacement"
                  : "ضمان شامل معتمد واستبدال"}
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-amber-400 font-mono">
                98.7%
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                {locale === "en"
                  ? "Arrival Schedule Commitment"
                  : "نسبة الالتزام بمدد الوصول"}
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-white font-mono flex items-center justify-center gap-1">
                <span>4.4</span>
                <Star className="w-5 h-5 text-amber-400 fill-amber-400 inline" />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                {locale === "en"
                  ? "Musaned Client Satisfaction"
                  : "تقييم رضا العملاء على مساند"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQs Section */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            {locale === "en"
              ? "Frequently Asked Questions"
              : "الأسئلة الأكثر شيوعاً"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            {locale === "en"
              ? "Everything you need to know about warranty, Musaned contracts, and approved payment methods."
              : "كل ما تود معرفته عن الضمان وعقود مساند وإجراءات الدفع المعتمدة."}
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-4 sm:p-5 text-start font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <span>{locale === "en" ? faq.qEn : faq.qAr}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                    openFaq === idx ? "rotate-180 text-[#207281]" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {locale === "en" ? faq.aEn : faq.aAr}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6. Footer (Minimal, Safe, Trust Signals) */}
      <footer className="bg-white border-t border-slate-200 py-8 text-center text-xs text-slate-500 space-y-2">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            {locale === "en"
              ? "© 2026 Kafaa Recruitment Company - Musaned License No. 4027836. All rights reserved."
              : "© 2026 شركة كفاءة للإستقدام - ترخيص منصة مساند رقم 4027836. جميع الحقوق محفوظة."}
          </p>
          <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
            <Link href="/" className="hover:text-[#207281]">
              {locale === "en" ? "Main Website" : "الموقع الرئيسي"}
            </Link>
            <Link href="/procedures" className="hover:text-[#207281]">
              {locale === "en" ? "Musaned Procedures" : "إجراءات مساند"}
            </Link>
            <Link href="/contact" className="hover:text-[#207281]">
              {locale === "en" ? "Contact Us" : "تواصل معنا"}
            </Link>
          </div>
        </div>
      </footer>

      {/* 7. Sticky Mobile Floating Conversion Bar (Bottom on Mobile) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-50 p-3 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-10px_25px_rgba(0,0,0,0.08)] flex items-center gap-2.5">
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => handleWhatsAppClick("sticky_mobile_whatsapp")}
          className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          <WhatsAppIcon className="w-4 h-4 fill-current" />
          <span>
            {locale === "en" ? "Instant WhatsApp" : "محادثة واتساب فورية"}
          </span>
        </a>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById("lead-form-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
          className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#207281] to-[#2ba0b5] text-white font-black text-xs shadow-md active:scale-95 transition-all cursor-pointer"
        >
          <span>{locale === "en" ? "Claim Offer ⚡" : "احجز عرضك ⚡"}</span>
        </button>
      </div>
    </div>
  );
}
