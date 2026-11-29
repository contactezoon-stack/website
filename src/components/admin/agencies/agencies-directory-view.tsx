"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Building2,
  PlusCircle,
  Search,
  Filter,
  ShieldCheck,
  PlaneTakeoff,
  Clock,
  CheckCircle2,
  Stethoscope,
  Phone,
  MessageCircle,
  Mail,
  Edit3,
  ExternalLink,
  Settings2,
  Users2,
  LayoutGrid,
  Table2,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  Globe,
  AlertCircle,
  Copy,
  Check,
  KeyRound,
  Trash2,
  Ban,
  ShieldAlert,
} from "lucide-react";
import { confirmAlert, showAlert } from "@/components/ui/sweet-alert";
import type {
  AdminAgencyItem,
  AdminAgenciesStats,
} from "@/types/agency-admin";
import {
  clearAllDemoAgenciesAction,
  toggleAgencyBlockAction,
  deleteAgencyAction,
} from "@/lib/actions/agencies-admin";
import { normalizeWhatsAppDigits } from "@/lib/utils/whatsapp";
import { AddAgencyModal } from "./add-agency-modal";
import { EditAgencyModal } from "./edit-agency-modal";
import { TrainingPipelineModal } from "./training-pipeline-modal";
import { AgencyCredentialsModal } from "./agency-credentials-modal";
import { BlockAgencyModal } from "./block-agency-modal";
import type { CountryDropdownOption } from "@/types/country";
import { useTranslation } from "@/i18n/context";

interface AgenciesDirectoryViewProps {
  initialAgencies: AdminAgencyItem[];
  initialStats: AdminAgenciesStats;
  currentUserRole: string;
  countries?: CountryDropdownOption[];
}

const COUNTRY_FLAGS: Record<string, string> = {
  PH: "🇵🇭",
  ET: "🇪🇹",
  KE: "🇰🇪",
  UG: "🇺🇬",
  ID: "🇮🇩",
  LK: "🇱🇰",
};

