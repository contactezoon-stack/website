"use client";

import React from "react";
import { WorkerStatus } from "@/types/worker";
import { 
  CheckCircle2, 
  Clock, 
  Lock, 
  FileCheck2, 
  FileEdit, 
  Archive, 
  XCircle,
  Sparkles
} from "lucide-react";

interface WorkerStatusBadgeProps {
  status: WorkerStatus | string;
  size?: "sm" | "md";
}

export function WorkerStatusBadge({ status, size = "md" }: WorkerStatusBadgeProps) {
  const sizeClasses = size === "sm" ? "px-2.5 py-0.5 text-[11px] gap-1" : "px-3 py-1 text-xs font-semibold gap-1.5";

  switch (status) {
    case "published":
    case "available":
      return (
        <span className={`inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold shadow-2xs ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          متاحة للعرض والطلب
        </span>
      );

    case "pending_admin_review":
      return (
        <span className={`inline-flex items-center rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold shadow-2xs ${sizeClasses}`}>
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          بانتظار اعتماد الإدارة
        </span>
      );

    case "approved_ready":
      return (
        <span className={`inline-flex items-center rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-bold shadow-2xs ${sizeClasses}`}>
          <Sparkles className="w-3.5 h-3.5 text-teal-600" />
          معتمدة وجاهزة
        </span>
      );

    case "reserved":
      return (
        <span className={`inline-flex items-center rounded-full bg-purple-50 text-purple-800 border border-purple-200 font-bold shadow-2xs ${sizeClasses}`}>
          <Lock className="w-3.5 h-3.5 text-purple-600" />
          محجوزة لعميل
        </span>
      );

    case "contracted":
      return (
        <span className={`inline-flex items-center rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold shadow-2xs ${sizeClasses}`}>
          <FileCheck2 className="w-3.5 h-3.5 text-blue-600" />
          تم إبرام العقد
        </span>
      );

    case "draft":
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold shadow-2xs ${sizeClasses}`}>
          <FileEdit className="w-3.5 h-3.5 text-slate-500" />
          مسودة
        </span>
      );

    case "archived":
      return (
        <span className={`inline-flex items-center rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200 font-bold shadow-2xs ${sizeClasses}`}>
          <Archive className="w-3.5 h-3.5 text-zinc-500" />
          مؤرشفة
        </span>
      );

    case "rejected":
      return (
        <span className={`inline-flex items-center rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold shadow-2xs ${sizeClasses}`}>
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          مرفوضة
        </span>
      );

    default:
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-medium ${sizeClasses}`}>
          {status}
        </span>
      );
  }
}
