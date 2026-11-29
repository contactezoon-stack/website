"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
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
  Plane,
  PlusCircle,
  Crown,
  UserCheck,
  LogOut,
  Sparkles,
  ExternalLink,
  Shield,
  Layers,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Archive,
  Globe2,
} from "lucide-react";
import { UserRole, SessionUser, getModuleKeyForRoute } from "@/lib/auth/roles";
import { logoutAction } from "@/lib/auth/actions";

interface NavItem {
  titleAr: string;
  titleEn: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
  badge?: string;
  badgeStyle?: "pulse" | "neutral" | "brand";
}

interface NavGroup {
  labelAr: string;
  labelEn: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    labelAr: "الرئيسية والطلبات",
    labelEn: "Overview & Inbound",
    items: [
      {
        titleAr: "لوحة المؤشرات",
        titleEn: "Dashboard Overview",
        href: "/admin",
        icon: LayoutDashboard,
        roles: ["admin", "employee"],
      },
      {
        titleAr: "طلبات وحجوزات العملاء",
        titleEn: "Bookings & Leads",
        href: "/admin/bookings",
        icon: ClipboardList,
        roles: ["admin", "employee"],
        badge: "جديد",
        badgeStyle: "pulse",
      },
      {
        titleAr: "إحصائيات المكتب",
        titleEn: "Agency Dashboard",
        href: "/admin/agency",
        icon: LayoutDashboard,
        roles: ["external_agency"],
        badge: "الرئيسية",
        badgeStyle: "brand",
      },
    ],
  },
  {
    labelAr: "عقود مساند والعمليات",
    labelEn: "Musaned & Operations",
    items: [
      {
        titleAr: "مسار عمليات مساند",
        titleEn: "Musaned Operations",
        href: "/admin/operations",
        icon: FileText,
        roles: ["admin", "employee", "external_agency"],
      },
      {
        titleAr: "أرشيف المعاملات والوصول",
        titleEn: "Archived & Arrived",
        href: "/admin/operations/archive",
        icon: Archive,
        roles: ["admin", "employee"],
      },
    ],
  },
  {
    labelAr: "السير الذاتية والاستقدام",
    labelEn: "Candidates & CVs",
    items: [
      {
        titleAr: "السير الذاتية والعمالة",
        titleEn: "Workers & CVs",
        href: "/admin/workers",
        icon: Users2,
        roles: ["admin", "employee", "external_agency"],
        badge: "18 سيرة",
        badgeStyle: "neutral",
      },
      {
        titleAr: "رفع سيرة ذاتية جديدة",
        titleEn: "Add New Candidate",
        href: "/admin/workers/new",
        icon: PlusCircle,
        roles: ["admin", "external_agency"],
      },
    ],
  },
  {
    labelAr: "الشركاء والإعدادات",
    labelEn: "Partners & Settings",
    items: [
      {
        titleAr: "دول ومسارات الاستقدام",
        titleEn: "Recruitment Countries",
        href: "/admin/countries",
        icon: Globe2,
        roles: ["admin", "employee"],
      },
      {
        titleAr: "المكاتب والوكالات الخارجية",
        titleEn: "Overseas Agencies",
        href: "/admin/agencies",
        icon: PlaneTakeoff,
        roles: ["admin", "employee"],
      },
      {
        titleAr: "المطارات ومحطات الوصول",
        titleEn: "Airports Directory",
        href: "/admin/airports",
        icon: Plane,
        roles: ["admin", "employee"],
      },
    ],
  },
  {
    labelAr: "النظام والإعدادات",
    labelEn: "System & Settings",
    items: [
      {
        titleAr: "فريق العمل والصلاحيات",
        titleEn: "Team & Permissions",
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
    ],
  },
];

