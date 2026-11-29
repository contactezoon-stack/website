"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plane,
  PlusCircle,
  Search,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Globe2,
  Building2,
  CalendarClock,
  ArrowRight,
  ExternalLink,
  Table2,
  LayoutGrid,
  FileText,
  Check,
  Power,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import type { AirportItem, AirportsStats } from "@/types/airport";
import { AirportsStatsCards } from "./airports-stats-cards";
import { AddAirportModal } from "./add-airport-modal";
import { EditAirportModal } from "./edit-airport-modal";
import { DeleteAirportModal } from "./delete-airport-modal";
import { toggleAirportStatusAction, seedAllSaudiAirportsAction } from "@/lib/actions/airports";
import { useTranslation } from "@/i18n/context";
import { confirmAlert, showAlert } from "@/components/ui/sweet-alert";

interface AirportsDirectoryViewProps {
  initialAirports: AirportItem[];
  initialStats: AirportsStats;
  currentUserRole: string;
}

export function AirportsDirectoryView({
  initialAirports,
  initialStats,
  currentUserRole,
}: AirportsDirectoryViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [airportsList, setAirportsList] = useState<AirportItem[]>(initialAirports);
  const [stats, setStats] = useState<AirportsStats>(initialStats);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "active" | "inactive">("all");
  const [selectedType, setSelectedType] = useState<"all" | "international" | "domestic">("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAirport, setEditingAirport] = useState<AirportItem | null>(null);
  const [deletingAirport, setDeletingAirport] = useState<AirportItem | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Sync / Seed All 28 Saudi Airports
  const handleSyncAllAirports = async () => {
    const confirmed = await confirmAlert({
      title: isAr ? "تحديث مطارات المملكة" : "Sync Saudi Airports",
      text: isAr
        ? "هل ترغب في استيراد وتحديث كافة مطارات المملكة العربية السعودية الـ 28 مطاراً؟ سيتم تحديث وتثبيت كافة المطارات الرسمية."
        : "Do you want to import and sync all 28 official Saudi airports in the system?",
      icon: "question",
      confirmText: isAr ? "نعم، استيراد" : "Sync Airports",
      cancelText: isAr ? "إلغاء" : "Cancel",
    });
    if (!confirmed) {
      return;
    }
    setIsSyncing(true);
    try {
      const res = await seedAllSaudiAirportsAction();
      if (res.success) {
        window.location.reload();
      } else {
        await showAlert({
          title: isAr ? "تعذر الاستيراد" : "Import Failed",
          text: res.error || (isAr ? "فشل استيراد المطارات" : "Failed to import airports"),
          icon: "danger",
        });
      }
    } catch {
      await showAlert({
        title: isAr ? "خطأ غير متوقع" : "Unexpected Error",
        text: isAr ? "حدث خطأ أثناء استيراد المطارات" : "An error occurred while importing airports",
        icon: "danger",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Optimistic Toggle Status
  const handleToggleStatus = async (airport: AirportItem) => {
    const newStatus = !airport.isActive;
    setTogglingId(airport.id);

    // Optimistic update
    setAirportsList((prev) =>
      prev.map((a) => (a.id === airport.id ? { ...a, isActive: newStatus } : a))
    );
    setStats((prev) => ({
      ...prev,
      active: newStatus ? prev.active + 1 : prev.active - 1,
      inactive: newStatus ? prev.inactive - 1 : prev.inactive + 1,
    }));

    try {
      const res = await toggleAirportStatusAction(airport.id, newStatus);
      if (!res.success) {
        // Rollback
        setAirportsList((prev) =>
          prev.map((a) => (a.id === airport.id ? { ...a, isActive: !newStatus } : a))
        );
      }
    } catch {
      // Rollback
      setAirportsList((prev) =>
        prev.map((a) => (a.id === airport.id ? { ...a, isActive: !newStatus } : a))
      );
    } finally {
      setTogglingId(null);
    }
  };

  // Add airport callback
  const handleAirportAdded = (newAirport: AirportItem) => {
    setAirportsList((prev) => [newAirport, ...prev]);
    setStats((prev) => ({
      ...prev,
      total: prev.total + 1,
      active: newAirport.isActive ? prev.active + 1 : prev.active,
      inactive: !newAirport.isActive ? prev.inactive + 1 : prev.inactive,
      international: newAirport.isInternational
        ? prev.international + 1
        : prev.international,
      domestic: !newAirport.isInternational
        ? prev.domestic + 1
        : prev.domestic,
    }));
  };

  // Update airport callback
  const handleAirportUpdated = (updatedAirport: AirportItem) => {
    setAirportsList((prev) =>
      prev.map((a) => (a.id === updatedAirport.id ? updatedAirport : a))
    );
  };

  // Delete airport callback
  const handleAirportDeleted = (id: string) => {
    const target = airportsList.find((a) => a.id === id);
    setAirportsList((prev) => prev.filter((a) => a.id !== id));
    if (target) {
      setStats((prev) => ({
        ...prev,
        total: prev.total - 1,
        active: target.isActive ? prev.active - 1 : prev.active,
        inactive: !target.isActive ? prev.inactive - 1 : prev.inactive,
        international: target.isInternational
          ? prev.international - 1
          : prev.international,
        domestic: !target.isInternational
          ? prev.domestic - 1
          : prev.domestic,
      }));
    }
  };

  // Filtered Airports
  const filteredAirports = useMemo(() => {
    return airportsList.filter((item) => {
      // Status filter
      if (selectedStatus === "active" && !item.isActive) return false;
      if (selectedStatus === "inactive" && item.isActive) return false;

      // Type filter
      if (selectedType === "international" && !item.isInternational) return false;
      if (selectedType === "domestic" && item.isInternational) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          item.iataCode.toLowerCase().includes(q) ||
          (item.icaoCode && item.icaoCode.toLowerCase().includes(q)) ||
          item.nameAr.toLowerCase().includes(q) ||
          item.nameEn.toLowerCase().includes(q) ||
          (item.shortNameAr && item.shortNameAr.toLowerCase().includes(q)) ||
          (item.shortNameEn && item.shortNameEn.toLowerCase().includes(q)) ||
          item.cityNameAr.toLowerCase().includes(q) ||
          item.cityNameEn.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [airportsList, selectedStatus, selectedType, searchQuery]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6" dir={direction}>
      {/* Top Banner / Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e2dfda] dark:border-[#283438]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            <Link
              href="/admin"
              className="hover:text-[#248895] transition-colors"
            >
              {isAr ? "لوحة التحكم" : "Dashboard"}
            </Link>
            <ChevronRight className={`w-3 h-3 text-slate-400 ${isAr ? "rotate-180" : ""}`} />
            <span>{isAr ? "العمليات والشركاء" : "Operations & Partners"}</span>
            <ChevronRight className={`w-3 h-3 text-slate-400 ${isAr ? "rotate-180" : ""}`} />
            <span className="text-[#248895] font-bold">
              {isAr ? "المطارات ومحطات الوصول" : "Airports & Arrival Hubs"}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#111618] dark:text-white tracking-tight">
            {isAr ? "دليل وإدارة مطارات الاستقبال المعتمدة" : "Accredited Arrival Airports Directory"}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isAr
              ? "إدارة وتخصيص مطارات وصول العمالة وتحديثها ديناميكياً في مسار عمليات مساند وتتبع الرحلات"
              : "Manage and configure worker arrival airports dynamically linked across Musaned operations & flight tracking"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {currentUserRole === "admin" && (
            <button
              type="button"
              onClick={handleSyncAllAirports}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#182023] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#202b2f] transition-colors cursor-pointer"
              title={isAr ? "تحديث واستيراد كافة مطارات المملكة الـ 28" : "Sync all 28 Saudi airports"}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#248895] ${
                  isSyncing ? "animate-spin" : ""
                }`}
              />
              <span>
                {isSyncing
                  ? isAr
                    ? "جاري التحديث..."
                    : "Syncing..."
                  : isAr
                  ? "مزامنة مطارات المملكة (28)"
                  : "Sync Saudi Airports (28)"}
              </span>
            </button>
          )}

          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#182023] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#202b2f] transition-colors"
          >
            <FileText className="w-4 h-4 text-[#248895]" />
            <span>{isAr ? "مسار عمليات مساند" : "Musaned Operations"}</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#248895] hover:bg-[#1b6b77] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? "إضافة مطار جديد" : "Add New Airport"}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <AirportsStatsCards stats={stats} />

      {/* Filters & Controls Bar */}
      <div className="p-4 bg-white dark:bg-[#182023] rounded-2xl border border-[#e2dfda] dark:border-[#283438] flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute rtl:right-3.5 ltr:left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={
              isAr
                ? "بحث بكود المطار (ELQ, RUH)، اسم المطار، أو المدينة..."
                : "Search by code (ELQ, RUH), airport name, or city..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-xs text-[#111618] dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-[#248895]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
            >
              {isAr ? "مسح" : "Clear"}
            </button>
          )}
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as "all" | "active" | "inactive")}
            className="px-3 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-xs text-slate-700 dark:text-slate-300 focus:outline-hidden focus:border-[#248895]"
          >
            <option value="all">
              {isAr ? "كافة الحالات" : "All Statuses"} ({airportsList.length})
            </option>
            <option value="active">
              {isAr ? "المطارات النشطة فقط" : "Active Only"} ({stats.active})
            </option>
            <option value="inactive">
              {isAr ? "المعطلة مؤقتاً" : "Inactive Only"} ({stats.inactive})
            </option>
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as "all" | "international" | "domestic")}
            className="px-3 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-xs text-slate-700 dark:text-slate-300 focus:outline-hidden focus:border-[#248895]"
          >
            <option value="all">{isAr ? "كافة التصنيفات" : "All Classifications"}</option>
            <option value="international">
              {isAr ? "مطارات دولية" : "International"} ({stats.international})
            </option>
            <option value="domestic">
              {isAr ? "مطارات داخلية / إقليمية" : "Domestic / Regional"} ({stats.domestic})
            </option>
          </select>

          {/* View Switcher */}
          <div className="flex items-center border border-[#e2dfda] dark:border-[#283438] rounded-xl p-0.5 bg-slate-50 dark:bg-[#111618]">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-white dark:bg-[#182023] text-[#248895] shadow-2xs font-bold"
                  : "text-slate-400 hover:text-slate-600"
              }`}
              title={isAr ? "عرض بطاقات" : "Grid View"}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-white dark:bg-[#182023] text-[#248895] shadow-2xs font-bold"
                  : "text-slate-400 hover:text-slate-600"
              }`}
              title={isAr ? "عرض جدول" : "Table View"}
            >
              <Table2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {filteredAirports.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#182023] rounded-2xl border border-[#e2dfda] dark:border-[#283438]">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#202b2f] flex items-center justify-center mx-auto mb-3 text-slate-400">
            <Plane className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#111618] dark:text-white">
            {isAr ? "لم يتم العثور على مطارات مطابقة للبحث" : "No matching airports found"}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {isAr
              ? "تأكد من كتابة رمز المطار أو الاسم بدقة، أو قم بتغيير معايير التصفية."
              : "Verify the airport code or name, or adjust your filter selection."}
          </p>
          {(searchQuery || selectedStatus !== "all" || selectedType !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedStatus("all");
                setSelectedType("all");
              }}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-[#248895] bg-[#eaf5f7] dark:bg-[#1f2c30] hover:bg-[#d8edf0] transition-colors cursor-pointer"
            >
              {isAr ? "إعادة ضبط الفلاتر" : "Reset Filters"}
            </button>
          )}
        </div>
      ) : viewMode === "cards" ? (
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAirports.map((airport) => {
            const isToggling = togglingId === airport.id;

            return (
              <div
                key={airport.id}
                className={`p-5 rounded-2xl border transition-all duration-150 flex flex-col justify-between ${
                  airport.isActive
                    ? "bg-white dark:bg-[#182023] border-[#e2dfda] dark:border-[#283438]"
                    : "bg-slate-50 dark:bg-[#141b1d] border-slate-200 dark:border-slate-800 opacity-75"
                }`}
              >
                <div>
                  {/* Card Top Row: IATA Badge & Active Toggle */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#e2dfda] dark:border-[#283438]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-bold font-mono border ${
                          airport.badgeBg || "bg-[#f0f8f9]"
                        } ${airport.badgeText || "text-[#207281]"} ${
                          airport.badgeBorder || "border-[#207281]/30"
                        }`}
                      >
                        {airport.iataCode}
                      </span>
                      {airport.icaoCode && (
                        <span className="text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-[#202b2f] px-2 py-0.5 rounded-md">
                          {airport.icaoCode}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(airport)}
                        disabled={isToggling}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          airport.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200"
                        }`}
                        title={
                          airport.isActive
                            ? isAr
                              ? "تعطيل المطار"
                              : "Deactivate airport"
                            : isAr
                            ? "تفعيل المطار"
                            : "Activate airport"
                        }
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            airport.isActive ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        <span>
                          {airport.isActive ? (isAr ? "نشط" : "Active") : (isAr ? "معطل" : "Inactive")}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Airport Names */}
                  <h3 className="text-base font-bold text-[#111618] dark:text-white leading-snug">
                    {isAr ? airport.nameAr : airport.nameEn}
                  </h3>
                  <p className="text-xs text-slate-400 font-sans mt-0.5 line-clamp-1" dir="ltr">
                    {isAr ? airport.nameEn : airport.nameAr}
                  </p>

                  {/* City & Classification */}
                  <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-[#202b2f] px-2.5 py-1 rounded-md text-[11px] font-medium">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{isAr ? airport.cityNameAr : airport.cityNameEn}</span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium ${
                        airport.isInternational
                          ? "bg-[#eaf5f7] text-[#248895] dark:bg-[#1f2c30]"
                          : "bg-amber-50 text-amber-800 dark:bg-amber-950/30"
                      }`}
                    >
                      <Globe2 className="w-3.5 h-3.5" />
                      <span>
                        {airport.isInternational
                          ? isAr
                            ? "دولي"
                            : "International"
                          : isAr
                          ? "محلي / إقليمي"
                          : "Domestic / Regional"}
                      </span>
                    </span>
                  </div>

                  {/* Notes if available */}
                  {airport.notes && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2.5 bg-slate-50 dark:bg-[#111618] p-2 rounded-lg line-clamp-2">
                      {airport.notes}
                    </p>
                  )}

                  {/* Additional Airport Fee / رسوم الاستقبال بالمطار */}
                  <div className="mt-3 pt-2.5 border-t border-dashed border-[#e2dfda] dark:border-[#283438] flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      {isAr ? "رسوم الاستقبال بالمطار:" : "Airport Reception Fee:"}
                    </span>
                    {airport.additionalPrice > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                        <span>+{airport.additionalPrice.toLocaleString()}</span>
                        <span className="text-[10px] font-sans font-bold">
                          {isAr ? "ر.س إضافية" : "SAR extra"}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-[#202b2f]">
                        {isAr ? "بدون رسوم إضافية (0 ر.س)" : "No extra fee (0 SAR)"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Bottom Row: Metrics & Actions */}
                <div className="pt-4 mt-4 border-t border-[#e2dfda] dark:border-[#283438] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={isAr ? "text-right" : "text-left"}>
                      <span className="text-[10px] text-slate-400 block">
                        {isAr ? "عقود مرتبطة" : "Contracts"}
                      </span>
                      <span className="text-xs font-bold font-mono text-[#111618] dark:text-white">
                        {airport.linkedContractsCount} {isAr ? "عقد" : "contracts"}
                      </span>
                    </div>

                    {airport.arrivalsThisWeek > 0 && (
                      <div className={`${isAr ? "text-right border-r pr-3" : "text-left border-l pl-3"} border-[#e2dfda] dark:border-[#283438]`}>
                        <span className="text-[10px] text-emerald-600 block">
                          {isAr ? "هذا الأسبوع" : "This Week"}
                        </span>
                        <span className="text-xs font-bold font-mono text-emerald-700">
                          {airport.arrivalsThisWeek} {isAr ? "رحلة" : "flights"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingAirport(airport)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#248895] hover:bg-slate-100 dark:hover:bg-[#202b2f] transition-colors cursor-pointer"
                      title={isAr ? "تعديل بيانات المطار" : "Edit airport"}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {currentUserRole === "admin" && (
                      <button
                        type="button"
                        onClick={() => setDeletingAirport(airport)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        title={isAr ? "حذف المطار" : "Delete airport"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white dark:bg-[#182023] rounded-2xl border border-[#e2dfda] dark:border-[#283438] overflow-hidden">
          <div className="overflow-x-auto">
            <table className={`w-full text-xs ${isAr ? "text-right" : "text-left"}`}>
              <thead className="bg-slate-50 dark:bg-[#111618] border-b border-[#e2dfda] dark:border-[#283438] text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">{isAr ? "كود IATA" : "IATA Code"}</th>
                  <th className="py-3 px-4">{isAr ? "اسم المطار الرسمي" : "Official Airport Name"}</th>
                  <th className="py-3 px-4">{isAr ? "المدينة / المنطقة" : "City / Region"}</th>
                  <th className="py-3 px-4">{isAr ? "النوع" : "Type"}</th>
                  <th className="py-3 px-4 text-center">{isAr ? "رسوم الاستقبال" : "Fee"}</th>
                  <th className="py-3 px-4 text-center">{isAr ? "الترتيب" : "Order"}</th>
                  <th className="py-3 px-4 text-center">{isAr ? "العقود المرتبطة" : "Contracts"}</th>
                  <th className="py-3 px-4 text-center">{isAr ? "رحلات هذا الأسبوع" : "This Week"}</th>
                  <th className="py-3 px-4 text-center">{isAr ? "الحالة" : "Status"}</th>
                  <th className="py-3 px-4 text-center">{isAr ? "الإجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2dfda] dark:divide-[#283438]">
                {filteredAirports.map((airport) => (
                  <tr
                    key={airport.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-[#1e272a] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-md font-mono font-bold text-xs border ${
                            airport.badgeBg || "bg-[#f0f8f9]"
                          } ${airport.badgeText || "text-[#207281]"} ${
                            airport.badgeBorder || "border-[#207281]/30"
                          }`}
                        >
                          {airport.iataCode}
                        </span>
                        {airport.icaoCode && (
                          <span className="text-[10px] font-mono text-slate-400">
                            ({airport.icaoCode})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-bold text-[#111618] dark:text-white">
                          {isAr ? airport.nameAr : airport.nameEn}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-1" dir="ltr">
                          {isAr ? airport.nameEn : airport.nameAr}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-slate-700 dark:text-slate-300">
                        {isAr ? airport.cityNameAr : airport.cityNameEn}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                          airport.isInternational
                            ? "bg-[#eaf5f7] text-[#248895] dark:bg-[#1f2c30]"
                            : "bg-amber-50 text-amber-800 dark:bg-amber-950/30"
                        }`}
                      >
                        {airport.isInternational ? (isAr ? "دولي" : "International") : (isAr ? "محلي" : "Domestic")}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {airport.additionalPrice > 0 ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-black font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          +{airport.additionalPrice.toLocaleString()} {isAr ? "ر.س" : "SAR"}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-mono text-[11px]">
                          0 {isAr ? "ر.س" : "SAR"}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-600 dark:text-slate-400">
                      {airport.displayOrder}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {airport.linkedContractsCount}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {airport.arrivalsThisWeek > 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold font-mono">
                          {airport.arrivalsThisWeek}
                        </span>
                      ) : (
                        <span className="text-slate-300 dark:text-slate-600 font-mono">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(airport)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium cursor-pointer ${
                          airport.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            airport.isActive ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        <span>
                          {airport.isActive ? (isAr ? "نشط" : "Active") : (isAr ? "معطل" : "Inactive")}
                        </span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingAirport(airport)}
                          className="p-1 rounded-md text-slate-500 hover:text-[#248895] hover:bg-slate-100 dark:hover:bg-[#202b2f] transition-colors cursor-pointer"
                          title={isAr ? "تعديل" : "Edit"}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {currentUserRole === "admin" && (
                          <button
                            type="button"
                            onClick={() => setDeletingAirport(airport)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                            title={isAr ? "حذف" : "Delete"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddAirportModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAirportAdded={handleAirportAdded}
      />

      <EditAirportModal
        airport={editingAirport}
        isOpen={!!editingAirport}
        onClose={() => setEditingAirport(null)}
        onAirportUpdated={handleAirportUpdated}
      />

      <DeleteAirportModal
        airport={deletingAirport}
        isOpen={!!deletingAirport}
        onClose={() => setDeletingAirport(null)}
        onAirportDeleted={handleAirportDeleted}
      />
    </div>
  );
}
