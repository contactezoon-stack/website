"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { SessionUser } from "@/lib/auth/roles";
import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";

import { useTranslation } from "@/i18n/context";

interface AdminShellProps {
  user: SessionUser;
  children: React.ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const { locale, setLocale, direction, t } = useTranslation();

  // If external agency and no saved locale cookie, default to en
  useEffect(() => {
    if (user.role === "external_agency" && !document.cookie.includes("NEXT_LOCALE=")) {
      setLocale("en");
    }
  }, [user.role, setLocale]);

  // لا نعرض الـ Shell المحيط (القائمة الجانبية والهيدر) لصفحة تسجيل الدخول أو غير المصرح
  const isAuthOrStandalone =
    pathname === "/admin/login" ||
    pathname?.startsWith("/admin/login") ||
    pathname === "/admin/reset-password" ||
    pathname?.startsWith("/admin/reset-password") ||
    pathname === "/admin/unauthorized";

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleToggleLocale = () => {
    setLocale(locale === "ar" ? "en" : "ar");
  };

  if (isAuthOrStandalone) {
    return <>{children}</>;
  }

  return (
    <div 
      className="h-screen w-full bg-[#f8fafc] flex text-slate-900 overflow-hidden" 
      dir={direction}
      suppressHydrationWarning
    >
      
      {/* 1. Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0 h-full">
        <AdminSidebar
          user={user}
          locale={locale}
          isCollapsed={isSidebarCollapsed}
        />
      </div>

      {/* 2. Mobile Drawer Sidebar (Overlay) */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
          />

          {/* Drawer content */}
          <div className="relative z-50 w-72 h-full shadow-2xl">
            <AdminSidebar
              user={user}
              locale={locale}
              isCollapsed={false}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* 3. Main Content Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        <AdminHeader
          user={user}
          locale={locale}
          onToggleLocale={handleToggleLocale}
          onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        <main id="admin-main-scroll" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-[1650px] mx-auto">
            {children}
          </div>
        </main>
      </div>

    </div>
  );
}
