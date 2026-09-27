"use client";

import React, { useTransition } from "react";
import { 
  Bell, 
  Globe, 
  LogOut, 
  Menu, 
  Crown, 
  UserCheck, 
  PlaneTakeoff, 
  Loader2, 
  ExternalLink,
  ChevronDown
} from "lucide-react";
import Link from "next/link";
import { SessionUser, UserRole } from "@/lib/auth/roles";
import { logoutAction, quickDemoLoginAction } from "@/lib/auth/actions";

interface AdminHeaderProps {
  user: SessionUser;
  locale: "ar" | "en";
  onToggleLocale: () => void;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function AdminHeader({
  user,
  locale,
  onToggleLocale,
  onToggleSidebar,
  onOpenMobileSidebar,
}: AdminHeaderProps) {
  const [isPending, startTransition] = useTransition();
  const isAr = locale === "ar";

  const handleRoleSwitch = (newRole: UserRole) => {
    if (newRole === user.role) return;
    startTransition(async () => {
      await quickDemoLoginAction(newRole);
    });
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      
      {/* Left / Start: Toggle button & Breadcrumbs */}
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          title="القائمة"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop collapse trigger */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden lg:flex p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="طي/توسيع القائمة"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs">
          <Link href="/" target="_blank" className="text-slate-400 hover:text-[#207281] flex items-center gap-1">
            <span>{isAr ? "الموقع العام" : "Public Site"}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-700 font-bold">
            {isAr ? "لوحة الإدارة" : "Dashboard"}
          </span>
        </div>
      </div>

      {/* Right / End: Role Switcher Demo, Language, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        
        {/* ⚡ Quick Dev Role Switcher Bar */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60 text-xs">
          <span className="text-[11px] font-bold text-slate-400 px-2 flex items-center gap-1">
            {isPending && <Loader2 className="w-3 h-3 animate-spin text-[#207281]" />}
            <span>تبديل الدور:</span>
          </span>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleRoleSwitch("admin")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              user.role === "admin"
                ? "bg-[#0a2c3d] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <Crown className="w-3 h-3 text-amber-400" />
            <span>أدمن</span>
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleRoleSwitch("employee")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              user.role === "employee"
                ? "bg-[#207281] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <UserCheck className="w-3 h-3 text-blue-300" />
            <span>موظف</span>
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleRoleSwitch("external_agency")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              user.role === "external_agency"
                ? "bg-emerald-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <PlaneTakeoff className="w-3 h-3 text-emerald-300" />
            <span>وكالة</span>
          </button>
        </div>

        {/* Language Switcher */}
        <button
          type="button"
          onClick={onToggleLocale}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all"
          title={isAr ? "Switch to English" : "التحويل للعربية"}
        >
          <Globe className="w-3.5 h-3.5 text-[#207281]" />
          <span>{isAr ? "EN" : "عربي"}</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative"
            title="الإشعارات"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isPending}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors border border-red-200/50"
          title="تسجيل الخروج"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isAr ? "خروج" : "Logout"}</span>
        </button>

      </div>
    </header>
  );
}
