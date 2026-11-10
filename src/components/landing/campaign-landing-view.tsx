"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Phone,
  MessageCircle,
  Clock,
  Sparkles,
  Users,
  Award,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Star,
  Check,
  FileCheck,
  Send,
  Loader2,
  Lock,
  User,
  MapPin,
  Briefcase,
  Globe,
  Search,
  Copy,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { submitCampaignLeadAction } from "@/lib/actions/campaign-leads";
import {
  trackLeadConversion,
  trackContactWhatsApp,
  trackViewCandidateOrPackage,
} from "@/lib/tracking/pixel-events";
import { HomeCountries, FALLBACK_PACKAGES } from "@/components/home-countries";
import type { PublicPricingPackage } from "@/types/country";

// Comprehensive Country Calling Codes (المفاتيح ومقدمات الاتصال الدولية)
const COUNTRY_CALLING_CODES = [
  {
    code: "+966",
    country: "المملكة العربية السعودية",
    shortName: "السعودية",
    flag: "🇸🇦",
    placeholder: "05XXXXXXXX",
  },
  {
    code: "+971",
    country: "الإمارات العربية المتحدة",
    shortName: "الإمارات",
    flag: "🇦🇪",
    placeholder: "05XXXXXXXX",
  },
  {
    code: "+965",
    country: "دولة الكويت",
    shortName: "الكويت",
    flag: "🇰🇼",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+974",
    country: "دولة قطر",
    shortName: "قطر",
    flag: "🇶🇦",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+973",
    country: "مملكة البحرين",
    shortName: "البحرين",
    flag: "🇧🇭",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+968",
    country: "سلطنة عُمان",
    shortName: "عُمان",
    flag: "🇴🇲",
    placeholder: "XXXXXXXX",
  },
  {
    code: "+20",
    country: "جمهورية مصر العربية",
    shortName: "مصر",
    flag: "🇪🇬",
    placeholder: "01XXXXXXXXX",
  },
  {
    code: "+962",
    country: "المملكة الأردنية الهاشمية",
    shortName: "الأردن",
    flag: "🇯🇴",
    placeholder: "07XXXXXXXX",
  },
  {
    code: "+967",
    country: "الجمهورية اليمنية",
    shortName: "اليمن",
    flag: "🇾🇪",
    placeholder: "7XXXXXXXX",
  },
  {
    code: "+964",
    country: "جمهورية العراق",
    shortName: "العراق",
    flag: "🇮🇶",
    placeholder: "07XXXXXXXXX",
  },
  {
    code: "+249",
    country: "جمهورية السودان",
    shortName: "السودان",
    flag: "🇸🇩",
    placeholder: "09XXXXXXXX",
  },
  {
    code: "+961",
    country: "الجمهورية اللبنانية",
    shortName: "لبنان",
    flag: "🇱🇧",
    placeholder: "XX XXXXXX",
  },
  {
    code: "+963",
    country: "الجمهورية العربية السورية",
    shortName: "سوريا",
    flag: "🇸🇾",
    placeholder: "09XXXXXXXX",
  },
  {
    code: "+970",
    country: "دولة فلسطين",
    shortName: "فلسطين",
    flag: "🇵🇸",
    placeholder: "05XXXXXXXX",
  },
  {
    code: "+216",
    country: "الجمهورية التونسية",
    shortName: "تونس",
    flag: "🇹🇳",
    placeholder: "XX XXX XXX",
  },
  {
    code: "+212",
    country: "المملكة المغربية",
    shortName: "المغرب",
    flag: "🇲🇦",
    placeholder: "06XXXXXXXX",
  },
  {
    code: "+213",
    country: "الجمهورية الجزائرية",
    shortName: "الجزائر",
    flag: "🇩🇿",
    placeholder: "0XXXXXXXXX",
  },
  {
    code: "+90",
    country: "الجمهورية التركية",
    shortName: "تركيا",
    flag: "🇹🇷",
    placeholder: "5XX XXX XXXX",
  },
  {
    code: "+44",
    country: "المملكة المتحدة",
    shortName: "بريطانيا",
    flag: "🇬🇧",
    placeholder: "7XXXXXXXXX",
  },
  {
    code: "+1",
    country: "الولايات المتحدة",
    shortName: "أمريكا",
    flag: "🇺🇸",
    placeholder: "XXX XXX XXXX",
  },
];

const PROFESSIONS = [
  { id: "عاملة منزلية", label: "عاملة منزلية", icon: "🧹" },
  { id: "مربية أطفال", label: "مربية أطفال", icon: "👶" },
  { id: "طباخة منزلية", label: "طباخة منزلية", icon: "🍳" },
  { id: "رعاية كبار السن", label: "رعاية كبار السن", icon: "👵" },
  { id: "سائق خاص", label: "سائق خاص", icon: "🚗" },
];

