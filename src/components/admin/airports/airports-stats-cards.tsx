"use client";

import React from "react";
import { Plane, CheckCircle2, Globe2, CalendarClock } from "lucide-react";
import type { AirportsStats } from "@/types/airport";
import { useTranslation } from "@/i18n/context";

interface AirportsStatsCardsProps {
  stats: AirportsStats;
}

export function AirportsStatsCards({ stats }: AirportsStatsCardsProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const cards = [
    {
      label: isAr ? "إجمالي المطارات المسجلة" : "Total Registered Airports",
      subLabel: isAr ? "مطارات الوصول المتاحة بالنظام" : "Arrival airports configured in system",
      value: stats.total,
      icon: Plane,
      color: "text-[#248895]",
      bgColor: "bg-[#eaf5f7]",
    },
    {
      label: isAr ? "مطارات نشطة في الخدمة" : "Active Operational Airports",
      subLabel: isAr ? "متاحة للاختيار في مسار العمليات" : "Available in operations workflow",
      value: stats.active,
      icon: CheckCircle2,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50",
    },
    {
      label: isAr ? "مطارات دولية معتمدة" : "Accredited International",
      subLabel: isAr ? "مهيأة لاستقبال رحلات الاستقدام المباشرة" : "Ready for direct overseas flights",
      value: stats.international,
      icon: Globe2,
      color: "text-[#207281]",
      bgColor: "bg-[#207281]/10",
    },
    {
      label: isAr ? "عقود مساند المرتبطة" : "Linked Musaned Contracts",
      subLabel: isAr ? "إجمالي العقود والرحلات المجدولة بالمطارات" : "Total scheduled flights across airports",
      value: stats.totalArrivalsLinked,
      icon: CalendarClock,
      color: "text-sky-700",
      bgColor: "bg-sky-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" dir={direction}>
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
