import React from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";

export default function AdminLoading() {
  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300 select-none" dir="rtl">
      {/* 1. Top Header Skeleton with Live Status Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#207281]/10 flex items-center justify-center p-1.5 animate-pulse">
              <Image
                src="/logo-emblem.svg"
                alt="كفاءة"
                width={22}
                height={22}
                className="object-contain"
              />
            </div>
            <div className="h-6 w-44 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
          </div>
          <div className="h-3.5 w-64 bg-slate-100 dark:bg-slate-800/60 rounded-md animate-pulse" />
        </div>

        {/* Live Loading Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200/60 dark:border-teal-900 text-teal-700 dark:text-teal-300 text-xs font-bold shrink-0 self-start sm:self-auto">
          <Loader2 className="w-4 h-4 animate-spin text-[#207281]" />
          <span>جاري جلب وتحديث البيانات...</span>
        </div>
      </div>

      {/* 2. Top Stats Grid (4 KPI Cards Skeleton) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse" />
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            </div>
            <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
            <div className="h-3 w-32 bg-slate-100 dark:bg-slate-800/60 rounded-md animate-pulse" />
          </div>
        ))}
      </div>

      {/* 3. Main Content Skeleton (Table & Analytics) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Main Column: Table Skeleton */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse" />
            <div className="h-8 w-24 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
          </div>

          {/* Table Header shimmer */}
          <div className="h-10 w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl animate-pulse" />

          {/* Table Rows shimmers */}
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/60"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse" />
                    <div className="h-3 w-20 bg-slate-100 dark:bg-slate-800/60 rounded-md animate-pulse" />
                  </div>
                </div>
                <div className="h-6 w-16 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse" />
                <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse hidden sm:block" />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Chart / Side Panel Skeleton */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
          <div className="h-5 w-32 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse" />
          <div className="h-52 w-full rounded-2xl bg-gradient-to-b from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-800/40 animate-pulse flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-[#207281]/20 border-t-[#207281] animate-spin" />
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="h-3.5 w-full bg-slate-100 dark:bg-slate-800 rounded-md animate-pulse" />
            <div className="h-3.5 w-4/5 bg-slate-100 dark:bg-slate-800 rounded-md animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
