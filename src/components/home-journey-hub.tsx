"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import {
  HelpCircle,
  ChevronDown,
  Search,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Phone,
  X,
  Sparkles,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import Link from "next/link";

export function HomeJourneyHub() {
  const { t, locale, direction } = useTranslation();
  const { getWhatsAppUrl, contactPhone } = useSystemSettings();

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
      id="faq-section"
      className="py-16 sm:py-20 bg-[#f8fafb] dark:bg-[#061822] border-b border-[#e8edf0] dark:border-slate-800/80 relative overflow-hidden transition-colors duration-300"
      dir={direction}
    >
      {/* Decorative Background Accents */}
      <div className="absolute top-10 -start-20 w-80 h-80 bg-[#288596]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -end-20 w-80 h-80 bg-[#cca04c]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#288596]/10 dark:bg-teal-950/40 border border-[#288596]/20 dark:border-teal-700/40 text-[#288596] dark:text-teal-300 text-xs font-bold mb-3 shadow-2xs">
            <HelpCircle className="w-3.5 h-3.5 text-[#288596] dark:text-teal-300" />
            <span>{faqData.badge || (locale === "en" ? "Frequently Asked Questions" : "الأسئلة الشائعة")}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
            {faqData.title}
          </h2>

          <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {faqData.subtitle}
          </p>
        </div>

        {/* FAQ Controls & Search */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="w-full sm:max-w-md relative">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={faqSearchQuery}
                onChange={(e) => setFaqSearchQuery(e.target.value)}
                placeholder={faqData.searchPlaceholder}
                className="w-full ps-10 pe-9 py-2.5 bg-white dark:bg-[#0b2535] border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 shadow-2xs focus:outline-hidden focus:border-[#288596] focus:ring-2 focus:ring-[#288596]/15"
              />
              {faqSearchQuery && (
                <button
                  type="button"
                  onClick={() => setFaqSearchQuery("")}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 justify-center sm:justify-end w-full sm:w-auto">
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
                        : "bg-white dark:bg-[#0b2535] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-[#f0f8f9] dark:hover:bg-slate-800 hover:text-[#288596] dark:hover:text-teal-300"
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
              <div className="bg-white dark:bg-[#0b2535] rounded-2xl p-8 text-center border border-slate-200 dark:border-slate-700 shadow-2xs">
                <HelpCircle className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {locale === "en" ? "No matching questions" : "لم يتم العثور على نتائج مطابقة للبحث"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFaqSearchQuery("");
                    setActiveFaqCategory("all");
                  }}
                  className="mt-3 text-xs font-bold text-[#288596] dark:text-teal-300 hover:underline cursor-pointer"
                >
                  {locale === "en" ? "Clear Search Filters" : "إعادة ضبط البحث"}
                </button>
              </div>
            ) : (
              filteredFaqItems.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`bg-white dark:bg-[#0b2535] rounded-2xl border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? "border-[#288596] dark:border-teal-500 shadow-sm ring-1 ring-[#288596]/20 dark:ring-teal-500/20"
                        : "border-slate-200 dark:border-slate-700/70 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-start cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-colors ${
                            isOpen
                              ? "bg-[#288596] text-white"
                              : "bg-[#f0f8f9] dark:bg-slate-800 text-[#288596] dark:text-teal-300 group-hover:bg-[#288596]/10"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3
                          className={`text-xs sm:text-sm font-bold transition-colors leading-snug ${
                            isOpen
                              ? "text-[#288596] dark:text-teal-300"
                              : "text-[#0a2c3d] dark:text-slate-100 group-hover:text-[#288596] dark:group-hover:text-teal-300"
                          }`}
                        >
                          {item.q}
                        </h3>
                      </div>

                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? "bg-[#288596]/10 dark:bg-teal-900/40 text-[#288596] dark:text-teal-300 rotate-180"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700"
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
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
                          <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 bg-[#f8fafb]/70 dark:bg-[#071a24]/90">
                            <div className="flex items-start gap-2.5 pt-3">
                              <CheckCircle2 className="w-4 h-4 text-[#288596] dark:text-teal-400 shrink-0 mt-0.5" />
                              <p className="flex-1 text-slate-700 dark:text-slate-200 font-medium">{item.a}</p>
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

          {/* Quick Support / Contact Strip */}
          <div className="bg-gradient-to-r from-[#0a2c3d] to-[#207281] rounded-2xl p-5 sm:p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm mt-8">
            <div className="flex items-center gap-3 text-center sm:text-start">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#ffe082]" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold">
                  {faqData.supportTitle || (locale === "en" ? "Have a question not listed here?" : "لم تجد إجابة لسؤالك؟")}
                </h4>
                <p className="text-[11px] text-white/80 mt-0.5">
                  {faqData.supportDesc || (locale === "en" ? "Our customer consultants are ready to assist you right away." : "مستشارو خدمة العملاء في كفاءة جاهزون للرد الفوري على مدار الساعة.")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              <a
                href={getWhatsAppUrl(
                  locale === "en"
                    ? "Hello Kafaa Recruitment, I have an inquiry regarding recruitment services."
                    : "السلام عليكم، لدي استفسار بخصوص الاستقدام"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black rounded-xl shadow-xs transition-transform hover:scale-105 flex items-center gap-2"
              >
                <WhatsAppIcon className="w-4 h-4 fill-white" />
                <span>{faqData.btnWhatsapp || (locale === "en" ? "WhatsApp Us" : "محادثة واتساب")}</span>
              </a>

              <a
                href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-all flex items-center gap-2"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{faqData.btnCall || contactPhone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Convenient alias
export const HomeFaq = HomeJourneyHub;
