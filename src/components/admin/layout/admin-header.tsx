import React, { useState, useEffect, useTransition, useRef } from "react";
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
  ChevronDown,
  CheckCircle2,
  Clock,
  Sparkles,
  Users
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SessionUser, UserRole } from "@/lib/auth/roles";
import { logoutAction, switchDemoUserAction } from "@/lib/auth/actions";
import { DEMO_STAFF_USERS } from "@/lib/auth/session";
import { 
  getNotificationsAction, 
  markNotificationAsReadAction, 
  markAllNotificationsAsReadAction,
  clearAllNotificationsAction,
} from "@/lib/actions/notifications";
import type { SystemNotificationItem } from "@/types/notifications";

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
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isAr = locale === "ar";

  // Notifications State
  const [notifications, setNotifications] = useState<SystemNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close notifications on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch notifications
  const loadNotifications = async () => {
    try {
      const res = await getNotificationsAction();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 10000); // Polling every 10s
    return () => clearInterval(interval);
  }, [user.id, user.role]);

  const [switchingId, setSwitchingId] = useState<string | null>(null);

  const handleUserSwitch = async (targetUserId: string) => {
    if (targetUserId === user.id || switchingId) return;
    setSwitchingId(targetUserId);
    try {
      const res = await switchDemoUserAction(targetUserId);
      if (res?.success && res.targetPath) {
        window.location.href = res.targetPath;
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.error("Failed to switch user role:", err);
      window.location.reload();
    }
  };

  const handleLogout = async () => {
    await logoutAction();
    window.location.href = "/admin/login";
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsReadAction();
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleClearAll = async () => {
    await clearAllNotificationsAction();
    setUnreadCount(0);
    setNotifications([]);
  };

  const handleNotificationClick = async (notif: SystemNotificationItem) => {
    if (!notif.isRead) {
      await markNotificationAsReadAction(notif.id);
      setUnreadCount((c) => Math.max(0, c - 1));
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
    }
    setShowNotifications(false);
    if (notif.link) {
      router.push(notif.link);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      
      {/* Left / Start: Toggle button & Breadcrumbs */}
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
          title="القائمة"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop collapse trigger */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden lg:flex p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          title="طي/توسيع القائمة"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2.5 text-xs">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 text-slate-600 hover:text-[#207281] font-bold transition-colors group px-2 py-1 rounded-xl hover:bg-slate-100"
          >
            <div className="relative w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center p-0.5 shadow-2xs group-hover:border-[#207281]/40 shrink-0">
              <Image
                src="/logo.png"
                alt="شعار كفاءة"
                width={24}
                height={24}
                className="object-contain w-auto h-4"
              />
            </div>
            <span>{isAr ? "الموقع العام" : "Public Site"}</span>
            <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#207281]" />
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-black">
            {isAr ? "لوحة الإدارة الموحدة" : "Dashboard"}
          </span>
        </div>
      </div>

      {/* Right / End: Role Switcher Demo, Language, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        
        {/* ⚡ Quick Role Switcher Bar */}
        <div className="hidden xl:flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 text-xs shadow-2xs">
          <span className="text-[11px] font-black text-slate-400 px-2 flex items-center gap-1.5 shrink-0">
            <span>صلاحية المعاينة:</span>
          </span>

          {/* 1. Admin */}
          <a
            href="/api/auth/switch?userId=usr_admin_01"
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer text-xs ${
              user.id === "usr_admin_01"
                ? "bg-[#0a2c3d] text-white shadow-xs font-black ring-2 ring-[#0a2c3d]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
            }`}
            title="حساب الأدمن: م. فهد التميمي (كامل صلاحيات الإدارة العامة)"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>للأدمن (م. فهد)</span>
          </a>

          <span className="w-px h-4 bg-slate-300/80 shrink-0" />

          {/* 2. Employee: Sara */}
          <a
            href="/api/auth/switch?userId=usr_emp_02"
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer text-xs ${
              user.id === "usr_emp_02"
                ? "bg-[#207281] text-white shadow-xs font-black ring-2 ring-[#207281]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
            }`}
            title="حساب الموظفين: سارة العلي (خدمة العملاء والاتصال)"
          >
            <UserCheck className="w-3.5 h-3.5 text-blue-200 shrink-0" />
            <span>للموظفين (سارة)</span>
          </a>

          {/* 3. Employee: Khalid */}
          <a
            href="/api/auth/switch?userId=usr_emp_03"
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer text-xs ${
              user.id === "usr_emp_03"
                ? "bg-[#185864] text-white shadow-xs font-black ring-2 ring-[#185864]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
            }`}
            title="حساب الموظفين: خالد المنصور (مبيعات واستقدام)"
          >
            <Users className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            <span>للموظفين (خالد)</span>
          </a>

          <span className="w-px h-4 bg-slate-300/80 shrink-0" />

          {/* 4. Overseas Agency Office: Manila */}
          <a
            href="/api/auth/switch?userId=usr_agency_03"
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer text-xs ${
              user.id === "usr_agency_03"
                ? "bg-emerald-700 text-white shadow-xs font-black ring-2 ring-emerald-700/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
            }`}
            title="حساب مكاتب العمالة الخارجية: وكالة مانيلا المعتمدة بالفلبين"
          >
            <PlaneTakeoff className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            <span>لمكاتب العمالة (مانيلا)</span>
          </a>
        </div>

        {/* Language Switcher */}
        <button
          type="button"
          onClick={onToggleLocale}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
          title={isAr ? "Switch to English" : "التحويل للعربية"}
        >
          <Globe className="w-3.5 h-3.5 text-[#207281]" />
          <span>{isAr ? "EN" : "عربي"}</span>
        </button>

        {/* 🔔 Interactive Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            className={`p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative cursor-pointer ${
              showNotifications ? "bg-slate-100 text-slate-900" : ""
            }`}
            title="الإشعارات والتنبيهات"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Popover Dropdown - Positioned safely inside screen */}
          {showNotifications && (
            <div 
              className={`absolute top-full mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden animate-in fade-in zoom-in-95 ${
                isAr ? "left-0" : "right-0"
              }`}
            >
              {/* Header */}
              <div className="px-4 py-3 bg-[#0a2c3d] text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-xs">
                    {isAr ? "مركز الإشعارات والتنبيهات" : "Notifications Center"}
                  </span>
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                      {unreadCount} {isAr ? "جديد" : "new"}
                    </span>
                  )}
                </div>


                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      {isAr ? "تحديد كمقروء" : "Mark read"}
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="text-[11px] text-red-300 hover:text-red-100 transition-colors cursor-pointer"
                      title={isAr ? "مسح كافة الإشعارات" : "Clear all notifications"}
                    >
                      {isAr ? "مسح الكل" : "Clear all"}
                    </button>
                  )}
                </div>
              </div>

              {/* Notifications List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <span>{isAr ? "لا توجد إشعارات جديدة حالياً" : "No new notifications"}</span>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`p-3.5 transition-colors cursor-pointer hover:bg-slate-50 flex items-start gap-3 ${
                        !n.isRead ? "bg-amber-50/60" : ""
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm ${
                        !n.isRead ? "bg-[#207281] text-white shadow-xs" : "bg-slate-100 text-slate-500"
                      }`}>
                        🎯
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {n.title}
                          </h4>
                          {!n.isRead && (
                            <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                          {n.message}
                        </p>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1 font-mono">
                          <Clock className="w-3 h-3" />
                          <span>
                            {new Date(n.createdAt).toLocaleTimeString("ar-SA", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <Link
                  href="/admin/bookings"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-bold text-[#207281] hover:underline"
                >
                  {isAr ? "الانتقال إلى صندوق وارد الطلبات ←" : "View all bookings →"}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <a
          href="/api/auth/logout"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors border border-red-200/50 cursor-pointer"
          title="تسجيل الخروج"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isAr ? "خروج" : "Logout"}</span>
        </a>

      </div>
    </header>
  );
}

