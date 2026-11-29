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
import { useTranslation } from "@/i18n/context";

interface PermissionRow {
  moduleAr: string;
  moduleEn: string;
  path: string;
  icon: React.ReactNode;
  descriptionAr: string;
  descriptionEn: string;
  admin: { allowed: boolean; noteAr?: string; noteEn?: string };
  employee: { allowed: boolean; noteAr?: string; noteEn?: string };
  external_agency: { allowed: boolean; noteAr?: string; noteEn?: string };
  client: { allowed: boolean; noteAr?: string; noteEn?: string };
}

const PERMISSIONS_DATA: PermissionRow[] = [
  {
    moduleAr: "لوحة المؤشرات والقيادة",
    moduleEn: "Executive Dashboard",
    path: "/admin",
    icon: <Sparkles className="w-4 h-4 text-teal-600" />,
    descriptionAr: "الإحصائيات التشغيلية، الإيرادات، ومؤشرات مسار مساند العامة.",
    descriptionEn: "Operational statistics, revenue KPIs, and Musaned pipeline indicators.",
    admin: { allowed: true, noteAr: "كامل الصلاحيات", noteEn: "Full Access" },
    employee: { allowed: true, noteAr: "عرض المؤشرات العامة", noteEn: "View General KPIs" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "دليل السير الذاتية والعمالة",
    moduleEn: "Workers & CVs Catalog",
    path: "/admin/workers",
    icon: <Briefcase className="w-4 h-4 text-blue-600" />,
    descriptionAr: "إدارة السير، تغيير الحالات، التعديل المباشر، والتحكم بالأسعار.",
    descriptionEn: "Manage CV catalog, change status, direct edit, and recruitment pricing.",
    admin: { allowed: true, noteAr: "كامل الصلاحيات", noteEn: "Full Access" },
    employee: { allowed: true, noteAr: "تصفح وتحديث الحالات", noteEn: "Browse & Update Status" },
    external_agency: { allowed: false, noteAr: "يستخدم بوابته فقط", noteEn: "Uses Portal Only" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "رفع سيرة ذاتية جديدة",
    moduleEn: "Upload New Worker CV",
    path: "/admin/workers/new",
    icon: <Briefcase className="w-4 h-4 text-emerald-600" />,
    descriptionAr: "إدخال كادر جديد ورفع المستندات مع التدقيق الآلي والمانوال.",
    descriptionEn: "Register candidate profile, upload documents with automated verification.",
    admin: { allowed: true, noteAr: "متاح", noteEn: "Allowed" },
    employee: { allowed: true, noteAr: "متاح", noteEn: "Allowed" },
    external_agency: { allowed: true, noteAr: "متاح لمكتبه فقط", noteEn: "Agency Candidates Only" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "طلبات وحجوزات العملاء",
    moduleEn: "Client Bookings & Requests",
    path: "/admin/bookings",
    icon: <FileText className="w-4 h-4 text-purple-600" />,
    descriptionAr: "استلام طلبات الموقع، المتابعة، والتحويل إلى عقود مساند.",
    descriptionEn: "Receive website booking inquiries, customer follow up, and Musaned contracts.",
    admin: { allowed: true, noteAr: "كامل الصلاحيات", noteEn: "Full Access" },
    employee: { allowed: true, noteAr: "استلام ومتابعة الطلبات", noteEn: "Process & Follow Up" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "مسار عمليات وعقود مساند الموحد",
    moduleEn: "Musaned Unified Operations",
    path: "/admin/operations",
    icon: <Sliders className="w-4 h-4 text-teal-700" />,
    descriptionAr: "الفحص الطبي، الوكالات، ختم التأشيرة، وجدولة الاستقبال.",
    descriptionEn: "Wafid medical exams, wekala issuance, visa stamping, and arrival flights.",
    admin: { allowed: true, noteAr: "كامل الصلاحيات", noteEn: "Full Access" },
    employee: { allowed: true, noteAr: "تحديث المسارات التشغيلية", noteEn: "Update Operations Track" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "دليل وإدارة المكاتب الخارجية",
    moduleEn: "Overseas Agencies Directory",
    path: "/admin/agencies",
    icon: <Building2 className="w-4 h-4 text-amber-600" />,
    descriptionAr: "إدارة وكالات الإرسال بالخارج، مسارات التدريب، والحسابات.",
    descriptionEn: "Manage overseas sending agencies, training pipelines, and partner credentials.",
    admin: { allowed: true, noteAr: "كامل الصلاحيات", noteEn: "Full Access" },
    employee: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "بوابة الوكالة الخارجية",
    moduleEn: "Agency Overseas Portal",
    path: "/admin/agency",
    icon: <Building2 className="w-4 h-4 text-indigo-600" />,
    descriptionAr: "لوحة تحكم المكتب الخارجي لمتابعة كوادره وعقود مساند الخاصة به.",
    descriptionEn: "Overseas partner dashboard to manage candidate logistics and flights.",
    admin: { allowed: true, noteAr: "معاينة وإشراف", noteEn: "Supervise & Audit" },
    employee: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    external_agency: { allowed: true, noteAr: "حسابه الخاص فقط", noteEn: "Own Account Only" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "المطارات ومحطات الوصول",
    moduleEn: "Airports & Arrival Stations",
    path: "/admin/airports",
    icon: <Plane className="w-4 h-4 text-sky-600" />,
    descriptionAr: "إدارة محطات الوصول وتفعيل مطارات الاستقبال (الرياض، القصيم...).",
    descriptionEn: "Manage arrival airport stations (Riyadh, Gassim, Jeddah, Dammam...).",
    admin: { allowed: true, noteAr: "كامل الصلاحيات", noteEn: "Full Access" },
    employee: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "دول ومسارات الاستقدام",
    moduleEn: "Recruitment Countries",
    path: "/admin/countries",
    icon: <Briefcase className="w-4 h-4 text-emerald-700" />,
    descriptionAr: "تفعيل الدول المعتمدة وضبط العملات وأرقام التأشيرات.",
    descriptionEn: "Enable recruitment origin countries, flags, currencies, and visa configs.",
    admin: { allowed: true, noteAr: "كامل الصلاحيات", noteEn: "Full Access" },
    employee: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "فريق العمل والصلاحيات",
    moduleEn: "Team & Permissions",
    path: "/admin/users",
    icon: <Users className="w-4 h-4 text-rose-600" />,
    descriptionAr: "إدارة حسابات الموظفين، كلمات المرور، ومصفوفة الصلاحيات.",
    descriptionEn: "Staff accounts, passwords, security roles, and user permission overrides.",
    admin: { allowed: true, noteAr: "حصري للمدير العام", noteEn: "Admin Exclusive" },
    employee: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
  {
    moduleAr: "الإعدادات العامة للنظام",
    moduleEn: "System Settings",
    path: "/admin/settings",
    icon: <Settings className="w-4 h-4 text-slate-700" />,
    descriptionAr: "الهوية، بوابات الدفع، وإعدادات الربط التقني والرسائل.",
    descriptionEn: "Office identity, payment gateways, integrations, and SMS/WhatsApp API configs.",
    admin: { allowed: true, noteAr: "حصري للمدير العام", noteEn: "Admin Exclusive" },
    employee: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    external_agency: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
    client: { allowed: false, noteAr: "محظور", noteEn: "Blocked" },
  },
];

export function PermissionsMatrix() {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  return (
    <div className="space-y-6" dir={direction}>
      {/* Intro Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-900/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-bold text-teal-950 dark:text-teal-200 text-sm">
            {isAr
              ? "مصفوفة الأدوار والصلاحيات المعتمدة في كفاءة للإستقدام"
              : "Standard Roles & Permissions Matrix for Kafaa Recruitment"}
          </div>
          <p className="text-teal-800/80 dark:text-teal-300/80 leading-relaxed">
            {isAr
              ? "يتم تطبيق هذه الصلاحيات تلقائياً على مستوى طبقة الحماية (Server Middleware + Role Gate) لمنع أي دخول غير مصرح به لكافة أقسام النظام بحسب دور المستخدم المعتمد."
              : "These security rules are automatically enforced at the protection layer (Server Middleware + Role Gate) to prevent unauthorized access across all system sections."}
          </p>
        </div>
      </div>

      {/* Role Summary Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
            <span className="font-black text-purple-900 dark:text-purple-200 text-xs">
              {isAr ? "المدير العام (Admin)" : "System Admin"}
            </span>
          </div>
          <p className="text-[11px] text-purple-800/70 dark:text-purple-300/70 mt-1">
            {isAr
              ? "صلاحيات كاملة وغير محدودة لإدارة النظام، العمليات، الوكالات، الإعدادات وفريق العمل."
              : "Full, unrestricted access to manage the system, operations, agencies, settings, and staff."}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span className="font-black text-blue-900 dark:text-blue-200 text-xs">
              {isAr ? "موظف العمليات (Employee)" : "Operations Employee"}
            </span>
          </div>
          <p className="text-[11px] text-blue-800/70 dark:text-blue-300/70 mt-1">
            {isAr
              ? "متابعة طلبات العملاء، إدارة السير الذاتية، ومسار عقود مساند التشغيلي."
              : "Follow up client bookings, manage CV catalogs, and handle Musaned operational contracts."}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
            <span className="font-black text-amber-900 dark:text-amber-200 text-xs">
              {isAr ? "وكيل خارجي (External Agency)" : "Overseas Agency"}
            </span>
          </div>
          <p className="text-[11px] text-amber-800/70 dark:text-amber-300/70 mt-1">
            {isAr
              ? "دخول حصري لبوابة المكتب الخارجي لرفع السير وتحديث الحالات لكوادره فقط."
              : "Exclusive access to the overseas agency partner portal to manage and upload their candidates."}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <span className="font-black text-slate-800 dark:text-slate-200 text-xs">
              {isAr ? "عميل (Client)" : "Client"}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {isAr
              ? "استعراض السير الذاتية بالموقع وتتبع رحلة العاملة الخاصة بطلبه."
              : "Browse candidate CVs on the public website and track their booking journey."}
          </p>
        </div>
      </div>

      {/* Permissions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className={`w-full text-xs ${isAr ? "text-right" : "text-left"}`}>
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold">
              <tr>
                <th className="p-3.5">{isAr ? "القسم / الصفحة" : "Section / Page"}</th>
                <th className="p-3.5">{isAr ? "المسار (URL)" : "Route (URL)"}</th>
                <th className="p-3.5 text-center">{isAr ? "المدير العام (Admin)" : "System Admin"}</th>
                <th className="p-3.5 text-center">{isAr ? "موظف العمليات (Employee)" : "Operations Employee"}</th>
                <th className="p-3.5 text-center">{isAr ? "الوكيل الخارجي (Agency)" : "Overseas Agency"}</th>
                <th className="p-3.5 text-center">{isAr ? "العميل (Client)" : "Client"}</th>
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
                      <span>{isAr ? row.moduleAr : row.moduleEn}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {isAr ? row.descriptionAr : row.descriptionEn}
                    </div>
                  </td>

                  {/* Route */}
                  <td className={`p-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 direction-ltr ${isAr ? "text-right" : "text-left"}`}>
                    {row.path}
                  </td>

                  {/* Admin */}
                  <td className="p-3.5 text-center">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-[11px]">
                      <Check className="w-3.5 h-3.5" />
                      <span>{isAr ? (row.admin.noteAr || "مسموح") : (row.admin.noteEn || "Allowed")}</span>
                    </div>
                  </td>

                  {/* Employee */}
                  <td className="p-3.5 text-center">
                    {row.employee.allowed ? (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold text-[11px]">
                        <Check className="w-3.5 h-3.5" />
                        <span>{isAr ? (row.employee.noteAr || "مسموح") : (row.employee.noteEn || "Allowed")}</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-bold text-[11px]">
                        <X className="w-3.5 h-3.5" />
                        <span>{isAr ? (row.employee.noteAr || "محظور") : (row.employee.noteEn || "Blocked")}</span>
                      </div>
                    )}
                  </td>

                  {/* External Agency */}
                  <td className="p-3.5 text-center">
                    {row.external_agency.allowed ? (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-bold text-[11px]">
                        <Check className="w-3.5 h-3.5" />
                        <span>{isAr ? (row.external_agency.noteAr || "مسموح") : (row.external_agency.noteEn || "Allowed")}</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold text-[11px]">
                        <Lock className="w-3 h-3" />
                        <span>{isAr ? (row.external_agency.noteAr || "محظور") : (row.external_agency.noteEn || "Blocked")}</span>
                      </div>
                    )}
                  </td>

                  {/* Client */}
                  <td className="p-3.5 text-center">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold text-[11px]">
                      <Lock className="w-3 h-3" />
                      <span>{isAr ? (row.client.noteAr || "محظور") : (row.client.noteEn || "Blocked")}</span>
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
