"use client";

import React from "react";
import { Plane, CheckCircle2, Globe2, CalendarClock } from "lucide-react";
import type { AirportsStats } from "@/types/airport";

interface AirportsStatsCardsProps {
  stats: AirportsStats;
}

export function AirportsStatsCards({ stats }: AirportsStatsCardsProps) {
  const cards = [
    {
      label: "إجمالي المطارات المسجلة",
      subLabel: "مطارات الوصول المتاحة بالنظام",
      value: stats.total,
      icon: Plane,
      color: "text-[#248895]",
      bgColor: "bg-[#eaf5f7]",
    },
    {
      label: "مطارات نشطة في الخدمة",
      subLabel: "متاحة للاختيار في مسار العمليات",
      value: stats.active,
      icon: CheckCircle2,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50",
    },
    {
      label: "مطارات دولية معتمدة",
      subLabel: "مهيأة لاستقبال رحلات الاستقدام المباشرة",
      value: stats.international,
      icon: Globe2,
      color: "text-[#6c5633]",
      bgColor: "bg-[#f9f7f3]",
    },
    {
      label: "عقود مساند المرتبطة",
      subLabel: "إجمالي العقود والرحلات المجدولة بالمطارات",
      value: stats.totalArrivalsLinked,
      icon: CalendarClock,
      color: "text-sky-700",
      bgColor: "bg-sky-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-4 bg-white dark:bg-[#182023] rounded-xl border border-[#e2dfda] dark:border-[#283438] flex items-start justify-between"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                {card.label}
              </p>
              <div className="text-2xl font-bold text-[#111618] dark:text-white font-mono tracking-tight">
                {card.value}
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                {card.subLabel}
              </p>
            </div>
            <div className={`p-2.5 rounded-lg ${card.bgColor} ${card.color} shrink-0`}>
              <Icon className="w-5 h-5" strokeWidth={1.75} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
