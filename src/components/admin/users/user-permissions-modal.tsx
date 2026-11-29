"use client";

import React, { useState } from "react";
import {
  X,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Check,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  LayoutDashboard,
  CalendarDays,
  Users,
  UserPlus,
  GitMerge,
  Building2,
  Briefcase,
  Plane,
  Globe,
  Settings,
  Eye,
  PlusCircle,
  Edit3,
  Trash2,
  Download,
  RotateCcw,
  Sliders,
  ChevronRight,
  Layers,
} from "lucide-react";
import type { AdminUserItem } from "@/types/user-admin";
import {
  PermissionModuleKey,
  ModulePermission,
  UserCustomPermissions,
  SYSTEM_MODULES_METADATA,
  getDefaultPermissionsForRole,
  UserRole,
} from "@/lib/auth/roles";
import { updateUserPermissionsAction } from "@/lib/actions/users-admin";
import { useTranslation } from "@/i18n/context";

interface UserPermissionsModalProps {
  user: AdminUserItem | null;
  isOpen: boolean;
  onClose: () => void;
  onPermissionsUpdated: (userId: string, updatedPermissions: UserCustomPermissions) => void;
  currentUserId: string;
}

// Icon helper per module
const MODULE_ICONS: Record<PermissionModuleKey, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  bookings: CalendarDays,
  workers: Users,
  workers_add: UserPlus,
  operations: GitMerge,
  agencies: Building2,
  agency_portal: Briefcase,
  airports: Plane,
  countries: Globe,
  users: ShieldCheck,
  settings: Settings,
};

