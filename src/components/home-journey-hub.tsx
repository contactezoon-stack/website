"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/i18n/context";
import {
  FileSearch,
  FileCheck2,
  Stethoscope,
  PlaneTakeoff,
  UserCheck,
  CreditCard,
  FileText,
  HelpCircle,
  ChevronDown,
  Search,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Phone,
  MessageCircle,
  X,
  Compass,
  FileCheck,
} from "lucide-react";
import Link from "next/link";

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

export function HomeJourneyHub() {
  const { t, locale, direction } = useTranslation();
  const [activeTab, setActiveTab] = useState<"steps" | "requirements" | "faq">("steps");

  // FAQ state
  const [activeFaqCategory, setActiveFaqCategory] = useState<string>("all");
  const [faqSearchQuery, setFaqSearchQuery] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const faqData = t.home.faq;

  // Filter FAQ items
  const filteredFaqItems = useMemo(() => {
    return faqData.items.filter((item) => {
      const matchesCategory =
        activeFaqCategory === "all" || item.cat === activeFaqCategory;
      const matchesSearch =
        faqSearchQuery.trim() === "" ||
        item.q.toLowerCase().includes(faqSearchQuery.toLowerCase()) ||
        item.a.toLowerCase().includes(faqSearchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [faqData.items, activeFaqCategory, faqSearchQuery]);

  const faqCategories = [
    { key: "all", label: faqData.categories.all },
    { key: "contracts", label: faqData.categories.contracts },
    { key: "duration", label: faqData.categories.duration },
    { key: "musaned", label: faqData.categories.musaned },
    { key: "selection", label: faqData.categories.selection },
  ];

  return (
    <section
      id="journey-hub"
      className="py-16 sm:py-20 bg-[#f8fafb] border-b border-[#e8edf0] relative overflow-hidden"
      dir={direction}
    >
      {/* Decorative Background Accents */}
      <div className="absolute top-10 -start-20 w-80 h-80 bg-[#288596]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -end-20 w-80 h-80 bg-[#837c50]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#288596]/10 border border-[#288596]/20 text-[#288596] text-xs font-bold mb-3 shadow-2xs">
            <Compass className="w-3.5 h-3.5 text-[#288596]" />
            <span>{locale === "en" ? "Recruitment Knowledge & Procedures" : "دليل وإجراءات الاستقدام الشاملة"}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
            {locale === "en"
              ? "Everything You Need for a Seamless Journey"
              : "كل ما تحتاجه لرحلة استقدام موثوقة وميسرة"}
          </h2>

          <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            {locale === "en"
              ? "Learn about official Musaned steps, required documents, and answers to common inquiries in one interactive hub."
              : "تعرّف على خطوات منصة مساند، المستندات المطلوبة، وإجابات الأسئلة الشائعة في مكان واحد مدمج وسهل."}
          </p>

          {/* Interactive Navigation Tabs */}
          <div className="mt-8 inline-flex p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm max-w-full overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("steps")}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "steps"
                  ? "bg-[#288596] text-white shadow-md shadow-[#288596]/20"
                  : "text-slate-600 hover:text-[#288596] hover:bg-[#f0f8f9]"
              }`}
            >
              <PlaneTakeoff className="w-4 h-4 shrink-0" />
              <span>{locale === "en" ? "1. Official Steps" : "1. خطوات الاستقدام"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("requirements")}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "requirements"
                  ? "bg-[#288596] text-white shadow-md shadow-[#288596]/20"
                  : "text-slate-600 hover:text-[#288596] hover:bg-[#f0f8f9]"
              }`}
            >
              <FileCheck className="w-4 h-4 shrink-0" />
              <span>{locale === "en" ? "2. Requirements" : "2. الشروط والمستندات"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("faq")}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "faq"
                  ? "bg-[#288596] text-white shadow-md shadow-[#288596]/20"
                  : "text-slate-600 hover:text-[#288596] hover:bg-[#f0f8f9]"
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>{locale === "en" ? "3. Common FAQs" : "3. الأسئلة الشائعة"}</span>
            </button>
          </div>
        </div>

        {/* Tab Content Display with Smooth Animation */}
        <AnimatePresence mode="wait">
          {/* TAB 1: STEPS */}
          {activeTab === "steps" && (
            <motion.div
              key="tab-steps"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* 4 Steps Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {STEPS.map((s, idx) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={s.step}
                      className="bg-white border border-slate-200 hover:border-[#288596] rounded-2xl p-5 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
                    >
                      <div>
                        {/* Header: Step Number & Badge */}
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span className="font-mono text-xl sm:text-2xl font-black text-[#288596]/35 group-hover:text-[#288596] transition-colors">
                            {s.step}
                          </span>
                          <span className="text-[10px] font-bold text-[#837c50] bg-[#fdfbf7] border border-[#837c50]/20 px-2.5 py-0.5 rounded-full">
                            {locale === "en" ? s.badgeEn : s.badgeAr}
                          </span>
                        </div>

                        {/* Icon */}
                        <div className="w-12 h-12 rounded-xl bg-[#f0f8f9] text-[#288596] flex items-center justify-center mb-4 group-hover:bg-[#288596] group-hover:text-white transition-all shadow-2xs">
                          <Icon className="w-6 h-6" />
                        </div>

                        {/* Content */}
                        <h3 className="font-bold text-sm sm:text-base text-[#0a2c3d] group-hover:text-[#288596] transition-colors">
                          {locale === "en" ? s.titleEn : s.titleAr}
                        </h3>

                        <p className="text-xs text-slate-500 leading-relaxed mt-2">
                          {locale === "en" ? s.descEn : s.descAr}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold text-[#288596]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#288596]" />
                        <span>{locale === "en" ? "Musaned Verified" : "موثق عبر مساند"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Steps Quick Action Strip */}
              <div className="bg-gradient-to-r from-[#0a2c3d] to-[#207281] rounded-2xl p-5 sm:p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#ffe082]" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold">
                      {locale === "en"
                        ? "Official 90-day replacement warranty begins upon arrival"
                        : "ضمان رسمي شامل لمدة 90 يوماً يبدأ فور استلام العاملة"}
                    </h4>
                    <p className="text-[11px] text-white/80">
                      {locale === "en"
                        ? "100% compliant with Ministry of Human Resources regulations"
                        : "حماية تعاقدية ومالية كاملة عبر العقد الإلكتروني الموحد"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href="/procedures"
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5"
                  >
                    <span>{locale === "en" ? "Full Procedures Guide" : "دليل الإجراءات المفصل"}</span>
                  </Link>

                  <Link
                    href="/workers"
                    className="px-5 py-2.5 rounded-xl bg-[#288596] hover:bg-[#1f6b78] text-white text-xs font-bold transition-all shadow-sm hover:scale-[1.02] flex items-center gap-2"
                  >
                    <span>{locale === "en" ? "Start Recruitment Now" : "ابدأ طلب الاستقدام الآن"}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: REQUIREMENTS */}
          {activeTab === "requirements" && (
            <motion.div
              key="tab-requirements"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {REQUIREMENTS.map((req, idx) => {
                  const Icon = req.icon;
                  return (
                    <div
                      key={req.step}
                      className="bg-white border border-slate-200 hover:border-[#288596] rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="w-8 h-8 rounded-full bg-[#f0f8f9] text-[#288596] font-mono text-xs font-extrabold flex items-center justify-center">
                            {req.step}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            {locale === "en" ? "Required" : "إلزامي"}
                          </span>
                        </div>

                        <div className="w-12 h-12 rounded-xl bg-[#f0f8f9] text-[#288596] flex items-center justify-center mb-4 group-hover:bg-[#288596] group-hover:text-white transition-all shadow-2xs">
                          <Icon className="w-6 h-6" />
                        </div>

                        <h3 className="text-sm sm:text-base font-bold text-[#0a2c3d] group-hover:text-[#288596] transition-colors leading-snug">
                          {locale === "en" ? req.titleEn : req.titleAr}
                        </h3>

                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                          {locale === "en" ? req.descEn : req.descAr}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{locale === "en" ? "Absher & SADAD Verification" : "تحقق حكومي رقمي"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Helpful Direct Link */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-start shadow-2xs">
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#0a2c3d]">
                    {locale === "en"
                      ? "Need help issuing the visa or checking financial solvency?"
                      : "تحتاج مساعدة في استخراج التأشيرة أو فحص القدرة المالية؟"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {locale === "en"
                      ? "Our customer consultants will guide you through Musaned within minutes."
                      : "فريق خدمة العملاء جاهز لإرشادك خطوة بخطوة عبر مساند."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href="/requirements"
                    className="px-4 py-2 bg-[#f0f8f9] hover:bg-[#e4f3f5] text-[#288596] text-xs font-bold rounded-xl border border-[#288596]/30 transition-all flex items-center gap-1.5"
                  >
                    <span>{locale === "en" ? "Full Checklist & Solvency" : "قائمة الوثائق والحاسبة"}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href="https://api.whatsapp.com/send?phone=966532986666&text=السلام%20عليكم%20احتاج%20مساعدة%20في%20متطلبات%20الاستقدام"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-white" />
                    <span>{locale === "en" ? "Chat on WhatsApp" : "تواصل عبر الواتساب"}</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: FAQ */}
          {activeTab === "faq" && (
            <motion.div
              key="tab-faq"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* FAQ Search and Filter Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Search */}
                <div className="w-full sm:max-w-md relative">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={faqSearchQuery}
                    onChange={(e) => setFaqSearchQuery(e.target.value)}
                    placeholder={faqData.searchPlaceholder}
                    className="w-full ps-10 pe-9 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 shadow-2xs focus:outline-hidden focus:border-[#288596] focus:ring-2 focus:ring-[#288596]/15"
                  />
                  {faqSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setFaqSearchQuery("")}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Category Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {faqCategories.map((cat) => {
                    const isActive = activeFaqCategory === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => {
                          setActiveFaqCategory(cat.key);
                          setOpenFaqIndex(0);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? "bg-[#288596] text-white shadow-xs"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-[#f0f8f9] hover:text-[#288596]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* FAQ Accordion Items */}
              <div className="space-y-3">
                {filteredFaqItems.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 shadow-2xs">
                    <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-700">
                      {locale === "en" ? "No matching questions" : "لم يتم العثور على نتائج"}
                    </p>
                  </div>
                ) : (
                  filteredFaqItems.map((item, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={idx}
                        className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden ${
                          isOpen
                            ? "border-[#288596] shadow-sm ring-1 ring-[#288596]/20"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full p-4 flex items-center justify-between gap-3 text-start cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold shrink-0 transition-colors ${
                                isOpen
                                  ? "bg-[#288596] text-white"
                                  : "bg-[#f0f8f9] text-[#288596]"
                              }`}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <h3
                              className={`text-xs sm:text-sm font-bold transition-colors leading-snug ${
                                isOpen
                                  ? "text-[#288596]"
                                  : "text-[#0a2c3d] group-hover:text-[#288596]"
                              }`}
                            >
                              {item.q}
                            </h3>
                          </div>

                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                              isOpen
                                ? "bg-[#288596]/10 text-[#288596] rotate-180"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </div>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-[#f8fafb]/60">
                                <div className="flex items-start gap-2 pt-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#288596] shrink-0 mt-0.5" />
                                  <p className="flex-1">{item.a}</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>

              {/* View All FAQs in Procedures Guide Link */}
              <div className="pt-2 text-center">
                <Link
                  href="/procedures#faq"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f0f8f9] hover:bg-[#288596] text-[#288596] hover:text-white border border-[#288596]/20 text-xs font-bold transition-all shadow-2xs group"
                >
                  <HelpCircle className="w-4 h-4 text-[#288596] group-hover:text-white transition-colors" />
                  <span>{locale === "en" ? "View All Procedures FAQs & 90-Day Warranty" : "عرض المزيد من الأسئلة والضمان في صفحة الإجراءات"}</span>
                  <ArrowIcon className="w-3.5 h-3.5 text-[#288596] group-hover:text-white transition-colors" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