const POPULAR_CITIES = [
  "الرياض",
  "جدة",
  "عنيزة / القصيم",
  "الدمام",
  "مكة المكرمة",
  "المدينة المنورة",
  "بريدة",
  "الخبر",
  "أبها",
  "حائل",
  "تبوك",
];

const FAQS = [
  {
    q: "هل الاستقدام مضمون ومعتمد رسمياً من الوزارة؟",
    a: "نعم 100%، مكتب كفاءة مرخص ومسجل رسمياً عبر منصة مساند برقم ترخيص 4027836 بإشراف مباشر من وزارة الموارد البشرية والتنمية الاجتماعية.",
  },
  {
    q: "ما هي تفاصيل الضمان الشامل لمدة 90 يوماً؟",
    a: "الضمان يشمل حماية نظامية كاملة واستبدال فوري أو استرجاع التكلفة في حالات (رفض العمل، الهروب، المرض وعدم اللياقة الطبية، أو الحمل).",
  },
  {
    q: "كيف يتم سداد الرسوم وتوثيق العقد؟",
    a: "يتم توثيق العقد وسداد التكاليف حصرياً وبشكل رقمي آمن 100% عبر الحساب الموحد في منصة مساند الرسمية لضمان حقوقك المالية.",
  },
  {
    q: "كم يستغرق وصول العاملة المنزلية؟",
    a: "تتراوح المدة بحسب الجنسية بين 20 إلى 45 يوماً عمل بفضل شراكاتنا المباشرة مع نخبة وكالات الإرسال الخارجية المعتمدة.",
  },
];

interface CampaignLandingViewProps {
  initialPackages?: PublicPricingPackage[];
}

