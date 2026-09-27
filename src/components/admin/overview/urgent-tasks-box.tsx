import React from "react";
import Link from "next/link";
import { AlertCircle, Clock, CheckCircle2, ArrowLeft, ArrowRight, ShieldAlert } from "lucide-react";

interface UrgentTask {
  id: string;
  type: "booking" | "wekala" | "review" | "flight";
  title: string;
  description: string;
  time: string;
  priority: "high" | "medium";
  href: string;
}

const DEMO_URGENT_TASKS: UrgentTask[] = [
  {
    id: "tsk_1",
    type: "booking",
    title: "طلب استقدام جديد غير مستلم",
    description: "العميل: فهد السبيعي - طلب حجز عاملة فلبينية (ماريا سانتوس) من الموقع العام",
    time: "منذ 15 دقيقة",
    priority: "high",
    href: "/admin/bookings",
  },
  {
    id: "tsk_2",
    type: "wekala",
    title: "مكتب سينسيسا (إثيوبيا) يطلب إصدار وكالة",
    description: "العقد رقم مساند #1094820 - العاملة: بيكيلي تسفاي",
    time: "منذ ساعتين",
    priority: "high",
    href: "/admin/operations",
  },
  {
    id: "tsk_3",
    type: "review",
    title: "3 سير ذاتية جديدة بانتظار مراجعة الأدمن والتسعير",
    description: "مرفوعة من وكالة مانيلا الدولية (مانيلا، الفلبين)",
    time: "اليوم 09:30 ص",
    priority: "medium",
    href: "/admin/workers?status=pending_admin_review",
  },
  {
    id: "tsk_4",
    type: "flight",
    title: "وصول رحلة طيران إلى مطار القصيم (ELQ)",
    description: "رحلة طيران الخليج - العاملة روزاليندا فلوريس - يلزم حضور المندوب للاستقبال",
    time: "اليوم 04:30 م",
    priority: "high",
    href: "/admin/operations",
  },
];

export function UrgentTasksBox() {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              صندوق المهام والإجراءات العاجلة
            </h3>
            <p className="text-[11px] text-slate-400">
              معاملات تتطلب تدخل فوري من فريق العمل
            </p>
          </div>
        </div>

        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-50 text-red-600 border border-red-200 font-mono">
          4 مهام نشطة
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {DEMO_URGENT_TASKS.map((task) => (
          <div key={task.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3 group">
            <div className="flex items-start gap-3">
              <span
                className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                  task.priority === "high" ? "bg-red-500 animate-pulse" : "bg-amber-500"
                }`}
              />
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-[#207281] transition-colors flex items-center gap-2">
                  <span>{task.title}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    ({task.time})
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  {task.description}
                </p>
              </div>
            </div>

            <Link
              href={task.href}
              className="text-xs font-bold text-[#207281] hover:text-[#0a2c3d] flex-shrink-0 px-3 py-1.5 rounded-lg bg-[#207281]/5 hover:bg-[#207281]/15 transition-all flex items-center gap-1"
            >
              <span>معالجة</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
