"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Search,
  ChevronDown,
  Check,
  X,
  Globe2,
  Sparkles,
  Flame,
  Building2,
} from "lucide-react";
import { ALL_WORLD_COUNTRIES, GlobalCountryData } from "@/data/all-world-countries";
import { CountryFlag } from "@/components/ui/country-flag";
import { useTranslation } from "@/i18n/context";

// Predefined prominent country groups for fast tabbed navigation
const TOP_RECRUITMENT_CODES = new Set([
  "PH", "ID", "VN", "TH", "MM", "KH", "LK", "BD", "IN", "NP", "PK",
  "ET", "KE", "UG", "BI", "RW", "MG", "TZ", "ER", "SL", "GH", "NG",
  "SN", "CI", "CM", "MA", "EG"
]);

const ARAB_CODES = new Set([
  "SA", "AE", "QA", "KW", "BH", "OM", "IQ", "PS", "JO", "LB", "SY",
  "YE", "SD", "LY", "TN", "DZ", "MR", "SO", "DJ", "KM"
]);

interface CountrySelectComboboxProps {
  value: string; // ISO 2-letter code e.g. "PH"
  onChange: (country: GlobalCountryData) => void;
  placeholder?: string;
  className?: string;
}

export function CountrySelectCombobox({
  value,
  onChange,
  placeholder,
  className = "",
}: CountrySelectComboboxProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const defaultPlaceholder = placeholder || (isAr ? "اختر الدولة من قائمة دول العالم..." : "Select country from global catalog...");

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "top" | "arab">("all");
  const [visibleLimit, setVisibleLimit] = useState(35);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Selected country object
  const selectedCountry = useMemo(() => {
    if (!value) return null;
    return ALL_WORLD_COUNTRIES.find(
      (c) => c.code.toUpperCase() === value.toUpperCase()
    );
  }, [value]);

  // Reset visible limit on search or tab change
  useEffect(() => {
    const timer = window.setTimeout(() => setVisibleLimit(35), 0);
    return () => window.clearTimeout(timer);
  }, [search, activeTab]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);
      return () => clearTimeout(timer);
    }
    const resetTimer = window.setTimeout(() => {
      setSearch("");
      setActiveTab("all");
      setVisibleLimit(35);
    }, 0);
    return () => window.clearTimeout(resetTimer);
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Filtered countries based on search and active tab
  const filteredCountries = useMemo(() => {
    let list = ALL_WORLD_COUNTRIES;

    if (activeTab === "top") {
      list = list.filter((c) => TOP_RECRUITMENT_CODES.has(c.code));
    } else if (activeTab === "arab") {
      list = list.filter((c) => ARAB_CODES.has(c.code));
    }

    if (!search.trim()) return list;

    const q = search.trim().toLowerCase();
    return list.filter(
      (c) =>
        c.nameAr.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.nationalityAr.toLowerCase().includes(q) ||
        c.nationalityEn.toLowerCase().includes(q) ||
        c.phonePrefix.includes(q)
    );
  }, [search, activeTab]);

  const handleSelect = (country: GlobalCountryData) => {
    onChange(country);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`} dir={direction}>
      {/* Combobox Trigger Button */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className={`w-full min-h-[52px] bg-white border-2 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-all duration-200 select-none shadow-xs ${
          isOpen
            ? "border-[#207281] ring-4 ring-[#207281]/15 shadow-md"
            : "border-teal-500/40 hover:border-[#207281] hover:bg-slate-50/50"
        }`}
      >
        {selectedCountry ? (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="relative shrink-0 w-9 h-6.5 rounded-lg border border-slate-200 shadow-2xs overflow-hidden flex items-center justify-center bg-slate-50">
              <CountryFlag
                code={selectedCountry.code}
                name={isAr ? selectedCountry.nameAr : selectedCountry.nameEn}
                emoji={selectedCountry.emoji}
                format="svg"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="text-sm font-black text-slate-900 truncate">
                {isAr ? selectedCountry.nameAr : selectedCountry.nameEn}
              </span>
              <span className="text-xs font-sans text-slate-500 hidden sm:inline">
                ({isAr ? selectedCountry.nameEn : selectedCountry.nameAr})
              </span>
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                {selectedCountry.code}
              </span>
              <span className="font-mono text-[11px] font-bold text-[#207281] bg-teal-50/60 px-2 py-0.5 rounded-md border border-teal-100" dir="ltr">
                {selectedCountry.phonePrefix}
              </span>
              <span className="text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md hidden md:inline">
                {isAr ? "الجنسية" : "Nationality"}: {isAr ? selectedCountry.nationalityAr : selectedCountry.nationalityEn}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-slate-400">
            <Globe2 className="w-5 h-5 text-teal-600 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-slate-600">
              {defaultPlaceholder}
            </span>
            <span className="text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full border border-teal-200">
              {ALL_WORLD_COUNTRIES.length} {isAr ? "دولة متاحة" : "countries"}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
          {selectedCountry && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange({
                  code: "",
                  nameAr: "",
                  nameEn: "",
                  nationalityAr: "",
                  nationalityEn: "",
                  emoji: "🌐",
                  phonePrefix: "+",
                  defaultSalary: 1200,
                  defaultPrice: 11500,
                });
              }}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title={isAr ? "إلغاء التحديد" : "Clear selection"}
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <ChevronDown
            className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#207281]" : ""
            }`}
          />
        </div>
      </div>

      {/* Floating Dropdown Popover */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white rounded-2xl shadow-2xl border-2 border-teal-500/30 overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[380px]">
          {/* 1. Integrated Search Bar */}
          <div className="p-3 bg-gradient-to-r from-teal-50/90 via-slate-50 to-white border-b border-slate-100 space-y-2">
            <div className="relative">
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث بالاسم العربي، الإنجليزي، الرمز (PH)، المفتاح (+966)..."
                    : "Search by Arabic/English name, ISO code (PH), prefix (+966)..."
                }
                className="w-full bg-white border border-teal-300 rounded-xl rtl:pr-9 rtl:pl-9 ltr:pl-9 ltr:pr-9 py-2.5 text-xs sm:text-sm font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 shadow-2xs transition"
              />
              <Search className="w-4 h-4 text-teal-600 absolute rtl:right-3 ltr:left-3 top-3 pointer-events-none" />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 absolute rtl:left-2.5 ltr:right-2.5 top-2.5 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* 2. Fast Navigation Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11px] scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition cursor-pointer ${
                  activeTab === "all"
                    ? "bg-[#207281] text-white shadow-2xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {isAr ? "جميع الدول" : "All Countries"} ({ALL_WORLD_COUNTRIES.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("top")}
                className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition flex items-center gap-1 cursor-pointer ${
                  activeTab === "top"
                    ? "bg-[#207281] text-white shadow-2xs"
                    : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                }`}
              >
                <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                <span>{isAr ? "أبرز دول الاستقدام" : "Top Corridors"} ({TOP_RECRUITMENT_CODES.size})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("arab")}
                className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition flex items-center gap-1 cursor-pointer ${
                  activeTab === "arab"
                    ? "bg-[#207281] text-white shadow-2xs"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                }`}
              >
                <Building2 className="w-3 h-3 text-emerald-600" />
                <span>{isAr ? "الدول العربية والخليجية" : "Arab & GCC"} ({ARAB_CODES.size})</span>
              </button>
            </div>
          </div>

          {/* 3. Results Counter Header */}
          <div className="px-4 py-1.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span>
              {search ? (
                isAr ? (
                  <>نتائج البحث: <strong className="text-teal-700">{filteredCountries.length}</strong> دولة مطابقة</>
                ) : (
                  <>Results: <strong className="text-teal-700">{filteredCountries.length}</strong> matching countries</>
                )
              ) : (
                isAr ? (
                  <>القائمة: <strong className="text-slate-700">{filteredCountries.length}</strong> دولة</>
                ) : (
                  <>Catalog: <strong className="text-slate-700">{filteredCountries.length}</strong> countries</>
                )
              )}
            </span>
            <span className="text-[10px] text-slate-400">
              {isAr ? "انقر لاختيار الدولة وتعبئة العلم" : "Click to select country & auto-link flag"}
            </span>
          </div>

          {/* 4. Scrollable Country Rows List */}
          <div className="overflow-y-auto flex-1 divide-y divide-slate-100 p-1.5">
            {filteredCountries.length > 0 ? (
              <>
                {filteredCountries.slice(0, visibleLimit).map((c) => {
                  const isSelected =
                    selectedCountry?.code.toUpperCase() === c.code.toUpperCase();
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleSelect(c)}
                      className={`w-full p-2.5 rounded-xl flex items-center justify-between gap-3 text-start transition cursor-pointer ${
                        isSelected
                          ? "bg-teal-50/90 border border-teal-300 shadow-2xs"
                          : "hover:bg-slate-50 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Instant Zero-Lag Flag Emoji */}
                        <div className="w-8 h-6.5 rounded-lg bg-slate-100/90 border border-slate-200 flex items-center justify-center text-lg select-none shrink-0 shadow-2xs">
                          {c.emoji}
                        </div>

                        {/* Names & Badges */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-black text-slate-900">
                              {isAr ? c.nameAr : c.nameEn}
                            </span>
                            <span className="text-xs font-sans text-slate-500">
                              ({isAr ? c.nameEn : c.nameAr})
                            </span>
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {c.code}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                            <span>
                              {isAr ? "الجنسية" : "Nationality"}:{" "}
                              <strong className="text-slate-700">
                                {isAr ? c.nationalityAr : c.nationalityEn}
                              </strong>
                            </span>
                            <span>•</span>
                            <span>
                              {isAr ? "المفتاح" : "Prefix"}:{" "}
                              <strong className="font-mono text-[#207281] font-bold" dir="ltr">
                                {c.phonePrefix}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Checkmark indicator */}
                      <div className="shrink-0 flex items-center gap-2">
                        {TOP_RECRUITMENT_CODES.has(c.code) && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 hidden sm:inline">
                            {isAr ? "شائع ⭐" : "Popular ⭐"}
                          </span>
                        )}
                        {isSelected ? (
                          <div className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-xs">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full border border-slate-200 flex items-center justify-center text-transparent hover:border-teal-400">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}

                {/* Load More Button if remaining */}
                {filteredCountries.length > visibleLimit && (
                  <div className="p-2 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setVisibleLimit((prev) => prev + 50);
                      }}
                      className="w-full py-2 px-3 text-xs font-bold text-[#207281] bg-teal-50/70 hover:bg-teal-100 rounded-xl border border-teal-200 transition cursor-pointer"
                    >
                      {isAr ? "عرض المزيد من الدول" : "Load more countries"} ({filteredCountries.length - visibleLimit} {isAr ? "دولة متبقية" : "remaining"}) +
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-10 px-4 text-center space-y-2">
                <Globe2 className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-700">
                  {isAr ? "لم يتم العثور على أي دولة مطابقة لـ" : "No countries match"} &quot;{search}&quot;
                </p>
                <p className="text-[11px] text-slate-400">
                  {isAr
                    ? "تأكد من كتابة الاسم باللغة العربية أو الإنجليزية أو رمز الدولة بدقة"
                    : "Please check the spelling in Arabic or English, or verify the country code"}
                </p>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-2 text-xs font-bold text-[#207281] hover:underline cursor-pointer"
                >
                  {isAr ? "إعادة تعيين البحث" : "Reset Search"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
