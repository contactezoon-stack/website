"use client";

import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { WorkerCard } from "./worker-card";
import { BookingModal } from "./booking-modal";
import { WorkersFilters } from "./workers-filters";
import { SpecialRequestStrip } from "@/components/requests/request-dialog";
import { NATIONALITIES_LIST, PROFESSIONS_LIST } from "@/data/workers-data";
import { WorkerFilterState, WorkerCV } from "@/types/worker";
import { canonicalizeNationality } from "@/lib/utils/nationality";
import {
  matchesProfession,
  canonicalizeProfession,
  OTHER_PROFESSIONS,
} from "@/lib/utils/profession";
import { useTranslation } from "@/i18n/context";
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  Headphones,
  SearchX,
  RotateCcw,
  Clock,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  X,
  FileText,
} from "lucide-react";

interface WorkersCatalogViewProps {
  initialWorkers?: WorkerCV[];
  /** Every worker before the filters (when linked with Saned), for the numbers beside them. */
  everyone?: WorkerCV[];
  initialTotal?: number;
  initialPage?: number;
  initialTotalPages?: number;
}

export function WorkersCatalogView({
  initialWorkers,
  everyone,
  initialTotal,
  initialPage = 1,
  initialTotalPages = 1,
}: WorkersCatalogViewProps) {
  const { t, locale, direction } = useTranslation();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const cardsTopRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [bookingWorker, setBookingWorker] = useState<WorkerCV | null>(null);

  const handleReserve = useCallback((worker: WorkerCV) => {
    setBookingWorker(worker);
  }, []);

  const initialFilters: WorkerFilterState = {
    searchQuery: "",
    nationality: "all",
    profession: "all",
    gender: "all",
    religion: "all",
    experience: "all",
    maritalStatus: "all",
    ageRange: "all",
    sortBy: "featured",
    viewMode: "grid",
  };

  const [filters, setFilters] = useState<WorkerFilterState>(initialFilters);

  // Sync state reactively whenever URL search params change
  useEffect(() => {
    const rawNat =
      searchParams.get("nationality") || searchParams.get("country");
    const nat = rawNat ? canonicalizeNationality(rawNat) : undefined;
    const rawProf = searchParams.get("profession");
    const gender = searchParams.get("gender");
    const rel = searchParams.get("religion");
    const q = searchParams.get("q") || searchParams.get("search");
    const rawPage = searchParams.get("page");
    const parsedPage = rawPage ? parseInt(rawPage, 10) : initialPage;
    const syncedPage =
      Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const prof =
      rawProf && rawProf !== "all"
        ? canonicalizeProfession(rawProf)
        : undefined;

    const timer = window.setTimeout(() => {
      if (nat || prof || gender || rel || q) {
        setFilters((prev) => ({
          ...prev,
          nationality: nat && nat !== "all" ? nat : "all",
          profession: prof || "all",
          gender: gender === "female" || gender === "male" ? gender : "all",
          religion: rel || "all",
          searchQuery: q || "",
        }));
      } else {
        setFilters({
          searchQuery: "",
          nationality: "all",
          profession: "all",
          gender: "all",
          religion: "all",
          experience: "all",
          maritalStatus: "all",
          ageRange: "all",
          sortBy: "featured",
          viewMode: "grid",
        });
      }
      setCurrentPage(syncedPage);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams, initialPage]);

  const buildSearchParams = (updated: WorkerFilterState, pageNum: number) => {
    const params = new URLSearchParams();
    if (updated.nationality && updated.nationality !== "all")
      params.set("nationality", updated.nationality);
    if (updated.profession && updated.profession !== "all")
      params.set("profession", updated.profession);
    if (updated.gender && updated.gender !== "all")
      params.set("gender", updated.gender);
    if (updated.religion && updated.religion !== "all")
      params.set("religion", updated.religion);
    if (updated.searchQuery?.trim())
      params.set("q", updated.searchQuery.trim());
    if (updated.experience && updated.experience !== "all")
      params.set("experience", updated.experience);
    if (updated.maritalStatus && updated.maritalStatus !== "all")
      params.set("maritalStatus", updated.maritalStatus);
    if (updated.ageRange && updated.ageRange !== "all")
      params.set("ageRange", updated.ageRange);
    if (updated.sortBy && updated.sortBy !== "featured")
      params.set("sortBy", updated.sortBy);
    if (pageNum > 1) params.set("page", String(pageNum));
    return params;
  };

  const handleFilterChange = (partial: Partial<WorkerFilterState>) => {
    const updated = { ...filters, ...partial };
    setFilters(updated);
    setCurrentPage(1);

    const qs = buildSearchParams(updated, 1).toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
    setCurrentPage(1);
    router.replace(pathname, { scroll: false });
  };

  const handlePageChange = (newPage: number) => {
    const safePage = Math.max(1, newPage);
    setCurrentPage(safePage);
    const qs = buildSearchParams(filters, safePage).toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    if (cardsTopRef.current) {
      cardsTopRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // Base workers from PostgreSQL DB (never fall back to demo/mock data)
  const baseWorkers = useMemo(() => initialWorkers ?? [], [initialWorkers]);

  // Filter & Sort Logic
  const filteredWorkers = useMemo(() => {
    let result = [...baseWorkers];

    // Search Query (name, code, nationality, profession)
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      result = result.filter(
        (w) =>
          w.fullNameAr.toLowerCase().includes(q) ||
          w.fullNameEn.toLowerCase().includes(q) ||
          w.referenceCode.toLowerCase().includes(q) ||
          w.nationalityAr.toLowerCase().includes(q) ||
          w.nationalityEn.toLowerCase().includes(q) ||
          (w.professionAr && w.professionAr.toLowerCase().includes(q)) ||
          (w.professionEn && w.professionEn.toLowerCase().includes(q)) ||
          (w.cityOfOriginAr && w.cityOfOriginAr.toLowerCase().includes(q)),
      );
    }

    // Nationality (supports all approved countries)
    if (filters.nationality !== "all") {
      const targetCanonical = canonicalizeNationality(filters.nationality);
      result = result.filter((w) => {
        const workerCanonical = canonicalizeNationality(
          w.nationality || w.nationalityAr || w.nationalityEn || "",
        );
        return workerCanonical === targetCanonical;
      });
    }

    // Profession
    if (filters.profession !== "all") {
      result = result.filter((w) => matchesProfession(w, filters.profession));
    }

    // Women / men
    if (filters.gender !== "all") {
      result = result.filter((w) => w.gender === filters.gender);
    }

    // Religion
    if (filters.religion !== "all") {
      result = result.filter((w) => w.religion === filters.religion);
    }

    // Experience
    if (filters.experience !== "all") {
      result = result.filter((w) => w.experienceType === filters.experience);
    }

    // Marital Status
    if (filters.maritalStatus !== "all") {
      result = result.filter((w) => w.maritalStatus === filters.maritalStatus);
    }

    // Age Range
    if (filters.ageRange !== "all") {
      if (filters.ageRange === "21-29") {
        result = result.filter((w) => w.age >= 21 && w.age <= 29);
      } else if (filters.ageRange === "30-39") {
        result = result.filter((w) => w.age >= 30 && w.age <= 39);
      } else if (filters.ageRange === "40+") {
        result = result.filter((w) => w.age >= 40);
      }
    }

    // Sorting
    result.sort((a, b) => {
      if (filters.sortBy === "featured") {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        return 0;
      }
      if (filters.sortBy === "newest") {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      if (filters.sortBy === "price_asc") {
        return a.recruitmentPrice - b.recruitmentPrice;
      }
      if (filters.sortBy === "price_desc") {
        return b.recruitmentPrice - a.recruitmentPrice;
      }
      if (filters.sortBy === "age_asc") {
        return a.age - b.age;
      }
      return 0;
    });

    return result;
  }, [filters, baseWorkers]);

  // Pagination Calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredWorkers.length / itemsPerPage),
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredWorkers.length);
  const paginatedWorkers = useMemo(() => {
    return filteredWorkers.slice(startIndex, endIndex);
  }, [filteredWorkers, startIndex, endIndex]);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] dark:bg-[#061822] text-[#212529] dark:text-[#f1fdff]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Banner */}
        <section className="relative pt-28 sm:pt-32 pb-16 bg-gradient-to-b from-[#0a2c3d] via-[#103d52] to-[#207281] text-white overflow-hidden">
          {/* Subtle Ambient Background Elements */}
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#207281]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#288596]/20 blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-1">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-white/70 mb-6">
              <Link href="/" className="hover:text-white transition-colors">
                {locale === "en" ? "Home" : "الرئيسية"}
              </Link>
              <span className="text-white/40">/</span>
              <span className="text-white font-bold">
                {locale === "en"
                  ? "Available CVs Catalog"
                  : "كتالوج السير الذاتية"}
              </span>
            </nav>

            <div className="max-w-3xl">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-teal-300 text-xs font-mono font-bold mb-4 backdrop-blur-md shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                <span>
                  {locale === "en"
                    ? "CERTIFIED DOMESTIC WORKERS CATALOG"
                    : "كوادر منزلية معتمدة ومفحوصة طبياً"}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {locale === "en"
                  ? "Available Domestic Workers for Immediate Booking"
                  : "كتالوج السير الذاتية المتاحة للاستقدام الفوري"}
              </h1>

              {/* Description */}
              <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed font-medium max-w-2xl">
                {locale === "en"
                  ? "Browse verified domestic worker CVs, view skill video interviews, and reserve your worker with 100% official contracts on Musaned and a certified 90-day warranty."
                  : "استعرض السير الذاتية المحدثة، شاهد فيديوهات المهارات والمقابلات، واحجز عاملتك المنزلية المناسبة بضمان 90 يوماً وتوثيق فوري عبر منصة مساند الحكومية."}
              </p>

              {/* Quick Trust Highlights */}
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
                      ? "100% Musaned Electronic Contracts"
                      : "عقود مساند الموثقة 100%"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "GCC Wafid Medical Clearance"
                      : "فحوصات Wafid الطبية المعتمدة"}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Main Catalog Section (Filters on the Right, 3 Cards per Row on the Left) */}
        <section className="py-8 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Right Column in RTL: Filters Sidebar */}
            <aside className="w-full lg:w-72 xl:w-80 shrink-0 order-1">
              <WorkersFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={handleResetFilters}
                totalCount={(everyone ?? baseWorkers).length}
                filteredCount={filteredWorkers.length}
                workers={everyone ?? baseWorkers}
              />
            </aside>

            {/* Left Column in RTL: Cards Grid & Toolbar */}
            <div className="flex-1 min-w-0 order-2" ref={cardsTopRef}>
              {/* Top Controls Toolbar */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#e8edf0] shadow-xs p-3.5 sm:p-4 mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">
                    {filteredWorkers.length > 0
                      ? locale === "en"
                        ? `Showing ${startIndex + 1}–${endIndex} of ${filteredWorkers.length} Available CVs`
                        : `عرض ${startIndex + 1}–${endIndex} من أصل ${filteredWorkers.length} سيرة ذاتية معتمدة`
                      : locale === "en"
                        ? "0 Available CVs"
                        : "0 سيرة ذاتية متاحة"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Sort By Dropdown */}
                  <div className="flex items-center gap-1.5 bg-[#f8fafb] dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] px-3 py-1.5 rounded-xl">
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#207281] dark:text-[#2dd4bf]" />
                    <select
                      value={filters.sortBy}
                      onChange={(e) =>
                        handleFilterChange({
                          sortBy: e.target.value as WorkerFilterState["sortBy"],
                        })
                      }
                      className="bg-transparent text-xs font-bold text-slate-700 dark:text-white focus:outline-hidden cursor-pointer"
                    >
                      <option value="featured">
                        {locale === "en" ? "Featured First" : "المميزة أولاً"}
                      </option>
                      <option value="newest">
                        {locale === "en" ? "Newest Added" : "الأحدث إضافة"}
                      </option>
                      <option value="price_asc">
                        {locale === "en"
                          ? "Price: Low to High"
                          : "السعر: من الأقل للأعلى"}
                      </option>
                      <option value="price_desc">
                        {locale === "en"
                          ? "Price: High to Low"
                          : "السعر: من الأعلى للأقل"}
                      </option>
                      <option value="age_asc">
                        {locale === "en" ? "Youngest Age" : "الأصغر عمراً"}
                      </option>
                    </select>
                  </div>

                  {/* Grid / List / Official Sheet Mode */}
                  <div className="flex items-center bg-[#f8fafb] dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] rounded-xl p-0.5">
                    <button
                      type="button"
                      onClick={() => handleFilterChange({ viewMode: "grid" })}
                      className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                        filters.viewMode === "grid"
                          ? "bg-[#207281] text-white shadow-2xs"
                          : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      }`}
                      title={locale === "en" ? "Grid View" : "عرض شبكي"}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFilterChange({ viewMode: "list" })}
                      className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                        filters.viewMode === "list"
                          ? "bg-[#207281] text-white shadow-2xs"
                          : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      }`}
                      title={locale === "en" ? "List View" : "عرض قائمة"}
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFilterChange({ viewMode: "sheet" })}
                      className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        filters.viewMode === "sheet"
                          ? "bg-[#094e4a] text-white shadow-2xs"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                      }`}
                      title={
                        locale === "en"
                          ? "Official CV Sheets"
                          : "نماذج السير المعتمدة (مساند)"
                      }
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline text-xs">
                        {locale === "en" ? "Official CV" : "السيرة الرسمية"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Filter Chips / Badges */}
              {(filters.nationality !== "all" ||
                filters.profession !== "all" ||
                filters.gender !== "all" ||
                filters.religion !== "all" ||
                filters.experience !== "all" ||
                filters.maritalStatus !== "all" ||
                filters.ageRange !== "all" ||
                filters.searchQuery.trim() !== "") && (
                <div className="flex flex-wrap items-center gap-2 mb-5 bg-[#f0f8f9]/70 dark:bg-[#071f2d] border border-[#207281]/20 dark:border-[#144358] p-3 sm:px-4 rounded-2xl shadow-2xs">
                  <span className="text-xs font-bold text-[#0a2c3d] dark:text-white">
                    {locale === "en" ? "Active filters:" : "الفلاتر النشطة:"}
                  </span>

                  {/* Nationality Chip */}
                  {filters.nationality !== "all" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#207281] text-white font-bold text-xs shadow-xs">
                      <span>
                        {
                          NATIONALITIES_LIST.find(
                            (n) => n.id === filters.nationality,
                          )?.flag
                        }{" "}
                        {locale === "en"
                          ? NATIONALITIES_LIST.find(
                              (n) => n.id === filters.nationality,
                            )?.nameEn
                          : NATIONALITIES_LIST.find(
                              (n) => n.id === filters.nationality,
                            )?.nameAr}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleFilterChange({ nationality: "all" })
                        }
                        className="hover:bg-white/20 rounded-full p-0.5 transition-colors cursor-pointer"
                        title={
                          locale === "en"
                            ? "Remove nationality filter"
                            : "إزالة فلتر الجنسية"
                        }
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {/* Profession Chip */}
                  {filters.profession !== "all" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#207281]/30 text-[#0a2c3d] font-bold text-xs shadow-2xs">
                      <span>
                        {locale === "en"
                          ? [...PROFESSIONS_LIST, ...OTHER_PROFESSIONS].find(
                              (p) => p.id === filters.profession,
                            )?.nameEn
                          : [...PROFESSIONS_LIST, ...OTHER_PROFESSIONS].find(
                              (p) => p.id === filters.profession,
                            )?.nameAr}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleFilterChange({ profession: "all" })
                        }
                        className="hover:text-red-600 transition-colors cursor-pointer"
                        title={
                          locale === "en"
                            ? "Remove profession filter"
                            : "إزالة فلتر المهنة"
                        }
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {/* Women / Men Chip */}
                  {filters.gender !== "all" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#207281]/30 text-[#0a2c3d] font-bold text-xs shadow-2xs">
                      <span>
                        {filters.gender === "male"
                          ? locale === "en"
                            ? "Men"
                            : "رجالي"
                          : locale === "en"
                            ? "Women"
                            : "نسائي"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFilterChange({ gender: "all" })}
                        className="hover:text-red-600 transition-colors cursor-pointer"
                        title={locale === "en" ? "Remove filter" : "إزالة الفلتر"}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {/* Religion Chip */}
                  {filters.religion !== "all" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#207281]/30 text-[#0a2c3d] font-bold text-xs shadow-2xs">
                      <span>
                        {filters.religion === "muslim"
                          ? locale === "en"
                            ? "Muslim"
                            : "مسلمة"
                          : locale === "en"
                            ? "Non-Muslim"
                            : "غير مسلمة"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFilterChange({ religion: "all" })}
                        className="hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {/* Search Query Chip */}
                  {filters.searchQuery.trim() !== "" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs shadow-2xs">
                      <span>&quot;{filters.searchQuery}&quot;</span>
                      <button
                        type="button"
                        onClick={() => handleFilterChange({ searchQuery: "" })}
                        className="hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {/* Reset All */}
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer ms-auto"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>
                      {locale === "en" ? "Reset All" : "إلغاء كل الفلاتر"}
                    </span>
                  </button>
                </div>
              )}

              {/* Worker Cards Grid / List / Sheet (3 Cards per row on desktop) */}
              {paginatedWorkers.length > 0 ? (
                <>
                  <div
                    className={
                      filters.viewMode === "grid"
                        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xl:gap-5"
                        : filters.viewMode === "sheet"
                          ? "flex flex-col gap-8"
                          : "flex flex-col gap-4"
                    }
                  >
                    {paginatedWorkers.map((worker) => (
                      <WorkerCard
                        key={worker.id}
                        worker={worker}
                        viewMode={filters.viewMode}
                        onReserve={handleReserve}
                      />
                    ))}
                  </div>

                  {/* Pagination Highway */}
                  {totalPages > 1 && (
                    <div className="mt-8 pt-5 border-t border-[#e8edf0] flex flex-col sm:flex-row items-center justify-between gap-4">
                      {/* Range info */}
                      <div className="text-xs font-bold text-slate-500">
                        {locale === "en"
                          ? `Page ${currentPage} of ${totalPages}`
                          : `الصفحة ${currentPage} من أصل ${totalPages}`}
                      </div>

                      {/* Page Buttons */}
                      <div
                        className="flex flex-wrap items-center justify-center gap-1.5"
                        dir="ltr"
                      >
                        {/* Prev Button */}
                        <button
                          type="button"
                          disabled={currentPage === 1}
                          onClick={() => handlePageChange(currentPage - 1)}
                          className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                            currentPage === 1
                              ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                              : "bg-white text-slate-700 hover:bg-[#f0f8f9] hover:text-[#207281] border border-slate-200 shadow-2xs active:scale-95"
                          }`}
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>{locale === "en" ? "Prev" : "السابق"}</span>
                        </button>

                        {/* Page Numbers */}
                        {Array.from(
                          { length: totalPages },
                          (_, i) => i + 1,
                        ).map((pageNum) => {
                          const isActive = pageNum === currentPage;
                          return (
                            <button
                              key={pageNum}
                              type="button"
                              onClick={() => handlePageChange(pageNum)}
                              className={`min-w-[44px] min-h-[44px] rounded-xl text-xs font-black transition-all cursor-pointer ${
                                isActive
                                  ? "bg-[#207281] text-white shadow-sm scale-105"
                                  : "bg-white text-slate-700 hover:bg-[#f0f8f9] hover:text-[#207281] border border-slate-200"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}

                        {/* Next Button */}
                        <button
                          type="button"
                          disabled={currentPage === totalPages}
                          onClick={() => handlePageChange(currentPage + 1)}
                          className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                            currentPage === totalPages
                              ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                              : "bg-white text-slate-700 hover:bg-[#f0f8f9] hover:text-[#207281] border border-slate-200 shadow-2xs active:scale-95"
                          }`}
                        >
                          <span>{locale === "en" ? "Next" : "التالي"}</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Items per page selector */}
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                        <span>
                          {locale === "en" ? "Per page:" : "لكل صفحة:"}
                        </span>
                        <select
                          value={itemsPerPage}
                          onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                          }}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-black text-[#0a2c3d] focus:outline-hidden cursor-pointer"
                        >
                          <option value={6}>6</option>
                          <option value={9}>9</option>
                          <option value={12}>12</option>
                          <option value={24}>24</option>
                        </select>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* Empty State */
                <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-xl mx-auto my-12">
                  <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
                    <SearchX className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0a2c3d]">
                    {locale === "en"
                      ? "No matching domestic workers found"
                      : "لا توجد نتائج مطابقة لخيارات البحث"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-6 leading-relaxed">
                    {locale === "en"
                      ? "Try resetting your search query or broadening your filters to explore all available CVs."
                      : "جرّب تغيير كلمات البحث أو تخفيف الفلاتر المحددة للاطلاع على كافة السير الذاتية المتاحة."}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>
                      {locale === "en"
                        ? "Show All Available CVs"
                        : "إظهار كافة السير الذاتية"}
                    </span>
                  </button>
                </div>
              )}
              <SpecialRequestStrip />
            </div>
          </div>
        </section>

        {/* 3. Official Guarantees Strip */}
        <section className="py-14 bg-white border-t border-[#e8edf0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold text-[#207281] bg-[#f0f8f9] px-4 py-1.5 rounded-full border border-[#207281]/20 mb-2 inline-block font-mono">
                {locale === "en"
                  ? "OFFICIAL GUARANTEES"
                  : "ضمانات كفاءة المعتمدة"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a2c3d] tracking-tight">
                {locale === "en"
                  ? "Why Book Your Domestic Worker with Kafaa?"
                  : "لماذا تختار حجز عاملتك المنزلية عبر كفاءة؟"}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-[#f8fafb] rounded-2xl p-6 border border-slate-200/80">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-base text-[#0a2c3d] mb-1.5">
                  {locale === "en" ? "90-Day Warranty" : "ضمان نظامي 90 يوماً"}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {locale === "en"
                    ? "Full replacement or refund according to Ministry of Human Resources regulations."
                    : "ضمان الاستبدال أو استرداد التكاليف وفق لائحة وزارة الموارد البشرية ومنصة مساند."}
                </p>
              </div>

              <div className="bg-[#f8fafb] rounded-2xl p-6 border border-slate-200/80">
                <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#207281] flex items-center justify-center font-bold mb-4">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-base text-[#0a2c3d] mb-1.5">
                  {locale === "en"
                    ? "Official Musaned Contracts"
                    : "عقود إلكترونية موثقة"}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {locale === "en"
                    ? "All contract payments and signing are processed directly through Musaned platform."
                    : "جميع إجراءات التعاقد وسداد الرسوم تتم عبر منصة مساند لضمان حقوق كافة الأطراف."}
                </p>
              </div>

              <div className="bg-[#f8fafb] rounded-2xl p-6 border border-slate-200/80">
                <div className="w-12 h-12 rounded-xl bg-[#207281]/10 text-[#207281] flex items-center justify-center font-bold mb-4">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-base text-[#0a2c3d] mb-1.5">
                  {locale === "en"
                    ? "Comprehensive Wafid Medicals"
                    : "فحوصات طبية معتمدة Wafid"}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {locale === "en"
                    ? "Strict pre-departure medical clearances and psychological fitness checks."
                    : "فحوصات مخبرية شاملة معتمدة من مجلس الصحة الخليجي قبل إصدار تأشيرة السفر."}
                </p>
              </div>

              <div className="bg-[#f8fafb] rounded-2xl p-6 border border-slate-200/80">
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold mb-4">
                  <Headphones className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-base text-[#0a2c3d] mb-1.5">
                  {locale === "en"
                    ? "Dedicated Advisor"
                    : "مستشار متابعة متخصص"}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {locale === "en"
                    ? "Continuous tracking from selection until arrival and delivery at the airport."
                    : "متابعة مستمرة لطلبك خطوة بخطوة حتى وصول واستلام العاملة وبدء فترة التجربة."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {bookingWorker && (
        <BookingModal
          worker={bookingWorker}
          isOpen={!!bookingWorker}
          onClose={() => setBookingWorker(null)}
        />
      )}

      <Footer />
      <FloatingContact />
    </div>
  );
}