export function CampaignLandingView({
  initialPackages,
}: CampaignLandingViewProps = {}) {
  const packagesList =
    initialPackages && initialPackages.length > 0
      ? initialPackages
      : FALLBACK_PACKAGES;

  const [fullName, setFullName] = useState("");
  const [callingCode, setCallingCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [isCallingCodeOpen, setIsCallingCodeOpen] = useState(false);
  const [callingCodeSearch, setCallingCodeSearch] = useState("");
  const [nationality, setNationality] = useState(
    packagesList[0]?.countryAr || "الفلبين",
  );
  const [profession, setProfession] = useState("عاملة منزلية");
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

  const filteredCallingCodes = COUNTRY_CALLING_CODES.filter((c) => {
    if (!callingCodeSearch.trim()) return true;
    const q = callingCodeSearch.toLowerCase().trim();
    return (
      c.country.includes(q) || c.shortName.includes(q) || c.code.includes(q)
    );
  });

  const selectedPackage =
    packagesList.find(
      (p) => p.countryAr === nationality || p.countryEn === nationality,
    ) || packagesList[0];

  const handleSelectNationality = (countryName: string) => {
    setNationality(countryName);
    trackViewCandidateOrPackage(`Offer Package - ${countryName}`);
    const formElement = document.getElementById("lead-form-section");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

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
    if (!cleanDigits || cleanDigits.length < 7) {
      setErrorMessage("يرجى إدخال رقم جوال صحيح للتواصل وتوثيق العقد");
      return;
    }

    const normalizedPhone = cleanDigits.startsWith("0")
      ? cleanDigits.slice(1)
      : cleanDigits;
    const fullPhone = `${callingCode}${normalizedPhone}`;

    setIsSubmitting(true);

    try {
      const res = await submitCampaignLeadAction({
        fullName,
        phone: fullPhone,
        targetNationality: nationality,
        profession,
        city,
        notes,
        campaignSlug: "offer",
      });

      if (!res.success) {
        setErrorMessage(
          res.error || "تعذر إرسال الطلب، يرجى المحاولة مرة أخرى.",
        );
        setIsSubmitting(false);
        return;
      }

      if (res.trackingCode) {
        setCreatedTrackingCode(res.trackingCode);
      }

      // Fire tracking pixels lead conversion
      trackLeadConversion({
        name: fullName,
        phone: fullPhone,
        nationality,
        profession,
        source: "campaign_landing_page",
      });

      setSubmittedSuccess(true);
      setIsSubmitting(false);
    } catch (err: any) {
      setErrorMessage(
        err?.message || "حدث خطأ غير متوقع، يرجى التواصل عبر الواتساب.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f8fafb] text-[#061f2b] font-sans antialiased selection:bg-[#cca04c]/30 selection:text-[#061f2b] pb-24 sm:pb-0"
      dir="rtl"
    >
      {/* 1. Header (Clean, Focused, High Trust) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group select-none">
            <BrandLogo isScrolled={true} isDark={false} />
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Live WhatsApp Button */}
            <a
              href="https://api.whatsapp.com/send?phone=966532986666"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleWhatsAppClick("header_whatsapp")}
              className="inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-md hover:scale-105 active:scale-95 transition-all group"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
              </span>
              <MessageCircle className="w-4 h-4 fill-current" />
              <span className="hidden xs:inline font-mono">0532986666</span>
              <span className="xs:hidden">واتساب</span>
            </a>

            {/* Direct Phone Call Button */}
            <a
              href="tel:0532986666"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition-all active:scale-95"
            >
              <Phone className="w-4 h-4 text-[#207281]" />
              <span>اتصال مباشر</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. Main Hero + Lead Form Grid */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061f2b] via-[#092b3a] to-[#103d52] text-white pt-10 sm:pt-16 pb-16 sm:pb-24">
        {/* Ambient Decorative Glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#207281]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#cca04c]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div>
            {/* Right Column (Hero Copy & Trust Pillars) */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-start">
              {/* Official Musaned Accreditation Pill */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/12 border border-white/20 backdrop-blur-xl shadow-md select-none text-center">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#cca04c] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#cca04c]"></span>
                </span>
                <ShieldCheck className="w-4 h-4 text-[#ffe082]" />
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide">
                  مرخص رسمياً عبر منصة مساند برقم 4027836 • إشراف وزارة الموارد
                  البشرية
                </span>
              </div>

              {/* High-Converting Main Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight drop-shadow-md">
                استقدم عاملتك المنزلية المؤهلة بضمان شامل{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#cca04c] via-[#ffe082] to-[#cca04c]">
                  90 يوماً
                </span>{" "}
                وإجراءات رقمية موثقة
              </h1>

              <p className="text-sm sm:text-base text-slate-200 font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0">
                اختر من بين نخبة السير الذاتية المعتمدة (الفلبين، إندونيسيا،
                كينيا، أوغندا، إثيوبيا، سيرلانكا) مع فحص طبي وتدريب متقدم وتوثيق
                عقد إلكتروني 100% عبر منصة مساند.
              </p>

              {/* 4 Trust Feature Badges */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#cca04c]/20 flex items-center justify-center text-[#ffe082] shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      ضمان 90 يوماً
                    </h4>
                    <p className="text-[11px] text-white/70">
                      استبدال أو استرجاع نظامي
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#207281]/30 flex items-center justify-center text-teal-300 shrink-0">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      عقود مساند 100%
                    </h4>
                    <p className="text-[11px] text-white/70">
                      توثيق رسمي وحماية لحقوقك
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      فحص وتأهيل طبي
                    </h4>
                    <p className="text-[11px] text-white/70">
                      كشف سريري وتدريب منزلي
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      سرعة في الوصول
                    </h4>
                    <p className="text-[11px] text-white/70">
                      متابعة يومية حتى المطار
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Available Packages / Nationalities Showcase (Same as Homepage) */}
      <HomeCountries initialPackages={initialPackages} />

      {/* 4. Social Proof & Statistics Bar */}
      <section className="bg-slate-900 text-white py-12 border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-[#cca04c] font-mono">
                +4,800
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                عقد استقدام موثق بنجاح
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-teal-400 font-mono">
                90 يوماً
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                ضمان شامل معتمد واستبدال
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-amber-400 font-mono">
                98.7%
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                نسبة الالتزام بمدد الوصول
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-white font-mono flex items-center justify-center gap-1">
                <span>4.9</span>
                <Star className="w-5 h-5 text-amber-400 fill-amber-400 inline" />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-bold">
                تقييم رضا العملاء على مساند
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQs Section */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            الأسئلة الأكثر شيوعاً
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            كل ما تود معرفته عن الضمان وعقود مساند وإجراءات الدفع المعتمدة.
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
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                    openFaq === idx ? "rotate-180 text-[#207281]" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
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
            © 2026 مكتب كفاءة للإستقدام - ترخيص منصة مساند رقم 4027836. جميع
            الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
            <Link href="/" className="hover:text-[#207281]">
              الموقع الرئيسي
            </Link>
            <Link href="/procedures" className="hover:text-[#207281]">
              إجراءات مساند
            </Link>
            <Link href="/contact" className="hover:text-[#207281]">
              تواصل معنا
            </Link>
          </div>
        </div>
      </footer>

      {/* 7. Sticky Mobile Floating Conversion Bar (Bottom on Mobile) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-50 p-3 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-10px_25px_rgba(0,0,0,0.08)] flex items-center gap-2.5">
        <a
          href="https://api.whatsapp.com/send?phone=966532986666"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => handleWhatsAppClick("sticky_mobile_whatsapp")}
          className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          <MessageCircle className="w-4 h-4 fill-current" />
          <span>محادثة واتساب فورية</span>
        </a>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById("lead-form-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
          className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#cca04c] to-[#e5a93c] text-slate-950 font-black text-xs shadow-md active:scale-95 transition-all"
        >
          <span>احجز عرضك ⚡</span>
        </button>
      </div>
    </div>
  );
}
