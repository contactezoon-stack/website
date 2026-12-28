"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  RotateCcw,
  X,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Check,
  Sparkles,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { WorkerFilterState, WorkerCV } from "@/types/worker";
import { NATIONALITIES_LIST, PROFESSIONS_LIST } from "@/data/workers-data";
import { canonicalizeNationality } from "@/lib/utils/nationality";
import { matchesProfession, OTHER_PROFESSIONS } from "@/lib/utils/profession";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";

interface WorkersFiltersProps {
  filters: WorkerFilterState;
  onFilterChange: (filters: Partial<WorkerFilterState>) => void;
  onResetFilters: () => void;
  totalCount: number;
  filteredCount: number;
  workers?: WorkerCV[];
}

export function WorkersFilters({
  filters,
  onFilterChange,
  onResetFilters,
  totalCount,
  filteredCount,
  workers,
}: WorkersFiltersProps) {
  const { locale } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeFiltersCount = [
    filters.searchQuery !== "",
    filters.nationality !== "all",
    filters.profession !== "all",
    filters.gender !== "all",
    filters.religion !== "all",
    filters.experience !== "all",
    filters.maritalStatus !== "all",
    filters.ageRange !== "all",
  ].filter(Boolean).length;

  const isFiltered = activeFiltersCount > 0;

  // The numbers beside the countries and jobs follow the chosen side (women or men).
  const ofGender = (workers ?? []).filter((w) => filters.gender === "all" || w.gender === filters.gender);

  // Changing the side drops a chosen job that nobody on the new side has.
  const chooseGender = (gender: string) => {
    const kept = (workers ?? []).some((w) => (gender === "all" || w.gender === gender) && matchesProfession(w, filters.profession));
    onFilterChange({ gender, ...(kept ? {} : { profession: "all" }) });
  };

  // Helper: get count per nationality
  const getNationalityCount = (natId: string) => {
    const list = ofGender;
    if (natId === "all") return list.length;
    const targetCanonical = canonicalizeNationality(natId);
    return list.filter((w) => {
      const workerCanonical = canonicalizeNationality(w.nationality || w.nationalityAr || w.nationalityEn || "");
      return workerCanonical === targetCanonical;
    }).length;
  };

  // Helper: get count per profession
  const getProfessionCount = (profId: string) => {
    const list = ofGender;
    if (profId === "all") return list.length;
    return list.filter((w) => matchesProfession(w, profId)).length;
  };

  return (
    <div className="w-full">
      {/* Mobile Toggle Button */}
      <div className="lg:hidden mb-4">
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="w-full py-3.5 px-4 rounded-2xl bg-white dark:bg-[#0b2535] border border-slate-200 dark:border-[#144358] text-[#0a2c3d] dark:text-white font-bold text-xs shadow-xs flex items-center justify-between transition-all"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#207281] dark:text-[#2dd4bf]" />
            <span>{locale === "en" ? "Filter Workers" : "تصفية وفلاتر السير الذاتية"}</span>
            {activeFiltersCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#207281] text-white text-xs font-black flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </div>
          {mobileOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>

      {/* Main Sidebar Filter Box */}
      <div
        className={`${
          mobileOpen ? "block" : "hidden"
        } lg:block bg-white dark:bg-[#0b2535] rounded-3xl border border-[#e8edf0] dark:border-[#144358] shadow-sm p-5 sm:p-6 sticky top-24 space-y-6`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#144358]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-[#2dd4bf] flex items-center justify-center font-bold">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#0a2c3d] dark:text-white">
                {locale === "en" ? "Filter Results" : "تصفية السير الذاتية"}
              </h3>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-bold block">
                {locale === "en"
                  ? `${filteredCount} of ${totalCount} CVs available`
                  : `${filteredCount} من أصل ${totalCount} سيرة متاحة`}
              </span>
            </div>
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/40 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
              title={locale === "en" ? "Reset All" : "إعادة ضبط"}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{locale === "en" ? "Reset" : "إلغاء"}</span>
            </button>
          )}
        </div>

        {/* 1. Search Query Input */}
        <div>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
            {locale === "en" ? "Search" : "البحث السريع"}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 rtl:right-3.5 rtl:left-auto ltr:left-3.5 ltr:right-auto" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
              placeholder={
                locale === "en"
                  ? "Code, name, skill..."
                  : "كود السيرة، الاسم، المهارة..."
              }
              className="w-full rtl:pr-9 rtl:pl-8 ltr:pl-9 ltr:pr-8 py-2.5 bg-[#f8fafb] dark:bg-[#071f2d] border border-slate-200/90 dark:border-[#144358] rounded-xl text-xs font-medium text-slate-800 dark:text-white focus:outline-hidden focus:border-[#207281] focus:bg-white dark:focus:bg-[#071f2d] transition-all"
            />
            {filters.searchQuery && (
              <button
                type="button"
                onClick={() => onFilterChange({ searchQuery: "" })}
                className="absolute top-1/2 -translate-y-1/2 rtl:left-2.5 rtl:right-auto ltr:right-2.5 ltr:left-auto text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Women / Men Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-2">
            {locale === "en" ? "Women / Men" : "نسائي / رجالي"}
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f8fafb] dark:bg-[#071f2d] rounded-2xl border border-slate-200/80 dark:border-[#144358] text-xs">
            {[
              { id: "all", ar: "الكل", en: "All" },
              { id: "female", ar: "نسائي", en: "Women" },
              { id: "male", ar: "رجالي", en: "Men" },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={filters.gender === g.id}
                onClick={() => chooseGender(g.id)}
                className={`py-2 rounded-xl font-bold transition-all cursor-pointer text-center text-xs ${
                  filters.gender === g.id
                    ? "bg-white dark:bg-[#165662] text-[#207281] dark:text-white shadow-2xs font-extrabold"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {locale === "en" ? g.en : g.ar}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Nationality (Country) Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-2.5">
            {locale === "en" ? "Country / Nationality" : "دولة الاستقدام (الجنسية)"}
          </label>
          <div className="space-y-1">
            {NATIONALITIES_LIST.map((nat) => {
              const isSelected = canonicalizeNationality(filters.nationality) === nat.id;
              const count = getNationalityCount(nat.id);
              return (
                <button
                  key={nat.id}
                  type="button"
                  onClick={() => onFilterChange({ nationality: nat.id })}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#207281] text-white shadow-2xs font-extrabold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-[#f8fafb] dark:hover:bg-[#0f2f42]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {nat.flagUrl ? (
                      <img
                        src={nat.flagUrl}
                        alt={nat.nameAr}
                        className="w-4 h-3 rounded-xs object-cover border border-slate-200 dark:border-[#144358] shadow-2xs shrink-0"
                      />
                    ) : (
                      <span className="text-sm">{nat.flag}</span>
                    )}
                    <span>{locale === "en" ? nat.nameEn : nat.nameAr}</span>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Profession Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-2.5">
            {locale === "en" ? "Profession" : "المهنة المطلوبة"}
          </label>
          <div className="space-y-1">
            {[
              ...PROFESSIONS_LIST.filter(
                (p) => filters.gender !== "male" || p.id === "all" || filters.profession === p.id || getProfessionCount(p.id) > 0,
              ),
              ...OTHER_PROFESSIONS.filter((p) => filters.profession === p.id || getProfessionCount(p.id) > 0),
            ].map((prof) => {
              const isSelected = filters.profession === prof.id;
              const count = getProfessionCount(prof.id);
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => onFilterChange({ profession: prof.id })}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#207281] text-white shadow-2xs font-extrabold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-[#f8fafb] dark:hover:bg-[#0f2f42]"
                  }`}
                >
                  <span>{locale === "en" ? prof.nameEn : prof.nameAr}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Religion Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-2">
            {locale === "en" ? "Religion" : "الديانة"}
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f8fafb] dark:bg-[#071f2d] rounded-2xl border border-slate-200/80 dark:border-[#144358] text-xs">
            <button
              type="button"
              onClick={() => onFilterChange({ religion: "all" })}
              className={`py-2 rounded-xl font-bold transition-all cursor-pointer text-center text-xs ${
                filters.religion === "all"
                  ? "bg-white dark:bg-[#165662] text-[#207281] dark:text-white shadow-2xs font-extrabold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {locale === "en" ? "All" : "الكل"}
            </button>
            <button
              type="button"
              onClick={() => onFilterChange({ religion: "muslim" })}
              className={`py-2 rounded-xl font-bold transition-all cursor-pointer text-center text-xs ${
                filters.religion === "muslim"
                  ? "bg-white dark:bg-[#165662] text-[#207281] dark:text-white shadow-2xs font-extrabold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {locale === "en" ? "Muslim" : "مسلمة"}
            </button>
            <button
              type="button"
              onClick={() => onFilterChange({ religion: "non_muslim" })}
              className={`py-2 rounded-xl font-bold transition-all cursor-pointer text-center text-xs ${
                filters.religion === "non_muslim"
                  ? "bg-white dark:bg-[#165662] text-[#207281] dark:text-white shadow-2xs font-extrabold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {locale === "en" ? "Non-Muslim" : "غير مسلمة"}
            </button>
          </div>
        </div>

        {/* 5. Previous Experience Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-2">
            {locale === "en" ? "Previous Experience" : "الخبرة السابقة"}
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f8fafb] dark:bg-[#071f2d] rounded-2xl border border-slate-200/80 dark:border-[#144358] text-xs">
            <button
              type="button"
              onClick={() => onFilterChange({ experience: "all" })}
              className={`py-2 rounded-xl font-bold transition-all cursor-pointer text-center text-xs ${
                filters.experience === "all"
                  ? "bg-white dark:bg-[#165662] text-[#207281] dark:text-white shadow-2xs font-extrabold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {locale === "en" ? "All" : "الكل"}
            </button>
            <button
              type="button"
              onClick={() => onFilterChange({ experience: "has_gcc_exp" })}
              className={`py-2 rounded-xl font-bold transition-all cursor-pointer text-center text-xs ${
                filters.experience === "has_gcc_exp"
                  ? "bg-white dark:bg-[#165662] text-[#207281] dark:text-white shadow-2xs font-extrabold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {locale === "en" ? "Experienced" : "ذات خبرة"}
            </button>
            <button
              type="button"
              onClick={() => onFilterChange({ experience: "first_timer" })}
              className={`py-2 rounded-xl font-bold transition-all cursor-pointer text-center text-xs ${
                filters.experience === "first_timer"
                  ? "bg-white dark:bg-[#165662] text-[#207281] dark:text-white shadow-2xs font-extrabold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {locale === "en" ? "New" : "جديدة"}
            </button>
          </div>
        </div>

        {/* 6. Age Range Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-2">
            {locale === "en" ? "Age Group" : "الفئة العمرية"}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: "all", labelAr: "جميع الأعمار", labelEn: "All Ages" },
              { id: "21-29", labelAr: "21 - 29 سنة", labelEn: "21 - 29" },
              { id: "30-39", labelAr: "30 - 39 سنة", labelEn: "30 - 39" },
              { id: "40+", labelAr: "40+ سنة", labelEn: "40+ Years" },
            ].map((age) => {
              const isSelected = filters.ageRange === age.id;
              return (
                <button
                  key={age.id}
                  type="button"
                  onClick={() => onFilterChange({ ageRange: age.id })}
                  className={`py-2 px-2.5 rounded-xl text-center text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#207281] text-white shadow-2xs font-extrabold"
                      : "bg-[#f8fafb] dark:bg-[#071f2d] text-slate-700 dark:text-slate-200 hover:bg-[#eef5f6] dark:hover:bg-[#0f2f42] border border-slate-200/80 dark:border-[#144358]"
                  }`}
                >
                  {locale === "en" ? age.labelEn : age.labelAr}
                </button>
              );
            })}
          </div>
        </div>

        {/* 7. Marital Status Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-1.5">
            {locale === "en" ? "Marital Status" : "الحالة الاجتماعية"}
          </label>
          <select
            value={filters.maritalStatus}
            onChange={(e) => onFilterChange({ maritalStatus: e.target.value })}
            className="w-full bg-[#f8fafb] dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-white focus:outline-hidden focus:border-[#207281] cursor-pointer"
          >
            <option value="all">
              {locale === "en" ? "All Marital Statuses" : "الكل (عزباء، متزوجة، مطلقة)"}
            </option>
            <option value="single">{locale === "en" ? "Single" : "عزباء"}</option>
            <option value="married">{locale === "en" ? "Married" : "متزوجة"}</option>
            <option value="divorced">{locale === "en" ? "Divorced" : "مطلقة"}</option>
          </select>
        </div>

        {/* Help / Advisor Box at Bottom of Sidebar */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#144358]">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#f0f8f9] to-[#e4f3f5] dark:from-[#071f2d] dark:to-[#0b2535] border border-[#207281]/20 dark:border-[#144358] text-center">
            <div className="w-9 h-9 rounded-xl bg-[#207281] text-white flex items-center justify-center mx-auto mb-2 shadow-2xs">
              <Sparkles className="w-4 h-4 text-teal-300" />
            </div>
            <h4 className="font-extrabold text-sm text-[#0a2c3d] dark:text-white">
              {locale === "en" ? "Need Help Selecting?" : "تحتاج مساعدة في الاختيار؟"}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 mb-3 leading-relaxed">
              {locale === "en"
                ? "Our advisors can help match the best CV for your family needs."
                : "مستشارنا يساعدك باقتراح أفضل سيرة ذاتية مناسبة لاحتياج أسرتك."}
            </p>
            <a
              href={getWhatsAppUrl(
                locale === "en"
                  ? "Hello Kafaa Recruitment, I need assistance choosing the best domestic worker from the catalog."
                  : "السلام عليكم، أحتاج مساعدة في اختيار عاملة منزلية من الكتالوج"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 w-full min-h-[44px] py-2.5 bg-[#15803d] hover:bg-[#166534] text-white text-xs font-black rounded-xl shadow-xs transition-transform hover:scale-[1.02]"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 fill-white" />
              <span>{locale === "en" ? "Chat with Advisor" : "استشارة فورية واتساب"}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
