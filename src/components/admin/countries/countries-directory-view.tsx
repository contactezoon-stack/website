"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Globe2,
  PlusCircle,
  Search,
  Filter,
  Building2,
  DollarSign,
  Clock,
  CheckCircle2,
  Phone,
  Edit3,
  ExternalLink,
  Users2,
  LayoutGrid,
  Table2,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Power,
  ChevronRight,
} from "lucide-react";
import type { RecruitmentCountryItem, CountriesStats } from "@/types/country";
import {
  toggleCountryActiveAction,
  seedDefaultCountriesAction,
} from "@/lib/actions/countries";
import { AddCountryModal } from "./add-country-modal";
import { EditCountryModal } from "./edit-country-modal";
import { CountryFlag } from "@/components/ui/country-flag";
import { confirmAlert, showAlert } from "@/components/ui/sweet-alert";
import { useTranslation } from "@/i18n/context";

interface CountriesDirectoryViewProps {
  initialCountries: RecruitmentCountryItem[];
  initialStats: CountriesStats;
  currentUserRole: string;
}

export function CountriesDirectoryView({
  initialCountries,
  initialStats,
  currentUserRole,
}: CountriesDirectoryViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [countriesList, setCountriesList] = useState<RecruitmentCountryItem[]>(initialCountries);
  const [stats, setStats] = useState<CountriesStats>(initialStats);

  // Filters & View
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<RecruitmentCountryItem | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Filtered countries
  const filteredCountries = useMemo(() => {
    return countriesList.filter((c) => {
      // Status filter
      if (statusFilter === "active" && !c.isActive) return false;
      if (statusFilter === "inactive" && c.isActive) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNameAr = c.nameAr.toLowerCase().includes(q);
        const matchNameEn = c.nameEn.toLowerCase().includes(q);
        const matchCode = c.code.toLowerCase().includes(q);
        const matchNatAr = c.nationalityAr.toLowerCase().includes(q);
        const matchNatEn = c.nationalityEn.toLowerCase().includes(q);
        const matchPrefix = c.phonePrefix.includes(q);
        if (!matchNameAr && !matchNameEn && !matchCode && !matchNatAr && !matchNatEn && !matchPrefix) {
          return false;
        }
      }

      return true;
    });
  }, [countriesList, statusFilter, searchQuery]);

  // Toggle active
  const handleToggleActive = async (country: RecruitmentCountryItem) => {
    const nextState = !country.isActive;
    // Optimistic UI update
    setCountriesList((prev) =>
      prev.map((item) => (item.id === country.id ? { ...item, isActive: nextState } : item))
    );

    try {
      const res = await toggleCountryActiveAction(country.id, nextState);
      if (!res.success) {
        // Rollback
        setCountriesList((prev) =>
          prev.map((item) => (item.id === country.id ? { ...item, isActive: country.isActive } : item))
        );
        await showAlert({
          title: isAr ? "تعذر تغيير حالة الدولة" : "Status Update Failed",
          text: res.error || (isAr ? "فشل تغيير حالة الدولة" : "Failed to toggle country status"),
          icon: "danger",
        });
      }
    } catch {
      setCountriesList((prev) =>
        prev.map((item) => (item.id === country.id ? { ...item, isActive: country.isActive } : item))
      );
      await showAlert({
        title: isAr ? "خطأ في الاتصال" : "Connection Error",
        text: isAr ? "حدث خطأ في الاتصال" : "Connection error occurred",
        icon: "danger",
      });
    }
  };

  // Seed / Reset defaults
  const handleSeedDefaults = async () => {
    const confirmed = await confirmAlert({
      title: isAr ? "استيراد الدول الافتراضية" : "Sync Default Countries",
      text: isAr
        ? "هل تريد تحديث واستيراد قائمة دول الاستقدام المعتمدة الافتراضية؟ لن يتم حذف أي دولة مخصصة قمت بإضافتها."
        : "Do you want to re-sync and import the default recruitment countries? No custom countries will be deleted.",
      icon: "question",
      confirmText: isAr ? "نعم، استيراد" : "Sync Now",
      cancelText: isAr ? "إلغاء" : "Cancel",
    });
    if (!confirmed) {
      return;
    }
    setIsSeeding(true);
    try {
      const res = await seedDefaultCountriesAction();
      if (res.success) {
        window.location.reload();
      } else {
        await showAlert({
          title: isAr ? "تعذر الاستيراد" : "Import Failed",
          text: res.error || (isAr ? "فشل استيراد الدول الافتراضية" : "Failed to seed default countries"),
          icon: "danger",
        });
      }
    } catch {
      await showAlert({
        title: isAr ? "خطأ غير متوقع" : "Unexpected Error",
        text: isAr ? "حدث خطأ أثناء استيراد البيانات" : "An error occurred while importing data",
        icon: "danger",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-7 pb-16" dir={direction}>
      {/* 1. Header & Navigation Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Link href="/admin" className="hover:text-[#207281] transition">
              {isAr ? "لوحة الإدارة" : "Dashboard"}
            </Link>
            <ChevronRight className={`w-3 h-3 text-slate-400 ${isAr ? "rotate-180" : ""}`} />
            <span>{isAr ? "العمليات والشركاء" : "Operations & Partners"}</span>
            <ChevronRight className={`w-3 h-3 text-slate-400 ${isAr ? "rotate-180" : ""}`} />
            <span className="text-[#207281] font-bold">
              {isAr ? "دول الاستقدام المعتمدة" : "Recruitment Countries"}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Globe2 className="w-7 h-7 text-[#207281]" />
            <span>
              {isAr ? "دول ومسارات الاستقدام المعتمدة" : "Recruitment Countries & Corridors"}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl font-medium">
            {isAr
              ? "إدارة وتوسيع نطاق دول إرسال العمالة، تحديد تكاليف الاستقدام والرواتب المقترحة، وربط المكاتب الخارجية بكل دولة."
              : "Manage origin countries, set recruitment fees and suggested salaries, and link overseas partner agencies."}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          {currentUserRole === "admin" && (
            <button
              type="button"
              disabled={isSeeding}
              onClick={handleSeedDefaults}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
              title={isAr ? "إعادة مزامنة الدول المعتمدة في مساند" : "Sync countries with Musaned"}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? "animate-spin text-[#207281]" : "text-slate-500"}`} />
              <span className="hidden md:inline">{isAr ? "مزامنة مساند" : "Musaned Sync"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] hover:opacity-95 text-white text-xs font-black transition flex items-center gap-2 shadow-md shadow-[#0a2c3d]/15 cursor-pointer active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? "إضافة دولة استقدام جديدة" : "Add New Country"}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Stats Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Countries */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#207281] shrink-0 shadow-2xs">
            <Globe2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-500 block font-bold">
              {isAr ? "إجمالي الدول المعتمدة" : "Total Approved Countries"}
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5">
              {stats.total}
            </div>
            <span className="text-[10px] text-teal-700 font-semibold mt-0.5 block">
              {isAr ? "مسارات استقدام مسجلة" : "Registered recruitment routes"}
            </span>
          </div>
        </div>

        {/* Active Countries */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0 shadow-2xs">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-500 block font-bold">
              {isAr ? "الدول المفعلة للتعاقد" : "Active Contracting Countries"}
            </span>
            <div className="text-xl sm:text-2xl font-black text-emerald-700 font-mono mt-0.5">
              {stats.active}
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">
              {isAr ? "متاحة حالياً للعملاء" : "Available to clients now"}
            </span>
          </div>
        </div>

        {/* Linked Overseas Agencies */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0 shadow-2xs">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-500 block font-bold">
              {isAr ? "الوكالات والمكاتب الخارجية" : "Overseas Agencies"}
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5">
              {stats.linkedAgenciesCount}
            </div>
            <Link
              href="/admin/agencies"
              className="text-[10px] text-blue-700 hover:underline font-bold mt-0.5 inline-flex items-center gap-0.5"
            >
              <span>{isAr ? "عرض دليل المكاتب" : "View Agencies"}</span>
              <ArrowUpRight className="w-2.5 h-2.5" />
            </Link>
          </div>
        </div>

        {/* Average Recruitment Price */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700 shrink-0 shadow-2xs">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-500 block font-bold">
              {isAr ? "متوسط سعر الاستقدام" : "Avg Recruitment Price"}
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5">
              {stats.avgRecruitmentPrice.toLocaleString()}{" "}
              <span className="text-xs font-bold text-slate-500">
                {isAr ? "ر.س" : "SAR"}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 block">
              {isAr ? "شامل الضريبة والرسوم" : "Includes VAT & fees"}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute rtl:right-3.5 ltr:left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isAr
                ? "ابحث باسم الدولة (عربي/إنجليزي)، الجنسية، الرمز PH/ET، أو المفتاح..."
                : "Search by country name, nationality, code (PH/ET), or phone prefix..."
            }
            className="w-full bg-slate-50/70 border border-slate-200 rounded-xl rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute rtl:left-3 ltr:right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
            >
              {isAr ? "مسح" : "Clear"}
            </button>
          )}
        </div>

        {/* Status filters & View toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80 text-xs font-bold">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === "all"
                  ? "bg-[#207281] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isAr ? "الكل" : "All"} ({countriesList.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === "active"
                  ? "bg-[#207281] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isAr ? "مفعلة" : "Active"} ({countriesList.filter((c) => c.isActive).length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("inactive")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === "inactive"
                  ? "bg-[#207281] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isAr ? "متوقفة" : "Inactive"} ({countriesList.filter((c) => !c.isActive).length})
            </button>
          </div>

          {/* View toggle */}
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === "cards"
                  ? "bg-white text-[#207281] shadow-2xs"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title={isAr ? "عرض البطاقات" : "Grid View"}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === "table"
                  ? "bg-white text-[#207281] shadow-2xs"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title={isAr ? "عرض الجدول" : "Table View"}
            >
              <Table2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Countries Display (Cards or Table) */}
      {filteredCountries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 mx-auto flex items-center justify-center text-slate-400">
            <Globe2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-800">
              {isAr ? "لم يتم العثور على أي دولة تطابق البحث" : "No matching countries found"}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {isAr
                ? "تأكد من كتابة الاسم أو الرمز بشكل صحيح أو قم بإضافة الدولة لتظهر مباشرة في النظام."
                : "Check your search keyword or code spelling, or add the new country directly."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white text-xs font-bold inline-flex items-center gap-2 transition shadow-sm cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? "إضافة دولة جديدة الآن" : "Add Country Now"}</span>
          </button>
        </div>
      ) : viewMode === "cards" ? (
        // Grid View
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCountries.map((country) => (
            <div
              key={country.id}
              className={`bg-white rounded-3xl border-2 transition-all p-5 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md ${
                country.isActive
                  ? "border-slate-200/90 hover:border-teal-400/80"
                  : "border-slate-200 opacity-60 bg-slate-50/50"
              }`}
            >
              {/* Card Header: Flag & Names */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <CountryFlag
                        code={country.code}
                        name={isAr ? country.nameAr : country.nameEn}
                        emoji={country.flagEmoji}
                        format="svg"
                        className="w-12 h-9 rounded-xl border border-slate-200 shadow-2xs"
                      />
                      <span className="text-lg absolute -bottom-1 rtl:-left-1 ltr:-right-1 drop-shadow-sm select-none">
                        {country.flagEmoji}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-base font-black text-slate-900">
                          {isAr ? country.nameAr : country.nameEn}
                        </h3>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {country.code}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-sans font-medium">
                        {isAr ? country.nameEn : country.nameAr}
                      </p>
                    </div>
                  </div>

                  {/* Active Toggle Switch */}
                  <button
                    type="button"
                    onClick={() => handleToggleActive(country)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      country.isActive ? "bg-emerald-600" : "bg-slate-300"
                    }`}
                    title={
                      country.isActive
                        ? isAr
                          ? "انقر لإيقاف التفعيل"
                          : "Click to deactivate"
                        : isAr
                        ? "انقر لتفعيل الدولة"
                        : "Click to activate"
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        country.isActive
                          ? isAr
                            ? "-translate-x-5"
                            : "translate-x-5"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Badges strip */}
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <span className="px-2 py-0.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200/80 text-[10px] font-bold">
                    {isAr ? "الجنسية" : "Nationality"}:{" "}
                    {isAr ? country.nationalityAr : country.nationalityEn} ({isAr ? country.nationalityEn : country.nationalityAr})
                  </span>

                  <span className="px-2 py-0.5 rounded-lg bg-slate-50 text-slate-600 border border-slate-200 text-[10px] font-mono font-bold" dir="ltr">
                    {country.phonePrefix}
                  </span>
                </div>
              </div>

              {/* Financials & Duration Specs (Muslim, Non-Muslim & Salary) */}
              <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-100 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-teal-700 block font-bold">
                    {isAr ? "مسلمة" : "Muslim"}
                  </span>
                  <div className="font-mono font-black text-teal-900 text-xs sm:text-sm mt-0.5">
                    {(country.priceMuslim ?? country.defaultPrice).toLocaleString()}{" "}
                    <span className="text-[9px] font-bold">{isAr ? "ر.س" : "SAR"}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block font-bold">
                    {isAr ? "غير مسلمة" : "Non-Muslim"}
                  </span>
                  <div className="font-mono font-black text-slate-700 text-xs sm:text-sm mt-0.5">
                    {(country.priceNonMuslim ?? country.defaultPrice).toLocaleString()}{" "}
                    <span className="text-[9px] font-bold">{isAr ? "ر.س" : "SAR"}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    {isAr ? "الراتب" : "Salary"}
                  </span>
                  <div className="font-mono font-black text-slate-900 text-xs sm:text-sm mt-0.5">
                    {country.defaultSalary.toLocaleString()}{" "}
                    <span className="text-[9px] font-bold">{isAr ? "ر.س" : "SAR"}</span>
                  </div>
                </div>
              </div>

              {/* Footer: Linked Agencies & Action Buttons */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <Link
                  href={`/admin/agencies?country=${country.code}`}
                  className="flex items-center gap-1.5 text-slate-600 hover:text-[#207281] font-bold transition group"
                >
                  <Building2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#207281]" />
                  <span>
                    {country.linkedAgenciesCount && country.linkedAgenciesCount > 0
                      ? `${country.linkedAgenciesCount} ${isAr ? "وكالات مرتبطة" : "agencies"}`
                      : isAr
                      ? "لا توجد وكالات"
                      : "No agencies"}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setEditingCountry(country)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#207281] hover:text-white text-slate-700 font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isAr ? "تعديل" : "Edit"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Table View
        <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className={`w-full text-xs ${isAr ? "text-right" : "text-left"}`}>
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="py-3 px-4">{isAr ? "الدولة والعلم" : "Country & Flag"}</th>
                  <th className="py-3 px-3">{isAr ? "الرمز" : "Code"}</th>
                  <th className="py-3 px-3">{isAr ? "الجنسية" : "Nationality"}</th>
                  <th className="py-3 px-3">{isAr ? "المفتاح" : "Prefix"}</th>
                  <th className="py-3 px-3 text-teal-800">{isAr ? "سعر (مسلمة)" : "Price (Muslim)"}</th>
                  <th className="py-3 px-3 text-slate-700">{isAr ? "سعر (غير مسلمة)" : "Price (Non-Muslim)"}</th>
                  <th className="py-3 px-3">{isAr ? "الراتب الشهري" : "Monthly Salary"}</th>
                  <th className="py-3 px-3">{isAr ? "الوكالات المرتبطة" : "Linked Agencies"}</th>
                  <th className="py-3 px-3">{isAr ? "الحالة" : "Status"}</th>
                  <th className="py-3 px-4 text-center">{isAr ? "إجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCountries.map((country) => (
                  <tr key={country.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <CountryFlag
                          code={country.code}
                          name={isAr ? country.nameAr : country.nameEn}
                          emoji={country.flagEmoji}
                          format="svg"
                          className="w-7 h-5 rounded border border-slate-200 shadow-2xs shrink-0"
                        />
                        <div>
                          <div>{isAr ? country.nameAr : country.nameEn}</div>
                          <div className="text-xs text-slate-600 font-medium font-sans">
                            {isAr ? country.nameEn : country.nameAr}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono font-bold text-slate-700">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {country.code}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-slate-700 font-medium">
                      {isAr ? country.nationalityAr : country.nationalityEn}
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-600" dir="ltr">
                      {country.phonePrefix}
                    </td>

                    <td className="py-3 px-3 font-mono font-bold text-teal-800">
                      {(country.priceMuslim ?? country.defaultPrice).toLocaleString()} {isAr ? "ر.س" : "SAR"}
                    </td>

                    <td className="py-3 px-3 font-mono font-bold text-slate-700">
                      {(country.priceNonMuslim ?? country.defaultPrice).toLocaleString()} {isAr ? "ر.س" : "SAR"}
                    </td>

                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      {country.defaultSalary.toLocaleString()} {isAr ? "ر.س" : "SAR"}
                    </td>

                    <td className="py-3 px-3 font-medium">
                      <Link
                        href={`/admin/agencies?country=${country.code}`}
                        className="text-[#207281] hover:underline font-bold"
                      >
                        {country.linkedAgenciesCount || 0} {isAr ? "مكاتب" : "agencies"}
                      </Link>
                    </td>

                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(country)}
                        className={`inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                          country.isActive
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${country.isActive ? "bg-emerald-600" : "bg-slate-400"}`} />
                        <span>
                          {country.isActive ? (isAr ? "مفعلة" : "Active") : (isAr ? "متوقفة" : "Inactive")}
                        </span>
                      </button>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setEditingCountry(country)}
                        className="p-1.5 rounded-lg text-slate-600 hover:text-[#207281] hover:bg-slate-100 transition cursor-pointer"
                        title={isAr ? "تعديل الدولة" : "Edit country"}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Flagpedia & Flagcdn Integration Notice / Attribution */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-50 via-teal-50/40 to-slate-50 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-teal-200 flex items-center justify-center text-[#207281] shadow-2xs shrink-0">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-slate-900 flex items-center gap-2">
              <span>
                {isAr
                  ? "شبكة أعلام دول العالم السحابية المعتمدة (Flagcdn)"
                  : "Global Cloud Flags Infrastructure (Flagcdn)"}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-mono font-bold">
                SVG & WebP Lossless
              </span>
            </div>
            <div className="text-slate-500 text-[11px] mt-0.5">
              {isAr
                ? "يتم استدعاء وتحديث أعلام كافة الدول والكيانات (254 دولة وإقليم) بجودة متجهة عالية بدعم سحابي من Flagcdn واستضافة Cloudflare."
                : "Vector SVG flags for 254 nations and territories are served in ultra-fast lossless quality via Flagcdn & Cloudflare CDN."}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://flagpedia.net"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#207281] text-[#207281] font-bold transition shadow-2xs text-[11px]"
            title="Visit Flagpedia.net"
          >
            <span>{isAr ? "مصدر الأعلام: Flagpedia.net" : "Flag Source: Flagpedia.net"}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Add Country Modal */}
      {isAddModalOpen && (
        <AddCountryModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => {
            window.location.reload();
          }}
        />
      )}

      {/* Edit Country Modal */}
      {editingCountry && (
        <EditCountryModal
          country={editingCountry}
          isOpen={true}
          onClose={() => setEditingCountry(null)}
          onSuccess={() => {
            window.location.reload();
          }}
          onDeleted={(deletedId) => {
            setCountriesList((prev) => prev.filter((c) => c.id !== deletedId));
          }}
        />
      )}
    </div>
  );
}
