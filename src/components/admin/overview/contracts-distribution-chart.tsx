"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  PieChart as PieIcon, 
  FileText, 
  Users, 
  ShieldCheck, 
  ArrowLeft,
  Sparkles 
} from "lucide-react";
import type { CountryStat } from "@/lib/actions/overview";

import { useTranslation } from "@/i18n/context";
import { ArrowRight } from "lucide-react";

interface ContractsDistributionChartProps {
  contractsDistribution: CountryStat[];
  countryDistribution: CountryStat[];
}

export function ContractsDistributionChart({
  contractsDistribution,
  countryDistribution,
}: ContractsDistributionChartProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<"contracts" | "workers">("contracts");
  const [hoveredCountry, setHoveredCountry] = useState<CountryStat | null>(null);

  const currentDataset = activeTab === "contracts" ? contractsDistribution : countryDistribution;
  const totalCount = currentDataset.reduce((sum, item) => sum + item.count, 0);

  // SVG Donut Calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius; // ~339.292
  // Items with count > 0 for donut segments with pure precomputed offsets
  const activeSegments = currentDataset
    .filter((item) => item.count > 0)
    .reduce<Array<CountryStat & { startPercent: number }>>((acc, item) => {
      const prevEnd = acc.length > 0 ? acc[acc.length - 1].startPercent + acc[acc.length - 1].percent : 0;
      acc.push({ ...item, startPercent: prevEnd });
      return acc;
    }, []);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col justify-between h-full">
      <div>
        {/* Header with Title and Mode Switcher */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-[#207281]" />
              <span>
                {activeTab === "contracts" 
                  ? (isAr ? "توزيع العقود السارية حسب الدول" : "Active Contracts by Country") 
                  : (isAr ? "توزيع السير الذاتية حسب الدول" : "Candidates Pool by Country")}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {activeTab === "contracts"
                ? (isAr ? "إحصائية حية للعقود الجارية والموثقة عبر مساند" : "Live data of verified active contracts on Musaned")
                : (isAr ? "الكوادر والعمالة المنزلية المسجلة في النظام" : "Total registered domestic workers in the database")}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center p-0.5 bg-slate-100 rounded-xl border border-slate-200/70 text-[11px] font-bold shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab("contracts");
                setHoveredCountry(null);
              }}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                activeTab === "contracts"
                  ? "bg-white text-[#207281] shadow-2xs font-black"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <FileText className="w-3 h-3" />
              <span>{isAr ? "العقود" : "Contracts"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("workers");
                setHoveredCountry(null);
              }}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                activeTab === "workers"
                  ? "bg-white text-[#207281] shadow-2xs font-black"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Users className="w-3 h-3" />
              <span>{isAr ? "السير" : "CVs"}</span>
            </button>
          </div>
        </div>

        {/* Visual Chart Section */}
        <div className="flex flex-col items-center justify-center my-2">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg
              className="w-full h-full -rotate-90 transform"
              viewBox="0 0 140 140"
            >
              {/* Neutral background track */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                className="stroke-slate-100"
                strokeWidth="15"
                fill="transparent"
              />

              {/* If no data, show empty dashed track */}
              {totalCount === 0 && (
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke="#cbd5e1"
                  strokeWidth="14"
                  strokeDasharray="4 4"
                  fill="transparent"
                />
              )}

              {/* Dynamic SVG Arcs */}
              {activeSegments.map((item) => {
                const strokeDasharray = `${(item.percent / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((item.startPercent / 100) * circumference);

                const isHovered = hoveredCountry?.name === item.name;

                return (
                  <circle
                    key={item.name}
                    cx="70"
                    cy="70"
                    r={radius}
                    stroke={item.hex}
                    strokeWidth={isHovered ? "18" : "15"}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredCountry(item)}
                    onMouseLeave={() => setHoveredCountry(null)}
                    style={{
                      filter: isHovered
                        ? "drop-shadow(0px 0px 6px rgba(0, 0, 0, 0.25))"
                        : "none",
                    }}
                  />
                );
              })}
            </svg>

            {/* Donut Center Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-3">
              {hoveredCountry ? (
                <div className="animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-xl mb-0.5">{hoveredCountry.flag}</div>
                  <div className="text-xs font-black text-slate-800 truncate max-w-[90px]">
                    {hoveredCountry.name}
                  </div>
                  <div className="text-[11px] font-mono font-bold text-[#207281] mt-0.5">
                    {hoveredCountry.count} ({hoveredCountry.percent}%)
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                    {totalCount}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {activeTab === "contracts" 
                      ? (isAr ? "عقد ساري" : "Active Contracts") 
                      : (isAr ? "سيرة متاحة" : "Available CVs")}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Country List */}
        <div className="space-y-2.5 mt-3 pt-2">
          {currentDataset.map((item) => {
            const isHovered = hoveredCountry?.name === item.name;
            return (
              <div
                key={item.name}
                onMouseEnter={() => setHoveredCountry(item)}
                onMouseLeave={() => setHoveredCountry(null)}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isHovered ? "bg-slate-50 ring-1 ring-slate-200" : "hover:bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.hex }}
                    />
                    <span>{item.flag}</span>
                    <span className={item.count > 0 ? "text-slate-900 font-black" : "text-slate-500 font-medium"}>
                      {item.name}
                    </span>
                  </span>

                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs ${item.count > 0 ? "text-[#207281] font-black" : "text-slate-400 font-normal"}`}>
                      {item.count} {activeTab === "contracts" 
                        ? (isAr ? (item.count === 1 ? "عقد" : "عقود") : "contracts") 
                        : (isAr ? (item.count === 1 ? "سيرة" : "سير") : "CVs")}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-500 font-bold min-w-8 text-center">
                      {item.percent}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.count > 0 ? Math.max(item.percent, 8) : 0}%`,
                      backgroundColor: item.hex,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Status & Navigation */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-emerald-700 font-bold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>{isAr ? "تتبع مساند المباشر" : "Musaned Live Sync"}</span>
        </span>

        <Link
          href="/admin/operations"
          className="text-[#207281] hover:text-[#185864] font-bold text-[11px] flex items-center gap-1 hover:underline transition-all"
        >
          <span>{isAr ? "إدارة مسار العمليات" : "Operations Pipeline"}</span>
          <ArrowIcon className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
