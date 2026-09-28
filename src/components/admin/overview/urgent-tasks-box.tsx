import React from "react";
import Link from "next/link";
import { AlertCircle, Clock, CheckCircle2, ArrowLeft, ArrowRight, ShieldAlert, Sparkles } from "lucide-react";
import { UrgentTaskItem } from "@/lib/actions/overview";

interface UrgentTasksBoxProps {
  tasks: UrgentTaskItem[];
}

export function UrgentTasksBox({ tasks }: UrgentTasksBoxProps) {
  const activeCount = tasks.length;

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

        {activeCount > 0 ? (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-50 text-red-600 border border-red-200 font-mono">
            {activeCount} مهام نشطة
          </span>
        ) : (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 font-mono flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>مكتمل بالكامل</span>
          </span>
        )}
      </div>

      {activeCount === 0 ? (
        <div className="py-8 text-center flex flex-col items-center justify-center text-slate-400">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="text-xs font-bold text-slate-700">لا توجد مهام عاجلة معلقة حالياً</div>
          <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
            كافة طلبات الحجز مستلمة من الموظفين، ولا توجد سير جديدة معلقة بانتظار المراجعة.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <div key={task.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3 group">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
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
      )}
    </div>
  );
}

