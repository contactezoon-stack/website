"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { WorkerCV } from "@/types/worker";
import { WorkerStatusBadge } from "./worker-status-badge";
import { WorkerDrawer } from "./worker-drawer";
import { OfficialCvSheet } from "@/components/workers/official-cv-sheet";
import {
  updateWorkerCvStatusAction,
  deleteWorkerCvAction,
} from "@/lib/actions/workers";
import { confirmAlert, showAlert } from "@/components/ui/sweet-alert";
import { useTranslation } from "@/context/translation-context";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  Sparkles,
  CheckCircle2,
  Clock,
  Lock,
  FileCheck2,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  UserCheck,
  Building2,
  Users2,
  Globe2,
  Baby,
  Utensils,
  HeartHandshake,
  MapPin,
  Video,
  Image as ImageIcon,
  FileText,
  FileDown,
  ShieldCheck,
  Check,
  Copy,
} from "lucide-react";

interface WorkersTableViewProps {
  initialWorkers: WorkerCV[];
  stats: {
    total: number;
    published: number;
    pendingReview: number;
    reserved: number;
    contracted: number;
  };
  userRole?: string;
}

// 6 Official Approved Recruitment Countries for Kafaa
export const APPROVED_COUNTRIES = [
  {
    id: "all",
    nameAr: "جميع الدول",
    nameEn: "All Countries",
    flagUrl: null,
    code: "ALL",
  },
  {
    id: "philippines",
    nameAr: "الفلبين",
    nameEn: "Philippines",
    flagUrl: "/flags/ph.svg",
    code: "PH",
  },
  {
    id: "indonesia",
    nameAr: "إندونيسيا",
    nameEn: "Indonesia",
    flagUrl: "/flags/id.svg",
    code: "ID",
  },
  {
    id: "srilanka",
    nameAr: "سيرلانكا",
    nameEn: "Sri Lanka",
    flagUrl: "/flags/lk.svg",
    code: "LK",
  },
  {
    id: "ethiopia",
    nameAr: "إثيوبيا",
    nameEn: "Ethiopia",
    flagUrl: "/flags/et.svg",
    code: "ET",
  },
  {
    id: "kenya",
    nameAr: "كينيا",
    nameEn: "Kenya",
    flagUrl: "/flags/ke.svg",
    code: "KE",
  },
  {
    id: "uganda",
    nameAr: "أوغندا",
    nameEn: "Uganda",
    flagUrl: "/flags/ug.svg",
    code: "UG",
  },
];

