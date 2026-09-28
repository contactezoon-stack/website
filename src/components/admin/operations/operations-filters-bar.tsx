"use client";

import React from "react";
import { Search, SlidersHorizontal, Building2, Globe, ArrowUpDown, RotateCcw } from "lucide-react";
import { FilterDropdown, FilterOption } from "./custom-dropdowns";
import { OperationsStats } from "@/lib/actions/operations";

export type OperationsTabType = "all" | "medical" | "wekala" | "stamping" | "flights";

interface OperationsFiltersBarProps {
  activeTab: OperationsTabType;
  onTabChange: (tab: OperationsTabType) => void;
  stats: OperationsStats;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  selectedAgency: string;
  onAgencyChange: (agency: string) => void;
  agencyOptions: FilterOption[];
  selectedNationality: string;
  onNationalityChange: (nat: string) => void;
  nationalityOptions: FilterOption[];
  sortBy: "date_desc" | "date_asc" | "agency" | "nationality" | "musaned_urgency" | "client_name";
  onSortByChange: (sort: any) => void;
  sortOptions: FilterOption[];
  onResetFilters: () => void;
  displayedCount: number;
  totalCount: number;
}

export function OperationsFiltersBar({
  activeTab,
  onTabChange,
  stats,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  selectedAgency,
  onAgencyChange,
  agencyOptions,
  selectedNationality,
  onNationalityChange,
  nationalityOptions,
  sortBy,
  onSortByChange,
  sortOptions,
  onResetFilters,
  displayedCount,
  totalCount,
}: OperationsFiltersBarProps) {
  const isFiltered =
    selectedAgency !== "all" ||
    selectedNationality !== "all" ||
    sortBy !== "date_desc";

  const tabs: { id: OperationsTabType; label: string; count: number }[] = [
    { id: "all", label: "كافة العقود", count: stats.total },
    { id: "medical", label: "الفحص الطبي", count: stats.medicalUnderway },
    { id: "wekala", label: "الوكالات المطلوبة", count: stats.needWekala },
    { id: "stamping", label: "ختم التأشيرات", count: stats.visaPending + stats.visaStamped },
    { id: "flights", label: "الرحلات والاستقبال", count: stats.arrivalsThisWeek },
  ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto bg-slate-100 p-1.5 rounded-xl">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === t.id
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>{t.label}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <form onSubmit={onSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="بحث بالعميل، الجوال، التأشيرة، العاملة، المكتب..."
            className="w-full pr-10 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white transition-all"
          />
        </form>
      </div>

      {/* Sub-bar: Filter by Foreign Agency, Nationality, and Sorting */}
      <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-bold text-slate-700 flex items-center gap-1.5 ml-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#207281]" />
            <span>فرز المعاملات:</span>
          </span>

          {/* Filter by Agency */}
          <FilterDropdown
            label="كافة المكاتب والوكالات"
            icon={<Building2 className="w-3.5 h-3.5" />}
            value={selectedAgency}
            options={agencyOptions}
            onChange={onAgencyChange}
          />

          {/* Filter by Nationality */}
          <FilterDropdown
            label="كافة الجنسيات والدول"
            icon={<Globe className="w-3.5 h-3.5" />}
            value={selectedNationality}
            options={nationalityOptions}
            onChange={onNationalityChange}
          />

          {/* Sort Dropdown */}
          <FilterDropdown
            label="ترتيب القائمة"
            icon={<ArrowUpDown className="w-3.5 h-3.5" />}
            value={sortBy}
            options={sortOptions}
            onChange={onSortByChange}
          />

          {/* Reset Filters Button */}
          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer"
              title="إعادة ضبط الفلاتر والفرز للوضع الافتراضي"
            >
              <RotateCcw className="w-3 h-3" />
              <span>إعادة ضبط</span>
            </button>
          )}
        </div>

        {/* Quick Match Count & Active Status */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-bold shrink-0">
          <span>معروض: </span>
          <span className="font-mono text-xs text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-lg border border-[#207281]/20">
            {displayedCount}
          </span>
          <span> من إجمالي </span>
          <span className="font-mono text-xs text-slate-700">
            {totalCount}
          </span>
          <span> معاملة</span>
        </div>
      </div>
    </div>
  );
}
