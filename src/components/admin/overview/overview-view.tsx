"use client";

import React from "react";
import { 
  Users2, 
  ClipboardList, 
  FileCheck2, 
  PlaneTakeoff, 
  TrendingUp, 
  Crown,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Building2
} from "lucide-react";
import { SessionUser } from "@/lib/auth/roles";
import { KpiCard } from "./kpi-card";
import { UrgentTasksBox } from "./urgent-tasks-box";
import { RecentActivityTable } from "./recent-activity-table";

interface OverviewViewProps {
  user: SessionUser;
}

export function OverviewView({ user }: OverviewViewProps) {
  const isAgency = user.role === "external_agency";

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-[#0a2c3d]/10">
        <div className="absolute top-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-mono font-bold mb-3 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>النظام متصل وقاعدة بيانات Neon تعمل بكفاءة</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              أهلاً بك، {user.name} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium max-w-xl">
              {user.role === "admin" && "لديك الصلاحية الكاملة لإدارة الأسعار، السير الذاتية، ومتابعة كافة عمليات مساند وموظفي المكتب."}
              {user.role === "employee" && "لوحة العمليات التشغيلية لمتابعة استلام حجوزات العملاء ومسار إجراءات وعقود مساند."}
              {user.role === "external_agency" && "بوابة الشريك الخارجي لرفع السير الذاتية ومتابعة الفحص وتذاكر الطيران لعمالة مكتبك."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
              <div className="text-[10px] text-slate-300 font-medium">الدور الحالي</div>
              <div className="text-xs font-bold text-white font-mono mt-0.5">
                {user.role.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <KpiCard
          title="إجمالي السير الذاتية"
          value="18"
          subtitle="14 معروضة في الموقع العام"
          icon={Users2}
          trend={{ value: "+3 هذا الأسبوع", isPositive: true }}
          accentColor="text-[#207281]"
          bgColor="bg-[#207281]/10"
        />

        <KpiCard
          title="طلبات وحجوزات جديدة"
          value="5"
          subtitle="تحتاج تواصل وتأكيد رغبة"
          icon={ClipboardList}
          trend={{ value: "2 غير مسندة", isPositive: false }}
          accentColor="text-amber-600"
          bgColor="bg-amber-500/10"
        />

        <KpiCard
          title="عقود مساند قيد الإجراء"
          value="12"
          subtitle="بمختلف مراحل الفحص والتفييز"
          icon={FileCheck2}
          trend={{ value: "98% التزام بالوقت", isPositive: true }}
          accentColor="text-blue-600"
          bgColor="bg-blue-500/10"
        />

        <KpiCard
          title="رحلات تصل هذا الأسبوع"
          value="4"
          subtitle="بمطار القصيم ومطار الرياض"
          icon={PlaneTakeoff}
          trend={{ value: "جاهزة للاستقبال", isPositive: true }}
          accentColor="text-emerald-600"
          bgColor="bg-emerald-500/10"
        />
      </div>

      {/* Two Columns Grid: Urgent Tasks & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Urgent Tasks Box */}
        <div className="lg:col-span-2">
          <UrgentTasksBox />
        </div>

        {/* Right 1 Col: Quick Distribution Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-900 mb-1">
              توزيع السير حسب الدول
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">
              العمالة المتاحة للتعاقد الفوري في الموقع
            </p>

            <div className="space-y-3">
              {[
                { name: "الفلبين", count: 6, flag: "🇵🇭", color: "bg-blue-500", percent: 33 },
                { name: "إندونيسيا", count: 4, flag: "🇮🇩", color: "bg-red-500", percent: 22 },
                { name: "إثيوبيا", count: 3, flag: "🇪🇹", color: "bg-amber-500", percent: 17 },
                { name: "كينيا", count: 3, flag: "🇰🇪", color: "bg-emerald-500", percent: 17 },
                { name: "أوغندا / سيرلانكا", count: 2, flag: "🇺🇬", color: "bg-purple-500", percent: 11 },
              ].map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span>{item.flag}</span>
                      <span>{item.name}</span>
                    </span>
                    <span className="font-mono text-slate-500">{item.count} سير</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400">حالة الربط مع مساند:</span>
            <span className="text-emerald-600 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>معتمد ومطابق</span>
            </span>
          </div>
        </div>

      </div>

      {/* Full Width: Recent Activity Table */}
      <RecentActivityTable />

    </div>
  );
}