export function WorkersTableView({
  initialWorkers,
  stats,
  userRole = "admin",
}: WorkersTableViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [workers, setWorkers] = useState<WorkerCV[]>(initialWorkers);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNationality, setSelectedNationality] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedReligion, setSelectedReligion] = useState("all");
  const [selectedExperience, setSelectedExperience] = useState("all");
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Selected worker for side drawer
  const [selectedWorker, setSelectedWorker] = useState<WorkerCV | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedWorkerForCv, setSelectedWorkerForCv] =
    useState<WorkerCV | null>(null);

  // Status feedback toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const copyReferenceCode = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedRef(code);
    setTimeout(() => setCopiedRef(null), 2000);
  };

  // Helper for interactive status badge colors
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "published":
      case "available":
        return "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100";
      case "pending_admin_review":
        return "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100";
      case "approved_ready":
        return "bg-teal-50 text-teal-800 border-teal-300 hover:bg-teal-100";
      case "reserved":
        return "bg-purple-50 text-purple-800 border-purple-300 hover:bg-purple-100";
      case "contracted":
        return "bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100";
      case "draft":
        return "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200";
      case "archived":
      case "rejected":
        return "bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100";
      default:
        return "bg-slate-100 text-slate-700 border-slate-300";
    }
  };

  // Resilient nationality matching helper
  const matchNationality = (w: WorkerCV, targetId: string) => {
    if (targetId === "all") return true;
    const n = (w.nationality || "").toLowerCase();
    const nAr = w.nationalityAr || "";
    if (targetId === "philippines")
      return n.includes("phil") || n.includes("ph") || nAr.includes("فلبين");
    if (targetId === "indonesia")
      return (
        n.includes("indo") ||
        n.includes("id") ||
        nAr.includes("إندونيسيا") ||
        nAr.includes("اندونيسيا")
      );
    if (targetId === "srilanka")
      return (
        n.includes("sri") ||
        n.includes("lk") ||
        nAr.includes("سيرلانكا") ||
        nAr.includes("سريلانكا")
      );
    if (targetId === "ethiopia")
      return (
        n.includes("eth") ||
        n.includes("et") ||
        nAr.includes("إثيوبيا") ||
        nAr.includes("اثيوبيا")
      );
    if (targetId === "kenya")
      return n.includes("ken") || n.includes("ke") || nAr.includes("كينيا");
    if (targetId === "uganda")
      return (
        n.includes("uga") ||
        n.includes("ug") ||
        nAr.includes("أوغندا") ||
        nAr.includes("اوغندا")
      );
    return n === targetId.toLowerCase();
  };

  // Helper to count workers per country in the current dataset
  const getCountryCount = (countryId: string) => {
    if (countryId === "all") return workers.length;
    return workers.filter((w) => matchNationality(w, countryId)).length;
  };

  // Filter logic
  const filteredWorkers = workers.filter((w) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match =
        w.fullNameAr?.toLowerCase().includes(q) ||
        w.fullNameEn?.toLowerCase().includes(q) ||
        w.referenceCode?.toLowerCase().includes(q) ||
        w.passportNumber?.toLowerCase().includes(q) ||
        w.cityOfOriginAr?.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (selectedNationality !== "all") {
      if (!matchNationality(w, selectedNationality)) return false;
    }

    if (selectedStatus !== "all") {
      if (w.status !== selectedStatus) return false;
    }

    if (selectedReligion !== "all") {
      if (w.religion !== selectedReligion) return false;
    }

    if (selectedExperience !== "all") {
      if (w.experienceType !== selectedExperience) return false;
    }

    return true;
  });

  const handleOpenDrawer = (worker: WorkerCV) => {
    setSelectedWorker(worker);
    setIsDrawerOpen(true);
  };

  const handleStatusChange = async (
    workerId: string,
    newStatus: Parameters<typeof updateWorkerCvStatusAction>[1],
  ) => {
    startTransition(async () => {
      const res = await updateWorkerCvStatusAction(workerId, newStatus);
      if (res.success) {
        setWorkers((prev) =>
          prev.map((w) =>
            w.id === workerId ? { ...w, status: newStatus } : w,
          ),
        );
        if (selectedWorker?.id === workerId) {
          setSelectedWorker((prev) =>
            prev ? { ...prev, status: newStatus } : null,
          );
        }
        showToast(
          isAr
            ? "تم تحديث حالة السيرة بنجاح ✨"
            : "CV status updated successfully ✨",
        );
      } else {
        await showAlert({
          title: isAr ? "تعذر تحديث الحالة" : "Status Update Failed",
          text:
            res.error ||
            (isAr
              ? "فشل تحديث حالة السيرة الذاتية"
              : "Failed to update CV status"),
          icon: "warning",
          confirmVariant: "amber",
        });
      }
    });
  };

  const handleDelete = async (workerId: string, workerName: string) => {
    const isConfirmed = await confirmAlert({
      title: isAr ? "تأكيد حذف السيرة الذاتية" : "Confirm CV Deletion",
      text: isAr
        ? `هل أنت متأكد من رغبتك في حذف سيرة العاملة "${workerName}" نهائياً من قاعدة البيانات؟ لن يمكن استرجاع هذا السجل مجدداً.`
        : `Are you sure you want to permanently delete the CV for worker "${workerName}"? This record cannot be recovered.`,
      icon: "danger",
      confirmText: isAr ? "نعم، احذف السيرة" : "Yes, Delete CV",
      cancelText: isAr ? "تراجع" : "Cancel",
      confirmVariant: "danger",
    });

    if (!isConfirmed) return;

    startTransition(async () => {
      const res = await deleteWorkerCvAction(workerId);
      if (res.success) {
        setWorkers((prev) => prev.filter((w) => w.id !== workerId));
        if (selectedWorker?.id === workerId) {
          setIsDrawerOpen(false);
        }
        showToast(
          isAr
            ? "تم حذف السيرة الذاتية بنجاح 🗑️"
            : "CV deleted successfully 🗑️",
        );
      } else {
        await showAlert({
          title: isAr ? "تعذر الحذف" : "Deletion Failed",
          text:
            res.error ||
            (isAr
              ? "فشل حذف السيرة الذاتية من قاعدة البيانات"
              : "Failed to delete CV from database"),
          icon: "warning",
          confirmVariant: "amber",
        });
      }
    });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedNationality("all");
    setSelectedStatus("all");
    setSelectedReligion("all");
    setSelectedExperience("all");
  };

  return (
    <div dir={direction} className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 start-6 z-50 bg-[#0a2c3d] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-[#207281]/40 text-sm animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {isAr
                ? "إدارة السير الذاتية والكوادر"
                : "Worker CVs & Personnel Management"}
            </h1>
            <span className="text-xs px-3 py-1 rounded-full bg-[#207281]/10 text-[#207281] font-bold border border-[#207281]/20">
              {isAr
                ? `${workers.length} سيرة مسجلة`
                : `${workers.length} Registered CVs`}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            {isAr
              ? "لوحة الإدارة والتحكم في سير العاملات للدول الـ 6 المعتمدة، اعتماد المكاتب الخارجية، وإدارة العقود"
              : "Management dashboard for worker CVs across the 6 approved countries, external agency verification, and contract assignment"}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/admin/workers/new?import=musaned"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-950/15 flex items-center gap-2 transition active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
            <span>
              {isAr ? "استيراد سيرة مساند (PDF / نص)" : "Import Musaned CV"}
            </span>
          </Link>

          <Link
            href="/admin/workers/new"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-[#0a2c3d]/15 flex items-center gap-2 transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? "إضافة سيرة ذاتية يدوياً" : "Add Manually"}</span>
          </Link>
        </div>
      </div>

      {/* 2. KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <button
          onClick={() => setSelectedStatus("all")}
          className={`p-4 rounded-2xl border text-start transition cursor-pointer ${
            selectedStatus === "all"
              ? "bg-white border-[#207281] shadow-md ring-2 ring-[#207281]/15"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-slate-500 font-bold">
              {isAr ? "إجمالي الكوادر" : "Total Workers"}
            </span>
            <Users2 className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-2xl font-black text-slate-900">
            {stats.total}
          </span>
        </button>

        <button
          onClick={() => setSelectedStatus("published")}
          className={`p-4 rounded-2xl border text-start transition cursor-pointer ${
            selectedStatus === "published"
              ? "bg-emerald-50/60 border-emerald-500 shadow-md ring-2 ring-emerald-500/15"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              {isAr ? "متاحة للعرض" : "Available"}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-emerald-700">
            {stats.published}
          </span>
        </button>

        <button
          onClick={() => setSelectedStatus("pending_admin_review")}
          className={`p-4 rounded-2xl border text-start transition cursor-pointer ${
            selectedStatus === "pending_admin_review"
              ? "bg-amber-50/60 border-amber-500 shadow-md ring-2 ring-amber-500/15"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-amber-800 font-bold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              {isAr ? "بانتظار الاعتماد" : "Pending Review"}
            </span>
          </div>
          <span className="text-2xl font-black text-amber-800">
            {stats.pendingReview}
          </span>
        </button>

        <button
          onClick={() => setSelectedStatus("reserved")}
          className={`p-4 rounded-2xl border text-start transition cursor-pointer ${
            selectedStatus === "reserved"
              ? "bg-purple-50/60 border-purple-500 shadow-md ring-2 ring-purple-500/15"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-purple-800 font-bold flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-purple-600" />
              {isAr ? "محجوزة لعميل" : "Reserved"}
            </span>
          </div>
          <span className="text-2xl font-black text-purple-800">
            {stats.reserved}
          </span>
        </button>

        <button
          onClick={() => setSelectedStatus("contracted")}
          className={`p-4 rounded-2xl border text-start transition cursor-pointer col-span-2 sm:col-span-1 ${
            selectedStatus === "contracted"
              ? "bg-blue-50/60 border-blue-500 shadow-md ring-2 ring-blue-500/15"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-blue-800 font-bold flex items-center gap-1">
              <FileCheck2 className="w-3.5 h-3.5 text-blue-600" />
              {isAr ? "تم إبرام العقد" : "Contract Signed"}
            </span>
          </div>
          <span className="text-2xl font-black text-blue-800">
            {stats.contracted}
          </span>
        </button>
      </div>

      {/* 3. 6 Approved Countries Quick-Filter Strip (SVG Flags + Live Counters) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
          <span className="text-xs font-bold text-slate-500 px-3 whitespace-nowrap hidden md:inline-flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-[#207281]" />
            {isAr ? "الدول المعتمدة:" : "Approved Countries:"}
          </span>

          <div className="flex items-center gap-2 flex-nowrap">
            {APPROVED_COUNTRIES.map((c) => {
              const isSelected = selectedNationality === c.id;
              const count = getCountryCount(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedNationality(c.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? "bg-[#0a2c3d] text-white shadow-sm shadow-[#0a2c3d]/20 scale-102"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80"
                  }`}
                >
                  {c.flagUrl ? (
                    <img
                      src={c.flagUrl}
                      alt={isAr ? c.nameAr : c.nameEn}
                      className="w-5 h-3.5 rounded object-cover shadow-2xs border border-slate-200/60 shrink-0"
                    />
                  ) : (
                    <Globe2 className="w-4 h-4 text-emerald-500" />
                  )}
                  <span>{isAr ? c.nameAr : c.nameEn}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                      isSelected
                        ? "bg-[#207281] text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Search & Detailed Filter Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث بالاسم (عربي / إنجليزي)، رقم الجواز، المدينة، أو الرمز المرجعي (e.g. KFR-PH-7185)..."
                  : "Search by name, passport, city, or ref code (e.g. KFR-PH-7185)..."
              }
              className="w-full bg-slate-50/70 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 rounded-xl ps-10 pe-4 py-2.5 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-medium"
            />
          </div>

          {/* Nationality Dropdown */}
          <select
            value={selectedNationality}
            onChange={(e) => setSelectedNationality(e.target.value)}
            aria-label={isAr ? "تصفية حسب الجنسية" : "Filter by nationality"}
            className="w-full md:w-44 bg-white border border-slate-200 text-xs text-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#207281] font-semibold cursor-pointer shadow-2xs"
          >
            <option value="all">
              {isAr
                ? "جميع الجنسيات (6 دول)"
                : "All Nationalities (6 Countries)"}
            </option>
            <option value="philippines">
              {isAr ? "الفلبين (Philippines)" : "Philippines"}
            </option>
            <option value="indonesia">
              {isAr ? "إندونيسيا (Indonesia)" : "Indonesia"}
            </option>
            <option value="srilanka">
              {isAr ? "سيرلانكا (Sri Lanka)" : "Sri Lanka"}
            </option>
            <option value="ethiopia">
              {isAr ? "إثيوبيا (Ethiopia)" : "Ethiopia"}
            </option>
            <option value="kenya">{isAr ? "كينيا (Kenya)" : "Kenya"}</option>
            <option value="uganda">
              {isAr ? "أوغندا (Uganda)" : "Uganda"}
            </option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label={
              isAr ? "تصفية حسب حالة السيرة الذاتية" : "Filter by status"
            }
            className="w-full md:w-44 bg-white border border-slate-200 text-xs text-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#207281] font-semibold cursor-pointer shadow-2xs"
          >
            <option value="all">
              {isAr ? "جميع الحالات" : "All Statuses"}
            </option>
            <option value="published">
              {isAr ? "متاحة للعرض والطلب" : "Available"}
            </option>
            <option value="pending_admin_review">
              {isAr ? "بانتظار الاعتماد" : "Pending Review"}
            </option>
            <option value="approved_ready">
              {isAr ? "معتمدة وجاهزة" : "Approved & Ready"}
            </option>
            <option value="reserved">
              {isAr ? "محجوزة لعميل" : "Reserved"}
            </option>
            <option value="contracted">
              {isAr ? "تم إبرام العقد" : "Contract Signed"}
            </option>
            <option value="draft">{isAr ? "مسودة" : "Draft"}</option>
            <option value="archived">{isAr ? "مؤرشفة" : "Archived"}</option>
          </select>

          {/* Religion Filter */}
          <select
            value={selectedReligion}
            onChange={(e) => setSelectedReligion(e.target.value)}
            aria-label={isAr ? "تصفية حسب الديانة" : "Filter by religion"}
            className="w-full md:w-36 bg-white border border-slate-200 text-xs text-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#207281] font-semibold cursor-pointer shadow-2xs"
          >
            <option value="all">
              {isAr ? "كل الديانات" : "All Religions"}
            </option>
            <option value="muslim">{isAr ? "مسلمة" : "Muslim"}</option>
            <option value="non_muslim">
              {isAr ? "غير مسلمة" : "Non-Muslim"}
            </option>
          </select>

          {/* Experience Filter */}
          <select
            value={selectedExperience}
            onChange={(e) => setSelectedExperience(e.target.value)}
            aria-label={isAr ? "تصفية حسب الخبرة" : "Filter by experience"}
            className="w-full md:w-40 bg-white border border-slate-200 text-xs text-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#207281] font-semibold cursor-pointer shadow-2xs"
          >
            <option value="all">
              {isAr ? "جميع أنواع الخبرة" : "All Experience"}
            </option>
            <option value="has_gcc_exp">
              {isAr ? "تملك خبرات سابقة" : "Has Previous Experience"}
            </option>
            <option value="first_timer">
              {isAr ? "جديدة لأول مرة" : "First Timer"}
            </option>
          </select>

          {/* Reset button */}
          {(searchQuery ||
            selectedNationality !== "all" ||
            selectedStatus !== "all" ||
            selectedReligion !== "all" ||
            selectedExperience !== "all") && (
            <button
              onClick={resetFilters}
              className="text-xs text-slate-600 hover:text-slate-900 px-3 py-2.5 rounded-xl hover:bg-slate-100 transition flex items-center gap-1 font-bold cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isAr ? "إعادة ضبط" : "Reset"}</span>
            </button>
          )}
        </div>
      </div>

      {/* 5. Workers Table (Clean, Crisp Enterprise Look, STRICT zero awkward wrapping) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[1150px]">
            <thead>
              <tr className="border-b border-slate-200/90 bg-slate-50/90 text-slate-700 text-xs font-black tracking-wide">
                <th className="py-3.5 px-4 text-start min-w-[280px]">
                  {isAr ? "العاملة والمرجع" : "Worker & Reference"}
                </th>
                <th className="py-3.5 px-4 text-start min-w-[150px]">
                  {isAr ? "الدولة والمدينة" : "Country & City"}
                </th>
                <th className="py-3.5 px-4 text-start min-w-[160px]">
                  {isAr ? "رقم الجواز والعمر" : "Passport & Age"}
                </th>
                <th className="py-3.5 px-4 text-start min-w-[210px]">
                  {isAr ? "المهنة والمهارات" : "Profession & Skills"}
                </th>
                <th className="py-3.5 px-4 text-start min-w-[190px]">
                  {isAr ? "مكتب التعاقد" : "Recruitment Agency"}
                </th>
                {userRole === "admin" && (
                  <th className="py-3.5 px-4 text-start min-w-[140px]">
                    {isAr ? "سعر الاستقدام والراتب" : "Fee & Salary"}
                  </th>
                )}
                <th className="py-3.5 px-4 text-start min-w-[170px]">
                  {isAr ? "حالة السيرة" : "Status"}
                </th>
                <th className="py-3.5 px-4 text-center min-w-[100px]">
                  {isAr ? "الإجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredWorkers.length === 0 ? (
                <tr>
                  <td
                    colSpan={userRole === "admin" ? 8 : 7}
                    className="py-14 text-center text-slate-500"
                  >
                    <UserCheck className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                    <p className="text-base font-bold text-slate-700">
                      {isAr
                        ? "لم يتم العثور على أي سير ذاتية تطابق معايير البحث"
                        : "No CVs match your search criteria"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {isAr
                        ? "جرّب تغيير كلمات البحث أو إعادة ضبط الفلاتر للدول الـ 6 المعتمدة"
                        : "Try changing search terms or resetting filters"}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredWorkers.map((worker) => (
                  <tr
                    key={worker.id}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                    onClick={() => handleOpenDrawer(worker)}
                  >
                    {/* Worker Info */}
                    <td className="py-3.5 px-4 text-start min-w-[280px]">
                      <div className="flex items-center gap-3.5">
                        <div className="relative shrink-0">
                          <img
                            src={
                              worker.personalPhotoUrl ||
                              "/placeholder-avatar.png"
                            }
                            alt={isAr ? worker.fullNameAr : worker.fullNameEn}
                            className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-200/80 border-2 border-white shadow-xs"
                          />
                          {worker.isFeatured && (
                            <span
                              className="absolute -top-1 -end-1 w-3.5 h-3.5 bg-amber-400 rounded-full border-2 border-white ring-1 ring-amber-500"
                              title={isAr ? "سيرة مميزة" : "Featured CV"}
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 group-hover:text-[#207281] transition text-sm truncate">
                            {isAr
                              ? worker.fullNameAr
                              : worker.fullNameEn || worker.fullNameAr}
                          </p>
                          <p className="text-slate-500 text-xs font-sans font-medium truncate">
                            {isAr ? worker.fullNameEn : worker.fullNameAr}
                          </p>

                          <div className="flex items-center gap-2 mt-1.5 flex-nowrap">
                            {/* Copyable Reference Code - STRICTLY single-line */}
                            <button
                              type="button"
                              onClick={(e) =>
                                copyReferenceCode(worker.referenceCode, e)
                              }
                              className="whitespace-nowrap font-mono text-[11px] font-bold text-[#207281] bg-[#207281]/10 hover:bg-[#207281]/20 px-2 py-0.5 rounded-md inline-flex items-center gap-1 border border-[#207281]/20 transition cursor-pointer shrink-0"
                              title={
                                isAr
                                  ? "انقر لنسخ الرمز المرجعي"
                                  : "Click to copy reference code"
                              }
                            >
                              {copiedRef === worker.referenceCode ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span className="text-emerald-700">
                                    {isAr ? "تم النسخ" : "Copied"}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-2.5 h-2.5 opacity-70" />
                                  <span>{worker.referenceCode}</span>
                                </>
                              )}
                            </button>

                            {/* Media Indicators */}
                            <div className="flex items-center gap-1 text-slate-400 shrink-0">
                              {worker.videoUrl && (
                                <span
                                  title={
                                    isAr
                                      ? "يتوفر فيديو مقابلة"
                                      : "Interview video available"
                                  }
                                  className="text-emerald-700 bg-emerald-50 border border-emerald-200/60 p-1 rounded-md"
                                >
                                  <Video className="w-3 h-3" />
                                </span>
                              )}
                              {worker.standingPhotoUrl && (
                                <span
                                  title={
                                    isAr
                                      ? "تتوفر صورة واقفة كاملة"
                                      : "Full standing photo available"
                                  }
                                  className="text-blue-700 bg-blue-50 border border-blue-200/60 p-1 rounded-md"
                                >
                                  <ImageIcon className="w-3 h-3" />
                                </span>
                              )}
                              {worker.passportPhotoUrl && (
                                <span
                                  title={
                                    isAr
                                      ? "يتوفر فحص وصورة الجواز"
                                      : "Passport scan available"
                                  }
                                  className="text-purple-700 bg-purple-50 border border-purple-200/60 p-1 rounded-md"
                                >
                                  <FileText className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Nationality & City */}
                    <td className="py-3.5 px-4 text-start min-w-[150px] whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={worker.flag || "/flags/ph.svg"}
                          alt={isAr ? worker.nationalityAr : worker.nationality}
                          className="w-7 h-5 rounded-xs object-cover shadow-2xs border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900 text-xs">
                            {isAr
                              ? worker.nationalityAr
                              : worker.nationality || worker.nationalityAr}
                          </p>
                          <div className="flex items-center gap-1 text-slate-500 text-[11px] font-medium mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>
                              {isAr
                                ? worker.cityOfOriginAr
                                : worker.cityOfOriginEn ||
                                  worker.cityOfOriginAr}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Passport & Age & Demographics */}
                    <td className="py-3.5 px-4 text-start min-w-[160px] whitespace-nowrap">
                      <div>
                        <span className="font-mono text-slate-900 font-bold bg-slate-100 px-2 py-0.5 rounded-md border border-slate-300 text-xs tracking-wider inline-block shadow-2xs whitespace-nowrap">
                          {worker.passportNumber}
                        </span>
                        <div className="mt-1.5 flex items-center gap-1.5 text-slate-600 text-xs font-medium whitespace-nowrap">
                          <span className="font-bold text-slate-800">
                            {worker.age} {isAr ? "سنة" : "yrs"}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span
                            className={
                              worker.religion === "muslim"
                                ? "text-emerald-700 font-bold"
                                : "text-slate-600 font-medium"
                            }
                          >
                            {worker.religion === "muslim"
                              ? isAr
                                ? "مسلمة"
                                : "Muslim"
                              : isAr
                                ? "غير مسلمة"
                                : "Non-Muslim"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Profession, Experience & Skill Badges */}
                    <td className="py-3.5 px-4 text-start min-w-[210px]">
                      <div>
                        <p className="font-bold text-slate-900 text-xs mb-1.5 whitespace-nowrap">
                          {isAr
                            ? worker.professionAr || "عاملة منزلية"
                            : worker.professionEn || "Domestic Worker"}
                        </p>

                        <div className="flex items-center gap-1.5 flex-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap ${
                              worker.experienceType === "has_gcc_exp"
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                          >
                            {worker.experienceType === "has_gcc_exp"
                              ? isAr
                                ? "تملك خبرات سابقة"
                                : "Has Experience"
                              : isAr
                                ? "استقدام لأول مرة"
                                : "First Timer"}
                          </span>

                          {/* Skill Quick Icons */}
                          <div className="flex items-center gap-1 text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded-md border border-slate-200/80 shrink-0">
                            {worker.skills?.childCare && (
                              <span
                                title={isAr ? "رعاية الأطفال" : "Child Care"}
                              >
                                <Baby className="w-3 h-3 text-pink-600" />
                              </span>
                            )}
                            {worker.skills?.cooking && (
                              <span title={isAr ? "الطبخ" : "Cooking"}>
                                <Utensils className="w-3 h-3 text-amber-600" />
                              </span>
                            )}
                            {worker.skills?.cleaning && (
                              <span
                                title={
                                  isAr ? "التنظيف المنزلي" : "House Cleaning"
                                }
                              >
                                <Sparkles className="w-3 h-3 text-blue-600" />
                              </span>
                            )}
                            {worker.skills?.elderlyCare && (
                              <span
                                title={
                                  isAr ? "رعاية كبار السن" : "Elderly Care"
                                }
                              >
                                <HeartHandshake className="w-3 h-3 text-emerald-600" />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Agency (External Office) */}
                    <td className="py-3.5 px-4 text-start min-w-[190px]">
                      <div>
                        <p className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[160px]">
                            {worker.agencyName ||
                              (isAr ? "وكالة معتمدة" : "Approved Agency")}
                          </span>
                        </p>
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded-md mt-1 border border-emerald-200 whitespace-nowrap">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          {isAr ? "معتمد مساند" : "Musaned Certified"}
                        </span>
                      </div>
                    </td>

                    {/* Financials (Admin Only) */}
                    {userRole === "admin" && (
                      <td className="py-3.5 px-4 text-start min-w-[140px] whitespace-nowrap">
                        <div>
                          <span className="font-black text-[#207281] text-sm">
                            {worker.recruitmentPrice?.toLocaleString()}{" "}
                            {isAr ? "ر.س" : "SAR"}
                          </span>
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                            {isAr ? "راتب:" : "Salary:"}{" "}
                            {worker.monthlySalary?.toLocaleString()}{" "}
                            {isAr ? "ر.س/شهرياً" : "SAR/mo"}
                          </p>
                        </div>
                      </td>
                    )}

                    {/* Status Badge & Interactive Quick Switcher */}
                    <td
                      className="py-3.5 px-4 text-start min-w-[170px] whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {userRole === "admin" || userRole === "employee" ? (
                        <div className="relative inline-block">
                          <select
                            value={worker.status}
                            onChange={(e) =>
                              handleStatusChange(
                                worker.id,
                                e.target.value as Exclude<
                                  WorkerCV["status"],
                                  "available"
                                >,
                              )
                            }
                            aria-label={
                              isAr
                                ? "تغيير حالة السيرة الذاتية"
                                : "Change CV status"
                            }
                            className={`appearance-none cursor-pointer pe-7 ps-3 py-1.5 rounded-full text-xs font-bold border transition shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#207281]/20 ${getStatusBadgeClass(worker.status)}`}
                          >
                            <option
                              value="published"
                              className="bg-white text-slate-800"
                            >
                              {isAr ? "متاحة للعرض والطلب" : "Available"}
                            </option>
                            <option
                              value="pending_admin_review"
                              className="bg-white text-slate-800"
                            >
                              {isAr ? "بانتظار الاعتماد" : "Pending Review"}
                            </option>
                            <option
                              value="approved_ready"
                              className="bg-white text-slate-800"
                            >
                              {isAr ? "معتمدة وجاهزة" : "Approved & Ready"}
                            </option>
                            <option
                              value="reserved"
                              className="bg-white text-slate-800"
                            >
                              {isAr ? "محجوزة لعميل" : "Reserved"}
                            </option>
                            <option
                              value="contracted"
                              className="bg-white text-slate-800"
                            >
                              {isAr ? "تم إبرام العقد" : "Contract Signed"}
                            </option>
                            <option
                              value="draft"
                              className="bg-white text-slate-800"
                            >
                              {isAr ? "مسودة" : "Draft"}
                            </option>
                            <option
                              value="archived"
                              className="bg-white text-slate-800"
                            >
                              {isAr ? "مؤرشفة" : "Archived"}
                            </option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 absolute end-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                        </div>
                      ) : (
                        <WorkerStatusBadge status={worker.status} size="sm" />
                      )}
                    </td>

                    {/* Actions */}
                    <td
                      className="py-3.5 px-4 text-center min-w-[100px] whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedWorkerForCv(worker)}
                          className="p-2 rounded-xl bg-[#f0f8f9] hover:bg-[#207281] text-[#207281] hover:text-white transition shadow-2xs cursor-pointer border border-[#207281]/25"
                          title={
                            isAr
                              ? "تحميل / طباعة السيرة الرسمية PDF (معتمدة)"
                              : "Download / Print Official CV (PDF)"
                          }
                        >
                          <FileDown className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDrawer(worker)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-[#207281] text-slate-600 hover:text-white transition shadow-2xs cursor-pointer"
                          title={
                            isAr ? "معاينة السيرة والوسائط" : "View CV & Media"
                          }
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {userRole === "admin" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                worker.id,
                                isAr
                                  ? worker.fullNameAr
                                  : worker.fullNameEn || worker.fullNameAr,
                              )
                            }
                            className="p-2 rounded-xl bg-slate-100 hover:bg-rose-600 text-slate-600 hover:text-white transition shadow-2xs cursor-pointer"
                            title={isAr ? "حذف السيرة الذاتية" : "Delete CV"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Side Details Drawer */}
      <WorkerDrawer
        worker={selectedWorker}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStatusChange={handleStatusChange}
        userRole={userRole}
      />

      {/* Official Certified CV PDF Modal */}
      {selectedWorkerForCv && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
          <div className="relative w-full max-w-4xl my-auto">
            <OfficialCvSheet
              worker={selectedWorkerForCv}
              isModal={true}
              maskPassport={false}
              onClose={() => setSelectedWorkerForCv(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
