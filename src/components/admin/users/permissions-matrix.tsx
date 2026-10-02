"use client";

import React from "react";
import {
  ShieldCheck,
  Check,
  X,
  Lock,
  Eye,
  Sliders,
  Users,
  Briefcase,
  Plane,
  Building2,
  FileText,
  Settings,
  Sparkles,
  Info,
} from "lucide-react";
import { UserRole } from "@/lib/auth/roles";

interface PermissionRow {
  moduleAr: string;
  moduleEn: string;
  path: string;
  icon: React.ReactNode;
  description: string;
  admin: { allowed: boolean; note?: string };
  employee: { allowed: boolean; note?: string };
  external_agency: { allowed: boolean; note?: string };
  client: { allowed: boolean; note?: string };
}

const PERMISSIONS_DATA: PermissionRow[] = [
  {
    moduleAr: "لوحة المؤشرات والقيادة",
    moduleEn: "Executive Dashboard",
    path: "/admin",
    icon: <Sparkles className="w-4 h-4 text-teal-600" />,
    description: "الإحصائيات التشغيلية، الإيرادات، ومؤشرات مسار مساند العامة.",
    admin: { allowed: true, note: "كامل الصلاحيات" },
    employee: { allowed: true, note: "عرض المؤشرات العامة" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "دليل السير الذاتية والعمالة",
    moduleEn: "Workers & CVs Catalog",
    path: "/admin/workers",
    icon: <Briefcase className="w-4 h-4 text-blue-600" />,
    description: "إدارة السير، تغيير الحالات، التعديل المباشر، والتحكم بالأسعار.",
    admin: { allowed: true, note: "كامل الصلاحيات" },
    employee: { allowed: true, note: "تصفح وتحديث الحالات" },
    external_agency: { allowed: false, note: "يستخدم بوابته فقط" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "رفع سيرة ذاتية جديدة",
    moduleEn: "Upload New Worker CV",
    path: "/admin/workers/new",
    icon: <Briefcase className="w-4 h-4 text-emerald-600" />,
    description: "إدخال كادر جديد ورفع المستندات مع التدقيق الآلي والمانوال.",
    admin: { allowed: true, note: "متاح" },
    employee: { allowed: true, note: "متاح" },
    external_agency: { allowed: true, note: "متاح لمكتبه فقط" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "طلبات وحجوزات العملاء",
    moduleEn: "Client Bookings & Requests",
    path: "/admin/bookings",
    icon: <FileText className="w-4 h-4 text-purple-600" />,
    description: "استلام طلبات الموقع، المتابعة، والتحويل إلى عقود مساند.",
    admin: { allowed: true, note: "كامل الصلاحيات" },
    employee: { allowed: true, note: "استلام ومتابعة الطلبات" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "مسار عمليات وعقود مساند الموحد",
    moduleEn: "Musaned Unified Operations",
    path: "/admin/operations",
    icon: <Sliders className="w-4 h-4 text-teal-700" />,
    description: "الفحص الطبي، الوكالات، ختم التأشيرة، وجدولة الاستقبال.",
    admin: { allowed: true, note: "كامل الصلاحيات" },
    employee: { allowed: true, note: "تحديث المسارات التشغيلية" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "دليل وإدارة المكاتب الخارجية",
    moduleEn: "Overseas Agencies Directory",
    path: "/admin/agencies",
    icon: <Building2 className="w-4 h-4 text-amber-600" />,
    description: "إدارة وكالات الإرسال بالخارج، مسارات التدريب، والحسابات.",
    admin: { allowed: true, note: "كامل الصلاحيات" },
    employee: { allowed: false, note: "محظور" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "بوابة الوكالة الخارجية",
    moduleEn: "Agency Overseas Portal",
    path: "/admin/agency",
    icon: <Building2 className="w-4 h-4 text-indigo-600" />,
    description: "لوحة تحكم المكتب الخارجي لمتابعة كوادره وعقود مساند الخاصة به.",
    admin: { allowed: true, note: "معاينة وإشراف" },
    employee: { allowed: false, note: "محظور" },
    external_agency: { allowed: true, note: "حسابه الخاص فقط" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "المطارات ومحطات الوصول",
    moduleEn: "Airports & Arrival Stations",
    path: "/admin/airports",
    icon: <Plane className="w-4 h-4 text-sky-600" />,
    description: "إدارة محطات الوصول وتفعيل مطارات الاستقبال (الرياض، القصيم...).",
    admin: { allowed: true, note: "كامل الصلاحيات" },
    employee: { allowed: false, note: "محظور" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "دول ومسارات الاستقدام",
    moduleEn: "Recruitment Countries",
    path: "/admin/countries",
    icon: <Briefcase className="w-4 h-4 text-emerald-700" />,
    description: "تفعيل الدول المعتمدة وضبط العملات وأرقام التأشيرات.",
    admin: { allowed: true, note: "كامل الصلاحيات" },
    employee: { allowed: false, note: "محظور" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "فريق العمل والصلاحيات",
    moduleEn: "Team & Permissions",
    path: "/admin/users",
    icon: <Users className="w-4 h-4 text-rose-600" />,
    description: "إدارة حسابات الموظفين، كلمات المرور، ومصفوفة الصلاحيات.",
    admin: { allowed: true, note: "حصري للمدير العام" },
    employee: { allowed: false, note: "محظور" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
  {
    moduleAr: "الإعدادات العامة للنظام",
    moduleEn: "System Settings",
    path: "/admin/settings",
    icon: <Settings className="w-4 h-4 text-slate-700" />,
    description: "الهوية، بوابات الدفع، وإعدادات الربط التقني والرسائل.",
    admin: { allowed: true, note: "حصري للمدير العام" },
    employee: { allowed: false, note: "محظور" },
    external_agency: { allowed: false, note: "محظور" },
    client: { allowed: false, note: "محظور" },
  },
];

export function PermissionsMatrix() {
  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-900/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-bold text-teal-950 dark:text-teal-200 text-sm">
            مصفوفة الأدوار والصلاحيات المعتمدة في كفاءة للإستقدام
          </div>
          <p className="text-teal-800/80 dark:text-teal-300/80 leading-relaxed">
            يتم تطبيق هذه الصلاحيات تلقائياً على مستوى طبقة الحماية (Server Middleware + Role Gate) لمنع أي دخول غير مصرح به لكافة أقسام النظام بحسب دور المستخدم المعتمد.
          </p>
        </div>
      </div>

      {/* Role Summary Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
            <span className="font-black text-purple-900 dark:text-purple-200 text-xs">
              المدير العام (Admin)
            </span>
          </div>
          <p className="text-[11px] text-purple-800/70 dark:text-purple-300/70 mt-1">
            صلاحيات كاملة وغير محدودة لإدارة النظام، العمليات، الوكالات، الإعدادات وفريق العمل.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span className="font-black text-blue-900 dark:text-blue-200 text-xs">
              موظف العمليات (Employee)
            </span>
          </div>
          <p className="text-[11px] text-blue-800/70 dark:text-blue-300/70 mt-1">
            متابعة طلبات العملاء، إدارة السير الذاتية، ومسار عقود مساند التشغيلي.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
            <span className="font-black text-amber-900 dark:text-amber-200 text-xs">
              وكيل خارجي (External Agency)
            </span>
          </div>
          <p className="text-[11px] text-amber-800/70 dark:text-amber-300/70 mt-1">
            دخول حصري لبوابة المكتب الخارجي لرفع السير وتحديث الحالات لكوادره فقط.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <span className="font-black text-slate-800 dark:text-slate-200 text-xs">
              عميل (Client)
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            استعراض السير الذاتية بالموقع وتتبع رحلة العاملة الخاصة بطلبه.
          </p>
        </div>
      </div>

      {/* Permissions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold">
              <tr>
                <th className="p-3.5">القسم / الصفحة</th>
                <th className="p-3.5">المسار (URL)</th>
                <th className="p-3.5 text-center">المدير العام (Admin)</th>
                <th className="p-3.5 text-center">موظف العمليات (Employee)</th>
                <th className="p-3.5 text-center">الوكيل الخارجي (Agency)</th>
                <th className="p-3.5 text-center">العميل (Client)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {PERMISSIONS_DATA.map((row, idx) => (
                <tr
                  key={row.path}
                  className={idx % 2 === 0 ? "bg-white dark:bg-slate-900" : "bg-slate-50/50 dark:bg-slate-850/40"}
                >
                  {/* Module Name & Icon */}
                  <td className="p-3.5">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                      <span>{row.icon}</span>
                      <span>{row.moduleAr}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {row.description}
                    </div>
                  </td>

                  {/* Route */}
                  <td className="p-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 direction-ltr text-right">
                    {row.path}
                  </td>

                  {/* Admin */}
                  <td className="p-3.5 text-center">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-[11px]">
                      <Check className="w-3.5 h-3.5" />
                      <span>{row.admin.note || "مسموح"}</span>
                    </div>
                  </td>

                  {/* Employee */}
                  <td className="p-3.5 text-center">
                    {row.employee.allowed ? (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold text-[11px]">
                        <Check className="w-3.5 h-3.5" />
                        <span>{row.employee.note || "مسموح"}</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-bold text-[11px]">
                        <X className="w-3.5 h-3.5" />
                        <span>{row.employee.note || "محظور"}</span>
                      </div>
                    )}
                  </td>

                  {/* External Agency */}
                  <td className="p-3.5 text-center">
                    {row.external_agency.allowed ? (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-bold text-[11px]">
                        <Check className="w-3.5 h-3.5" />
                        <span>{row.external_agency.note || "مسموح"}</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold text-[11px]">
                        <Lock className="w-3 h-3" />
                        <span>{row.external_agency.note || "محظور"}</span>
                      </div>
                    )}
                  </td>

                  {/* Client */}
                  <td className="p-3.5 text-center">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold text-[11px]">
                      <Lock className="w-3 h-3" />
                      <span>{row.client.note || "محظور"}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