export function UserPermissionsModal({
  user,
  isOpen,
  onClose,
  onPermissionsUpdated,
  currentUserId,
}: UserPermissionsModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  // Initialize permissions state unconditionally before early return (React Rules of Hooks)
  const [permissions, setPermissions] = useState<UserCustomPermissions>(() => {
    if (user?.permissions) {
      return { ...user.permissions };
    }
    return getDefaultPermissionsForRole(user?.role || "employee");
  });

  const [filterCategory, setFilterCategory] = useState<"all" | "core" | "operations" | "partners" | "setup" | "system">("all");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const isSelf = user.id === currentUserId;

  // Calculate allowed count
  const allowedCount = Object.values(permissions).filter((m) => m?.allowed).length;
  const totalCount = SYSTEM_MODULES_METADATA.length;
  const percentage = Math.round((allowedCount / totalCount) * 100);

  // Toggle module overall allowed
  const handleToggleModule = (key: PermissionModuleKey) => {
    // If self-admin, prevent disabling users or settings
    if (isSelf && (key === "users" || key === "settings") && permissions[key]?.allowed) {
      setErrorMsg(
        isAr
          ? "لا يمكنك تعطيل صلاحية إدارة المستخدمين أو الإعدادات لحسابك الحالي لضمان استمرارية الإدارة."
          : "You cannot disable user management or settings permissions for your own account to ensure administrative continuity."
      );
      return;
    }

    setPermissions((prev) => {
      const current = prev[key] || { allowed: false };
      const nextAllowed = !current.allowed;
      return {
        ...prev,
        [key]: {
          ...current,
          allowed: nextAllowed,
          canView: nextAllowed,
          canCreate: nextAllowed ? current.canCreate ?? true : false,
          canEdit: nextAllowed ? current.canEdit ?? true : false,
          canDelete: nextAllowed ? current.canDelete ?? false : false,
          canExport: nextAllowed ? current.canExport ?? true : false,
        },
      };
    });
    setErrorMsg(null);
  };

  // Toggle granular action
  const handleToggleCapability = (
    key: PermissionModuleKey,
    cap: "canView" | "canCreate" | "canEdit" | "canDelete" | "canExport"
  ) => {
    if (!permissions[key]?.allowed) return;

    setPermissions((prev) => {
      const current = prev[key] || { allowed: true };
      return {
        ...prev,
        [key]: {
          ...current,
          [cap]: !current[cap],
        },
      };
    });
  };

  // Quick Preset Handlers
  const applyPreset = (presetType: "admin" | "operations" | "sales" | "agency" | "readonly" | "default") => {
    setErrorMsg(null);

    if (presetType === "default") {
      setPermissions(getDefaultPermissionsForRole(user.role));
      return;
    }

    if (presetType === "admin") {
      setPermissions(getDefaultPermissionsForRole("admin"));
      return;
    }

    if (presetType === "agency") {
      setPermissions(getDefaultPermissionsForRole("external_agency"));
      return;
    }

    if (presetType === "operations") {
      setPermissions({
        dashboard: { allowed: true, canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
        workers: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        workers_add: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: false },
        bookings: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        operations: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        agencies: { allowed: true, canView: true, canCreate: false, canEdit: true, canDelete: false, canExport: true },
        agency_portal: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        airports: { allowed: true, canView: true, canCreate: false, canEdit: true, canDelete: false, canExport: false },
        countries: { allowed: true, canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        users: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        settings: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      });
      return;
    }

    if (presetType === "sales") {
      setPermissions({
        dashboard: { allowed: true, canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
        workers: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        workers_add: { allowed: true, canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: false },
        bookings: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        operations: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        agencies: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        agency_portal: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        airports: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        countries: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        users: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        settings: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      });
      return;
    }

    if (presetType === "readonly") {
      const roleDefaults = getDefaultPermissionsForRole(user.role);
      const readOnlyConfig: UserCustomPermissions = { ...permissions };
      for (const m of SYSTEM_MODULES_METADATA) {
        // Only grant view-only access to modules allowed for this user's role or currently enabled
        const isModuleAllowed =
          user.role === "admin"
            ? true
            : Boolean(roleDefaults[m.key]?.allowed);
        readOnlyConfig[m.key] = {
          allowed: isModuleAllowed,
          canView: isModuleAllowed,
          canCreate: false,
          canEdit: false,
          canDelete: false,
          canExport: isModuleAllowed,
        };
      }
      setPermissions(readOnlyConfig);
    }
  };

  // Grant All / Revoke All
  const handleSelectAll = (allowed: boolean) => {
    setErrorMsg(null);
    const updated: UserCustomPermissions = { ...permissions };
    for (const m of SYSTEM_MODULES_METADATA) {
      if (isSelf && (m.key === "users" || m.key === "settings") && !allowed) {
        updated[m.key] = { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true };
      } else {
        updated[m.key] = {
          allowed,
          canView: allowed,
          canCreate: allowed,
          canEdit: allowed,
          canDelete: allowed && m.key !== "users", // keep delete off by default for safety
          canExport: allowed,
        };
      }
    }
    setPermissions(updated);
  };

  // Save handler
  const handleSave = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await updateUserPermissionsAction(user.id, permissions);
      if (!res.success) {
        setErrorMsg(res.error || (isAr ? "فشل حفظ الصلاحيات." : "Failed to save permissions."));
        setLoading(false);
        return;
      }

      setSuccessMsg(isAr ? "تم حفظ وتحديث صلاحيات المستخدم بنجاح!" : "User permissions updated and saved successfully!");
      onPermissionsUpdated(user.id, permissions);

      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : undefined;
      setErrorMsg(msg || (isAr ? "حدث خطأ غير متوقع." : "An unexpected error occurred."));
    } finally {
      setLoading(false);
    }
  };

  const filteredModules = SYSTEM_MODULES_METADATA.filter((m) => {
    if (filterCategory === "all") return true;
    return m.category === filterCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200" dir={direction}>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]">
        {/* ================= 1. MODAL HEADER ================= */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 via-teal-50/20 to-slate-50 dark:from-slate-900 dark:via-teal-950/20 dark:to-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-600/10 dark:bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  {isAr ? "دايلوج تخصيص الصلاحيات الفردية" : "Custom Permissions Dialog"}
                </h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-300 dark:border-teal-800">
                  {isAr ? "تحكم دقيق (Granular RBAC)" : "Granular RBAC"}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr
                  ? "تحديد وضبط الأقسام والعمليات المسموحة للمستخدم بشكل مخصص ومباشر"
                  : "Configure and fine-tune module access and operations directly for this user"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================= 2. USER PROFILE BANNER ================= */}
        <div className="px-6 py-3.5 bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
              {user.name.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {user.name}
                </span>
                {isSelf && (
                  <span className="text-[10px] bg-teal-600 text-white font-bold px-1.5 py-0.5 rounded-md">
                    {isAr ? "حسابك الحالي" : "Current Account"}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {user.email}
              </span>
            </div>
          </div>

          {/* Allowed Modules Progress */}
          <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className={isAr ? "text-right" : "text-left"}>
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {isAr ? "الأقسام المسموحة" : "Allowed Modules"}
              </div>
              <div className="text-xs font-black text-slate-900 dark:text-white">
                {isAr
                  ? `${allowedCount} من ${totalCount} قسم (${percentage}%)`
                  : `${allowedCount} of ${totalCount} modules (${percentage}%)`}
              </div>
            </div>
            <div className="w-16 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  percentage > 70
                    ? "bg-teal-600"
                    : percentage > 30
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* ================= 3. QUICK PRESET BUTTONS ================= */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 ml-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              {isAr ? "قوالب جاهزة:" : "Presets:"}
            </span>
            <button
              type="button"
              onClick={() => applyPreset("admin")}
              className="text-xs font-bold px-2.5 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 transition cursor-pointer"
            >
              {isAr ? "👑 مدير كامل الصلاحيات" : "👑 Full System Admin"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("operations")}
              className="text-xs font-bold px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition cursor-pointer"
            >
              {isAr ? "📑 عمليات وعقود مساند" : "📑 Operations & Musaned"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("sales")}
              className="text-xs font-bold px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
            >
              {isAr ? "🎯 خدمة عملاء وحجوزات" : "🎯 Support & Bookings"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("readonly")}
              className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition cursor-pointer"
            >
              {isAr ? "👁️ استعراض فقط" : "👁️ Read-Only Access"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("default")}
              className="text-xs font-bold px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition flex items-center gap-1 cursor-pointer"
              title={isAr ? "إعادة الصلاحيات الافتراضية المحددة لدور هذا المستخدم" : "Reset to default role permissions"}
            >
              <RotateCcw className="w-3 h-3" />
              {isAr ? `افتراضي الدور (${user.role})` : `Role Default (${user.role})`}
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => handleSelectAll(true)}
              className="text-teal-700 dark:text-teal-400 hover:underline px-2 py-0.5 cursor-pointer"
            >
              {isAr ? "تفعيل الكل" : "Enable All"}
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => handleSelectAll(false)}
              className="text-red-600 dark:text-red-400 hover:underline px-2 py-0.5 cursor-pointer"
            >
              {isAr ? "تعطيل الكل" : "Disable All"}
            </button>
          </div>
        </div>

        {/* ================= 4. CATEGORY FILTER TABS ================= */}
        <div className="px-6 py-2 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto shrink-0 text-xs font-bold">
          <button
            type="button"
            onClick={() => setFilterCategory("all")}
            className={`px-3 py-1 rounded-xl transition cursor-pointer ${
              filterCategory === "all"
                ? "bg-slate-900 text-white dark:bg-teal-600"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700"
            }`}
          >
            {isAr ? `كافة الأقسام (${SYSTEM_MODULES_METADATA.length})` : `All Modules (${SYSTEM_MODULES_METADATA.length})`}
          </button>
          <button
            type="button"
            onClick={() => setFilterCategory("core")}
            className={`px-3 py-1 rounded-xl transition cursor-pointer ${
              filterCategory === "core"
                ? "bg-slate-900 text-white dark:bg-teal-600"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700"
            }`}
          >
            {isAr ? "الرئيسية والطلبات" : "Core & Bookings"}
          </button>
          <button
            type="button"
            onClick={() => setFilterCategory("operations")}
            className={`px-3 py-1 rounded-xl transition cursor-pointer ${
              filterCategory === "operations"
                ? "bg-slate-900 text-white dark:bg-teal-600"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700"
            }`}
          >
            {isAr ? "السير الذاتية ومسار مساند" : "CVs & Operations"}
          </button>
          <button
            type="button"
            onClick={() => setFilterCategory("partners")}
            className={`px-3 py-1 rounded-xl transition cursor-pointer ${
              filterCategory === "partners"
                ? "bg-slate-900 text-white dark:bg-teal-600"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700"
            }`}
          >
            {isAr ? "المكاتب والوكالات" : "Partners & Agencies"}
          </button>
          <button
            type="button"
            onClick={() => setFilterCategory("system")}
            className={`px-3 py-1 rounded-xl transition cursor-pointer ${
              filterCategory === "system"
                ? "bg-slate-900 text-white dark:bg-teal-600"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700"
            }`}
          >
            {isAr ? "النظام والإعدادات" : "System & Settings"}
          </button>
        </div>

        {/* ================= 5. MODULES LIST (SCROLLABLE) ================= */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3.5 scrollbar-thin">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {filteredModules.map((module) => {
              const IconComp = MODULE_ICONS[module.key] || Shield;
              const perm = permissions[module.key] || { allowed: false };
              const isAllowed = Boolean(perm.allowed);

              return (
                <div
                  key={module.key}
                  className={`rounded-2xl border transition-all p-4 ${
                    isAllowed
                      ? "bg-white dark:bg-slate-900 border-teal-500/30 dark:border-teal-500/30 shadow-xs"
                      : "bg-slate-50/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/80 opacity-75"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Module Title & Icon */}
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isAllowed
                            ? "bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                        }`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                            {isAr ? module.nameAr : module.nameEn}
                          </h4>
                          <span className="font-mono text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md direction-ltr">
                            {module.route}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {isAr ? module.description : `${module.nameEn} operations and configuration`}
                        </p>
                      </div>
                    </div>

                    {/* Master Switch for this Module */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleModule(module.key)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                          isAllowed
                            ? "bg-emerald-500 text-white shadow-2xs hover:bg-emerald-600"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300"
                        }`}
                      >
                        {isAllowed ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{isAr ? "مسموح بالوصول" : "Access Allowed"}</span>
                          </>
                        ) : (
                          <>
                            <X className="w-3.5 h-3.5 text-slate-400" />
                            <span>{isAr ? "محظور" : "Blocked"}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Granular Capabilities Pill Row (only when Allowed) */}
                  {isAllowed && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] text-slate-500 font-bold flex items-center gap-1">
                        <Sliders className="w-3 h-3 text-teal-600" />
                        {isAr ? "صلاحيات العمليات الدقيقة:" : "Granular Action Permissions:"}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* 1. View */}
                        <button
                          type="button"
                          onClick={() => handleToggleCapability(module.key, "canView")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            perm.canView
                              ? "bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400 line-through"
                          }`}
                        >
                          <Eye className="w-3 h-3" />
                          <span>{isAr ? "استعراض" : "View"}</span>
                        </button>

                        {/* 2. Create */}
                        <button
                          type="button"
                          onClick={() => handleToggleCapability(module.key, "canCreate")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            perm.canCreate
                              ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400 line-through"
                          }`}
                        >
                          <PlusCircle className="w-3 h-3" />
                          <span>{isAr ? "إضافة جديدة" : "Create"}</span>
                        </button>

                        {/* 3. Edit */}
                        <button
                          type="button"
                          onClick={() => handleToggleCapability(module.key, "canEdit")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            perm.canEdit
                              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400 line-through"
                          }`}
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{isAr ? "تعديل" : "Edit"}</span>
                        </button>

                        {/* 4. Delete */}
                        <button
                          type="button"
                          onClick={() => handleToggleCapability(module.key, "canDelete")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            perm.canDelete
                              ? "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400 line-through"
                          }`}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{isAr ? "حذف السجلات" : "Delete"}</span>
                        </button>

                        {/* 5. Export */}
                        <button
                          type="button"
                          onClick={() => handleToggleCapability(module.key, "canExport")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            perm.canExport
                              ? "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400 line-through"
                          }`}
                        >
                          <Download className="w-3 h-3" />
                          <span>{isAr ? "تصدير" : "Export"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= 6. MODAL FOOTER ================= */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <span>{isAr ? "سيتم تطبيق الصلاحيات فورياً على جلسة المستخدم" : "Permissions apply immediately to active session"}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>{isAr ? "جاري حفظ الصلاحيات..." : "Saving permissions..."}</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isAr ? "حفظ وتطبيق الصلاحيات" : "Save & Apply Permissions"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
