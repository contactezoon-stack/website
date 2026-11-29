"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserPlus,
  Shield,
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  X,
  Mail,
  Phone,
  Building2,
  KeyRound,
  Edit3,
  Trash2,
  Table2,
  LayoutGrid,
  Check,
  Copy,
  ExternalLink,
  Lock,
  UserX,
  RotateCcw,
  Sparkles,
  Link2,
  Loader2,
} from "lucide-react";
import type { AdminUserItem, AdminUsersStats } from "@/types/user-admin";
import { toggleUserActiveAction } from "@/lib/actions/users-admin";
import { generateAdminPasswordResetLinkAction } from "@/lib/actions/password-reset";
import { AddUserModal } from "./add-user-modal";
import { EditUserModal } from "./edit-user-modal";
import { DeleteUserModal } from "./delete-user-modal";
import { UserPermissionsModal } from "./user-permissions-modal";
import { PermissionsMatrix } from "./permissions-matrix";
import { UserRole, UserCustomPermissions } from "@/lib/auth/roles";
import { useTranslation } from "@/i18n/context";
import { buildWhatsAppUrl, normalizeWhatsAppDigits } from "@/lib/utils/whatsapp";

interface UsersDirectoryViewProps {
  initialUsers: AdminUserItem[];
  initialStats: AdminUsersStats;
  agenciesList: { id: string; nameAr: string; nameEn: string; country: string }[];
  currentUserId: string;
  currentUserRole: string;
}

