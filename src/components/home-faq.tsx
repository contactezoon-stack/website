"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import {
  HelpCircle,
  ChevronDown,
  Search,
  Phone,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  X,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";

export function HomeFaq() {
  const { t, locale } = useTranslation();
  const { getWhatsAppUrl, contactPhone } = useSystemSettings();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default

  const faqData = t.home.faq;

  // Filter items by category and search
  const filteredItems = useMemo(() => {
    return faqData.items.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.cat === activeCategory;
      const matchesSearch =
        searchQuery.trim() === "" ||
        item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.a.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [faqData.items, activeCategory, searchQuery]);

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const categories = [
    { key: "all", label: faqData.categories.all },
    { key: "contracts", label: faqData.categories.contracts },
    { key: "duration", label: faqData.categories.duration },
    { key: "musaned", label: faqData.categories.musaned },
    { key: "selection", label: faqData.categories.selection },
  ];

  return (
    <section id="faq" className="py-20 sm:py-24 bg-[#f8fafb] relative overflow-hidden">
      {/* Background Decorative Blobs */}
      <div className="absolute top-1/4 -start-32 w-96 h-96 bg-[#288596]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -end-32 w-96 h-96 bg-[#837c50]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#288596]/10 border border-[#288596]/20 text-[#288596] text-xs font-bold mb-4 shadow-2xs">
            <HelpCircle className="w-4 h-4 text-[#288596]" />
            <span>{faqData.badge}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight leading-snug">
            {faqData.title}
          </h2>

          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
            {faqData.subtitle}
          </p>

          {/* Quick Search Input */}
          <div className="mt-8 max-w-xl mx-auto relative">
            <div className="relative flex items-center">
              <Search className="w-5 h-5 text-slate-400 absolute start-4 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={faqData.searchPlaceholder}
                className="w-full ps-12 pe-10 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 placeholder-slate-400 shadow-sm focus:outline-hidden focus:border-[#288596] focus:ring-3 focus:ring-[#288596]/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute end-3.5 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.key);
                    setOpenIndex(0); // Reset to first item of category
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#288596] text-white shadow-md shadow-[#288596]/25 scale-[1.02]"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-[#f0f8f9] hover:text-[#288596]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion Questions List */}
        <div className="space-y-3.5">
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 shadow-sm">
              <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-700">
                {locale === "en"
                  ? "No matching questions found"
                  : "لم يتم العثور على أسئلة مطابقة للبحث"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
                className="mt-4 px-4 py-2 bg-[#288596]/10 text-[#288596] text-xs font-bold rounded-xl hover:bg-[#288596]/20 transition-colors cursor-pointer"
              >
                {locale === "en" ? "Show All Questions" : "إظهار كافة الأسئلة"}
              </button>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className={`bg-white rounded-2xl border transition-all duration-200 shadow-2xs overflow-hidden ${
                    isOpen
                      ? "border-[#288596] shadow-md shadow-[#288596]/10 ring-1 ring-[#288596]/20"
                      : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-colors ${
                          isOpen
                            ? "bg-[#288596] text-white"
                            : "bg-[#f0f8f9] text-[#288596] group-hover:bg-[#e4f3f5]"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3
                        className={`text-sm sm:text-base font-bold transition-colors leading-snug ${
                          isOpen
                            ? "text-[#288596]"
                            : "text-[#0a2c3d] group-hover:text-[#288596]"
                        }`}
                      >
                        {item.q}
                      </h3>
                    </div>

                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "bg-[#288596]/10 text-[#288596] rotate-180"
                          : "bg-slate-100 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-600"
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
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 sm:px-5 sm:pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-[#f8fafb]/60">
                          <div className="flex items-start gap-2.5 pt-3">
                            <CheckCircle2 className="w-4 h-4 text-[#288596] shrink-0 mt-0.5" />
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

        {/* Still Have Questions? Direct WhatsApp & Call Support Box */}
        <div className="mt-12 sm:mt-16 bg-gradient-to-br from-[#0a2c3d] via-[#103d52] to-[#207281] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          {/* Subtle Glow */}
          <div className="absolute top-0 end-0 w-64 h-64 bg-[#288596]/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-start space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#ffe082] text-xs font-bold backdrop-blur-xs border border-white/15">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{faqData.supportTitle}</span>
              </div>
              <h4 className="text-lg sm:text-xl font-extrabold text-white">
                {locale === "en"
                  ? "We're here to answer all your recruitment questions"
                  : "مستشارو كفاءة جاهزون لمساعدتك والإجابة على أي استفسار"}
              </h4>
              <p className="text-xs sm:text-sm text-white/80 max-w-xl">
                {faqData.supportDesc}
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <a
                href={getWhatsAppUrl(
                  locale === "en"
                    ? "Hello Kafaa Recruitment, I have an inquiry about domestic labor services."
                    : "السلام عليكم، لدي استفسار حول استقدام العمالة المنزلية"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 fill-white" />
                <span>{faqData.btnWhatsapp}</span>
              </a>

              <a
                href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs sm:text-sm font-bold shadow-2xs hover:scale-[1.02] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone className="w-4 h-4 text-[#ffe082]" />
                <span>{faqData.btnCall}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