interface AdminSidebarProps {
  user: SessionUser;
  locale: "ar" | "en";
  isCollapsed: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({
  user,
  locale,
  isCollapsed,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const isAr = locale === "ar";

  const handleLogout = async () => {
    await logoutAction();
    window.location.href = "/admin/login";
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "admin":
        return {
          title: isAr ? "للأدمن (مدير عام)" : "Admin",
          color: "bg-amber-100/90 text-amber-950 border-amber-300 font-bold",
          icon: Crown,
        };
      case "employee":
        return {
          title: isAr ? "للموظفين (خدمة عملاء)" : "Staff",
          color: "bg-blue-100/90 text-blue-950 border-blue-300 font-bold",
          icon: UserCheck,
        };
      case "external_agency":
        return {
          title: isAr ? "لمكاتب العمالة" : "Agency",
          color:
            "bg-emerald-100/90 text-emerald-950 border-emerald-300 font-bold",
          icon: PlaneTakeoff,
        };
      default:
        return {
          title: isAr ? "مستخدم" : "User",
          color: "bg-slate-100 text-slate-800 border-slate-300",
          icon: UserCheck,
        };
    }
  };

  const roleInfo = getRoleBadge(user.role);
  const RoleIcon = roleInfo.icon;

  return (
    <aside
      className={`h-full flex flex-col bg-white text-slate-800 border-e border-slate-200/80 transition-all duration-300 select-none shadow-xs z-20 ${
        isCollapsed ? "w-20" : "w-72 xl:w-[295px]"
      }`}
    >
      {/* ---------------- 1. Brand Header with Official Kafaa Logo ---------------- */}
      <Link
        href="/admin"
        className={`h-16 flex items-center border-b border-slate-100 gap-3 shrink-0 hover:bg-slate-50/70 transition-colors group cursor-pointer ${
          isCollapsed ? "justify-center px-0" : "px-4"
        }`}
      >
        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f0f8f9] to-[#e4f3f5] border border-[#207281]/25 flex items-center justify-center p-2 shadow-2xs group-hover:scale-105 group-hover:border-[#207281]/40 group-hover:shadow-xs transition-all shrink-0">
          <Image
            src="/logo-emblem.svg"
            alt="شعار مكتب كفاءة للإستقدام"
            width={40}
            height={40}
            className="w-full h-full object-contain filter drop-shadow-2xs"
            priority
          />
        </div>

        {!isCollapsed && (
          <div className="overflow-hidden flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-black text-base text-slate-900 tracking-tight truncate group-hover:text-[#207281] transition-colors" suppressHydrationWarning>
                {isAr ? "كفاءة للإستقدام" : "Kafaa Recruitment"}
              </span>
            </div>
            <div className="text-xs text-slate-500 font-bold flex items-center gap-1.5 truncate mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="truncate" suppressHydrationWarning>
                {isAr ? "لوحة الإدارة الموحدة" : "Unified Management"}
              </span>
            </div>
          </div>
        )}
      </Link>

      {/* ---------------- 2. Navigation Groups ---------------- */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-3.5 scrollbar-thin">
        {NAV_GROUPS.map((group, groupIdx) => {
          const visibleItems = group.items.filter((item) => {
            // Strict role guard: item must support the user's role
            if (!item.roles.includes(user.role)) return false;

            // Custom permission override check if present
            if (user.permissions) {
              const modKey = getModuleKeyForRoute(item.href);
              if (modKey && user.permissions[modKey]) {
                return Boolean(user.permissions[modKey].allowed);
              }
            }
            return true;
          });

          if (visibleItems.length === 0) return null;

          const allVisibleHrefs = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href));

          return (
            <div key={groupIdx} className="space-y-1">
              {/* Group Label */}
              {!isCollapsed && (
                <div className="px-3 pb-0.5 text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <span>{isAr ? group.labelAr : group.labelEn}</span>
                </div>
              )}

              {/* Group Items */}
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const hasMoreSpecificMatch = allVisibleHrefs.some(
                    (otherHref) =>
                      otherHref !== item.href &&
                      otherHref.startsWith(`${item.href}/`) &&
                      (pathname === otherHref || pathname.startsWith(`${otherHref}/`)),
                  );
                  const isActive =
                    item.href === "/admin" || item.href === "/admin/agency"
                      ? pathname === item.href
                      : pathname === item.href ||
                        (!hasMoreSpecificMatch && pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onCloseMobile}
                      title={
                        isCollapsed
                          ? isAr
                            ? item.titleAr
                            : item.titleEn
                          : undefined
                      }
                      className={`group flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-bold transition-all relative ${
                        isActive
                          ? "bg-gradient-to-r from-[#207281] to-[#185864] text-white font-black shadow-md shadow-[#207281]/25"
                          : "text-slate-700 hover:text-slate-950 hover:bg-slate-100 active:scale-[0.99]"
                      } ${isCollapsed ? "justify-center px-0 py-2.5" : ""}`}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${
                          isActive
                            ? "text-white"
                            : "text-slate-500 group-hover:text-[#207281]"
                        }`}
                      />

                      {!isCollapsed && (
                        <>
                          <span className="flex-1 leading-normal whitespace-nowrap">
                            {isAr ? item.titleAr : item.titleEn}
                          </span>
                        </>
                      )}

                      {/* Collapsed Active Indicator Dot */}
                      {isCollapsed && isActive && (
                        <span className="absolute right-1 top-2.5 w-2 h-2 rounded-full bg-[#207281]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* ---------------- 3. Musaned Official Stamp ---------------- */}
      {!isCollapsed && (
        <div className="px-3.5 pb-2.5">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-[#207281]/5 via-[#207281]/10 to-emerald-500/10 border border-[#207281]/20 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-bold">
              <Shield className="w-4 h-4 text-[#207281] shrink-0" />
              <span>{isAr ? "منصة مساند الرسمية" : "Musaned Licensed"}</span>
            </div>
            <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200 text-xs shadow-2xs">
              4027836
            </span>
          </div>
        </div>
      )}

      {/* ---------------- 4. Staff Profile Card Footer ---------------- */}
      <div className="p-3.5 border-t border-slate-100 bg-white shrink-0">
        <div
          className={`flex items-center gap-3 p-2 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/70 transition-all ${
            isCollapsed ? "justify-center p-1.5" : ""
          }`}
        >
          {/* Avatar */}
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-[#207281] to-[#0a2c3d] text-white flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
            {user.name.slice(0, 1)}
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
          </div>

          {/* User Info */}
          {!isCollapsed && (
            <div className="overflow-hidden flex-1 min-w-0">
              <div className="text-sm font-black text-slate-900 truncate">
                {user.name}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-md border flex items-center gap-1 leading-none whitespace-nowrap w-fit ${roleInfo.color}`}
                >
                  <RoleIcon className="w-3 h-3" />
                  <span>{roleInfo.title}</span>
                </span>
              </div>
            </div>
          )}

          {/* Quick Logout Action */}
          {!isCollapsed && (
            <a
              href="/api/auth/logout"
              className="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isAr ? "تسجيل الخروج" : "Log out"}
            >
              <LogOut className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