export function UsersDirectoryView({
  initialUsers,
  initialStats,
  agenciesList,
  currentUserId,
  currentUserRole,
}: UsersDirectoryViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const router = useRouter();

  const [usersList, setUsersList] = useState<AdminUserItem[]>(initialUsers);
  const [stats, setStats] = useState<AdminUsersStats>(initialStats);
  const [activeTab, setActiveTab] = useState<"all" | "staff" | "admin" | "employee" | "agency" | "client" | "matrix">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<AdminUserItem | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUserItem | null>(null);
  const [userForPermissions, setUserForPermissions] = useState<AdminUserItem | null>(null);
  const [generatingResetForId, setGeneratingResetForId] = useState<string | null>(null);
  const [resetLinkModal, setResetLinkModal] = useState<{
    userName: string;
    email: string;
    resetUrl: string;
    rawToken: string;
    expiresInMinutes: number;
  } | null>(null);

  const handlePermissionsUpdated = (userId: string, updatedPermissions: UserCustomPermissions) => {
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, permissions: updatedPermissions } : u))
    );
    showFeedback(isAr ? "تم تحديث وحفظ صلاحيات المستخدم بنجاح ✓" : "User permissions updated and saved successfully ✓", "success");
  };

  // Feedback notifications
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const showFeedback = (text: string, type: "success" | "error" = "success") => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleGenerateResetLink = async (user: AdminUserItem) => {
    if (currentUserRole !== "admin") return;
    if (!user.isActive) {
      showFeedback(
        isAr ? "لا يمكن توليد رابط استعادة لحساب معطّل." : "Cannot generate a reset link for a suspended user.",
        "error"
      );
      return;
    }

    setGeneratingResetForId(user.id);
    try {
      const res = await generateAdminPasswordResetLinkAction(user.id);
      if (!res.success || !res.resetPath) {
        showFeedback(
          res.error || (isAr ? "تعذر توليد رابط الاستعادة" : "Failed to generate reset link"),
          "error"
        );
        return;
      }

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const resetUrl = `${origin}${res.resetPath}`;
      let rawToken = "";
      try {
        rawToken = new URL(res.resetPath, "http://localhost").searchParams.get("token") || "";
      } catch {
        rawToken = "";
      }

      setResetLinkModal({
        userName: user.name,
        email: user.email,
        resetUrl,
        rawToken,
        expiresInMinutes: res.expiresInMinutes ?? 30,
      });
    } catch (err: unknown) {
      showFeedback(
        err instanceof Error && err.message ? err.message : (isAr ? "تعذر توليد رابط الاستعادة" : "Failed to generate reset link"),
        "error"
      );
    } finally {
      setGeneratingResetForId(null);
    }
  };

  // Toggle user active status
  const handleToggleActive = async (user: AdminUserItem) => {
    if (user.id === currentUserId) {
      showFeedback(isAr ? "لا يمكنك تعطيل حسابك الشخصي النشط حالياً." : "You cannot suspend your own active account.", "error");
      return;
    }

    const nextState = !user.isActive;

    // Optimistic UI update
    setUsersList((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, isActive: nextState } : u))
    );

    try {
      const res = await toggleUserActiveAction(user.id, nextState);
      if (res.success) {
        showFeedback(
          nextState
            ? (isAr ? `تم تفعيل حساب ${user.name} بنجاح ✓` : `Account ${user.name} activated successfully ✓`)
            : (isAr ? `تم إيقاف حساب ${user.name} مؤقتاً` : `Account ${user.name} suspended`)
        );
      } else {
        // Revert
        setUsersList((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, isActive: user.isActive } : u))
        );
        showFeedback(res.error || (isAr ? "فشل تغيير حالة الحساب" : "Failed to change account status"), "error");
      }
    } catch (err: unknown) {
      // Revert
      setUsersList((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isActive: user.isActive } : u))
      );
      showFeedback(err instanceof Error && err.message ? err.message : (isAr ? "حدث خطأ غير متوقع" : "An unexpected error occurred"), "error");
    }
  };

  // Filter users based on tab, search query, and status
  const filteredUsers = useMemo(() => {
    let list = [...usersList];

    // Filter by Tab
    if (activeTab === "staff") {
      list = list.filter((u) => u.role === "admin" || u.role === "employee");
    } else if (activeTab === "admin") {
      list = list.filter((u) => u.role === "admin");
    } else if (activeTab === "employee") {
      list = list.filter((u) => u.role === "employee");
    } else if (activeTab === "agency") {
      list = list.filter((u) => u.role === "external_agency");
    } else if (activeTab === "client") {
      list = list.filter((u) => u.role === "client");
    }

    // Filter by Status
    if (statusFilter === "active") {
      list = list.filter((u) => u.isActive);
    } else if (statusFilter === "inactive") {
      list = list.filter((u) => !u.isActive);
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.phone && u.phone.includes(q)) ||
          (u.agencyName && u.agencyName.toLowerCase().includes(q))
      );
    }

    return list;
  }, [usersList, activeTab, statusFilter, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setUsersList(initialUsers);
      setStats(initialStats);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialUsers, initialStats]);

  const refreshAfterAction = () => {
    router.refresh();
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "admin":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[11px] font-bold">
            <Shield className="w-3 h-3 text-purple-600" />
            <span>{isAr ? "مدير عام (Admin)" : "System Admin"}</span>
          </span>
        );
      case "employee":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px] font-bold">
            <Users className="w-3 h-3 text-blue-600" />
            <span>{isAr ? "موظف عمليات" : "Operations Staff"}</span>
          </span>
        );
      case "external_agency":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-bold">
            <Building2 className="w-3 h-3 text-amber-600" />
            <span>{isAr ? "وكيل خارجي" : "Overseas Agency"}</span>
          </span>
        );
      case "client":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
            <span>{isAr ? "عميل" : "Client"}</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-bold shadow-lg transition-all animate-in fade-in slide-in-from-top-2 border ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
              : "bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-[#0d3b44] text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="p-2 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <h1 className="text-xl sm:text-2xl font-black">
                {isAr ? "فريق العمل وإدارة الصلاحيات" : "Team & Permissions Management"}
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 font-bold">
                {isAr ? "لوحة الإدارة العليا" : "Executive Admin Board"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isAr
                ? "إدارة مستخدمي وموظفي مكتب كفاءة، حسابات دخول بوابات المكاتب والوكالات الخارجية، تعيين الصلاحيات ومصفوفة الأدوار المعتمدة في النظام."
                : "Manage Kafaa staff, external overseas agency portal logins, role permissions, and access matrices across the system."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("matrix")}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "matrix"
                  ? "bg-teal-600 text-white border-teal-500 shadow-md"
                  : "bg-white/10 hover:bg-white/15 text-white border-white/20"
              }`}
            >
              <Sparkles className="w-4 h-4 text-teal-300" />
              <span>{isAr ? "مصفوفة الصلاحيات" : "Permissions Matrix"}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white text-xs font-bold transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isAr ? "إضافة مستخدم جديد" : "Add New User"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Stats KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
            {isAr ? "إجمالي المستخدمين" : "Total Users"}
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {stats.totalUsers}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            {isAr ? "كافة الحسابات المسجلة" : "All registered accounts"}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
            {isAr ? "مدراء النظام (Admin)" : "System Admins"}
          </div>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 font-mono">
            {stats.totalAdmins}
          </div>
          <div className="text-[10px] text-purple-600/70 mt-1">
            {isAr ? "صلاحيات كاملة" : "Full permissions"}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
            {isAr ? "موظفي العمليات" : "Operations Staff"}
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono">
            {stats.totalEmployees}
          </div>
          <div className="text-[10px] text-blue-600/70 mt-1">
            {isAr ? "خدمة ومسار مساند" : "Musaned & support"}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
            {isAr ? "الوكالات الخارجية" : "Overseas Agencies"}
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {stats.totalAgencies}
          </div>
          <div className="text-[10px] text-amber-600/70 mt-1">
            {isAr ? "بوابات الشركاء" : "Partner portals"}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
            {isAr ? "العملاء" : "Clients"}
          </div>
          <div className="text-2xl font-black text-slate-700 dark:text-slate-300 font-mono">
            {stats.totalClients}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            {isAr ? "حسابات تتبع" : "Tracking accounts"}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
            {isAr ? "الحسابات النشطة" : "Active Accounts"}
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {stats.activeUsers}
          </div>
          <div className="text-[10px] text-emerald-600/70 mt-1">
            {stats.suspendedUsers > 0
              ? isAr ? `${stats.suspendedUsers} موقوف` : `${stats.suspendedUsers} suspended`
              : isAr ? "الكل نشط" : "All active"}
          </div>
        </div>
      </div>

      {/* 3. Main Workspace Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-2xs space-y-4">
        {/* Navigation Tabs */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "all"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>{isAr ? "كافة المستخدمين" : "All Users"}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200">
                {stats.totalUsers}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("staff")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "staff"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>{isAr ? "فريق العمل الداخلي" : "Internal Staff"}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200">
                {stats.totalAdmins + stats.totalEmployees}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("admin")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "admin"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>{isAr ? "المدراء" : "Admins"}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200">
                {stats.totalAdmins}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("employee")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "employee"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>{isAr ? "الموظفين" : "Employees"}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200">
                {stats.totalEmployees}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("agency")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "agency"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-amber-600" />
              <span>{isAr ? "الوكالات الخارجية" : "Overseas Agencies"}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
                {stats.totalAgencies}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("matrix")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "matrix"
                  ? "bg-teal-600 text-white shadow-2xs"
                  : "text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAr ? "مصفوفة الصلاحيات" : "Permissions Matrix"}</span>
            </button>
          </div>

          {/* Search Bar & Status Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3.5" : "left-3.5"}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? "بحث بالاسم، الإيميل، الجوال..." : "Search by name, email, phone..."}
                className={`w-full py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white ${
                  isAr ? "pr-10 pl-4" : "pl-10 pr-4"
                }`}
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
            >
              <option value="all">{isAr ? "كافة الحالات" : "All Statuses"}</option>
              <option value="active">{isAr ? "نشط فقط" : "Active Only"}</option>
              <option value="inactive">{isAr ? "موقوف فقط" : "Suspended Only"}</option>
            </select>

            {/* View Mode Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white dark:bg-slate-700 text-teal-600 shadow-2xs"
                    : "text-slate-400 hover:text-slate-600"
                }`}
                title={isAr ? "عرض الجدول" : "Table View"}
              >
                <Table2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-white dark:bg-slate-700 text-teal-600 shadow-2xs"
                    : "text-slate-400 hover:text-slate-600"
                }`}
                title={isAr ? "عرض البطاقات" : "Cards View"}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Main Body: Permissions Matrix OR Users List */}
      {activeTab === "matrix" ? (
        <PermissionsMatrix />
      ) : filteredUsers.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-white text-sm">
            {isAr ? "لا يوجد مستخدمين يطابقون معايير البحث" : "No users match your search criteria"}
          </h3>
          <p className="text-xs text-slate-400">
            {isAr ? "جرب تعديل كلمة البحث أو إزالة فلاتر التصفية" : "Try adjusting your search query or clearing filters"}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
              setActiveTab("all");
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition cursor-pointer"
          >
            {isAr ? "إعادة تعيين الفلاتر" : "Reset Filters"}
          </button>
        </div>
      ) : viewMode === "table" ? (
        /* Detailed Table View */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className={`w-full text-xs ${isAr ? "text-right" : "text-left"}`}>
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3.5">{isAr ? "المستخدم" : "User"}</th>
                  <th className="p-3.5">{isAr ? "البريد الإلكتروني" : "Email"}</th>
                  <th className="p-3.5">{isAr ? "الدور والصلاحية" : "Role & Permissions"}</th>
                  <th className="p-3.5">{isAr ? "الجهة / الوكالة" : "Entity / Agency"}</th>
                  <th className="p-3.5">{isAr ? "الجوال والتواصل" : "Phone & Contact"}</th>
                  <th className="p-3.5 text-center">{isAr ? "كلمة المرور" : "Password"}</th>
                  <th className="p-3.5 text-center">{isAr ? "حالة الحساب" : "Account Status"}</th>
                  <th className="p-3.5 text-center">{isAr ? "الإجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const initials = user.name.slice(0, 2).toUpperCase();
                  const rawWhatsapp = user.whatsapp || user.phone || "";
                  const whatsappClean = normalizeWhatsAppDigits(rawWhatsapp);

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                        !user.isActive ? "bg-slate-50/40 dark:bg-slate-850/40 opacity-75" : ""
                      }`}
                    >
                      {/* Name & Avatar */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 font-black text-xs flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                              <span>{user.name}</span>
                              {isSelf && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 font-bold border border-teal-200 dark:border-teal-800">
                                  {isAr ? "أنت" : "You"}
                                </span>
                              )}
                              {user.role === "employee" && user.showInSupport && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                                  {isAr ? "خدمة العملاء بالموقع" : "Customer Support"}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {user.jobTitle ? `${user.jobTitle} • ` : ""}{user.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 direction-ltr">
                          <span>{user.email}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(user.email, `email_${user.id}`)}
                            className="text-slate-400 hover:text-teal-600 transition-colors cursor-pointer"
                            title={isAr ? "نسخ البريد" : "Copy Email"}
                          >
                            {copiedId === `email_${user.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="p-3.5">{getRoleBadge(user.role)}</td>

                      {/* Agency */}
                      <td className="p-3.5">
                        {user.agencyName ? (
                          <div className="flex items-center gap-1 text-slate-800 dark:text-slate-200 font-bold text-[11px]">
                            <Building2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span className="truncate max-w-[150px]">{user.agencyName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">
                            {user.role === "client"
                              ? isAr ? "عميل مباشر" : "Direct Client"
                              : isAr ? "مكتب كفاءة الرئيسي" : "Kafaa Headquarters"}
                          </span>
                        )}
                      </td>

                      {/* Phone & WhatsApp */}
                      <td className="p-3.5">
                        <div className="flex flex-col gap-1">
                          {user.phone ? (
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-blue-600 shrink-0" />
                              <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 direction-ltr font-bold">
                                {user.phone}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}

                          {whatsappClean && (
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              <a
                                href={`https://wa.me/${whatsappClean}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-700 dark:text-emerald-400 hover:underline text-[10px] font-mono font-bold flex items-center gap-1 direction-ltr"
                                title={isAr ? "محادثة واتساب مباشرة" : "Direct WhatsApp Chat"}
                              >
                                {user.whatsapp || user.phone}
                              </a>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Password Status */}
                      <td className="p-3.5 text-center">
                        {user.hasPasswordAccount ? (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full font-bold"
                            title={user.savedPassword ? `${isAr ? "كلمة المرور:" : "Password:"} ${user.savedPassword}` : (isAr ? "مسجلة" : "Configured")}
                          >
                            <KeyRound className="w-3 h-3 text-emerald-600" />
                            <span>{isAr ? "مسجلة" : "Configured"}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-medium">
                            <Lock className="w-3 h-3" />
                            <span>{isAr ? "غير مسجلة" : "Not Set"}</span>
                          </span>
                        )}
                      </td>

                      {/* Active Status Switch */}
                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleActive(user)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                            isSelf
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed opacity-80"
                              : user.isActive
                              ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-pointer"
                              : "bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800 cursor-pointer"
                          }`}
                          title={isSelf ? (isAr ? "حسابك الشخصي" : "Your personal account") : user.isActive ? (isAr ? "انقر للتعطيل" : "Click to suspend") : (isAr ? "انقر للتفعيل" : "Click to activate")}
                        >
                          <span className={`w-2 h-2 rounded-full ${user.isActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                          <span>{user.isActive ? (isAr ? "نشط" : "Active") : (isAr ? "معطل" : "Suspended")}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {currentUserRole === "admin" && user.isActive && (
                            <button
                              type="button"
                              disabled={generatingResetForId === user.id}
                              onClick={() => handleGenerateResetLink(user)}
                              className="p-1.5 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer disabled:opacity-50"
                              title={isAr ? "توليد رابط استعادة كلمة المرور (30 دقيقة)" : "Generate password reset link (30 min)"}
                            >
                              {generatingResetForId === user.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Link2 className="w-4 h-4" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setUserForPermissions(user)}
                            className="p-1.5 rounded-lg text-teal-600 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors cursor-pointer flex items-center gap-1 font-bold text-[11px]"
                            title={isAr ? "تخصيص صلاحيات هذا المستخدم الفردية" : "Customize user permissions"}
                          >
                            <Shield className="w-4 h-4 text-teal-600" />
                            <span className="hidden xl:inline">{isAr ? "الصلاحيات" : "Permissions"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserToEdit(user)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                            title={isAr ? "تعديل المستخدم وكلمة المرور" : "Edit user and password"}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setUserToDelete(user)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isSelf
                                ? "text-slate-300 dark:text-slate-700 cursor-not-allowed"
                                : "text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            }`}
                            title={isSelf ? (isAr ? "لا يمكنك حذف حسابك" : "Cannot delete your own account") : (isAr ? "حذف المستخدم" : "Delete user")}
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
      ) : (
        /* Cards Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.map((user) => {
            const isSelf = user.id === currentUserId;
            const initials = user.name.slice(0, 2).toUpperCase();

            return (
              <div
                key={user.id}
                className={`bg-white dark:bg-slate-900 rounded-3xl border p-5 shadow-2xs flex flex-col justify-between transition-all hover:shadow-md ${
                  user.isActive
                    ? "border-slate-200/80 dark:border-slate-800"
                    : "border-rose-200/70 dark:border-rose-900/40 bg-rose-50/20 dark:bg-rose-950/10"
                }`}
              >
                <div>
                  {/* Top Bar: Role & Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {getRoleBadge(user.role)}
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => handleToggleActive(user)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        user.isActive
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                      <span>{user.isActive ? (isAr ? "نشط" : "Active") : (isAr ? "معطل" : "Suspended")}</span>
                    </button>
                  </div>

                  {/* User Info */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 font-black text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                        <span className="truncate">{user.name}</span>
                        {isSelf && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-teal-100 text-teal-800 font-bold shrink-0">
                            {isAr ? "أنت" : "You"}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono truncate direction-ltr">
                        {user.email}
                      </div>
                    </div>
                  </div>

                  {/* Meta Details */}
                  <div className="space-y-2 py-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                    {user.agencyName && (
                      <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                        <span>{isAr ? "الوكالة الخارجية:" : "Overseas Agency:"}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[170px]">
                          {user.agencyName}
                        </span>
                      </div>
                    )}
                    {user.phone && (
                      <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                        <span>{isAr ? "الاتصال المباشر:" : "Direct Phone:"}</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200 direction-ltr">
                          {user.phone}
                        </span>
                      </div>
                    )}
                    {user.whatsapp && (
                      <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                        <span>{isAr ? "الواتساب:" : "WhatsApp:"}</span>
                        <a
                          href={buildWhatsAppUrl(user.whatsapp)}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono font-bold text-emerald-600 hover:underline direction-ltr"
                        >
                          {user.whatsapp}
                        </a>
                      </div>
                    )}
                    {user.role === "employee" && user.showInSupport && (
                      <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                        <span>{isAr ? "خدمة العملاء:" : "Customer Support:"}</span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {isAr ? "معروض في الموقع العام" : "Displayed on Website"}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                      <span>{isAr ? "بيانات الدخول:" : "Credentials:"}</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {user.hasPasswordAccount ? (
                          <span className="text-emerald-600 font-mono text-[11px]">
                            {user.savedPassword ? `●●●●●● (${user.savedPassword})` : (isAr ? "كلمة مرور مفعلة" : "Active Password")}
                          </span>
                        ) : (
                          <span className="text-slate-400">{isAr ? "غير مسجلة" : "Not Set"}</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400">
                    {isAr ? `منذ ${user.createdAt.split("T")[0]}` : `Since ${user.createdAt.split("T")[0]}`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {currentUserRole === "admin" && user.isActive && (
                      <button
                        type="button"
                        disabled={generatingResetForId === user.id}
                        onClick={() => handleGenerateResetLink(user)}
                        className="p-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 transition cursor-pointer disabled:opacity-50"
                        title={isAr ? "توليد رابط استعادة كلمة المرور (30 دقيقة)" : "Generate password reset link (30 min)"}
                      >
                        {generatingResetForId === user.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Link2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setUserForPermissions(user)}
                      className="px-2.5 py-1 rounded-xl bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-900/50 text-teal-700 dark:text-teal-300 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      title={isAr ? "تخصيص صلاحيات هذا المستخدم الفردية" : "Customize user permissions"}
                    >
                      <Shield className="w-3.5 h-3.5 text-teal-600" />
                      <span>{isAr ? "الصلاحيات" : "Permissions"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserToEdit(user)}
                      className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                      <span>{isAr ? "تعديل" : "Edit"}</span>
                    </button>
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => setUserToDelete(user)}
                        className="p-1 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                        title={isAr ? "حذف" : "Delete"}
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
      )}

      {/* Modals */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={refreshAfterAction}
        agenciesList={agenciesList}
      />

      <EditUserModal
        isOpen={Boolean(userToEdit)}
        onClose={() => setUserToEdit(null)}
        onSuccess={refreshAfterAction}
        user={userToEdit}
        currentUserId={currentUserId}
        agenciesList={agenciesList}
        onOpenPermissionsModal={(u) => setUserForPermissions(u)}
      />

      <DeleteUserModal
        isOpen={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onSuccess={refreshAfterAction}
        user={userToDelete}
        currentUserId={currentUserId}
      />

      {/* Individual User Permissions Modal Dialog */}
      <UserPermissionsModal
        user={userForPermissions}
        isOpen={Boolean(userForPermissions)}
        onClose={() => setUserForPermissions(null)}
        onPermissionsUpdated={handlePermissionsUpdated}
        currentUserId={currentUserId}
      />

      {/* Generated Direct Password Reset Link Modal */}
      {resetLinkModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          dir={direction}
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-amber-50/60 dark:bg-amber-950/20">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                  <Link2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    {isAr ? `رابط استعادة كلمة المرور: ${resetLinkModal.userName}` : `Password Reset Link: ${resetLinkModal.userName}`}
                  </h3>
                  <p className="text-[11px] text-slate-500">{resetLinkModal.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResetLinkModal(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label={isAr ? "إغلاق" : "Close"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 leading-relaxed">
                {isAr
                  ? `هذا الرابط والرمز صالحان لمرة واحدة فقط لمدة ${resetLinkModal.expiresInMinutes} دقيقة، وسيتم إبطال أي جلسات دخول سابقة عند استخدامه.`
                  : `This one-time link and token expire in ${resetLinkModal.expiresInMinutes} minutes. All existing sessions will be revoked once used.`}
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {isAr ? "الرابط المباشر للاستعادة:" : "Direct Recovery Link:"}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={resetLinkModal.resetUrl}
                    dir="ltr"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(resetLinkModal.resetUrl, "modal-reset-url")}
                    className="px-3 py-2 rounded-xl bg-[#207281] hover:bg-[#185864] text-white font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedId === "modal-reset-url" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === "modal-reset-url" ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ الرابط" : "Copy Link")}</span>
                  </button>
                </div>
              </div>

              {resetLinkModal.rawToken && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? "رمز الاستعادة فقط (Token):" : "Raw Recovery Token:"}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={resetLinkModal.rawToken}
                      dir="ltr"
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(resetLinkModal.rawToken, "modal-reset-token")}
                      className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {copiedId === "modal-reset-token" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === "modal-reset-token" ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ الرمز" : "Copy Token")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
