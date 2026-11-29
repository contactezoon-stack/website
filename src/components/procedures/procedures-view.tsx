"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { useTranslation } from "@/i18n/context";
import {
  FileText,
  UserCheck,
  CreditCard,
  Building2,
  FileCheck2,
  ShieldCheck,
  PlaneTakeoff,
  Stethoscope,
  Clock,
  Sparkles,
  HelpCircle,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Phone,
  ExternalLink,
  Calculator,
  Search,
  RotateCcw,
  Check,
  Award,
  Wallet,
  Scale,
  Users,
  HeartHandshake,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useSystemSettings } from "@/context/settings-context";

export function ProceduresView({
  initialTab = "steps",
}: {
  initialTab?: "steps" | "requirements" | "financial" | "musaned" | "faq";
}) {
  const { t, locale, direction } = useTranslation();
  const { getWhatsAppUrl, contactPhone } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<
    "steps" | "requirements" | "financial" | "musaned" | "faq"
  >(initialTab);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleHashChange = () => {
        const hash = window.location.hash.replace("#", "").toLowerCase();
        if (hash === "requirements" || hash === "docs")
          setActiveTab("requirements");
        else if (
          hash === "financial" ||
          hash === "calculator" ||
          hash === "solvency"
        )
          setActiveTab("financial");
        else if (hash === "musaned" || hash === "warranty")
          setActiveTab("musaned");
        else if (hash === "faq") setActiveTab("faq");
        else if (hash === "steps" || hash === "procedures")
          setActiveTab("steps");
      };

      handleHashChange();
      window.addEventListener("hashchange", handleHashChange);
      return () => window.removeEventListener("hashchange", handleHashChange);
    }
  }, []);

  // --- Interactive Readiness Checklist State ---
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    absher: true,
    idValid: true,
    salaryCert: false,
    sadadFee: false,
    musanedAcc: false,
  });

  const toggleChecklistItem = (key: string) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const checklistScore = useMemo(() => {
    const total = Object.keys(checklist).length;
    const checked = Object.values(checklist).filter(Boolean).length;
    return Math.round((checked / total) * 100);
  }, [checklist]);

  // --- Interactive Financial Calculator State ---
  const [applicantType, setApplicantType] = useState<"citizen" | "resident">(
    "citizen",
  );
  const [monthlyIncome, setMonthlyIncome] = useState<number>(7500);
  const [bankBalance, setBankBalance] = useState<number>(45000);
  const [calcMethod, setCalcMethod] = useState<"income" | "balance">("income");

  const eligibleVisas = useMemo(() => {
    if (applicantType === "citizen") {
      if (calcMethod === "income") {
        if (monthlyIncome >= 15000)
          return {
            count: 3,
            labelAr: "مؤهل لـ 3 تأشيرات (عاملة أولى + ثانية + سائق)",
            labelEn: "Eligible for 3 Visas (1st + 2nd Worker + Driver)",
          };
        if (monthlyIncome >= 10000)
          return {
            count: 2,
            labelAr: "مؤهل لـ 2 تأشيرة (عاملة أولى + ثانية أو سائق)",
            labelEn: "Eligible for 2 Visas (1st + 2nd Worker or Driver)",
          };
        if (monthlyIncome >= 5000)
          return {
            count: 1,
            labelAr: "مؤهل لتأشيرة واحدة (عاملة منزلية أو سائق)",
            labelEn: "Eligible for 1 Visa (Domestic Worker or Driver)",
          };
        return {
          count: 0,
          labelAr: "الحد الأدنى للراتب المطلوب هو 5,000 ريال",
          labelEn: "Minimum required salary is SAR 5,000",
        };
      } else {
        if (bankBalance >= 90000)
          return {
            count: 3,
            labelAr: "مؤهل لـ 3 تأشيرات بناءً على الرصيد البنكي",
            labelEn: "Eligible for 3 Visas based on bank balance",
          };
        if (bankBalance >= 60000)
          return {
            count: 2,
            labelAr: "مؤهل لـ 2 تأشيرة بناءً على الرصيد البنكي",
            labelEn: "Eligible for 2 Visas based on bank balance",
          };
        if (bankBalance >= 35000)
          return {
            count: 1,
            labelAr: "مؤهل لتأشيرة واحدة بناءً على الرصيد البنكي",
            labelEn: "Eligible for 1 Visa based on bank balance",
          };
        return {
          count: 0,
          labelAr: "الحد الأدنى للرصيد البنكي المطلوب هو 35,000 ريال",
          labelEn: "Minimum required bank balance is SAR 35,000",
        };
      }
    } else {
      // Resident
      if (calcMethod === "income") {
        if (monthlyIncome >= 15000)
          return {
            count: 2,
            labelAr: "مؤهل لـ 2 تأشيرة للمقيمين",
            labelEn: "Eligible for 2 Visas for residents",
          };
        if (monthlyIncome >= 10000)
          return {
            count: 1,
            labelAr: "مؤهل لتأشيرة واحدة للمقيمين",
            labelEn: "Eligible for 1 Visa for residents",
          };
        return {
          count: 0,
          labelAr: "الحد الأدنى لراتب المقيم هو 10,000 ريال معتمد",
          labelEn: "Minimum required salary for residents is SAR 10,000",
        };
      } else {
        if (bankBalance >= 60000)
          return {
            count: 2,
            labelAr: "مؤهل لـ 2 تأشيرة للمقيمين بالرصيد",
            labelEn: "Eligible for 2 Visas for residents by balance",
          };
        if (bankBalance >= 35000)
          return {
            count: 1,
            labelAr: "مؤهل لتأشيرة واحدة للمقيمين بالرصيد",
            labelEn: "Eligible for 1 Visa for residents by balance",
          };
        return {
          count: 0,
          labelAr: "الحد الأدنى للرصيد للمقيم هو 35,000 ريال لآخر 6 أشهر",
          labelEn: "Minimum required balance for residents is SAR 35,000",
        };
      }
    }
  }, [applicantType, calcMethod, monthlyIncome, bankBalance]);

  // --- FAQ State ---
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [faqSearch, setFaqSearch] = useState("");

  const FAQS = useMemo(
    () => [
      {
        qAr: "كم تبلغ رسوم التأشيرة الحكومية وكيف يتم سدادها؟",
        qEn: "How much is the government visa fee and how to pay it?",
        aAr: "تبلغ الرسوم الحكومية لإصدار تأشيرة العمالة المنزلية 2,000 ريال سعودي غير مستردة بعد استخدام التأشيرة، ويتم سدادها حصراً عبر نظام المدفوعات الحكومية «سداد» من خلال تطبيق البنك الخاص بك (تحت بند: وزارة الداخلية - استقدام العمالة المنزلية).",
        aEn: "The government fee for issuing a domestic visa is SAR 2,000, paid exclusively via SADAD through your online banking under Government Payments - Domestic Worker Visa.",
        cat: "fees",
      },
      {
        qAr: "كم تستغرق مدة الاستقدام من توقيع العقد وحتى الوصول؟",
        qEn: "How long does recruitment take from contract to arrival?",
        aAr: "تتراوح المدة النظامية المعتمدة من مساند بين 30 إلى 60 يوماً كحد أقصى وفق الجنسية والدولة المختارة (مثل الفلبين، إندونيسيا، كينيا، أوغندا، سيريلانكا). مكتب كفاءة ملتزم بمتابعة المعاملة لحظة بلحظة لضمان وصول العاملة في أقصر مدة ممكنة.",
        aEn: "Official timeframe ranges between 30 to 60 days depending on nationality. Kafaa ensures strict follow-up to minimize waiting time.",
        cat: "timeline",
      },
      {
        qAr: "ماذا يغطي ضمان الـ 90 يوماً الرسمي المعتمد من مساند؟",
        qEn: "What does the official 90-day warranty cover?",
        aAr: "يغطي الضمان حالات: رفض العمل دون سبب مشروع، الهروب، عدم اللياقة الطبية (أمراض سارية أو حمل)، أو عدم مطابقة المهارات المتفق عليها في العقد. وفي هذه الحالات، يتكفل مكتب كفاءة بالاستبدال الفوري بدون رسوم إضافية أو إعادة كامل التكلفة وفق بنود عقد مساند.",
        aEn: "Warranty covers work refusal, absconding, medical unfitness, or skill mismatch. Kafaa provides free replacement or full refund according to Musaned regulations.",
        cat: "warranty",
      },
      {
        qAr: "هل يتم تحويل أي مبالغ مالية إلى حسابات شخصية؟",
        qEn: "Are any payments transferred to personal accounts?",
        aAr: "تحذير قطعي: لا! كافة الدفعات المالية والرسوم تتم حصراً ومباشرة من خلال منصة «مساند» الحكومية وبطاقات الدفع الرسمية (مدى، فيزا، ماستركارد). مكتب كفاءة لا يطلب أبداً أي تحويل لحسابات بنكية شخصية لحماية حقوقك 100%.",
        aEn: "Strict warning: No! All payments are processed 100% through the official Musaned government platform. We never ask for personal transfers.",
        cat: "safety",
      },
      {
        qAr: "كيف أستعلم عن حالة طلبي لحظة بلحظة بعد توقيع العقد؟",
        qEn: "How do I track my application status after signing?",
        aAr: "يمكنك فوراً استخدام خدمة تتبع الطلبات برقم التأشيرة أو رقم عقد مساند عبر موقعنا (/track) أو عبر منصة مساند، لمشاهدة كافة المراحل الخمس: توثيق العقد، الوكالة الإلكترونية، فحص Wafid، حجز الطيران، وتاريخ الوصول المتوقع بدقة.",
        aEn: "You can track your order status live at any time using your Visa Number or Musaned Contract Number via our portal (/track).",
        cat: "timeline",
      },
    ],
    []
  );

  const filteredFaqs = useMemo(() => {
    if (!faqSearch.trim()) return FAQS;
    const q = faqSearch.toLowerCase().trim();
    return FAQS.filter(
      (f) =>
        f.qAr.toLowerCase().includes(q) ||
        f.qEn.toLowerCase().includes(q) ||
        f.aAr.toLowerCase().includes(q) ||
        f.aEn.toLowerCase().includes(q),
    );
  }, [faqSearch]);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] dark:bg-[#061822] text-[#212529] dark:text-[#f1fdff]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1">
        {/* ==========================================
            1. HERO SECTION & TRUST BADGES
        =========================================== */}
        <section className="relative pt-28 sm:pt-32 pb-20 bg-gradient-to-b from-[#0a2c3d] via-[#103d52] to-[#207281] text-white overflow-hidden">
          {/* Ambient Glows */}
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#207281]/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#288596]/20 blur-3xl pointer-events-none" />

          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-1">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-white/70 mb-6">
              <Link href="/" className="hover:text-white transition-colors">
                {locale === "en" ? "Home" : "الرئيسية"}
              </Link>
              <span className="text-white/40">/</span>
              <span className="text-white/70">
                {locale === "en" ? "Recruitment Journey" : "رحلة الاستقدام"}
              </span>
              <span className="text-white/40">/</span>
              <span className="text-white font-bold">
                {locale === "en"
                  ? "Procedures, Documents & Requirements"
                  : "إجراءات الاستقدام والوثائق والمتطلبات"}
              </span>
            </nav>

            <div className="max-w-4xl">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-teal-300 text-xs font-mono font-bold mb-4 backdrop-blur-md shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                <span>
                  {locale === "en"
                    ? "OFFICIAL SAUDI RECRUITMENT MANUAL | MUSANED LICENSE 4027836"
                    : "الدليل الشامل لإجراءات الاستقدام والتوثيق الحكومي | ترخيص مساند 4027836"}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {locale === "en"
                  ? "Official Recruitment Procedures, Documents & Requirements"
                  : "إجراءات الاستقدام والوثائق والمتطلبات الرسمية"}
              </h1>

              {/* Description */}
              <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed font-medium max-w-3xl">
                {locale === "en"
                  ? "Everything you need to know about domestic worker recruitment procedures via Musaned platform, official documentation required for Saudi citizens and residents, financial solvency rules, and Kafaa guaranteed 90-day warranty."
                  : "دليلك الإرشادي المتكامل لفهم خطوات استقدام العمالة المنزلية عبر منصة مساند، الوثائق الرسمية المطلوبة للسعوديين والمقيمين، ضوابط القدرة المالية، وضمان كفاءة المعتمد لمدة 90 يوماً بحماية حكومية 100%."}
              </p>

              {/* Key Trust Highlights Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-white/15">
                <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                  <div className="text-teal-300 font-black text-xl mb-0.5">
                    2,000 ر.س
                  </div>
                  <div className="text-[11px] text-white/80 font-semibold">
                    {locale === "en"
                      ? "Visa Fee (SADAD)"
                      : "رسوم التأشيرة عبر سداد"}
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                  <div className="text-teal-300 font-black text-xl mb-0.5">
                    90 يوماً
                  </div>
                  <div className="text-[11px] text-white/80 font-semibold">
                    {locale === "en" ? "Official Warranty" : "ضمان شامل معتمد"}
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                  <div className="text-teal-300 font-black text-xl mb-0.5">
                    100% مساند
                  </div>
                  <div className="text-[11px] text-white/80 font-semibold">
                    {locale === "en"
                      ? "Electronic Contracts"
                      : "عقود موثقة إلكترونياً"}
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                  <div className="text-teal-300 font-black text-xl mb-0.5">
                    Wafid
                  </div>
                  <div className="text-[11px] text-white/80 font-semibold">
                    {locale === "en"
                      ? "Certified Medical Fit"
                      : "فحص طبي خليجي معتمد"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            2. INTERACTIVE TAB NAVIGATION STRIP
        =========================================== */}
        <section className="sticky top-16 z-30 bg-white/95 dark:bg-[#071f2d]/95 backdrop-blur-md border-b border-[#e8edf0] dark:border-[#144358] shadow-xs">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-3 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab("steps")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === "steps"
                    ? "bg-[#207281] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#207281] dark:hover:text-[#2dd4bf] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535]"
                }`}
              >
                <Clock className="w-4 h-4 shrink-0" />
                <span>
                  {locale === "en"
                    ? "1. Step-by-Step Procedures"
                    : "1. خطوات وإجراءات الاستقدام"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("requirements")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === "requirements"
                    ? "bg-[#207281] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#207281] dark:hover:text-[#2dd4bf] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535]"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>
                  {locale === "en"
                    ? "2. Official Documents & Checklist"
                    : "2. الوثائق والمستندات المطلوبة"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("financial")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === "financial"
                    ? "bg-[#207281] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#207281] dark:hover:text-[#2dd4bf] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535]"
                }`}
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>
                  {locale === "en"
                    ? "3. Financial Solvency Calculator"
                    : "3. ضوابط القدرة المالية والحاسبة"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("musaned")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === "musaned"
                    ? "bg-[#207281] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#207281] dark:hover:text-[#2dd4bf] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535]"
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {locale === "en"
                    ? "4. Musaned Rights & 90-Day Warranty"
                    : "4. حماية مساند والضمان"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("faq")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === "faq"
                    ? "bg-[#207281] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#207281] dark:hover:text-[#2dd4bf] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535]"
                }`}
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>
                  {locale === "en"
                    ? "5. Frequently Asked Questions"
                    : "5. الأسئلة الشائعة"}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* ==========================================
            3. TAB CONTENT PANELS
        =========================================== */}
        <section className="py-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* ----------------------------------------------------
              TAB 1: DETAILED STEP-BY-STEP RECRUITMENT PROCEDURES
          ----------------------------------------------------- */}
          {activeTab === "steps" && (
            <div className="space-y-12">
              <div className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 text-xs font-bold mb-3 border border-[#207281]/20 dark:border-teal-700/40">
                  <Clock className="w-3.5 h-3.5 text-[#207281] dark:text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "From Decision to Handover"
                      : "خريطة طريق واضحة وموثقة 100%"}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] dark:text-white">
                  {locale === "en"
                    ? "Step-by-Step Domestic Worker Recruitment Journey"
                    : "مراحل وخطوات الاستقدام الرسمية بالتفصيل"}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === "en"
                    ? "Follow these 5 streamlined stages to complete your domestic worker recruitment safely through the official Musaned platform and Kafaa recruitment office."
                    : "تعرف على المراحل الخمس المعتمدة رسمياً لاستقدام عاملتك المنزلية، من لحظة دفع رسوم التأشيرة وحتى وصولها إلى باب منزلك."}
                </p>
              </div>

              {/* 5 Stages Grid / Timeline Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Step 1 */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs hover:shadow-lg transition-all relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-[#207281]" />
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 font-black text-lg flex items-center justify-center">
                      01
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-[#071f2d] dark:border dark:border-[#144358] px-2.5 py-0.5 rounded-full">
                      {locale === "en" ? "1-2 Days" : "1 - 2 يوم عمل"}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors mb-2">
                    {locale === "en"
                      ? "Issuing the Electronic Visa"
                      : "إصدار التأشيرة الإلكترونية عبر مساند"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "Login to Musaned using Absher credentials, pay SAR 2,000 visa fee via SADAD, and specify the domestic worker profession and nationality."
                      : "تسجيل الدخول إلى منصة «مساند» بحساب النفاذ الوطني (أبشر)، وسداد رسوم التأشيرة (2,000 ريال) عبر سداد، ثم تحديد مهنة العاملة ودولة الاستقدام."}
                  </p>
                  <div className="bg-[#f8fafb] dark:bg-[#071f2d] rounded-xl p-3 border border-slate-100 dark:border-[#144358] text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 font-bold text-[#207281] dark:text-teal-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {locale === "en"
                          ? "Requirements:"
                          : "المتطلبات الأساسية:"}
                      </span>
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Active Absher account"
                        : "حساب نشط في أبشر"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Payment of SAR 2,000 via SADAD"
                        : "سداد 2,000 ريال عبر سداد الحكومي"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Salary certificate or bank statement"
                        : "تعريف بالراتب أو كشف حساب بنكي"}
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs hover:shadow-lg transition-all relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-[#207281]" />
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 font-black text-lg flex items-center justify-center">
                      02
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-[#071f2d] dark:border dark:border-[#144358] px-2.5 py-0.5 rounded-full">
                      {locale === "en" ? "Immediate" : "فوري"}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors mb-2">
                    {locale === "en"
                      ? "CV Selection & Video Interview"
                      : "اختيار السيرة الذاتية ومعاينة المقابلة"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "Explore verified CVs on Kafaa catalog, watch video interviews demonstrating speaking and housework skills, and book the most suitable worker."
                      : "استعراض السير الذاتية المتاحة عبر كتالوج كفاءة، ومشاهدة الفيديو العملي للعاملة للتأكد من مهاراتها ومستوى اللغة، وحجز السيرة المناسبة فورياً."}
                  </p>
                  <div className="bg-[#f8fafb] dark:bg-[#071f2d] rounded-xl p-3 border border-slate-100 dark:border-[#144358] text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 font-bold text-[#207281] dark:text-teal-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {locale === "en" ? "Features:" : "مزايا كفاءة:"}
                      </span>
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Full HD video interview"
                        : "فيديو مقابلة صوت وصورة لكل سيرة"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Verified medical fitness badge"
                        : "فحص طبي أولي ومهني موثق"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Clear monthly salary and fees"
                        : "شفافية تامة في الراتب والتكلفة"}
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs hover:shadow-lg transition-all relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-[#207281]" />
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-[#207281]/10 dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 font-black text-lg flex items-center justify-center">
                      03
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-[#071f2d] dark:border dark:border-[#144358] px-2.5 py-0.5 rounded-full">
                      {locale === "en" ? "24 Hours" : "خلال 24 ساعة"}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors mb-2">
                    {locale === "en"
                      ? "Musaned Electronic Contract & Payment"
                      : "توثيق العقد الإلكتروني عبر منصة مساند"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "Issue the unified electronic contract with Kafaa Office (License 4027836). Recruitment fee is held in Musaned escrow account until safe arrival."
                      : "ربط التأشيرة مع مكتب كفاءة (ترخيص 4027836) وتوقيع العقد الموحد إلكترونياً. تُحفظ قيمة الاستقدام في حساب مساند الضامن لحماية حقوقك 100%."}
                  </p>
                  <div className="bg-[#f8fafb] dark:bg-[#071f2d] rounded-xl p-3 border border-slate-100 dark:border-[#144358] text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 font-bold text-[#207281] dark:text-teal-300">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        {locale === "en"
                          ? "Safety Guarantee:"
                          : "ضمان الأمان المالي:"}
                      </span>
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Official unified contract"
                        : "عقد حكومي موحد ملزم للطرفين"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Escrow payment protection"
                        : "المبلغ محجوز بحساب مساند الضامن"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "No personal account transfers"
                        : "الدفع بالبطاقات البنكية الرسمية"}
                    </div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs hover:shadow-lg transition-all relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-[#207281]" />
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 font-black text-lg flex items-center justify-center">
                      04
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-[#071f2d] dark:border dark:border-[#144358] px-2.5 py-0.5 rounded-full">
                      {locale === "en" ? "20-40 Days" : "20 - 40 يوم"}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors mb-2">
                    {locale === "en"
                      ? "Wafid Medical & Embassy Visa Stamping"
                      : "الفحص الطبي وإنهاء إجراءات السفارة بالخارج"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "The worker undergoes comprehensive Wafid medical examination, vocational training, and work visa endorsement at the Saudi Embassy abroad."
                      : "خضوع العاملة للفحص الطبي الشامل في مراكز Wafid المعتمدة بدولتها، واستخراج شهادة خلو السوابق، وختم التأشيرة رسمياً من السفارة السعودية."}
                  </p>
                  <div className="bg-[#f8fafb] dark:bg-[#071f2d] rounded-xl p-3 border border-slate-100 dark:border-[#144358] text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 font-bold text-[#207281] dark:text-teal-300">
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>
                        {locale === "en" ? "Screening:" : "الفحوصات المعتمدة:"}
                      </span>
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "GCC Wafid Medical Clearance"
                        : "فحص طبي إلكتروني معتمد من مجلس الصحة الخليجي"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Criminal Record Clearance"
                        : "صحيفة الحالة الجنائية وخلو السوابق"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Embassy Work Visa Stamped"
                        : "ختم التأشيرة الرسمية من السفارة السعودية"}
                    </div>
                  </div>
                </div>

                {/* Step 5 */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs hover:shadow-lg transition-all relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-[#207281]" />
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 font-black text-lg flex items-center justify-center">
                      05
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-[#071f2d] dark:border dark:border-[#144358] px-2.5 py-0.5 rounded-full">
                      {locale === "en" ? "Arrival Day" : "يوم الوصول"}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors mb-2">
                    {locale === "en"
                      ? "Flight Booking & Airport Handover"
                      : "حجز الطيران والاستقبال وبدء الضمان"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "Issue flight ticket, notify employer with flight schedule and arrival airport, and complete the official handover with active 90-day warranty."
                      : "حجز تذكرة الطيران وإشعار العميل بتفاصيل الرحلة وموعد الوصول بالمطار، واستقبال العاملة وتسليمها رسمياً مع بدء سريان ضمان الـ 90 يوماً المعتمد."}
                  </p>
                  <div className="bg-[#f8fafb] dark:bg-[#071f2d] rounded-xl p-3 border border-slate-100 dark:border-[#144358] text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 font-bold text-[#207281] dark:text-teal-300">
                      <PlaneTakeoff className="w-3.5 h-3.5" />
                      <span>
                        {locale === "en"
                          ? "Delivery & Warranty:"
                          : "التسليم والضمان:"}
                      </span>
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Live tracking of flight details"
                        : "إشعار العميل برقم وتوقيت الرحلة فور الحجز"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Official Handover Protocol"
                        : "توقيع محضر الاستلام المعتمد من مساند"}
                    </div>
                    <div>
                      •{" "}
                      {locale === "en"
                        ? "Active 90-day official warranty"
                        : "سريان فترة التجربة والضمان لمدة 90 يوماً"}
                    </div>
                  </div>
                </div>

                {/* Direct Action Card */}
                <div className="bg-gradient-to-br from-[#0a2c3d] to-[#207281] text-white rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 text-teal-300 text-xs font-mono font-bold mb-3 backdrop-blur-xs">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {locale === "en"
                          ? "READY TO START?"
                          : "مستعد لبدء الاستقدام الآن؟"}
                      </span>
                    </span>
                    <h3 className="text-xl font-black text-white mb-2">
                      {locale === "en"
                        ? "Browse Available Workers Catalog"
                        : "اختر عاملتك من الكتالوج المعتمد"}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed mb-6">
                      {locale === "en"
                        ? "Explore qualified workers with video interviews, complete skills ratings, and immediate reservation on Musaned."
                        : "تصفح مئات الكوادر المنزلية المؤهلة، شاهد فيديوهات المقابلات الحية، واحجز الآن بضمان كفاءة المعتمد."}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Link
                      href="/workers"
                      className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0a2c3d] font-black text-xs sm:text-sm text-center transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span>
                        {locale === "en"
                          ? "Explore Workers Catalog"
                          : "تصفح كتالوج السير الذاتية"}
                      </span>
                      <ArrowIcon className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/track"
                      className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs text-center transition-all flex items-center justify-center gap-2 border border-white/15"
                    >
                      <span>
                        {locale === "en"
                          ? "Track Existing Order"
                          : "تتبع حالة طلب قائم (تأشيرة / مساند)"}
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              TAB 2: OFFICIAL DOCUMENTS & INTERACTIVE CHECKLIST
          ----------------------------------------------------- */}
          {activeTab === "requirements" && (
            <div className="space-y-12">
              <div className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 text-xs font-bold mb-3 border border-[#207281]/20 dark:border-teal-700/40">
                  <FileText className="w-3.5 h-3.5 text-[#207281] dark:text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "Government Compliance Checklist"
                      : "قائمة المستندات والاشتراطات الرسمية"}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] dark:text-white">
                  {locale === "en"
                    ? "Required Documents for Domestic Worker Recruitment"
                    : "الوثائق والمستندات المطلوبة لإصدار التأشيرة"}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === "en"
                    ? "Check the specific documents required according to your status (Saudi citizen, resident expat, or special needs) to ensure swift approval on Musaned."
                    : "تأكد من تجهيز كافة الوثائق الرسمية المطلوبة بحسب فئتك (مواطن، مقيم، أو ذوي الإعاقة) لتسريع إصدار التأشيرة واعتماد الطلب فورياً في مساند."}
                </p>
              </div>

              {/* Categorized Requirements Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. Saudi Citizens */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 flex items-center justify-center mb-4">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white mb-1">
                    {locale === "en"
                      ? "For Saudi Citizens"
                      : "للمواطنين السعوديين"}
                  </h3>
                  <span className="text-[11px] font-bold text-[#207281] dark:text-teal-300 block mb-4">
                    {locale === "en"
                      ? "Standard Requirements"
                      : "المتطلبات القياسية"}
                  </span>
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "National ID: "
                            : "الهوية الوطنية: "}
                        </strong>
                        {locale === "en"
                          ? "Valid and linked to active Absher account."
                          : "سارية المفعول ومربوطة بحساب نشط في أبشر."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Salary Certificate: "
                            : "تعريف بالراتب: "}
                        </strong>
                        {locale === "en"
                          ? "Government or GOSI-verified salary of SAR 5,000+ (or 3-month bank statement with SAR 35,000+ balance)."
                          : "من جهة العمل (حكومي أو موثق بالتأمينات) لا يقل عن 5,000 ريال، أو كشف حساب بنكي لآخر 3 أشهر برصيد 35,000+ ريال."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "SADAD Visa Fee: "
                            : "سداد رسوم التأشيرة: "}
                        </strong>
                        {locale === "en"
                          ? "SAR 2,000 paid via SADAD Government Payments."
                          : "سداد مبلغ 2,000 ريال عبر المدفوعات الحكومية «سداد»."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Clean Record: "
                            : "السجل الحكومي: "}
                        </strong>
                        {locale === "en"
                          ? "No outstanding government violations preventing visa issuance."
                          : "خلو السجل من أي مخالفات حكومية أو إيقاف خدمات يمنع إصدار التأشيرات."}
                      </span>
                    </li>
                  </ul>
                </div>

                {/* 2. Resident Expats */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 flex items-center justify-center mb-4">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white mb-1">
                    {locale === "en"
                      ? "For Resident Expats"
                      : "للمقيمين والمستثمرين"}
                  </h3>
                  <span className="text-[11px] font-bold text-[#207281] dark:text-teal-300 block mb-4">
                    {locale === "en"
                      ? "Family Solvency Criteria"
                      : "اشتراطات الملاءة الأسرية"}
                  </span>
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Valid Iqama: "
                            : "الإقامة النظامية: "}
                        </strong>
                        {locale === "en"
                          ? "Valid for more than 90 days with certified family status."
                          : "سارية المفعول لأكثر من 90 يوماً مع وجود عائلة بالمملكة."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Chamber Salary: "
                            : "تعريف راتب مصدق: "}
                        </strong>
                        {locale === "en"
                          ? "Attested by the Chamber of Commerce with minimum salary of SAR 10,000."
                          : "مصدق من الغرفة التجارية براتب لا يقل عن 10,000 ريال شهرياً."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Bank Statement: "
                            : "كشف حساب بنكي: "}
                        </strong>
                        {locale === "en"
                          ? "Last 6 months showing average balance not less than SAR 35,000."
                          : "لآخر 6 أشهر بمتوسط رصيد لا يقل عن 35,000 ريال سعودي."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Housing Proof: "
                            : "إثبات السكن: "}
                        </strong>
                        {locale === "en"
                          ? "Registered rental contract via Ejar or title deed."
                          : "عقد إيجار إلكتروني موثق عبر منصة «إيجار» أو صك ملكية."}
                      </span>
                    </li>
                  </ul>
                </div>

                {/* 3. Special Needs & Disabled */}
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-[#207281]/10 dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 flex items-center justify-center mb-4">
                    <HeartHandshake className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white mb-1">
                    {locale === "en"
                      ? "Special Needs & Elderly"
                      : "لذوي الإعاقة وكبار السن"}
                  </h3>
                  <span className="text-[11px] font-bold text-[#207281] dark:text-teal-300 block mb-4">
                    {locale === "en"
                      ? "Exemptions & Priority"
                      : "إعفاءات وتسهيلات حكومية"}
                  </span>
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#207281] dark:text-teal-300 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Medical Report: "
                            : "تقرير طبي معتمد: "}
                        </strong>
                        {locale === "en"
                          ? "Official report from Ministry of Health or Comprehensive Rehabilitation Center."
                          : "صادر من وزارة الصحة أو مركز التأهيل الشامل يثبت الحالة الصحية."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#207281] dark:text-teal-300 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Fee Exemption: "
                            : "الإعفاء من رسوم التأشيرة: "}
                        </strong>
                        {locale === "en"
                          ? "Government visa fee exemption according to Ministry regulations."
                          : "إعفاء من سداد رسوم التأشيرة الحكومية (2,000 ريال) وفق الضوابط."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#207281] dark:text-teal-300 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Priority Processing: "
                            : "أولوية وسرعة الإصدار: "}
                        </strong>
                        {locale === "en"
                          ? "Expedited visa issuance on Musaned within 24 hours."
                          : "أولوية استثنائية في دراسة واعتماد التأشيرة عبر مساند خلال 24 ساعة."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#207281] dark:text-teal-300 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {locale === "en"
                            ? "Disability Card: "
                            : "بطاقة التسهيلات: "}
                        </strong>
                        {locale === "en"
                          ? "Digital disability card linked via Tawakkalna / Absher."
                          : "إبراز بطاقة الإعاقة الرقمية عبر منصة توكلنا أو التأهيل الشامل."}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Interactive Document Readiness Checklist Tool */}
              <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-8 border border-[#e8edf0] dark:border-[#144358] shadow-sm max-w-4xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-[#144358]">
                  <div>
                    <h3 className="text-xl font-black text-[#0a2c3d] dark:text-white flex items-center gap-2">
                      <FileCheck2 className="w-5 h-5 text-[#207281] dark:text-teal-300" />
                      <span>
                        {locale === "en"
                          ? "Interactive Readiness Checklist"
                          : "أداة فحص جاهزية المستندات التفاعلية"}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {locale === "en"
                        ? "Check off the documents you have prepared to calculate your readiness percentage."
                        : "حدد المستندات المتوفرة لديك حالياً لاحتساب نسبة جاهزيتك لتقديم الطلب فورياً:"}
                    </p>
                  </div>
                  <div className="text-end shrink-0">
                    <span className="text-2xl font-black text-[#207281] dark:text-teal-300">
                      {checklistScore}%
                    </span>
                    <span className="text-[11px] block font-bold text-slate-400 dark:text-slate-400">
                      {checklistScore === 100
                        ? locale === "en"
                          ? "Ready to apply!"
                          : "جاهز للتقديم 100%!"
                        : locale === "en"
                          ? "Incomplete documents"
                          : "مستندات قيد التجهيز"}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 bg-slate-100 dark:bg-[#071f2d] rounded-full overflow-hidden my-6">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      checklistScore === 100 ? "bg-emerald-500" : "bg-[#207281]"
                    }`}
                    style={{ width: `${checklistScore}%` }}
                  />
                </div>

                {/* Checklist options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <label
                    onClick={() => toggleChecklistItem("absher")}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer select-none ${
                      checklist.absher
                        ? "bg-[#f0f8f9] dark:bg-[#071f2d] border-[#207281]/40 dark:border-teal-500/50 text-[#0a2c3d] dark:text-white"
                        : "bg-white dark:bg-[#092231] border-slate-200 dark:border-[#144358] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                        checklist.absher
                          ? "bg-[#207281] text-white"
                          : "border border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {checklist.absher && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <span className="font-bold">
                      {locale === "en"
                        ? "Active Absher & Nafath account"
                        : "حساب نشط في أبشر والنفاذ الوطني"}
                    </span>
                  </label>

                  <label
                    onClick={() => toggleChecklistItem("idValid")}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer select-none ${
                      checklist.idValid
                        ? "bg-[#f0f8f9] dark:bg-[#071f2d] border-[#207281]/40 dark:border-teal-500/50 text-[#0a2c3d] dark:text-white"
                        : "bg-white dark:bg-[#092231] border-slate-200 dark:border-[#144358] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                        checklist.idValid
                          ? "bg-[#207281] text-white"
                          : "border border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {checklist.idValid && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <span className="font-bold">
                      {locale === "en"
                        ? "Valid National ID or Iqama"
                        : "هوية وطنية أو إقامة سارية المفعول"}
                    </span>
                  </label>

                  <label
                    onClick={() => toggleChecklistItem("salaryCert")}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer select-none ${
                      checklist.salaryCert
                        ? "bg-[#f0f8f9] dark:bg-[#071f2d] border-[#207281]/40 dark:border-teal-500/50 text-[#0a2c3d] dark:text-white"
                        : "bg-white dark:bg-[#092231] border-slate-200 dark:border-[#144358] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                        checklist.salaryCert
                          ? "bg-[#207281] text-white"
                          : "border border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {checklist.salaryCert && (
                        <Check className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <span className="font-bold">
                      {locale === "en"
                        ? "Salary certificate or bank statement"
                        : "تعريف بالراتب أو كشف حساب بنكي حديث"}
                    </span>
                  </label>

                  <label
                    onClick={() => toggleChecklistItem("sadadFee")}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer select-none ${
                      checklist.sadadFee
                        ? "bg-[#f0f8f9] dark:bg-[#071f2d] border-[#207281]/40 dark:border-teal-500/50 text-[#0a2c3d] dark:text-white"
                        : "bg-white dark:bg-[#092231] border-slate-200 dark:border-[#144358] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                        checklist.sadadFee
                          ? "bg-[#207281] text-white"
                          : "border border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {checklist.sadadFee && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <span className="font-bold">
                      {locale === "en"
                        ? "SADAD Visa Fee (SAR 2,000) paid"
                        : "سداد رسوم التأشيرة (2,000 ريال) بسداد"}
                    </span>
                  </label>

                  <label
                    onClick={() => toggleChecklistItem("musanedAcc")}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer select-none sm:col-span-2 ${
                      checklist.musanedAcc
                        ? "bg-[#f0f8f9] dark:bg-[#071f2d] border-[#207281]/40 dark:border-teal-500/50 text-[#0a2c3d] dark:text-white"
                        : "bg-white dark:bg-[#092231] border-slate-200 dark:border-[#144358] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                        checklist.musanedAcc
                          ? "bg-[#207281] text-white"
                          : "border border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {checklist.musanedAcc && (
                        <Check className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <span className="font-bold">
                      {locale === "en"
                        ? "Musaned account ready for contracting"
                        : "جاهزية حساب مساند واختيار مكتب كفاءة (ترخيص 4027836)"}
                    </span>
                  </label>
                </div>

                {checklistScore === 100 ? (
                  <div className="mt-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/40 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-bold flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {locale === "en"
                          ? "Congratulations! All documents are ready. You can choose your worker now."
                          : "ممتاز! أوراقك ومستنداتك جاهزة 100%. يمكنك الآن تصفح السير الذاتية وحجز العاملة."}
                      </span>
                    </div>
                    <Link
                      href="/workers"
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shrink-0 transition-all shadow-xs"
                    >
                      {locale === "en" ? "Go to Catalog" : "تصفح العمالة"}
                    </Link>
                  </div>
                ) : (
                  <div className="mt-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/40 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>
                      {locale === "en"
                        ? "Need help preparing any document? Our consultants are ready to assist you free of charge."
                        : "تحتاج مساعدة في استخراج أو تجهيز أي مستند؟ فريق كفاءة متاح لمساعدتك مجاناً عبر الواتساب."}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              TAB 3: FINANCIAL SOLVENCY & INTERACTIVE CALCULATOR
          ----------------------------------------------------- */}
          {activeTab === "financial" && (
            <div className="space-y-12">
              <div className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 text-xs font-bold mb-3 border border-[#207281]/20 dark:border-teal-700/40">
                  <Calculator className="w-3.5 h-3.5 text-[#207281] dark:text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "Ministry Solvency Regulations"
                      : "ضوابط وزارة الموارد البشرية والقدرة المالية"}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] dark:text-white">
                  {locale === "en"
                    ? "Financial Solvency Rules & Eligibility Calculator"
                    : "شروط القدرة المالية وحاسبة التأشيرات المستحقة"}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === "en"
                    ? "Check the salary and bank balance criteria defined by the Ministry of Human Resources, and use our instant calculator to discover how many domestic visas you can issue."
                    : "تعرف على معايير الدخل الشهري والأرصدة البنكية المعتمدة من مساند، واستخدم الحاسبة الفورية لمعرفة عدد التأشيرات المتاحة لك فورياً."}
                </p>
              </div>

              {/* Solvency Matrix Reference Table */}
              <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-8 border border-[#e8edf0] dark:border-[#144358] shadow-xs max-w-4xl mx-auto overflow-x-auto">
                <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white mb-4 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-[#207281] dark:text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "Official Ministry Solvency Matrix"
                      : "جدول ضوابط القدرة المالية المعتمدة في مساند"}
                  </span>
                </h3>

                <table
                  className="w-full text-xs sm:text-sm text-start"
                  dir={direction}
                >
                  <thead>
                    <tr className="bg-[#f0f8f9] dark:bg-[#071f2d] text-[#0a2c3d] dark:text-white font-black border-b border-slate-200 dark:border-[#144358]">
                      <th className="py-3 px-4 text-start rounded-r-xl">
                        {locale === "en" ? "Visa Count" : "ترتيب التأشيرة"}
                      </th>
                      <th className="py-3 px-4 text-start">
                        {locale === "en"
                          ? "Minimum Salary (Saudi)"
                          : "الحد الأدنى للراتب (سعودي)"}
                      </th>
                      <th className="py-3 px-4 text-start">
                        {locale === "en"
                          ? "Minimum Bank Balance"
                          : "الحد الأدنى للرصيد البنكي"}
                      </th>
                      <th className="py-3 px-4 text-start rounded-l-xl">
                        {locale === "en"
                          ? "Permitted Professions"
                          : "المهن المتاحة"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#144358] font-medium text-slate-700 dark:text-slate-200">
                    <tr className="hover:bg-slate-50 dark:hover:bg-[#071f2d]/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#207281] dark:text-teal-300">
                        {locale === "en" ? "1st Visa" : "التأشيرة الأولى"}
                      </td>
                      <td className="py-3.5 px-4">5,000 ر.س</td>
                      <td className="py-3.5 px-4">35,000 ر.س</td>
                      <td className="py-3.5 px-4 font-bold text-[#0a2c3d] dark:text-white">
                        {locale === "en"
                          ? "Domestic Worker / Driver"
                          : "عاملة منزلية أو سائق خاص"}
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-[#071f2d]/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#207281] dark:text-teal-300">
                        {locale === "en" ? "2nd Visa" : "التأشيرة الثانية"}
                      </td>
                      <td className="py-3.5 px-4">10,000 ر.س</td>
                      <td className="py-3.5 px-4">60,000 ر.س</td>
                      <td className="py-3.5 px-4 font-bold text-[#0a2c3d] dark:text-white">
                        {locale === "en"
                          ? "2nd Worker or Driver"
                          : "عاملة ثانية أو سائق خاص"}
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-[#071f2d]/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#207281] dark:text-teal-300">
                        {locale === "en" ? "3rd Visa" : "التأشيرة الثالثة"}
                      </td>
                      <td className="py-3.5 px-4">15,000 ر.س</td>
                      <td className="py-3.5 px-4">90,000 ر.س</td>
                      <td className="py-3.5 px-4 font-bold text-[#0a2c3d] dark:text-white">
                        {locale === "en"
                          ? "Cook / Governess / Driver"
                          : "طباخة / مربية / سائق ثانٍ"}
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-[#071f2d]/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#207281] dark:text-teal-300">
                        {locale === "en"
                          ? "4th Visa & Above"
                          : "التأشيرة الرابعة فأكثر"}
                      </td>
                      <td className="py-3.5 px-4">20,000+ ر.س</td>
                      <td className="py-3.5 px-4">120,000+ ر.س</td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                        {locale === "en"
                          ? "Subject to Committee Approval"
                          : "دراسة استثنائية من لجنة مساند"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Interactive Instant Eligibility Calculator */}
              <div className="bg-gradient-to-br from-white to-[#f0f8f9] dark:from-[#0b2535] dark:to-[#071f2d] rounded-3xl p-6 sm:p-8 border border-[#207281]/30 dark:border-[#144358] shadow-md max-w-4xl mx-auto">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-[#144358]">
                  <div className="w-10 h-10 rounded-2xl bg-[#207281] text-white flex items-center justify-center font-bold">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0a2c3d] dark:text-white">
                      {locale === "en"
                        ? "Instant Financial Eligibility Calculator"
                        : "حاسبة القدرة المالية وعدد التأشيرات المتاحة"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-300">
                      {locale === "en"
                        ? "Enter your salary or bank balance to calculate your maximum visa quota instantly."
                        : "أدخل راتبك الشهري أو رصيدك البنكي لمعرفة عدد التأشيرات التي يحق لك إصدارها الآن:"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Controls */}
                  <div className="space-y-4">
                    {/* Applicant Type */}
                    <div>
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                        {locale === "en"
                          ? "Applicant Category"
                          : "صفة مقدم الطلب:"}
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setApplicantType("citizen")}
                          className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            applicantType === "citizen"
                              ? "bg-[#207281] text-white shadow-2xs"
                              : "bg-white dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {locale === "en" ? "Saudi Citizen" : "مواطن سعودي"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setApplicantType("resident")}
                          className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            applicantType === "resident"
                              ? "bg-[#207281] text-white shadow-2xs"
                              : "bg-white dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {locale === "en" ? "Resident Expat" : "مقيم / مستثمر"}
                        </button>
                      </div>
                    </div>

                    {/* Method: Income vs Balance */}
                    <div>
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                        {locale === "en"
                          ? "Proof of Solvency Method"
                          : "طريقة إثبات القدرة المالية:"}
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setCalcMethod("income")}
                          className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            calcMethod === "income"
                              ? "bg-[#0a2c3d] dark:bg-[#165662] text-white shadow-2xs"
                              : "bg-white dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {locale === "en"
                            ? "Monthly Salary"
                            : "الراتب الشهري (تعريف)"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalcMethod("balance")}
                          className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            calcMethod === "balance"
                              ? "bg-[#0a2c3d] dark:bg-[#165662] text-white shadow-2xs"
                              : "bg-white dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {locale === "en" ? "Bank Balance" : "الرصيد البنكي"}
                        </button>
                      </div>
                    </div>

                    {/* Slider Input */}
                    {calcMethod === "income" ? (
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className="text-slate-600 dark:text-slate-300">
                            {locale === "en"
                              ? "Monthly Salary:"
                              : "الراتب الشهري:"}
                          </span>
                          <span className="text-[#207281] dark:text-teal-300 font-black text-sm">
                            {monthlyIncome.toLocaleString()} ر.س
                          </span>
                        </div>
                        <input
                          type="range"
                          min={3000}
                          max={30000}
                          step={500}
                          value={monthlyIncome}
                          onChange={(e) =>
                            setMonthlyIncome(Number(e.target.value))
                          }
                          className="w-full accent-[#207281] cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-400 font-bold mt-1">
                          <span>3,000 ر.س</span>
                          <span>15,000 ر.س</span>
                          <span>30,000 ر.س</span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className="text-slate-600 dark:text-slate-300">
                            {locale === "en"
                              ? "Bank Balance:"
                              : "الرصيد البنكي المتوفر:"}
                          </span>
                          <span className="text-[#207281] dark:text-teal-300 font-black text-sm">
                            {bankBalance.toLocaleString()} ر.س
                          </span>
                        </div>
                        <input
                          type="range"
                          min={20000}
                          max={200000}
                          step={5000}
                          value={bankBalance}
                          onChange={(e) =>
                            setBankBalance(Number(e.target.value))
                          }
                          className="w-full accent-[#207281] cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-400 font-bold mt-1">
                          <span>20,000 ر.س</span>
                          <span>100,000 ر.س</span>
                          <span>200,000 ر.س</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Result Box */}
                  <div className="bg-white dark:bg-[#071f2d] rounded-2xl p-6 border border-[#207281]/20 dark:border-[#144358] shadow-sm text-center flex flex-col items-center justify-center">
                    <div className="w-14 h-14 rounded-2xl bg-[#f0f8f9] dark:bg-[#0b2535] text-[#207281] dark:text-teal-300 flex items-center justify-center font-black text-2xl mb-2">
                      {eligibleVisas.count}
                    </div>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block">
                      {locale === "en"
                        ? "Eligible Visas Quota"
                        : "عدد التأشيرات المتاحة لك"}
                    </span>
                    <h4 className="text-base sm:text-lg font-black text-[#0a2c3d] dark:text-white mt-2 mb-3">
                      {locale === "en"
                        ? eligibleVisas.labelEn
                        : eligibleVisas.labelAr}
                    </h4>

                    {eligibleVisas.count > 0 ? (
                      <Link
                        href="/workers"
                        className="py-2.5 px-5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white font-black text-xs transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <span>
                          {locale === "en"
                            ? "Choose Domestic Worker"
                            : "اختر عاملتك المنزلية الآن"}
                        </span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <span className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-700/40">
                        {locale === "en"
                          ? "You can supplement with second breadwinner income or family file."
                          : "يمكنك إضافة دخل المعيل الثاني (الزوج/الزوجة) لرفع القدرة المالية في مساند."}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              TAB 4: MUSANED INTEGRATION & 90-DAY WARRANTY
          ----------------------------------------------------- */}
          {activeTab === "musaned" && (
            <div className="space-y-12">
              <div className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 text-xs font-bold mb-3 border border-[#207281]/20 dark:border-teal-700/40">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#207281] dark:text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "Musaned Consumer Protection"
                      : "حماية المستقدم وضمان الـ 90 يوماً"}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] dark:text-white">
                  {locale === "en"
                    ? "Musaned Official Rights & Kafaa 90-Day Certified Warranty"
                    : "حقوقك النظامية في مساند وضمان كفاءة المعتمد"}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === "en"
                    ? "Recruitment through Musaned protects your money and rights 100%. Understand your warranty entitlements and payment safety rules."
                    : "الاستقدام عبر منصة مساند الحكومية يضمن لك الحماية المالية والقانونية الكاملة. تعرف على حقوقك في فترة التجربة وكيف يضمن لك مكتب كفاءة راحة البال."}
                </p>
              </div>

              {/* Warranty Highlights Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 font-black text-xl">
                    90
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white mb-2">
                    {locale === "en"
                      ? "90-Day Trial Period"
                      : "فترة التجربة الرسمية (90 يوماً)"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "Starts on the day of official handover. Covers refusal of work, escape, medical unfitness, or pregnancy."
                      : "تبدأ من تاريخ تسليم العاملة لصاحب العمل. يلتزم المكتب بالتعويض الفوري أو الاستبدال في حال رفض العمل، الهروب، أو عدم اللياقة الطبية."}
                  </p>
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200/60 dark:border-emerald-700/40 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {locale === "en"
                        ? "Free Replacement or Full Refund"
                        : "استبدال مجاني أو استرجاع كامل"}
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white mb-2">
                    {locale === "en"
                      ? "Musaned Escrow Protection"
                      : "الحساب البنكي الضامن في مساند"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "Recruitment fee is deposited into Musaned escrow account and is only released after worker arrival and handover."
                      : "تظل تكلفة الاستقدام محجوزة لدى منصة مساند الحكومية ولا تُصرف لمكتب الاستقدام إلا بعد وصول العاملة وتوقيع محضر الاستلام النظامي."}
                  </p>
                  <div className="text-xs font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 px-3 py-1.5 rounded-xl border border-sky-200/60 dark:border-sky-700/40 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>
                      {locale === "en"
                        ? "100% Financial Safety"
                        : "أمان مالي حكومي 100%"}
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 border border-[#e8edf0] dark:border-[#144358] shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                    <FileCheck2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-[#0a2c3d] dark:text-white mb-2">
                    {locale === "en"
                      ? "Unified Electronic Contract"
                      : "عقد إلكتروني موحد وشامل"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {locale === "en"
                      ? "A standard 2-year contract certified by the Ministry, defining monthly salary, day off, and medical insurance."
                      : "عقد قياسي لمدة سنتين صادر من وزارة الموارد البشرية، يحدد بدقة الراتب الشهري، الإجازة الأسبوعية، والتأمين الطبي لحماية الطرفين."}
                  </p>
                  <div className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-xl border border-amber-200/60 dark:border-amber-700/40 inline-flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5" />
                    <span>
                      {locale === "en"
                        ? "Legally Binding"
                        : "ملزم قانونياً لجميع الأطراف"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Crucial Safety Notice */}
              <div className="bg-[#0a2c3d] text-white rounded-3xl p-6 sm:p-8 border border-white/10 max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold mb-2">
                    <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                    <span>
                      {locale === "en"
                        ? "Important Warning"
                        : "تنبيه أمني هام جداً"}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black mb-1">
                    {locale === "en"
                      ? "Never Transfer Recruitment Fees to Personal Accounts"
                      : "إياك وتحويل أي مبالغ مالية إلى حسابات شخصية!"}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                    {locale === "en"
                      ? "Kafaa Recruitment Office (License 4027836) only accepts electronic payments processed directly through the official Musaned platform (mada, Visa, MasterCard)."
                      : "مكتب كفاءة للاستقدام (ترخيص مساند 4027836) لا يطلب مطلقاً أي مبالغ خارج منصة مساند الحكومية. سدادك عبر مساند هو الضمان الحقيقي لأموالك."}
                  </p>
                </div>
                <a
                  href="https://musaned.com.sa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#207281] hover:bg-[#185864] text-white font-bold text-xs sm:text-sm shrink-0 flex items-center gap-2 transition-all shadow-md"
                >
                  <span>
                    {locale === "en"
                      ? "Visit Musaned Platform"
                      : "بوابة مساند الرسمية"}
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              TAB 5: FREQUENTLY ASKED QUESTIONS (FAQ)
          ----------------------------------------------------- */}
          {activeTab === "faq" && (
            <div className="space-y-10 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 text-xs font-bold mb-3 border border-[#207281]/20 dark:border-teal-700/40">
                  <HelpCircle className="w-3.5 h-3.5 text-[#207281] dark:text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "Questions & Clarifications"
                      : "إجابات الخبراء عن تساؤلاتكم"}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0a2c3d] dark:text-white">
                  {locale === "en"
                    ? "Frequently Asked Questions about Recruitment"
                    : "الأسئلة الأكثر شيوعاً حول الإجراءات والوثائق"}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === "en"
                    ? "Find answers to all inquiries regarding procedures, documents, warranty, and government fees."
                    : "إليك إجابات مفصلة لكافة التساؤلات الشائعة حول شروط الاستقدام، المدة الزمنية، استرداد المبالغ، والضمان."}
                </p>

                {/* FAQ Quick Search Box */}
                <div className="relative max-w-md mx-auto mt-6">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 rtl:right-3.5 rtl:left-auto ltr:left-3.5 ltr:right-auto" />
                  <input
                    type="text"
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                    placeholder={
                      locale === "en"
                        ? "Search procedures, warranty, fees..."
                        : "ابحث في الإجراءات، الرسوم، الضمان..."
                    }
                    className="w-full bg-white dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] rounded-2xl py-2.5 px-10 text-xs sm:text-sm text-slate-700 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-[#207281] shadow-xs"
                  />
                  {faqSearch && (
                    <button
                      type="button"
                      onClick={() => setFaqSearch("")}
                      className="absolute top-1/2 -translate-y-1/2 rtl:left-3.5 rtl:right-auto ltr:right-3.5 ltr:left-auto text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Accordion List */}
              <div className="space-y-3">
                {filteredFaqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={index}
                      className="bg-white dark:bg-[#0b2535] rounded-2xl border border-[#e8edf0] dark:border-[#144358] overflow-hidden transition-all shadow-xs"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        className="w-full p-4 sm:p-5 text-start flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#0f2f42] transition-colors"
                      >
                        <span className="font-extrabold text-xs sm:text-sm text-[#0a2c3d] dark:text-white">
                          {locale === "en" ? faq.qEn : faq.qAr}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                            isOpen ? "rotate-180 text-[#207281] dark:text-[#2dd4bf]" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed border-t border-slate-100 dark:border-[#144358] bg-[#f8fafb] dark:bg-[#071f2d]">
                          {locale === "en" ? faq.aEn : faq.aAr}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ==========================================
            4. DEDICATED CONSULTATION CTA BANNER
        =========================================== */}
        <section className="py-14 bg-gradient-to-r from-[#0a2c3d] via-[#103d52] to-[#207281] text-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="max-w-2xl text-center lg:text-start">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-teal-300 text-xs font-mono font-bold mb-3 backdrop-blur-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {locale === "en"
                      ? "FREE ADVISORY SUPPORT"
                      : "استشارة مجانية مع مستشار استقدام معتمد"}
                  </span>
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {locale === "en"
                    ? "Need Help with Musaned Visa Issuance or Documents?"
                    : "هل تحتاج مساعدة في استخراج تأشيرة مساند أو تجهيز أوراقك؟"}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-white/85 leading-relaxed">
                  {locale === "en"
                    ? "Our recruitment consultants in Unaizah are at your service to guide you step-by-step through the Musaned platform, verify your documents, and pick the perfect worker."
                    : "فريق مستشاري مكتب كفاءة للإستقدام بعنيزة رهن إشارتك لمساعدتك خطوة بخطوة في إصدار التأشيرة، تدقيق الوثائق، واختيار العاملة الأنسب لاحتياجات أسرتك."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <a
                  href={getWhatsAppUrl(
                    locale === "en"
                      ? "Hello Kafaa Recruitment, I need assistance with recruitment procedures and documents."
                      : "السلام عليكم مكتب كفاءة، أحتاج مساعدة في إجراءات ووثائق الاستقدام"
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

                <a
                  href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                  className="py-3 px-5 rounded-xl bg-white text-[#0a2c3d] hover:bg-slate-100 font-black text-xs sm:text-sm transition-all flex items-center gap-2 shadow-md"
                >
                  <Phone className="w-4 h-4 text-[#207281]" />
                  <span>{contactPhone}</span>
                </a>

                <Link
                  href="/workers"
                  className="py-3 px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0a2c3d] font-black text-xs sm:text-sm transition-all flex items-center gap-2 shadow-md"
                >
                  <span>
                    {locale === "en" ? "Explore CVs" : "تصفح السير الذاتية"}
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