export function AgenciesDirectoryView({
  initialAgencies,
  initialStats,
  currentUserRole,
  countries,
}: AgenciesDirectoryViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [agenciesList, setAgenciesList] = useState<AdminAgencyItem[]>(initialAgencies);
  const [stats, setStats] = useState<AdminAgenciesStats>(initialStats);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "verified" | "unverified" | "blocked">("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAgency, setEditingAgency] = useState<AdminAgencyItem | null>(null);
  const [trainingAgency, setTrainingAgency] = useState<AdminAgencyItem | null>(null);
  const [credentialsAgency, setCredentialsAgency] = useState<AdminAgencyItem | null>(null);
  const [blockingAgency, setBlockingAgency] = useState<AdminAgencyItem | null>(null);
  const [deletingAgency, setDeletingAgency] = useState<AdminAgencyItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isClearingDemo, setIsClearingDemo] = useState(false);

  const handleDeleteAgency = async () => {
    if (!deletingAgency) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteAgencyAction(deletingAgency.id);
      if (res.success) {
        setAgenciesList((prev) => prev.filter((a) => a.id !== deletingAgency.id));
        setDeletingAgency(null);
      } else {
        setDeleteError(res.error || (isAr ? "تعذر حذف المكتب" : "Failed to delete agency"));
      }
    } catch {
      setDeleteError(isAr ? "حدث خطأ غير متوقع أثناء محاولة حذف المكتب" : "An unexpected error occurred while deleting agency");
    } finally {
      setIsDeleting(false);
    }
  };

  // Dynamic filter country buttons
  const filterCountryOptions = useMemo(() => {
    const list: { code: string; nameAr: string; nameEn?: string; flag: string }[] = [];
    const seen = new Set<string>();

    if (countries && countries.length > 0) {
      countries.forEach((c) => {
        const code = c.code.toUpperCase();
        if (!seen.has(code)) {
          seen.add(code);
          list.push({
            code,
            nameAr: c.nameAr,
            nameEn: c.nameEn,
            flag: c.flagEmoji || "🌐",
          });
        }
      });
    }

    agenciesList.forEach((a) => {
      const code = a.countryCode.toUpperCase();
      if (!seen.has(code)) {
        seen.add(code);
        list.push({
          code,
          nameAr: a.country || code,
          nameEn: code,
          flag: COUNTRY_FLAGS[code] || "🌐",
        });
      }
    });

    return list;
  }, [countries, agenciesList]);

  const handleClearDemoAgencies = async () => {
    const confirmMsg = isAr
      ? "هل أنت متأكد من رغبتك في مسح كافة المكاتب التجريبية الافتراضية؟ سيتم إتاحة المجال للبدء بإضافة مكاتب حقيقية فقط."
      : "Are you sure you want to clear all demo agencies? This will reset the directory for genuine agencies.";
    const confirmed = await confirmAlert({
      title: isAr ? "مسح المكاتب التجريبية" : "Clear Demo Agencies",
      text: confirmMsg,
      icon: "danger",
      confirmText: isAr ? "نعم، مسح" : "Clear",
      cancelText: isAr ? "إلغاء" : "Cancel",
    });
    if (!confirmed) {
      return;
    }
    setIsClearingDemo(true);
    try {
      const res = await clearAllDemoAgenciesAction();
      if (res.success) {
        window.location.reload();
      } else {
        await showAlert({
          title: isAr ? "تعذر التنفيذ" : "Action Failed",
          text: res.error || (isAr ? "فشل مسح المكاتب التجريبية" : "Failed to clear demo agencies"),
          icon: "danger",
        });
      }
    } catch {
      await showAlert({
        title: isAr ? "خطأ في الاتصال" : "Connection Error",
        text: isAr ? "حدث خطأ أثناء مسح المكاتب التجريبية" : "An error occurred while clearing demo agencies",
        icon: "danger",
      });
    } finally {
      setIsClearingDemo(false);
    }
  };

  const handleUnblock = async (agency: AdminAgencyItem) => {
    try {
      const res = await toggleAgencyBlockAction(agency.id, false);
      if (res.success) {
        setAgenciesList((prev) =>
          prev.map((a) => (a.id === agency.id ? { ...a, isBlocked: false, blockReason: null } : a))
        );
      } else {
        await showAlert({
          title: isAr ? "تعذر إلغاء الحظر" : "Unblock Failed",
          text: res.error || (isAr ? "فشل إلغاء حظر المكتب" : "Failed to unblock agency"),
          icon: "danger",
        });
      }
    } catch {
      await showAlert({
        title: isAr ? "خطأ في الاتصال" : "Connection Error",
        text: isAr ? "حدث خطأ أثناء إلغاء الحظر" : "An error occurred while unblocking",
        icon: "danger",
      });
    }
  };

  // Copy helper
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered agencies
  const filteredAgencies = useMemo(() => {
    return agenciesList.filter((agency) => {
      // Country filter
      if (selectedCountry !== "all" && agency.countryCode !== selectedCountry) {
        return false;
      }

      // Status filter
      if (selectedStatus === "verified" && (!agency.isVerified || agency.isBlocked)) return false;
      if (selectedStatus === "unverified" && (agency.isVerified || agency.isBlocked)) return false;
      if (selectedStatus === "blocked" && !agency.isBlocked) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNameAr = agency.nameAr.toLowerCase().includes(q);
        const matchNameEn = agency.nameEn.toLowerCase().includes(q);
        const matchCountry = agency.country.toLowerCase().includes(q);
        const matchPerson = agency.contactPerson.toLowerCase().includes(q);
        const matchLicense = agency.licenseNumber?.toLowerCase().includes(q) || false;
        const matchPhone = agency.phone.includes(q);

        if (!matchNameAr && !matchNameEn && !matchCountry && !matchPerson && !matchLicense && !matchPhone) {
          return false;
        }
      }

      return true;
    });
  }, [agenciesList, selectedCountry, selectedStatus, searchQuery]);

  // Handlers for updating local state after modal actions
  const handleAgencyAdded = (newAgencyId: string) => {
    window.location.reload();
  };

  const handleAgencyUpdated = (updatedPartial: Partial<AdminAgencyItem>) => {
    if (!editingAgency) return;
    setAgenciesList((prev) =>
      prev.map((a) => (a.id === editingAgency.id ? { ...a, ...updatedPartial } : a))
    );
  };

  const handleAgencyDeleted = (deletedId: string) => {
    setAgenciesList((prev) => prev.filter((a) => a.id !== deletedId));
    setStats((prev) => ({
      ...prev,
      totalAgencies: Math.max(0, prev.totalAgencies - 1),
    }));
  };

  const handleTrainingUpdated = (updatedStages: AdminAgencyItem["trainingStages"]) => {
    if (!trainingAgency) return;
    setAgenciesList((prev) =>
      prev.map((a) => (a.id === trainingAgency.id ? { ...a, trainingStages: updatedStages } : a))
    );
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12" dir={direction}>
      {/* 1. Header & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            <span>{isAr ? "لوحة التحكم" : "Dashboard"}</span>
            <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
            <span className="text-teal-600 dark:text-teal-400 font-semibold">
              {isAr ? "المكاتب والوكالات الخارجية" : "External Agencies & Bureaus"}
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            {isAr ? "دليل وإدارة المكاتب الخارجية" : "External Agencies Directory"}
            <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
              {isAr ? `${stats.totalAgencies} وكالة معتمدة` : `${stats.totalAgencies} Accredited Agencies`}
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isAr 
              ? "إدارة مكاتب الإرسال في الفلبين وإفريقيا، وضبط مسارات التدريب المعتمدة ومؤشرات كفاءة وسرعة وصول العمالة."
              : "Manage sending agencies in the Philippines and Africa, training pipelines, and arrival speed indicators."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentUserRole === "admin" && agenciesList.some((a) => a.email.includes("@kafaa.sa") || a.email.includes("manila") || a.email.includes("addis")) && (
            <button
              onClick={handleClearDemoAgencies}
              disabled={isClearingDemo}
              className="px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 rounded-xl flex items-center gap-1.5 transition-all border border-rose-200 dark:border-rose-800 cursor-pointer disabled:opacity-50"
              title={isAr ? "مسح المكاتب التجريبية الوهمية السابقة للبدء بإضافة مكاتب حقيقية فقط" : "Clear previous demo agencies"}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isClearingDemo ? (isAr ? "جارٍ المسح..." : "Clearing...") : (isAr ? "مسح المكاتب التجريبية" : "Clear Demo Agencies")}</span>
            </button>
          )}

          <Link
            href="/admin/countries"
            className="px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl flex items-center gap-2 transition-all border border-slate-200 dark:border-slate-700 shadow-2xs"
          >
            <Globe className="w-4 h-4 text-[#207281]" />
            <span>{isAr ? "دول الاستقدام المعتمدة" : "Approved Countries"}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 rtl:rotate-270" />
          </Link>

          <Link
            href="/admin/agency"
            className="px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl flex items-center gap-2 transition-all border border-slate-200 dark:border-slate-700"
          >
            <Globe className="w-4 h-4 text-teal-600" />
            <span>{isAr ? "بوابة الوكالة الخارجية" : "Agency Portal"}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 rtl:rotate-270" />
          </Link>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-[#0a2c3d] hover:opacity-95 rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? "إضافة مكتب خارجي جديد" : "Add New Agency"}</span>
          </button>
        </div>
      </div>

      {/* 2. Executive KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Total Agencies */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isAr ? "المكاتب المعتمدة" : "Accredited Agencies"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {stats.totalAgencies}
          </div>
          <div className="flex items-center gap-2 mt-1 text-[11px] font-medium flex-wrap">
            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{stats.verifiedAgencies} {isAr ? "موثقة" : "Verified"}</span>
            </span>
            {agenciesList.some((a) => a.isBlocked) && (
              <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1 font-bold">
                <Ban className="w-3 h-3" />
                <span>{agenciesList.filter((a) => a.isBlocked).length} {isAr ? "محظورة" : "Blocked"}</span>
              </span>
            )}
          </div>
        </div>

        {/* Total Candidates */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isAr ? "إجمالي الكوادر والسير" : "Total Candidates & CVs"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {stats.totalCandidates}
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            {isAr ? "سيرة ذاتية مرفوعة بالبوابة" : "CVs uploaded to portal"}
          </div>
        </div>

        {/* Active Contracts */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isAr ? "عقود مساند الجارية" : "Active Musaned Contracts"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {stats.activeContracts}
          </div>
          <div className="text-[11px] text-purple-600 dark:text-purple-400 font-medium mt-1">
            {isAr ? "معاملة قيد التنفيذ بالخارج" : "Ongoing procedures abroad"}
          </div>
        </div>

        {/* Avg Arrival Days */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isAr ? "متوسط سرعة الوصول" : "Avg Arrival Speed"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 flex items-baseline gap-1">
            {stats.overallAvgArrivalDays}
            <span className="text-xs font-normal text-slate-500">{isAr ? "يوماً" : "days"}</span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            {isAr ? "من إبرام العقد حتى الوصول" : "Contract signing to arrival"}
          </div>
        </div>

        {/* Medical Fit Rate */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isAr ? "نسبة اللياقة الطبية" : "Medical Fit Rate"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {stats.overallFitRate}%
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            {isAr ? "اجتياز فحص وافد GCC" : "GCC Wafid test pass rate"}
          </div>
        </div>
      </div>

      {/* 3. Search and Filters Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 rtl:right-3.5 rtl:left-auto ltr:left-3.5 ltr:right-auto" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? "بحث باسم المكتب، الدولة، اسم المسؤول، أو رقم الترخيص..." : "Search by agency name, country, contact person, or license..."}
            className="w-full text-xs rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Status Filters (All, Verified, Unverified, Blocked) */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto shrink-0">
          <button
            onClick={() => setSelectedStatus("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              selectedStatus === "all"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            {isAr ? "الكل" : "All"} ({agenciesList.length})
          </button>
          <button
            onClick={() => setSelectedStatus("verified")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              selectedStatus === "verified"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
            }`}
          >
            {isAr ? "موثقة مساند" : "Musaned Verified"} ({agenciesList.filter((a) => a.isVerified && !a.isBlocked).length})
          </button>
          <button
            onClick={() => setSelectedStatus("unverified")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              selectedStatus === "unverified"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30"
            }`}
          >
            {isAr ? "قيد التدقيق" : "Under Review"} ({agenciesList.filter((a) => !a.isVerified && !a.isBlocked).length})
          </button>
          <button
            onClick={() => setSelectedStatus("blocked")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
              selectedStatus === "blocked"
                ? "bg-rose-600 text-white shadow-xs"
                : "text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            }`}
          >
            <Ban className="w-3 h-3" />
            <span>{isAr ? "المحظورة" : "Blocked"} ({agenciesList.filter((a) => a.isBlocked).length})</span>
          </button>
        </div>

        {/* Country Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedCountry("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedCountry === "all"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {isAr ? "جميع الدول" : "All Countries"}
          </button>

          {filterCountryOptions.map(({ code, nameAr, nameEn, flag }) => {
            const count = agenciesList.filter((a) => a.countryCode === code).length;
            const isSelected = selectedCountry === code;
            return (
              <button
                key={code}
                onClick={() => setSelectedCountry(code)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "bg-[#207281] text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <span>{flag}</span>
                <span>{isAr ? nameAr : (nameEn || nameAr)}</span>
                <span className="font-mono text-[10px] opacity-75">({code})</span>
                {count > 0 && <span className="text-[10px] opacity-90 font-bold bg-black/10 dark:bg-white/20 px-1.5 py-0.2 rounded-full">({count})</span>}
              </button>
            );
          })}
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 border-t lg:border-t-0 pt-2 lg:pt-0 border-slate-100 dark:border-slate-800">
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              onClick={() => setViewMode("cards")}
              className={`p-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                viewMode === "cards"
                  ? "bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
              title={isAr ? "عرض الكروت" : "Card view"}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                viewMode === "table"
                  ? "bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
              title={isAr ? "عرض الجدول المفصل" : "Detailed table view"}
            >
              <Table2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Main Content: Cards View or Table View */}
      {filteredAgencies.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            {isAr ? "لا توجد مكاتب تطابق معايير البحث" : "No agencies match your search criteria"}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {isAr ? "جرب تغيير الدولة أو تصفير حقل البحث لإظهار النتائج" : "Try changing the country filter or clearing search."}
          </p>
        </div>
      ) : viewMode === "cards" ? (
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredAgencies.map((agency) => {
            const flag = COUNTRY_FLAGS[agency.countryCode] || "🌐";
            const whatsappNumber = normalizeWhatsAppDigits(agency.phone);
            const prefilledMessage = encodeURIComponent(
              `Hello ${agency.contactPerson}, Greetings from Kafaa Recruitment (Saudi Arabia - License 4027836). We are following up regarding candidate applications and operations.`
            );

            return (
              <div
                key={agency.id}
                className={`group bg-white dark:bg-slate-900 rounded-2xl border shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden ${
                  agency.isBlocked
                    ? "border-rose-300 dark:border-rose-900/60 bg-rose-50/15 dark:bg-rose-950/10"
                    : "border-slate-200/80 dark:border-slate-800 hover:border-teal-500/50"
                }`}
              >
                {/* Blocked Ribbon Banner */}
                {agency.isBlocked && (
                  <div className="bg-rose-500/10 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-900/60 px-4 py-2 text-[11px] text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2 font-bold">
                    <div className="flex items-center gap-1.5 truncate">
                      <Ban className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span className="truncate">
                        {isAr ? "محظور: " : "Blocked: "}
                        {agency.blockReason || (isAr ? "تم إيقاف التعامل مع المكتب" : "Transactions suspended")}
                      </span>
                    </div>
                    <button
                      onClick={() => handleUnblock(agency)}
                      className="text-[10px] bg-rose-600 hover:bg-rose-700 text-white px-2 py-0.5 rounded-md shrink-0 transition-colors cursor-pointer"
                    >
                      {isAr ? "إلغاء الحظر" : "Unblock"}
                    </button>
                  </div>
                )}

                {/* Card Top Banner */}
                <div className="p-5 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{flag}</span>
                      <div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {agency.country} ({agency.countryCode})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className="text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 px-2 py-0.5 rounded-full border border-teal-200/60 dark:border-teal-800/40 flex items-center gap-1"
                        title={isAr ? "نسبة اللياقة الطبية" : "Medical fitness rate"}
                      >
                        <Stethoscope className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                        {agency.medicalFitRate}% {isAr ? "لياقة" : "Fit"}
                      </span>

                      {agency.isBlocked ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300 px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
                          <Ban className="w-3.5 h-3.5 text-rose-600" />
                          {isAr ? "محظور" : "Blocked"}
                        </span>
                      ) : agency.isVerified ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/50">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {isAr ? "موثق بمساند" : "Musaned Verified"}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 px-2 py-0.5 rounded-full">
                          {isAr ? "قيد التدقيق" : "Under Review"}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {isAr ? agency.nameAr : (agency.nameEn || agency.nameAr)}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {isAr ? agency.nameEn : agency.nameAr}
                  </div>

                  {/* License */}
                  {agency.licenseNumber && (
                    <div className="mt-2.5 flex items-center justify-between text-[11px] bg-slate-50 dark:bg-slate-800/50 px-2.5 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
                      <span className="text-slate-500">{isAr ? "رقم ترخيص الاستقدام:" : "Recruitment License:"}</span>
                      <div className="flex items-center gap-1 font-mono font-bold text-slate-700 dark:text-slate-200">
                        <span>{agency.licenseNumber}</span>
                        <button
                          onClick={() => handleCopy(agency.licenseNumber || "", agency.id)}
                          className="text-slate-400 hover:text-teal-600 transition-colors cursor-pointer"
                          title={isAr ? "نسخ رقم الترخيص" : "Copy License No."}
                        >
                          {copiedId === agency.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Middle: Contact & KPIs */}
                <div className="p-5 space-y-4 flex-1">
                  {/* Contact Person & Quick Connect */}
                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 text-xs font-bold flex items-center justify-center shrink-0">
                        {agency.contactPerson.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-bold text-slate-800 dark:text-white truncate">
                          {agency.contactPerson}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {isAr ? "المسؤول بالخارج" : "Overseas Representative"}
                        </div>
                      </div>
                    </div>

                    {/* Quick Action Icons */}
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={`https://wa.me/${whatsappNumber}?text=${prefilledMessage}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all"
                        title={isAr ? "محادثة واتساب مباشرة" : "Direct WhatsApp chat"}
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <a
                        href={`tel:${agency.phone}`}
                        className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 hover:bg-blue-500 hover:text-white transition-all"
                        title={isAr ? "اتصال هاتفي" : "Direct phone call"}
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                      <a
                        href={`mailto:${agency.email}`}
                        className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 transition-all"
                        title={isAr ? "إرسال بريد إلكتروني" : "Send email"}
                      >
                        <Mail className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Agency Operational Statistics */}
                  <div className="space-y-2.5">
                    {/* Row 1: Top 4 KPI Cards */}
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {/* 1. السير المتاحة */}
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between">
                        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isAr ? "السير المتاحة" : "Available CVs"}
                        </div>
                        <div className="text-base font-black text-slate-900 dark:text-white my-0.5">
                          {agency.availableCvsCount ?? 0}
                        </div>
                        <div className="text-[9px] text-slate-400 leading-none">
                          {isAr ? `من ${agency.candidatesCount} سيرة` : `of ${agency.candidatesCount} total`}
                        </div>
                      </div>

                      {/* 2. العقود الواصلة */}
                      <div className="p-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 flex flex-col justify-between">
                        <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                          {isAr ? "عقود واصلة" : "Arrived"}
                        </div>
                        <div className="text-base font-black text-emerald-700 dark:text-emerald-300 my-0.5">
                          {agency.arrivedContractsCount ?? 0}
                        </div>
                        <div className="text-[9px] text-emerald-600/70 dark:text-emerald-400/60 leading-none">
                          {isAr ? "مكتمل الوصول" : "Completed"}
                        </div>
                      </div>

                      {/* 3. متوسط أيام الوصول / عدد العقود */}
                      <div className="p-2 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 flex flex-col justify-between">
                        <div className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
                          {isAr ? "متوسط الوصول" : "Avg Arrival"}
                        </div>
                        <div className="text-base font-black text-blue-700 dark:text-blue-300 my-0.5">
                          {agency.avgArrivalDays > 0 ? `${agency.avgArrivalDays} ${isAr ? "يوم" : "days"}` : "—"}
                        </div>
                        <div
                          className="text-[9px] text-blue-600/70 dark:text-blue-400/60 leading-none"
                          title={isAr ? "محسوب بين تاريخ إبرام العقد وتاريخ الوصول الفعلي" : "Calculated between contract signing and actual arrival"}
                        >
                          {agency.arrivedContractsWithDurationCount > 0
                            ? (isAr ? `محسوب لـ ${agency.arrivedContractsWithDurationCount} عقد` : `For ${agency.arrivedContractsWithDurationCount} contracts`)
                            : (isAr ? "لا توجد عقود" : "No contracts")}
                        </div>
                      </div>

                      {/* 4. نسبة رفض العمل */}
                      <div
                        className={`p-2 rounded-xl border flex flex-col justify-between ${
                          (agency.workRefusalRate ?? 0) > 10
                            ? "bg-rose-50/60 dark:bg-rose-950/30 border-rose-100 dark:border-rose-900/40 text-rose-700 dark:text-rose-400"
                            : "bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800/80 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <div className="text-[11px] font-medium">
                          {isAr ? "رفض العمل" : "Refusal"}
                        </div>
                        <div
                          className={`text-base font-black my-0.5 ${
                            (agency.workRefusalRate ?? 0) > 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-800 dark:text-white"
                          }`}
                        >
                          {agency.workRefusalRate ?? 0}%
                        </div>
                        <div className="text-[9px] text-slate-400 leading-none">
                          {agency.workRefusalCount ?? 0} {isAr ? "حالة رفض" : "cases"}
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Active Contracts Pipeline (العقود السارية وفتراتها) */}
                    <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          {isAr ? "العقود السارية قيد التنفيذ:" : "Active Ongoing Contracts:"}
                        </span>
                        <span className="text-xs font-black px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                          {agency.activeContractsCount ?? 0} {isAr ? "عقد" : "contracts"}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        {/* Under 60 days */}
                        <div className="py-1 px-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-900/50">
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                            {isAr ? "أقل من 60 يوم" : "< 60 days"}
                          </div>
                          <div className="text-xs font-black text-emerald-800 dark:text-emerald-200 mt-0.5">
                            {agency.under60DaysCount ?? 0}
                          </div>
                        </div>

                        {/* 60 to 90 days */}
                        <div className="py-1 px-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/50">
                          <div className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                            {isAr ? "60 إلى 90 يوم" : "60 to 90 days"}
                          </div>
                          <div className="text-xs font-black text-amber-800 dark:text-amber-200 mt-0.5">
                            {agency.between60And90DaysCount ?? 0}
                          </div>
                        </div>

                        {/* Over 90 days */}
                        <div className="py-1 px-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-900/50">
                          <div className="text-[10px] text-rose-700 dark:text-rose-400 font-medium">
                            {isAr ? "تجاوزت 90 يوم" : "> 90 days"}
                          </div>
                          <div className="text-xs font-black text-rose-800 dark:text-rose-200 mt-0.5">
                            {agency.over90DaysCount ?? 0}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Training Pipeline Preview */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                        {isAr ? "مسار التدريب (العمود O):" : "Training Pipeline:"}
                      </span>
                      <button
                        onClick={() => setTrainingAgency(agency)}
                        className="text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                      >
                        {isAr ? "تعديل المراحل" : "Edit Stages"}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {agency.trainingStages.length > 0 ? (
                        agency.trainingStages.slice(0, 3).map((stage, idx) => {
                          const stageTitle = isAr ? stage.nameAr : (stage.nameEn || stage.nameAr);
                          return (
                            <span
                              key={stage.id || idx}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-200/50 dark:border-teal-800/40"
                            >
                              {idx + 1}. {stageTitle.length > 20 ? stageTitle.slice(0, 18) + "..." : stageTitle}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          {isAr ? "لم يتم إعداد مراحل تدريبية بعد" : "No training stages configured yet"}
                        </span>
                      )}
                      {agency.trainingStages.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                          +{agency.trainingStages.length - 3} {isAr ? "مراحل أخرى" : "more stages"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Bottom: Primary Actions */}
                <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <Link
                    href={`/admin/agency?agencyId=${agency.id}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-teal-600/10 hover:bg-teal-600 text-teal-700 hover:text-white dark:text-teal-300 dark:hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {isAr ? "دخول بوابة المكتب" : "Agency Portal"}
                  </Link>

                  <button
                    onClick={() => setCredentialsAgency(agency)}
                    className="p-2 rounded-xl text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors relative cursor-pointer"
                    title={isAr ? "بيانات دخول المكتب وكلمة المرور" : "Agency portal credentials"}
                  >
                    <KeyRound className="w-4 h-4" />
                    {agency.portalAccount?.hasAccount && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute top-1.5 right-1.5 ring-2 ring-white dark:ring-slate-900" />
                    )}
                  </button>

                  <button
                    onClick={() => setTrainingAgency(agency)}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title={isAr ? "ضبط مراحل التدريب" : "Configure training pipeline"}
                  >
                    <Settings2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setEditingAgency(agency)}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title={isAr ? "تعديل بيانات المكتب" : "Edit agency details"}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  {agency.isBlocked ? (
                    <button
                      onClick={() => handleUnblock(agency)}
                      className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                      title={isAr ? "إلغاء حظر المكتب وإعادة تفعيله" : "Unblock and reactivate agency"}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setBlockingAgency(agency)}
                      className="p-2 rounded-xl text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                      title={isAr ? "حظر وإيقاف التعامل مع هذا المكتب" : "Block agency transactions"}
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setDeleteError(null);
                      setDeletingAgency(agency);
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    title={isAr ? "حذف المكتب نهائياً" : "Delete agency permanently"}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Detailed Table View */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right rtl:text-right ltr:text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold">
                <tr>
                  <th className="p-3.5">{isAr ? "الدولة" : "Country"}</th>
                  <th className="p-3.5">{isAr ? "اسم المكتب الخارجي" : "Agency Name"}</th>
                  <th className="p-3.5">{isAr ? "المسؤول والتواصل" : "Contact & Rep"}</th>
                  <th className="p-3.5 text-center">{isAr ? "السير المتاحة" : "Available CVs"}</th>
                  <th className="p-3.5 text-center">{isAr ? "العقود السارية" : "Active Contracts"}</th>
                  <th className="p-3.5 text-center">{isAr ? "الواصلة وسرعة الوصول" : "Arrived & Speed"}</th>
                  <th className="p-3.5 text-center">{isAr ? "رفض العمل" : "Work Refusal"}</th>
                  <th className="p-3.5 text-center">{isAr ? "اللياقة" : "Fit Rate"}</th>
                  <th className="p-3.5 text-center">{isAr ? "الحالة" : "Status"}</th>
                  <th className="p-3.5 text-center">{isAr ? "الإجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAgencies.map((agency) => {
                  const flag = COUNTRY_FLAGS[agency.countryCode] || "🌐";
                  const whatsappNumber = agency.phone.replace(/[^0-9]/g, "");

                  return (
                    <tr
                      key={agency.id}
                      className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                        agency.isBlocked ? "bg-rose-50/30 dark:bg-rose-950/20" : ""
                      }`}
                    >
                      <td className="p-3.5 whitespace-nowrap font-medium text-slate-700 dark:text-slate-300">
                        <span className="text-lg ml-1.5 rtl:ml-1.5 ltr:mr-1.5">{flag}</span>
                        {agency.country} ({agency.countryCode})
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{isAr ? agency.nameAr : (agency.nameEn || agency.nameAr)}</span>
                          {agency.isBlocked && (
                            <span className="text-[10px] text-rose-600 bg-rose-100 dark:bg-rose-900/60 px-1.5 py-0.2 rounded font-bold">
                              {isAr ? "محظور" : "Blocked"}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-normal">
                          {isAr ? agency.nameEn : agency.nameAr}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {agency.contactPerson}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <a
                            href={`https://wa.me/${whatsappNumber}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-600 hover:underline font-mono text-[11px]"
                          >
                            {agency.phone}
                          </a>
                        </div>
                      </td>
                      {/* السير المتاحة */}
                      <td className="p-3.5 text-center">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {agency.availableCvsCount} {isAr ? "متاحة" : "available"}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {isAr ? `من ${agency.candidatesCount} إجمالي` : `of ${agency.candidatesCount} total`}
                        </div>
                      </td>

                      {/* العقود السارية وفتراتها */}
                      <td className="p-3.5 text-center">
                        <div className="font-bold text-purple-600 dark:text-purple-400">
                          {agency.activeContractsCount} {isAr ? "ساري" : "active"}
                        </div>
                        <div className="text-[10px] flex items-center justify-center gap-1.5 mt-0.5">
                          <span className="text-emerald-600 font-semibold" title={isAr ? "أقل من 60 يوم" : "< 60 days"}>
                            {agency.under60DaysCount} ({isAr ? "<60ي" : "<60d"})
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="text-amber-600 font-semibold" title={isAr ? "60 - 90 يوم" : "60 - 90 days"}>
                            {agency.between60And90DaysCount} ({isAr ? "60-90ي" : "60-90d"})
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="text-rose-600 font-semibold" title={isAr ? "تجاوزت 90 يوم" : "> 90 days"}>
                            {agency.over90DaysCount} ({isAr ? ">90ي" : ">90d"})
                          </span>
                        </div>
                      </td>

                      {/* العقود الواصلة ومتوسط الوصول */}
                      <td className="p-3.5 text-center">
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">
                          {agency.arrivedContractsCount} {isAr ? "واصل" : "arrived"}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                          {agency.avgArrivalDays > 0 ? `${agency.avgArrivalDays} ${isAr ? "يوم" : "d"}` : "—"}
                        </div>
                      </td>

                      {/* نسبة رفض العمل */}
                      <td className="p-3.5 text-center">
                        <div
                          className={`font-bold ${
                            agency.workRefusalRate > 10
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {agency.workRefusalRate}%
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {agency.workRefusalCount} {isAr ? "حالة" : "cases"}
                        </div>
                      </td>

                      {/* اللياقة */}
                      <td className="p-3.5 text-center font-bold text-teal-600 dark:text-teal-400">
                        {agency.medicalFitRate}%
                      </td>
                      <td className="p-3.5 text-center">
                        {agency.isBlocked ? (
                          <span
                            className="text-[11px] font-bold text-rose-700 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-800 inline-flex items-center gap-1"
                            title={agency.blockReason || (isAr ? "محظور" : "Blocked")}
                          >
                            <Ban className="w-3 h-3 text-rose-600" />
                            {isAr ? "محظور" : "Blocked"}
                          </span>
                        ) : agency.isVerified ? (
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/50">
                            {isAr ? "موثق بمساند" : "Musaned"}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
                            {isAr ? "قيد التدقيق" : "Under Review"}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link
                            href={`/admin/agency?agencyId=${agency.id}`}
                            className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-600 hover:bg-teal-600 hover:text-white transition-all"
                            title={isAr ? "دخول البوابة" : "Agency Portal"}
                          >
                            <Globe className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => setCredentialsAgency(agency)}
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors relative cursor-pointer"
                            title={isAr ? "بيانات دخول المكتب وكلمة المرور" : "Agency portal credentials"}
                          >
                            <KeyRound className="w-4 h-4" />
                            {agency.portalAccount?.hasAccount && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute top-1 right-1" />
                            )}
                          </button>
                          <button
                            onClick={() => setTrainingAgency(agency)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title={isAr ? "مسار التدريب" : "Training pipeline"}
                          >
                            <Settings2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingAgency(agency)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title={isAr ? "تعديل المكتب" : "Edit agency"}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {agency.isBlocked ? (
                            <button
                              onClick={() => handleUnblock(agency)}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                              title={isAr ? "إلغاء حظر المكتب وتفعيله" : "Unblock agency"}
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            </button>
                          ) : (
                            <button
                              onClick={() => setBlockingAgency(agency)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                              title={isAr ? "حظر وإيقاف التعامل مع المكتب" : "Block agency"}
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setDeleteError(null);
                              setDeletingAgency(agency);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title={isAr ? "حذف المكتب نهائياً" : "Delete agency permanently"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      {isAddModalOpen && (
        <AddAgencyModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={handleAgencyAdded}
          availableCountries={countries}
        />
      )}

      {editingAgency && (
        <EditAgencyModal
          agency={editingAgency}
          isOpen={Boolean(editingAgency)}
          onClose={() => setEditingAgency(null)}
          onSuccess={handleAgencyUpdated}
          onDeleted={handleAgencyDeleted}
        />
      )}

      {blockingAgency && (
        <BlockAgencyModal
          agency={blockingAgency}
          isOpen={Boolean(blockingAgency)}
          onClose={() => setBlockingAgency(null)}
          onSuccess={(updated) => {
            setAgenciesList((prev) =>
              prev.map((a) =>
                a.id === blockingAgency.id ? { ...a, ...updated } : a
              )
            );
            setBlockingAgency(null);
          }}
        />
      )}

      {trainingAgency && (
        <TrainingPipelineModal
          agency={trainingAgency}
          isOpen={Boolean(trainingAgency)}
          onClose={() => setTrainingAgency(null)}
          onSuccess={handleTrainingUpdated}
        />
      )}

      {credentialsAgency && (
        <AgencyCredentialsModal
          agency={credentialsAgency}
          isOpen={Boolean(credentialsAgency)}
          onClose={() => setCredentialsAgency(null)}
          onSuccess={() => {
            setCredentialsAgency(null);
            window.location.reload();
          }}
        />
      )}

      {/* Delete Agency Confirmation Modal */}
      {deletingAgency && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-center relative animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4 border border-rose-100 dark:border-rose-900/50 shadow-xs">
              <Trash2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
              {isAr ? "تأكيد حذف المكتب" : "Confirm Agency Deletion"}
            </h3>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              {isAr ? (
                <>
                  هل أنت متأكد من رغبتك في حذف مكتب{" "}
                  <strong className="text-slate-900 dark:text-white font-black">
                    &quot;{deletingAgency.nameAr || deletingAgency.nameEn}&quot;
                  </strong>{" "}
                  نهائياً؟ سيتم حذف بيانات المكتب وحسابه المرتبط ولن تتمكن من التراجع عن هذه الخطوة.
                </>
              ) : (
                <>
                  Are you sure you want to permanently delete{" "}
                  <strong className="text-slate-900 dark:text-white font-black">
                    &quot;{deletingAgency.nameEn || deletingAgency.nameAr}&quot;
                  </strong>
                  ? This will remove all agency records and credentials.
                </>
              )}
            </p>

            {deleteError && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-bold text-center">
                {deleteError}
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeletingAgency(null);
                  setDeleteError(null);
                }}
                disabled={isDeleting}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>

              <button
                type="button"
                onClick={handleDeleteAgency}
                disabled={isDeleting}
                className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {isDeleting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{isAr ? "جاري الحذف..." : "Deleting..."}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>{isAr ? "نعم، احذف المكتب" : "Yes, Delete"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
