"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Building2, Check, Globe } from "lucide-react";
import { AgencyItem, getNationalityForAgency } from "./add-worker-wizard";
import { useTranslation } from "@/context/translation-context";

interface AgencySelectDropdownProps {
  agencies: AgencyItem[];
  selectedAgencyId?: string;
  onSelectAgency: (agencyId: string) => void;
  disabled?: boolean;
  className?: string;
}

export function AgencySelectDropdown({
  agencies,
  selectedAgencyId,
  onSelectAgency,
  disabled = false,
  className = "",
}: AgencySelectDropdownProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen]);

  const selectedAgency = agencies.find((a) => a.id === selectedAgencyId) || agencies[0];
  const selectedNat = getNationalityForAgency(selectedAgency);

  return (
    <div ref={dropdownRef} dir={direction} className={`relative w-full ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full bg-white border-2 rounded-2xl p-3 sm:p-3.5 transition flex items-center justify-between gap-3 shadow-xs focus:outline-none ${
          isAr ? "text-right" : "text-left"
        } ${
          disabled
            ? "bg-slate-100 border-slate-200 cursor-not-allowed opacity-75"
            : isOpen
            ? "border-[#207281] ring-4 ring-[#207281]/10 shadow-sm"
            : "border-slate-200/90 hover:border-[#207281]/70 hover:bg-slate-50/50 cursor-pointer"
        }`}
      >
        {/* Left/Start side: Flag + Office Name + Country */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            <img
              src={selectedNat.flagUrl}
              alt={isAr ? selectedNat.nameAr : selectedNat.nameEn}
              className="w-10 h-7 rounded-lg object-cover border border-slate-200 shadow-2xs"
            />
            <span className="absolute -bottom-1 -left-1 px-1 py-0.2 rounded bg-slate-900 text-white font-mono text-[8px] font-bold shadow-xs">
              {selectedAgency?.countryCode || selectedNat.code}
            </span>
          </div>

          <div className="truncate">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-black text-slate-900 truncate">
                {isAr
                  ? (selectedAgency?.nameAr || "اختر المكتب الخارجي...")
                  : (selectedAgency?.nameEn || selectedAgency?.nameAr || "Select external agency...")}
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#207281]/10 text-[#207281] shrink-0">
                {isAr ? selectedNat.nameAr : selectedNat.nameEn}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-sans font-medium truncate mt-0.5">
              {isAr ? (selectedAgency?.nameEn || selectedNat.nameEn) : (selectedAgency?.nameAr || selectedNat.nameAr)}
            </div>
          </div>
        </div>

        {/* Right/End side: Default Salary Tag + Chevron */}
        <div className="flex items-center gap-3 shrink-0">
          <div className={`hidden md:flex flex-col ${isAr ? "items-end" : "items-start"}`}>
            <span className="text-[9px] text-slate-400 font-medium">
              {isAr ? "الراتب الافتراضي" : "Default Salary"}
            </span>
            <span className="text-xs font-mono font-bold text-teal-700">
              {selectedNat.defaultSalary.toLocaleString()} {isAr ? "ر.س" : "SAR"}
            </span>
          </div>

          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 ${
              isOpen
                ? "bg-[#207281] text-white rotate-180 shadow-xs"
                : "bg-slate-100 text-slate-500 hover:bg-slate-200"
            }`}
          >
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full start-0 end-0 mt-2 z-50 bg-white border border-slate-200/90 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-3 bg-gradient-to-r from-slate-50 to-slate-100/70 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Building2 className="w-4 h-4 text-[#207281]" />
              <span>{isAr ? "قائمة مكاتب الاستقدام الخارجية المعتمدة" : "Approved External Recruitment Agencies"}</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#207281]/10 text-[#207281]">
              {isAr ? `${agencies.length} مكاتب` : `${agencies.length} agencies`}
            </span>
          </div>

          {/* List Options */}
          <div className="p-2 max-h-80 overflow-y-auto space-y-1">
            {agencies.map((agency) => {
              const nat = getNationalityForAgency(agency);
              const isSelected = agency.id === selectedAgencyId;

              return (
                <div
                  key={agency.id}
                  onClick={() => {
                    onSelectAgency(agency.id);
                    setIsOpen(false);
                  }}
                  className={`p-3 rounded-xl cursor-pointer transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-[#207281]/10 border border-[#207281]/40 text-[#0a2c3d]"
                      : "hover:bg-slate-50/90 text-slate-800 border border-transparent"
                  }`}
                >
                  {/* Agency Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={nat.flagUrl}
                      alt={isAr ? nat.nameAr : nat.nameEn}
                      className="w-9 h-6.5 rounded-md object-cover border border-slate-200 shadow-2xs shrink-0"
                    />
                    <div className="truncate">
                      <div className="text-xs sm:text-sm font-black text-slate-900 truncate flex items-center gap-2">
                        <span>{isAr ? agency.nameAr : (agency.nameEn || agency.nameAr)}</span>
                        {isSelected && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#207281] text-white">
                            {isAr ? "المكتب المختار" : "Selected"}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-sans flex items-center gap-1.5 mt-0.5">
                        <span className="truncate">{agency.nameEn || nat.nameEn}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-bold text-slate-700 shrink-0">
                          {isAr ? nat.nameAr : nat.nameEn} ({agency.countryCode})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing + Checkmark */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className={`hidden sm:block ${isAr ? "text-left" : "text-right"}`}>
                      <div className="text-[9px] text-slate-400 font-medium">
                        {isAr ? "الراتب الافتراضي" : "Default Salary"}
                      </div>
                      <div className="text-xs font-mono font-bold text-teal-700">
                        {nat.defaultSalary.toLocaleString()} {isAr ? "ر.س" : "SAR"}
                      </div>
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition ${
                        isSelected
                          ? "bg-[#207281] text-white shadow-xs"
                          : "border-2 border-slate-200 text-transparent"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
