"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { SessionUser } from "@/lib/auth/roles";
import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";

interface AdminShellProps {
  user: SessionUser;
  children: React.ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();

  // لا نعرض الـ Shell المحيط (القائمة الجانبية والهيدر) لصفحة تسجيل الدخول أو غير المصرح
  const isAuthOrStandalone =
    pathname === "/admin/login" ||
    pathname?.startsWith("/admin/login") ||
    pathname === "/admin/unauthorized";

  // Always initialize with server-safe value matching SSR
  const [locale, setLocale] = useState<"ar" | "en">(
    user.role === "external_agency" ? "en" : "ar"
  );

  // Sync saved language preference after hydration without breaking SSR
  useEffect(() => {
    const saved = localStorage.getItem("kafaa_admin_locale");
    if (saved === "ar" || saved === "en") {
      setLocale(saved);
    }
  }, []);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const direction = locale === "ar" ? "rtl" : "ltr";

  const handleToggleLocale = () => {
    const nextLocale = locale === "ar" ? "en" : "ar";
    setLocale(nextLocale);
    localStorage.setItem("kafaa_admin_locale", nextLocale);
  };

  if (isAuthOrStandalone) {
    return <>{children}</>;
  }

  return (
    <div 
      className="min-h-screen bg-[#f8fafc] flex text-slate-900" 
      dir={direction}
      suppressHydrationWarning
    >
      
      {/* 1. Desktop Sidebar */}
      <div className="hidden lg:block flex-shrink-0">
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
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader
          user={user}
          locale={locale}
          onToggleLocale={handleToggleLocale}
          onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-[1650px] mx-auto">
            {children}
          </div>
        </main>
      </div>

    </div>
  );
}
