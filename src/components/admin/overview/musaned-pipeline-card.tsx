"use client";

import React from "react";
import Link from "next/link";
import { 
  GitMerge, 
  Stethoscope, 
  FileCheck, 
  Stamp, 
  Plane, 
  CheckCircle2, 
  ArrowLeft,
  Clock,
  AlertCircle
} from "lucide-react";
import type { MusanedPipelineStats } from "@/lib/actions/overview";

interface MusanedPipelineCardProps {
  pipeline: MusanedPipelineStats;
}

export function MusanedPipelineCard({ pipeline }: MusanedPipelineCardProps) {
  const { totalActive } = pipeline;

  const stages = [
    {
      id: "medical",
      label: "1. الفحص الطبي",
      shortDesc: "فحص لائق / قيد الإجراء",
      icon: Stethoscope,
      accent: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      primaryCount: pipeline.medicalFit,
      primaryLabel: "لائق",
      secondaryCount: pipeline.medicalUnderProcess,
      secondaryLabel: "جاري",
      warningCount: pipeline.medicalUnfit,
      warningLabel: "غير لائق",
      progressPct: pipeline.medicalProgressPct,
      progressColor: "from-emerald-500 to-teal-400",
    },
    {
      id: "wekala",
      label: "2. الوكالة والتفويض",
      shortDesc: "إصدار تفويض مساند الإلكتروني",
      icon: FileCheck,
      accent: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      primaryCount: pipeline.wekalaIssued,
      primaryLabel: "معتمدة",
      secondaryCount: pipeline.wekalaNeed,
      secondaryLabel: "مطلوبة",
      warningCount: 0,
      warningLabel: "",
      progressPct: pipeline.wekalaProgressPct,
      progressColor: "from-blue-500 to-cyan-400",
    },
    {
      id: "visa",
      label: "3. تفييز الجواز",
      shortDesc: "معاملة وتأشيرة السفارة",
      icon: Stamp,
      accent: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-200",
      primaryCount: pipeline.visaStamped,
      primaryLabel: "مفيز",
      secondaryCount: pipeline.visaUnderProcess,
      secondaryLabel: "بالسفارة",
      warningCount: pipeline.visaRejected,
      warningLabel: "مرفوض",
      progressPct: pipeline.visaProgressPct,
      progressColor: "from-amber-500 to-yellow-400",
    },
    {
      id: "flight",
      label: "4. تذاكر الطيران",
      shortDesc: "حجز الرحلة وتحديد المطار",
      icon: Plane,
      accent: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-200",
      primaryCount: pipeline.flightsScheduled,
      primaryLabel: "مجدولة",
      secondaryCount: pipeline.flightsArrived,
      secondaryLabel: "وصلت",
      warningCount: 0,
      warningLabel: "",
      progressPct: pipeline.flightProgressPct,
      progressColor: "from-purple-500 to-indigo-400",
    },
  ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
              <GitMerge className="w-4 h-4 text-[#207281]" />
              <span>مسار مراحل عقود مساند والتشغيل</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              تتبع حي لمراحل إنجاز {totalActive} عقد ساري وموثق عبر النظام
            </p>
          </div>

          <Link
            href="/admin/operations"
            className="text-[11px] font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center gap-1 bg-[#207281]/5 hover:bg-[#207281]/15 px-2.5 py-1 rounded-lg transition-colors shrink-0"
          >
            <span>شاشة مساند</span>
            <ArrowLeft className="w-3 h-3" />
          </Link>
        </div>

        {/* 4 Pipeline Stages Cards */}
        <div className="space-y-3 mt-4">
          {stages.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.id}
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg ${stage.bg} ${stage.accent} flex items-center justify-center shrink-0`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-black text-slate-800">
                        {stage.label}
                      </span>
                      <span className="text-[10px] text-slate-400 block -mt-0.5">
                        {stage.shortDesc}
                      </span>
                    </div>
                  </div>

                  {/* Status Pills */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 shadow-2xs font-mono">
                      {stage.primaryLabel}: <strong className="text-slate-900">{stage.primaryCount}</strong>
                    </span>

                    {stage.secondaryCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 font-mono">
                        {stage.secondaryLabel}: <strong>{stage.secondaryCount}</strong>
                      </span>
                    )}

                    {stage.warningCount > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 font-mono">
                        {stage.warningLabel}: <strong>{stage.warningCount}</strong>
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden flex items-center">
                  <div
                    className={`h-full bg-gradient-to-r ${stage.progressColor} rounded-full transition-all duration-500`}
                    style={{ width: `${Math.min(100, Math.max(stage.progressPct, stage.primaryCount > 0 ? 15 : 0))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>العقود المكتملة والمنتهية:</span>
          <strong className="text-slate-900 font-mono font-bold">{pipeline.completedContracts} عقد</strong>
        </div>

        <div className="text-[11px] font-bold text-slate-400">
          متوسط الإنجاز: <span className="text-[#207281] font-mono">25-45 يوم</span>
        </div>
      </div>
    </div>
  );
}
