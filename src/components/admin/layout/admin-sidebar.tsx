"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users2, 
  FileText, 
  ClipboardList, 
  Building2, 
  ShieldCheck, 
  Settings, 
  PlaneTakeoff, 
  PlusCircle, 
  Crown, 
  UserCheck, 
  ChevronLeft,
  Sparkles
} from "lucide-react";
import { UserRole, SessionUser } from "@/lib/auth/roles";

interface NavItem {
  titleAr: string;
  titleEn: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
  badge?: string;
  badgeColor?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    titleAr: "لوحة المؤشرات",
    titleEn: "Dashboard Overview",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["admin", "employee"],
  },
  {
    titleAr: "بوابة الوكالة الخارجية",
    titleEn: "Agency Portal",
    href: "/admin/agency",
    icon: Building2,
    roles: ["external_agency"],
    badge: "خاص",
    badgeColor: "bg-emerald-500/10 text-emerald-600",
  },
  {
    titleAr: "السير الذاتية والعمالة",
    titleEn: "Workers & CVs",
    href: "/admin/workers",
    icon: Users2,
    roles: ["admin", "employee"],
    badge: "18 سيرة",
    badgeColor: "bg-[#207281]/10 text-[#207281]",
  },
  {
    titleAr: "رفع سيرة ذاتية جديدة",
    titleEn: "Add New Candidate",
    href: "/admin/workers/new",
    icon: PlusCircle,
    roles: ["admin", "external_agency"],
    badge: "جديد",
    badgeColor: "bg-amber-500/10 text-amber-600",
  },
  {
    titleAr: "طلبات وحجوزات العملاء",
    titleEn: "Bookings & Leads",
    href: "/admin/bookings",
    icon: ClipboardList,
    roles: ["admin", "employee"],
    badge: "5 جديد",
    badgeColor: "bg-red-500/10 text-red-600 animate-pulse",
  },
  {
    titleAr: "مسار عمليات مساند",
    titleEn: "Operations Pipeline",
    href: "/admin/operations",
    icon: FileText,
    roles: ["admin", "employee"],
  },
  {
    titleAr: "المكاتب الخارجية",
    titleEn: "External Agencies",
    href: "/admin/agencies",
    icon: Building2,
    roles: ["admin"],
  },
  {
    titleAr: "فريق العمل والمستخدمين",
    titleEn: "Users & Team",
    href: "/admin/users",
    icon: ShieldCheck,
    roles: ["admin"],
  },
  {
    titleAr: "الإعدادات العامة",
    titleEn: "Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["admin"],
  },
];

interface AdminSidebarProps {
  user: SessionUser;
  locale: "ar" | "en";
  isCollapsed: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({ user, locale, isCollapsed, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const isAr = locale === "ar";

  // تصفية الروابط بحسب دور المستخدم
  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role)
  );

  return (
    <aside 
      className={`h-full flex flex-col bg-[#0a2c3d] text-white border-slate-800 transition-all duration-300 select-none ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center px-5 border-b border-white/10 gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#207281] to-[#2ba0b5] flex items-center justify-center text-white shadow-md font-black flex-shrink-0">
          ك
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden">
            <div className="font-black text-sm text-white tracking-tight truncate">
              {isAr ? "كفاءة للإستقدام" : "Kafaa Recruitment"}
            </div>
            <div className="text-[10px] text-slate-400 font-mono truncate">
              {isAr ? "لوحة الإدارة الموحدة" : "Unified Management"}
            </div>
          </div>
        )}
      </div>

      {/* Role Badge Indicator */}
      {!isCollapsed && (
        <div className="px-4 pt-4 pb-2">
          <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            {user.role === "admin" && <Crown className="w-4 h-4 text-amber-400 flex-shrink-0" />}
            {user.role === "employee" && <UserCheck className="w-4 h-4 text-blue-400 flex-shrink-0" />}
            {user.role === "external_agency" && <PlaneTakeoff className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">
                {user.name}
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                {user.role === "admin" && (isAr ? "مدير النظام (كامل الصلاحيات)" : "Administrator")}
                {user.role === "employee" && (isAr ? "موظف المكتب (العمليات والعملاء)" : "Staff Member")}
                {user.role === "external_agency" && (isAr ? "مكتب خارجي معتمد" : "Overseas Agency")}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative ${
                isActive
                  ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
              title={isCollapsed ? (isAr ? item.titleAr : item.titleEn) : undefined}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
              
              {!isCollapsed && (
                <>
                  <span className="truncate flex-1">
                    {isAr ? item.titleAr : item.titleEn}
                  </span>

                  {item.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${item.badgeColor || "bg-white/10 text-white"}`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-white/10">
          <div className="text-[10px] text-slate-400 flex items-center justify-between">
            <span>{isAr ? "ترخيص مساند" : "Musaned Lic."}</span>
            <span className="font-mono font-bold text-slate-200">4027836</span>
          </div>
        </div>
      )}
    </aside>
  );
}
