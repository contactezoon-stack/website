"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  FileCheck2,
  CheckCircle2,
  MessageCircle,
  Loader2,
  User,
  Phone,
  CreditCard,
  MapPin,
  AlertCircle,
  Lock,
  ChevronDown,
  Search,
  Check,
  X,
  ShieldCheck,
  Sparkles,
  BadgeCheck,
  Copy,
  ExternalLink,
  Calendar,
  Clock,
  Plane,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import Image from "next/image";
import { HijriDatePicker } from "@/components/ui/hijri-date-picker";
import { WorkerCV } from "@/types/worker";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { submitPublicBookingAction } from "@/lib/actions/bookings";
import { saudiMobile } from "@/lib/saned/map";
import { publicBookingSchema } from "@/lib/validations/booking";
import { getDynamicAirportOptionsAction } from "@/lib/actions/airports";
import type { AirportDropdownOption } from "@/types/airport";
import { trackLeadConversion, trackContactWhatsApp } from "@/lib/tracking/pixel-events";
import { useFocusTrap } from "@/lib/hooks/use-focus-trap";

// Comprehensive Saudi regions & major cities
const SAUDI_CITIES_REGIONS = [
  {
    regionAr: "منطقة القصيم",
    regionEn: "Al-Qassim",
    cities: [
      { ar: "عنيزة", en: "Unaizah" },
      { ar: "بريدة", en: "Buraidah" },
      { ar: "الرس", en: "Ar Rass" },
      { ar: "البكيرية", en: "Al Bukayriyah" },
      { ar: "المذنب", en: "Al Mithnab" },
      { ar: "البدائع", en: "Al Badayea" },
      { ar: "رياض الخبراء", en: "Riyadh Al Khabra" },
      { ar: "عيون الجواء", en: "Uyun Al Jiwa" },
    ],
  },
  {
    regionAr: "منطقة الرياض",
    regionEn: "Riyadh Region",
    cities: [
      { ar: "الرياض", en: "Riyadh" },
      { ar: "الخرج", en: "Al Kharj" },
      { ar: "المجمعة", en: "Al Majma'ah" },
      { ar: "الزلفي", en: "Al Zulfi" },
      { ar: "الدوادمي", en: "Al Duwadimi" },
      { ar: "شقراء", en: "Shaqra" },
      { ar: "وادي الدواسر", en: "Wadi Ad-Dawasir" },
      { ar: "عفيف", en: "Afif" },
      { ar: "القويعية", en: "Al Quway'iyah" },
      { ar: "حوطة بني تميم", en: "Hawtat Bani Tamim" },
    ],
  },
  {
    regionAr: "منطقة مكة المكرمة",
    regionEn: "Makkah Region",
    cities: [
      { ar: "جدة", en: "Jeddah" },
      { ar: "مكة المكرمة", en: "Makkah" },
      { ar: "الطائف", en: "Taif" },
      { ar: "رابغ", en: "Rabigh" },
      { ar: "القنفذة", en: "Al Qunfudhah" },
      { ar: "الليث", en: "Al Lith" },
      { ar: "خليص", en: "Khulais" },
    ],
  },
  {
    regionAr: "المنطقة الشرقية",
    regionEn: "Eastern Province",
    cities: [
      { ar: "الدمام", en: "Dammam" },
      { ar: "الخبر", en: "Al Khobar" },
      { ar: "الأحساء (الهفوف)", en: "Al Ahsa" },
      { ar: "الجبيل", en: "Jubail" },
      { ar: "القطيف", en: "Qatif" },
      { ar: "حفر الباطن", en: "Hafar Al Batin" },
      { ar: "الظهران", en: "Dhahran" },
      { ar: "الخفجي", en: "Khafji" },
      { ar: "رأس تنورة", en: "Ras Tanura" },
      { ar: "النعيرية", en: "Nariyah" },
    ],
  },
  {
    regionAr: "منطقة المدينة المنورة",
    regionEn: "Madinah Region",
    cities: [
      { ar: "المدينة المنورة", en: "Madinah" },
      { ar: "ينبع", en: "Yanbu" },
      { ar: "العلا", en: "AlUla" },
      { ar: "بدر", en: "Badr" },
      { ar: "خيبر", en: "Khaybar" },
      { ar: "المهد", en: "Mahd adh Dhahab" },
    ],
  },
  {
    regionAr: "المنطقة الجنوبية",
    regionEn: "Southern Region",
    cities: [
      { ar: "أبها", en: "Abha" },
      { ar: "خميس مشيط", en: "Khamis Mushait" },
      { ar: "جازان", en: "Jazan" },
      { ar: "نجران", en: "Najran" },
      { ar: "الباحة", en: "Al Baha" },
      { ar: "بيشة", en: "Bisha" },
      { ar: "صبيا", en: "Sabya" },
      { ar: "محايل عسير", en: "Muhayil Asir" },
      { ar: "أبو عريش", en: "Abu Arish" },
      { ar: "صامطة", en: "Samtah" },
      { ar: "شرورة", en: "Sharurah" },
      { ar: "بلجرشي", en: "Baljurashi" },
    ],
  },
  {
    regionAr: "المنطقة الشمالية",
    regionEn: "Northern Region",
    cities: [
      { ar: "تبوك", en: "Tabuk" },
      { ar: "حائل", en: "Hail" },
      { ar: "عرعر", en: "Arar" },
      { ar: "سكاكا (الجوف)", en: "Sakaka" },
      { ar: "القريات", en: "Gurayat" },
      { ar: "رفحاء", en: "Rafha" },
      { ar: "طريف", en: "Turaif" },
      { ar: "الوجه", en: "Al Wajh" },
      { ar: "ضباء", en: "Duba" },
      { ar: "بقعاء", en: "Baq'aa" },
    ],
  },
];

interface SearchableCitySelectProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  isAr: boolean;
}

const SearchableCitySelect = React.memo(function SearchableCitySelect({
  value,
  onChange,
  disabled,
  isAr,
}: SearchableCitySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
    const resetTimer = setTimeout(() => setSearch(""), 0);
    return () => clearTimeout(resetTimer);
  }, [isOpen]);

  const filteredRegions = React.useMemo(() => {
    if (!isOpen) return [];
    const query = search.trim().toLowerCase();
    if (!query) return SAUDI_CITIES_REGIONS;
    return SAUDI_CITIES_REGIONS.map((region) => {
      const matchingCities = region.cities.filter((city) => {
        return (
          city.ar.toLowerCase().includes(query) ||
          city.en.toLowerCase().includes(query) ||
          region.regionAr.toLowerCase().includes(query) ||
          region.regionEn.toLowerCase().includes(query)
        );
      });
      return {
        ...region,
        cities: matchingCities,
      };
    }).filter((region) => region.cities.length > 0);
  }, [isOpen, search]);

  const popularCities = ["عنيزة", "بريدة", "الرياض", "جدة", "الدمام"];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white border rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer shadow-2xs ${
          isOpen
            ? "border-[#207281] bg-white ring-3 ring-[#207281]/15 shadow-sm"
            : value
            ? "border-[#207281]/40 bg-white"
            : "border-slate-200 hover:border-[#207281]/40"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <div className="flex items-center gap-2 truncate">
          <MapPin
            className={`w-3.5 h-3.5 shrink-0 transition-colors ${
              value ? "text-[#207281]" : "text-slate-400"
            }`}
          />
          {value ? (
            <span className="font-bold text-slate-800">{value}</span>
          ) : (
            <span className="text-slate-400 font-medium">
              {isAr ? "اختر مدينة الوصول..." : "Select destination city..."}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
              title={isAr ? "مسح" : "Clear"}
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#207281]" : ""
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-[120] mt-1.5 start-0 end-0 bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Search bar inside dropdown */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/90">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث باسم المدينة (عنيزة، الرياض، جدة...)"
                    : "Search city name..."
                }
                className="w-full ps-8 pe-7 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/15 shadow-inner"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Popular Pills (only when not searching) */}
          {!search && (
            <div className="px-3 py-2 bg-slate-50/60 border-b border-slate-100 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-slate-400 font-bold shrink-0">
                {isAr ? "الأكثر طلباً:" : "Popular:"}
              </span>
              {popularCities.map((pop) => (
                <button
                  key={pop}
                  type="button"
                  onClick={() => {
                    onChange(pop);
                    setIsOpen(false);
                  }}
                  className={`text-[10px] px-2.5 py-0.5 rounded-lg transition-all cursor-pointer ${
                    value === pop
                      ? "bg-[#207281] text-white font-bold shadow-2xs"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-[#eaf4f6] hover:text-[#207281] hover:border-[#207281]/30"
                  }`}
                >
                  {pop}
                </button>
              ))}
            </div>
          )}

          {/* Cities List */}
          <div className="max-h-56 overflow-y-auto p-2 divide-y divide-slate-100 text-xs">
            {filteredRegions.length > 0 ? (
              filteredRegions.map((region) => (
                <div key={region.regionAr} className="py-2 first:pt-0 last:pb-0">
                  <div className="text-[10px] font-black text-slate-400 px-2 py-1 sticky top-0 bg-white/95 backdrop-blur-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#207281]/40" />
                    <span>{isAr ? region.regionAr : region.regionEn}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {region.cities.map((city) => {
                      const isSelected = value === city.ar;
                      return (
                        <button
                          type="button"
                          key={city.ar}
                          onClick={() => {
                            onChange(city.ar);
                            setIsOpen(false);
                          }}
                          className={`px-2.5 py-1.5 rounded-xl text-xs text-start flex items-center justify-between transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#eaf4f6] text-[#207281] font-black shadow-2xs"
                              : "hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-medium"
                          }`}
                        >
                          <span className="truncate">{isAr ? city.ar : city.en}</span>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-[#207281] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center">
                <p className="text-xs text-slate-500 mb-2">
                  {isAr
                    ? `لا توجد نتائج مطابقة لـ "${search}"`
                    : `No results matching "${search}"`}
                </p>
                {search.trim().length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(search.trim());
                      setIsOpen(false);
                    }}
                    className="px-3.5 py-1.5 bg-[#207281] hover:bg-[#185864] text-white rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                  >
                    {isAr
                      ? `استخدام "${search.trim()}" كمدينة`
                      : `Use "${search.trim()}"`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

interface SearchableAirportSelectProps {
  options: AirportDropdownOption[];
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  isAr: boolean;
}

const SearchableAirportSelect = React.memo(function SearchableAirportSelect({
  options,
  value,
  onChange,
  disabled,
  isAr,
}: SearchableAirportSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedAirport = options.find((o) => o.iataCode === value) || null;

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
    const resetTimer = setTimeout(() => setSearch(""), 0);
    return () => clearTimeout(resetTimer);
  }, [isOpen]);

  const filteredOptions = React.useMemo(() => {
    if (!isOpen) return [];
    const query = search.trim().toLowerCase();
    if (!query) return options;
    return options.filter((opt) => {
      return (
        opt.iataCode.toLowerCase().includes(query) ||
        opt.label.toLowerCase().includes(query) ||
        opt.cityNameAr.toLowerCase().includes(query) ||
        opt.value.toLowerCase().includes(query)
      );
    });
  }, [isOpen, search, options]);

  // Major arrival hubs for instant selection
  const popularHubs = ["ELQ", "RUH", "JED", "DMM", "MED"];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-2.5 sm:px-3 py-2 bg-slate-50 hover:bg-white border rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer shadow-2xs ${
          isOpen
            ? "border-[#207281] bg-white ring-3 ring-[#207281]/15 shadow-sm"
            : selectedAirport
            ? "border-[#207281]/40 bg-white"
            : "border-slate-200 hover:border-[#207281]/40"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
          {selectedAirport ? (
            <>
              <span className="font-mono font-bold text-[10px] bg-[#207281]/10 text-[#0f434d] px-1.5 py-0.5 rounded border border-[#207281]/25 shrink-0">
                {selectedAirport.iataCode}
              </span>
              <span className="font-bold text-slate-800 text-xs truncate">
                {selectedAirport.cityNameAr ? selectedAirport.cityNameAr.split("/")[0].trim() : selectedAirport.iataCode}
              </span>
            </>
          ) : (
            <>
              <Plane className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="text-slate-400 font-medium truncate">
                {isAr ? "— اختر مطار الوصول (اختياري) —" : "— Select arrival airport (optional) —"}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ps-1.5">
          {selectedAirport && (
            <>
              {selectedAirport.additionalPrice > 0 ? (
                <span className="font-mono text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200 shrink-0">
                  +{selectedAirport.additionalPrice.toLocaleString()} ر.س
                </span>
              ) : (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200 shrink-0">
                  مشمول
                </span>
              )}
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title={isAr ? "إلغاء الاختيار" : "Clear selection"}
              >
                <X className="w-3 h-3" />
              </span>
            </>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#207281]" : ""
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-[120] mt-1.5 start-0 end-0 bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Search bar inside dropdown */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/90">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث باسم المطار أو المدينة أو الرمز (القصيم، ELQ، الرياض...)"
                    : "Search airport by city, name or code..."
                }
                className="w-full ps-8 pe-7 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/15 shadow-inner"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Popular Airports Bar (only when not actively searching) */}
          {!search && (
            <div className="px-3 py-2 bg-slate-50/60 border-b border-slate-100 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-slate-400 font-bold shrink-0">
                {isAr ? "الأكثر طلباً:" : "Popular:"}
              </span>
              {options
                .filter((opt) => popularHubs.includes(opt.iataCode))
                .sort((a, b) => popularHubs.indexOf(a.iataCode) - popularHubs.indexOf(b.iataCode))
                .map((pop) => (
                  <button
                    key={pop.iataCode}
                    type="button"
                    onClick={() => {
                      onChange(pop.iataCode);
                      setIsOpen(false);
                    }}
                    className={`text-[10px] px-2.5 py-0.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      value === pop.iataCode
                        ? "bg-[#207281] text-white font-bold shadow-2xs"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-[#eaf4f6] hover:text-[#207281] hover:border-[#207281]/30"
                    }`}
                  >
                    <span>{pop.cityNameAr || pop.iataCode}</span>
                    {pop.additionalPrice > 0 ? (
                      <span className={`text-[9px] ${value === pop.iataCode ? "text-amber-200" : "text-amber-600 font-bold"}`}>
                        (+{pop.additionalPrice})
                      </span>
                    ) : null}
                  </button>
                ))}
            </div>
          )}

          {/* Airports List */}
          <div className="max-h-48 sm:max-h-52 overflow-y-auto p-1.5 divide-y divide-slate-100 text-xs">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = value === opt.iataCode;
                return (
                  <button
                    key={opt.iataCode}
                    type="button"
                    onClick={() => {
                      onChange(opt.iataCode);
                      setIsOpen(false);
                    }}
                    className={`w-full text-start p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? "bg-[#207281]/10 text-[#0f434d] font-bold"
                        : "hover:bg-slate-50 text-slate-700 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                        isSelected 
                          ? "bg-[#207281] text-white border-[#207281]" 
                          : "bg-slate-100 text-slate-700 border-slate-200"
                      }`}>
                        {opt.iataCode}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate">
                          {opt.label.replace(/\s\(\+\d+.*?\)$/, "")}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {opt.cityNameAr ? `محطة الوصول: ${opt.cityNameAr}` : opt.value}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {opt.additionalPrice > 0 ? (
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          +{opt.additionalPrice.toLocaleString()} ر.س
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                          مشمول (0 ر.س)
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#207281] shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-slate-500">
                {isAr ? `لا توجد مطارات مطابقة لـ "${search}"` : `No airports matching "${search}"`}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

interface BookingModalProps {
  worker: WorkerCV;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (trackingCode: string) => void;
}

export function BookingModal({
  worker,
  isOpen,
  onClose,
  onSuccess,
}: BookingModalProps) {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();
  const isAr = locale === "ar";

  // Form states
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [clientIdNumber, setClientIdNumber] = useState("");
  const [hijriBirthDate, setHijriBirthDate] = useState("");
  const [visaNumber, setVisaNumber] = useState("");
  const [clientCity, setClientCity] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [airportOptions, setAirportOptions] = useState<AirportDropdownOption[]>([]);
  const [selectedAirportCode, setSelectedAirportCode] = useState("");

  // Fetch dynamic active airports
  useEffect(() => {
    if (isOpen) {
      getDynamicAirportOptionsAction()
        .then((opts) => setAirportOptions(opts.filter((o) => Boolean(o.value))))
        .catch(console.error);
    }
  }, [isOpen]);

  const selectedAirport = airportOptions.find((a) => a.iataCode === selectedAirportCode) || null;
  const airportAdditionalFee = selectedAirport?.additionalPrice || 0;
  const totalRecruitmentPrice = worker.recruitmentPrice + airportAdditionalFee;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const isReserved = worker.status === "reserved";
  const isContracted = worker.status === "contracted";
  const isUnavailable = isReserved || isContracted;
  // The booking goes to Saned: a Saudi mobile and the customer's consent are needed, the ID and birth date aren't.
  const viaSaned = Boolean(worker.saned);
  const hasPrice = worker.recruitmentPrice > 0;

  // Trap focus inside dialog, restore trigger focus on close, support Escape & scroll lock
  useFocusTrap({
    isOpen,
    containerRef: modalRef,
    onClose,
    lockScroll: true,
  });

  if (!isOpen) return null;

  const toAsciiDigits = (input: string) =>
    input
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/\D/g, "");

  // Strict digit and format handlers
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = toAsciiDigits(e.target.value);
    if (val.length <= 15) {
      setClientPhone(val);
      if (fieldErrors.clientPhone) {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.clientPhone;
          return next;
        });
      }
    }
  };

  const handleSecondaryPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = toAsciiDigits(e.target.value);
    if (val.length <= 15) {
      setSecondaryPhone(val);
      if (fieldErrors.secondaryPhone) {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.secondaryPhone;
          return next;
        });
      }
    }
  };

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = toAsciiDigits(e.target.value);
    if (val.length <= 10) {
      setClientIdNumber(val);
      if (fieldErrors.clientIdNumber) {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.clientIdNumber;
          return next;
        });
      }
    }
  };

  const handleVisaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = toAsciiDigits(e.target.value);
    if (val.length <= 10) {
      setVisaNumber(val);
      if (fieldErrors.visaNumber) {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.visaNumber;
          return next;
        });
      }
    }
  };

  const handleHijriChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHijriBirthDate(e.target.value);
    if (fieldErrors.hijriBirthDate) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.hijriBirthDate;
        return next;
      });
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setClientName(e.target.value);
    if (fieldErrors.clientName) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.clientName;
        return next;
      });
    }
  };

  // Toggle quick tag in notes
  const toggleQuickTag = (tag: string) => {
    if (isUnavailable) return;
    setNotes((prev) => {
      const parts = prev
        .split("،")
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.includes(tag)) {
        return parts.filter((p) => p !== tag).join("، ");
      } else {
        return parts.length > 0 ? `${parts.join("، ")}، ${tag}` : tag;
      }
    });
  };

  // Copy tracking code helper
  const handleCopyCode = () => {
    if (!trackingCode) return;
    navigator.clipboard.writeText(trackingCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isUnavailable) {
      setError(
        isAr
          ? "عذراً، هذه العاملة محجوزة مؤقتاً أو تم التعاقد معها ولا يمكن حجزها الآن."
          : "Sorry, this worker is temporarily reserved or contracted.",
      );
      return;
    }

    const finalNotesParts: string[] = [];
    if (selectedAirport) {
      finalNotesParts.push(
        `مطار الوصول المفضل: ${selectedAirport.value}${
          airportAdditionalFee > 0
            ? ` (رسوم المطار: ${airportAdditionalFee} ر.س${hasPrice ? ` - الإجمالي: ${totalRecruitmentPrice} ر.س` : ""})`
            : " (بدون رسوم إضافية)"
        }`
      );
    }
    if (notes?.trim()) {
      finalNotesParts.push(notes.trim());
    }
    const finalNotes = finalNotesParts.join(" | ");

    // Zod Validation
    const validationResult = publicBookingSchema.safeParse({
      clientName,
      clientPhone,
      secondaryPhone: secondaryPhone || undefined,
      clientIdNumber: clientIdNumber || undefined,
      hijriBirthDate: hijriBirthDate || undefined,
      visaNumber: visaNumber || undefined,
      clientCity: clientCity || undefined,
      workerCvId: worker.id,
      notes: finalNotes || undefined,
    });

    if (!validationResult.success) {
      const errorsMap: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        if (field && !errorsMap[field]) {
          errorsMap[field] = issue.message;
        }
      });
      setFieldErrors(errorsMap);
      setError(
        validationResult.error.issues[0]?.message ||
          (isAr ? "يرجى تصحيح الحقول المحددة باللون الأحمر" : "Please correct highlighted fields"),
      );
      return;
    }

    if (viaSaned && !saudiMobile(validationResult.data.clientPhone)) {
      const message = isAr ? "رقم الجوال 10 أرقام يبدأ بـ 05" : "Saudi mobile: 10 digits starting with 05";
      setFieldErrors({ clientPhone: message });
      setError(message);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const res = await submitPublicBookingAction({
        clientName: validationResult.data.clientName,
        clientPhone: validationResult.data.clientPhone,
        secondaryPhone: validationResult.data.secondaryPhone,
        clientIdNumber: validationResult.data.clientIdNumber,
        hijriBirthDate: validationResult.data.hijriBirthDate,
        visaNumber: validationResult.data.visaNumber,
        clientCity: validationResult.data.clientCity,
        workerCvId: worker.id,
        notes: finalNotes || undefined,
        consent: viaSaned ? consent : undefined,
      });

      if (res.success) {
        const code = res.trackingCode || "";
        setTrackingCode(code);
        setIsSubmitted(true);
        if (onSuccess) onSuccess(code);

        // Track lead conversion across active pixels
        trackLeadConversion({
          name: validationResult.data.clientName,
          phone: validationResult.data.clientPhone,
          nationality: worker.nationalityAr || worker.nationalityEn,
          profession: worker.professionAr || worker.professionEn,
          source: "cv_booking_modal",
        });
      } else {
        setError(
          res.error ||
            (isAr ? "تعذر إتمام طلب الحجز، يرجى المحاولة لاحقاً" : "Failed to submit booking"),
        );
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : (isAr ? "حدث خطأ غير متوقع أثناء إرسال الحجز" : "An error occurred"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const visaText = visaNumber ? `، ورقم التأشيرة (${visaNumber})` : "";
  const cityText = clientCity ? `، مدينة الوصول: (${clientCity})` : "";
  const whatsappMsg = `السلام عليكم مكتب كفاءة للإستقدام،\nقمت بطلب حجز العاملة (${worker.fullNameAr || worker.fullNameEn}) بالكود [${worker.referenceCode}] برقم الطلب [${trackingCode}].\nاسم العميل: (${clientName})${visaText}${cityText}.\nأرجو تأكيد الحجز وإرسال العقد عبر منصة مساند الرسمية.`;
  const whatsappUrl = getWhatsAppUrl(whatsappMsg);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-[#061822]/85 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="bg-white rounded-3xl max-w-xl w-full my-auto max-h-[92vh] overflow-y-auto shadow-2xl shadow-[#0a2c3d]/25 border border-slate-100 relative animate-in fade-in zoom-in-95 duration-150 scrollbar-thin flex flex-col transform-gpu will-change-transform focus:outline-none"
        dir={direction}
      >
        {/* Brand Accent Strip */}
        <div className="h-2 w-full bg-gradient-to-r from-[#207281] via-[#288596] to-[#0a2c3d] shrink-0 rounded-t-3xl" />

        {/* Modal Inner Container */}
        <div className="p-5 sm:p-6 flex-1 flex flex-col">
          {/* Header Row: Badges & Floating Close Button */}
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#207281] text-xs font-black border border-[#207281]/25 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#207281]" />
                <span>
                  {isAr ? "حجز إلكتروني فوري ومؤكد" : "Instant Verified Booking"}
                </span>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 bg-slate-100/80 px-2.5 py-1 rounded-full border border-slate-200/60">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>{isAr ? "معتمد عبر منصة مساند" : "Musaned Certified"}</span>
              </div>
            </div>

            {/* Circular Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="min-w-[44px] min-h-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center text-sm font-bold transition-all cursor-pointer hover:rotate-90 shadow-2xs shrink-0"
              title={isAr ? "إغلاق" : "Close"}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!isSubmitted ? (
            <>
              {/* Modal Title & Subtitle */}
              <div className="mb-4">
                <h3
                  id="booking-modal-title"
                  className="text-xl sm:text-2xl font-black text-[#0a2c3d] tracking-tight"
                >
                  {isAr
                    ? `حجز السيرة: ${worker.fullNameAr || worker.fullNameEn}`
                    : `Reserve: ${worker.fullNameEn}`}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isAr
                    ? "أكمل البيانات لتجميد السيرة باسمك وتجهيز مسودة العقد الرسمي عبر منصة مساند"
                    : "Complete the details to put the candidate on 24h hold and prepare your Musaned contract"}
                </p>

                {/* Candidate Showcase Card */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#082a38] via-[#0d3b4d] to-[#1a5f70] p-3.5 sm:p-4 text-white shadow-lg shadow-[#0a2c3d]/20 mt-3 border border-[#207281]/40">
                  {/* Subtle ambient background glow */}
                  <div className="absolute -top-12 -end-12 w-32 h-32 rounded-full bg-[#207281]/25 blur-2xl pointer-events-none" />
                  
                  <div className="relative z-10 flex items-center gap-3.5">
                    {/* Worker Photo with Verified Rim & Live Status */}
                    <div className="relative w-15 h-15 sm:w-16 sm:h-16 rounded-2xl overflow-hidden ring-2 ring-teal-400/50 shadow-md shrink-0 bg-slate-800">
                      <Image
                        src={worker.personalPhotoUrl}
                        alt={worker.fullNameAr || worker.fullNameEn}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <span
                        className="absolute bottom-1 end-1 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#082a38] shadow-xs animate-pulse"
                        title={isAr ? "متاحة للحجز الآن" : "Available"}
                      />
                    </div>

                    {/* Candidate Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-teal-400/20 text-teal-300 border border-teal-400/40">
                          [{worker.referenceCode}]
                        </span>
                        <span className="text-xs text-white/90 font-bold truncate">
                          {worker.nationalityAr} • {worker.professionAr}
                        </span>
                      </div>
                      {worker.monthlySalary > 0 && (
                      <div className="text-[11px] text-white/80 flex items-center gap-2">
                        <span>
                          {isAr ? "الراتب الشهري:" : "Monthly Salary:"}{" "}
                          <strong className="font-black text-white font-mono">
                            {worker.monthlySalary} ر.س
                          </strong>
                        </span>
                      </div>
                      )}
                    </div>

                    {/* Total Recruitment Price Box */}
                    <div className="text-end shrink-0 ps-3 border-s border-white/20 bg-white/5 p-2 rounded-xl backdrop-blur-2xs">
                      <div className="text-[10px] text-white/70 font-medium">
                        {isAr ? "تكلفة الاستقدام الإجمالية" : "Total Recruitment Fee"}
                      </div>
                      <div className="text-base sm:text-lg font-black text-teal-300 font-mono leading-tight">
                        {hasPrice ? (
                          <>
                            {totalRecruitmentPrice.toLocaleString()}{" "}
                            <span className="text-[10px] font-sans font-bold">ر.س</span>
                          </>
                        ) : (
                          <span className="text-xs font-sans">{isAr ? "تواصل معنا" : "Contact us"}</span>
                        )}
                      </div>
                      {!hasPrice ? null : airportAdditionalFee > 0 ? (
                        <div className="text-[9px] text-teal-300 font-semibold mt-0.5">
                          {worker.recruitmentPrice.toLocaleString()} + {airportAdditionalFee.toLocaleString()} (مطار {selectedAirport?.cityNameAr})
                        </div>
                      ) : (
                        <div className="text-[9px] text-emerald-300 font-bold mt-0.5 flex items-center justify-end gap-1">
                          <Check className="w-2.5 h-2.5" />
                          <span>{isAr ? "شامل مساند والضريبة" : "Musaned Included"}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Warning if Reserved or Contracted */}
              {isReserved && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-2xl font-bold mb-4 flex items-start gap-2.5 shadow-2xs">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-black text-amber-950">
                      {isAr ? "العاملة محجوزة مؤقتاً لعميل آخر" : "Worker Temporarily Reserved"}
                    </div>
                    <div className="text-[11px] font-normal text-amber-800 mt-0.5 leading-relaxed">
                      {isAr
                        ? "هذه السيرة محجوزة حالياً لمدة 24 ساعة لتوثيق العقد عبر مساند. لا يمكن تسجيل حجز مكرر عليها. بإمكانك الاستفسار عبر واتساب أو تصفح باقي السير المتاحة."
                        : "This candidate is currently on a 24-hour hold for another client. Please check other available candidates or inquire via WhatsApp."}
                    </div>
                  </div>
                </div>
              )}

              {isContracted && (
                <div className="p-3.5 bg-slate-100 border border-slate-200 text-slate-700 text-xs rounded-2xl font-bold mb-4 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-black text-slate-900">
                      {isAr ? "تم التعاقد مع العاملة" : "Worker Already Contracted"}
                    </div>
                    <div className="text-[11px] font-normal text-slate-600 mt-0.5 leading-relaxed">
                      {isAr
                        ? "تم توثيق عقد مساند لهذه السيرة رسمياً، يرجى تصفح باقي السير المتاحة."
                        : "Musaned contract has already been issued for this worker."}
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message Alert */}
              {error && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl font-bold mb-4 flex items-center gap-2.5 animate-in shake">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              {/* Main Booking Form */}
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* SECTION 1: PRIMARY REQUIRED CONTACT INFO */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#207281]/10 text-[#207281] flex items-center justify-center">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-black text-slate-900 text-xs">
                        {isAr ? "بيانات التواصل الأساسية" : "Primary Contact Info"}
                      </span>
                    </div>
                    <span className="text-[10px] text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                      {isAr ? "مطلوبة لتأكيد الحجز *" : "Required *"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Client Full Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isAr ? "الاسم الكامل للعميل" : "Client Full Name"}{" "}
                        <span className="text-red-500 font-black">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          disabled={isUnavailable}
                          value={clientName}
                          onChange={handleNameChange}
                          placeholder={
                            isAr
                              ? "مثال: د. نورة السبيعي أو سلطان بن فهد المطيري"
                              : "e.g. Sultan Al-Mutairi"
                          }
                          className={`w-full px-3.5 py-2.5 bg-slate-50/70 border rounded-xl font-medium focus:outline-hidden focus:bg-white focus:ring-3 focus:ring-[#207281]/15 transition-all text-xs ${
                            fieldErrors.clientName
                              ? "border-red-400 bg-red-50/20"
                              : "border-slate-200 focus:border-[#207281]"
                          }`}
                        />
                      </div>
                      {fieldErrors.clientName && (
                        <p className="text-[10px] font-bold text-red-600 mt-1">
                          {fieldErrors.clientName}
                        </p>
                      )}
                    </div>

                    {/* Primary Mobile */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-slate-700">
                          {isAr ? "الجوال الأساسي" : "Primary Mobile"}{" "}
                          <span className="text-red-500 font-black">*</span>
                        </label>
                        <span
                          className={`text-[10px] font-mono font-bold ${
                            clientPhone.length === 10 && clientPhone.startsWith("05")
                              ? "text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded"
                              : "text-slate-400"
                          }`}
                        >
                          {clientPhone.length}/15
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={15}
                          required
                          disabled={isUnavailable}
                          value={clientPhone}
                          onChange={handlePhoneChange}
                          placeholder={viaSaned ? "05XXXXXXXX" : "05XXXXXXXX أو رقم دولي"}
                          dir="ltr"
                          className={`w-full px-3.5 py-2.5 bg-slate-50/70 border rounded-xl font-mono font-bold focus:outline-hidden focus:bg-white focus:ring-3 focus:ring-[#207281]/15 transition-all text-xs ${
                            fieldErrors.clientPhone
                              ? "border-red-400 bg-red-50/20"
                              : "border-slate-200 focus:border-[#207281]"
                          }`}
                        />
                      </div>
                      {fieldErrors.clientPhone ? (
                        <p className="text-[10px] text-red-600 font-bold mt-1">
                          {fieldErrors.clientPhone}
                        </p>
                      ) : (
                        <p className="text-[9px] text-slate-400 mt-1">
                          {isAr ? "سيتواصل معك المستشار عبر هذا الرقم" : "Our advisor will reach you via this number"}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Secondary Phone (Optional) */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>
                          {isAr ? "جوال إضافي للمتابعة أو الواتساب" : "Secondary Mobile (Optional)"}
                        </span>
                      </label>
                      <span className="text-[10px] text-slate-400 font-sans">
                        {isAr ? "اختياري" : "Optional"}
                      </span>
                    </div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={15}
                      disabled={isUnavailable}
                      value={secondaryPhone}
                      onChange={handleSecondaryPhoneChange}
                      placeholder="05XXXXXXXX أو رقم دولي"
                      dir="ltr"
                      className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl font-mono font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white focus:ring-3 focus:ring-[#207281]/15 transition-all text-xs"
                    />
                  </div>
                </div>

                {/* SECTION 2: OPTIONAL MUSANED FAST-PROCESSING CARD */}
                <div className="p-4 rounded-2xl bg-gradient-to-b from-[#f8fafb] to-white border border-slate-200/90 shadow-2xs space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#207281]/15 text-[#207281] flex items-center justify-center">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="font-black text-slate-900 text-xs">
                          {isAr ? "بيانات منصة مساند لتسريع توثيق العقد" : "Musaned Fast Verification"}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {isAr ? "إذا كانت التأشيرة جاهزة، أدخلها لربط العقد فوراً" : "Enter if you already have an issued visa"}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-200/70 text-slate-600">
                      {isAr ? "اختيارية • يمكن إكمالها لاحقاً" : "Optional"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {/* Visa Number */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700 truncate">
                          {isAr ? "رقم التأشيرة (10 أرقام)" : "Visa Number"}
                        </label>
                        <span className="text-[9px] text-slate-400 font-sans">
                          {visaNumber.length > 0 ? (
                            <span
                              className={`font-mono font-bold ${
                                visaNumber.length === 10 && visaNumber.startsWith("19")
                                  ? "text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded"
                                  : "text-slate-400"
                              }`}
                            >
                              {visaNumber.length}/10
                            </span>
                          ) : (
                            isAr ? "اختياري" : "Optional"
                          )}
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={10}
                        disabled={isUnavailable}
                        value={visaNumber}
                        onChange={handleVisaChange}
                        placeholder="19XXXXXXXX"
                        dir="ltr"
                        className={`w-full px-3.5 py-2.5 bg-white border rounded-xl font-mono font-bold focus:outline-hidden focus:ring-3 focus:ring-[#207281]/15 transition-all text-xs ${
                          fieldErrors.visaNumber
                            ? "border-red-400 bg-red-50/20"
                            : "border-slate-200 focus:border-[#207281]"
                        }`}
                      />
                      {fieldErrors.visaNumber ? (
                        <p className="text-[10px] text-red-600 font-bold mt-1 leading-tight">
                          {fieldErrors.visaNumber}
                        </p>
                      ) : visaNumber.length > 0 && !visaNumber.startsWith("19") ? (
                        <p className="text-[10px] text-amber-600 font-bold mt-1 leading-tight">
                          {isAr ? "⚠️ رقم التأشيرة يبدأ بـ 19 (10 أرقام)" : "Must start with 19 (10 digits)"}
                        </p>
                      ) : (
                        <p className="text-[9px] text-slate-400 font-medium mt-1">
                          {isAr ? "10 أرقام تبدأ بـ 19 صادرة من مساند" : "10 digits starting with 19"}
                        </p>
                      )}
                    </div>

                    {/* Destination City */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700">
                          {isAr ? "مدينة الوصول بالمملكة" : "Destination City"}
                        </label>
                        <span className="text-[9px] text-slate-400 font-sans">
                          {isAr ? "اختياري" : "Optional"}
                        </span>
                      </div>
                      <SearchableCitySelect
                        value={clientCity}
                        onChange={setClientCity}
                        disabled={isUnavailable}
                        isAr={isAr}
                      />
                      <p className="text-[9px] text-slate-400 font-medium mt-1">
                        {isAr ? "لتحديد عنوان التوصيل بعد الوصول" : "For delivery address routing"}
                      </p>
                    </div>

                    {/* Preferred Arrival Airport (محطة الاستقبال ومطار الوصول) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700 flex items-center gap-1">
                          <span>{isAr ? "مطار الوصول المفضل (محطة الاستقبال)" : "Preferred Arrival Airport"}</span>
                        </label>
                        <span className="text-[9px] text-slate-400 font-sans">
                          {isAr ? "اختياري" : "Optional"}
                        </span>
                      </div>
                      <SearchableAirportSelect
                        options={airportOptions}
                        value={selectedAirportCode}
                        disabled={isUnavailable}
                        isAr={isAr}
                        onChange={(code) => {
                          setSelectedAirportCode(code);
                          const match = airportOptions.find((a) => a.iataCode === code);
                          if (match && !clientCity) {
                            setClientCity(match.cityNameAr);
                          }
                        }}
                      />
                      {airportAdditionalFee > 0 ? (
                        <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg font-bold mt-1.5 flex items-center gap-1.5">
                          <span>💡</span>
                          <span>
                            {isAr
                              ? `رسوم المطار لهذا المسار: +${airportAdditionalFee.toLocaleString()} ر.س${hasPrice ? ` (المجموع الكلي: ${totalRecruitmentPrice.toLocaleString()} ر.س)` : ""}`
                              : `Airport surcharge: +${airportAdditionalFee} SAR${hasPrice ? ` (Total: ${totalRecruitmentPrice} SAR)` : ""}`}
                          </span>
                        </p>
                      ) : (
                        <p className="text-[9px] text-slate-400 font-medium mt-1">
                          {isAr ? "يتم استقبال العاملة وإنهاء الإجراءات فور هبوط الرحلة" : "Worker will be received at this airport"}
                        </p>
                      )}
                    </div>

                    {/* National ID / Iqama */}
                    {!viaSaned && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700 truncate">
                          {isAr ? "رقم الهوية / الإقامة" : "National ID / Iqama"}
                        </label>
                        <span className="text-[9px] text-slate-400 font-sans">
                          {clientIdNumber.length > 0 ? (
                            <span
                              className={`font-mono font-bold ${
                                clientIdNumber.length === 10
                                  ? "text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded"
                                  : "text-slate-400"
                              }`}
                            >
                              {clientIdNumber.length}/10
                            </span>
                          ) : (
                            isAr ? "اختياري" : "Optional"
                          )}
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={10}
                        disabled={isUnavailable}
                        value={clientIdNumber}
                        onChange={handleIdChange}
                        placeholder="1XXXXXXXXX"
                        dir="ltr"
                        className={`w-full px-3.5 py-2.5 bg-white border rounded-xl font-mono font-bold focus:outline-hidden focus:ring-3 focus:ring-[#207281]/15 transition-all text-xs ${
                          fieldErrors.clientIdNumber
                            ? "border-red-400 bg-red-50/20"
                            : "border-slate-200 focus:border-[#207281]"
                        }`}
                      />
                      {fieldErrors.clientIdNumber ? (
                        <p className="text-[10px] text-red-600 font-bold mt-1 leading-tight">
                          {fieldErrors.clientIdNumber}
                        </p>
                      ) : clientIdNumber.length > 0 && !/^[12]/.test(clientIdNumber) ? (
                        <p className="text-[10px] text-amber-600 font-bold mt-1 leading-tight">
                          {isAr ? "⚠️ يبدأ بـ 1 للمواطن أو 2 للمقيم" : "Starts with 1 or 2"}
                        </p>
                      ) : (
                        <p className="text-[9px] text-slate-400 font-medium mt-1">
                          {isAr ? "10 أرقام للتحقق من الأهلية بمساند" : "10 digits for Musaned validation"}
                        </p>
                      )}
                    </div>
                    )}

                    {/* Hijri Birth Date / Iqama Expiry */}
                    {!viaSaned && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700 truncate text-[11px] sm:text-xs">
                          {isAr ? "الميلاد هجري / انتهاء الإقامة" : "Hijri Birth / Iqama Expiry"}
                        </label>
                        <span className="text-[9px] text-slate-400 font-sans">
                          {isAr ? "اختياري" : "Optional"}
                        </span>
                      </div>
                      <HijriDatePicker
                        disabled={isUnavailable}
                        value={hijriBirthDate}
                        onChange={(val) => {
                          setHijriBirthDate(val);
                          if (fieldErrors.hijriBirthDate) {
                            setFieldErrors((prev) => {
                              const next = { ...prev };
                              delete next.hijriBirthDate;
                              return next;
                            });
                          }
                        }}
                        placeholder={
                          isAr ? "مثال: 1405/08/12هـ" : "e.g. 1405/08/12H"
                        }
                        inputClassName={`w-full px-3.5 py-2.5 rounded-xl font-medium text-xs ${
                          fieldErrors.hijriBirthDate
                            ? "border-red-400 bg-red-50/20"
                            : "border-slate-200 focus:border-[#207281]"
                        }`}
                      />
                      <p className="text-[9px] text-slate-400 font-medium mt-1">
                        {isAr ? "سنة / شهر / يوم للتحقق بمساند" : "YYYY/MM/DD for Musaned verification"}
                      </p>
                    </div>
                    )}
                  </div>
                </div>

                {/* SECTION 3: NOTES & QUICK CHIPS */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5 text-xs">
                      <MessageCircle className="w-3.5 h-3.5 text-[#207281]" />
                      <span>
                        {isAr
                          ? "ملاحظات أو متطلبات خاصة (اختياري)"
                          : "Special Notes / Preferences (Optional)"}
                      </span>
                    </label>
                    <span
                      className={`text-[10px] font-mono font-bold ${
                        notes.length > 250 ? "text-amber-600" : "text-slate-400"
                      }`}
                    >
                      {notes.length}/300
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={300}
                    disabled={isUnavailable}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isAr
                        ? "مثال: يفضل التواصل بعد العصر، رغبة بتوثيق مساند اليوم، تفضيل خبرة برعاية الأطفال أو كبار السن..."
                        : "e.g. Prefer afternoon call, ready for Musaned contract today, prefer childcare experience..."
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white focus:ring-3 focus:ring-[#207281]/15 disabled:opacity-50 disabled:cursor-not-allowed resize-none text-xs leading-relaxed transition-all shadow-inner"
                  />

                  {/* Interactive Quick Note Suggestion Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] text-slate-400 font-bold shrink-0">
                      {isAr ? "اقتراحات سريعة:" : "Quick tags:"}
                    </span>
                    {[
                      "تواصل واتساب فقط",
                      "الاتصال بعد العصر",
                      "التأشيرة جاهزة",
                      "رعاية أطفال",
                      "كبار سن",
                      "توثيق عاجل اليوم",
                    ].map((tag) => {
                      const isActive = notes.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          disabled={isUnavailable}
                          onClick={() => toggleQuickTag(tag)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-50 flex items-center gap-1 ${
                            isActive
                              ? "bg-[#207281] text-white shadow-2xs"
                              : "bg-slate-100 hover:bg-[#eaf4f6] text-slate-700 hover:text-[#207281] border border-slate-200"
                          }`}
                        >
                          {isActive ? <Check className="w-2.5 h-2.5" /> : "+"}
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SECTION 4: TRUST & 24-HOUR HOLD GUARANTEE BANNER */}
                <div className="p-3.5 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent rounded-2xl border border-amber-200/90 flex items-start gap-3 shadow-2xs">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4 text-amber-700" />
                  </div>
                  <div className="text-[11px] text-amber-950 leading-relaxed">
                    <strong className="font-black text-amber-950 block mb-0.5">
                      {isAr ? "ضمان حجز مؤقت معتمد لمدة 24 ساعة:" : "24-Hour Verified Hold:"}
                    </strong>
                    <span>
                      {isAr
                        ? "يتم تجميد السيرة فوراً لصالحك ومنع حجزها لعميل آخر، وسيتواصل معك مستشار كفاءة مباشرة للبدء بإجراءات منصة مساند الرسمية."
                        : "Candidate will be put on exclusive hold for 24h. A Kafaa consultant will contact you to proceed with Musaned."}
                    </span>
                  </div>
                </div>

                {viaSaned && !isUnavailable && (
                  <label className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 w-4 h-4 shrink-0 accent-[#207281] cursor-pointer"
                    />
                    <span>
                      {isAr ? "أوافق على استخدام بياناتي للتواصل معي بخصوص هذا الطلب، حسب " : "I agree to be contacted about this request, under the "}
                      <Link href="/privacy" target="_blank" className="font-bold text-[#207281] underline">
                        {isAr ? "سياسة الخصوصية" : "privacy policy"}
                      </Link>
                    </span>
                  </label>
                )}

                {/* SECTION 5: LUXURY CALL TO ACTION BUTTON */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || isUnavailable}
                    className={`w-full py-4 rounded-2xl font-black text-sm transition-all shadow-lg flex items-center justify-center gap-2.5 ${
                      isUnavailable
                        ? "bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed shadow-none"
                        : "bg-gradient-to-r from-[#207281] via-[#1a626f] to-[#0a2c3d] hover:from-[#195e6b] hover:to-[#08222f] hover:shadow-xl hover:shadow-[#207281]/30 text-white active:scale-[0.99] cursor-pointer"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>
                          {isAr ? "جارٍ تسجيل وحجز السيرة الذاتية..." : "Submitting reservation..."}
                        </span>
                      </>
                    ) : isReserved ? (
                      <>
                        <Lock className="w-4 h-4 text-amber-700" />
                        <span className="text-amber-900">
                          {isAr ? "العاملة محجوزة مؤقتاً (غير متاحة)" : "Reserved (Unavailable)"}
                        </span>
                      </>
                    ) : isContracted ? (
                      <>
                        <Lock className="w-4 h-4 text-slate-500" />
                        <span>{isAr ? "تم التعاقد مسبقاً" : "Contracted"}</span>
                      </>
                    ) : (
                      <>
                        <FileCheck2 className="w-4 h-4 text-teal-300" />
                        <span>
                          {isAr
                            ? "تأكيد حجز السيرة وإرسال الطلب"
                            : "Confirm Reservation & Submit"}
                        </span>
                      </>
                    )}
                  </button>

                  {/* Footnote */}
                  <div className="text-center mt-2.5 text-[10px] text-slate-400 font-medium flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {isAr
                        ? "مكتب كفاءة مرخص من وزارة الموارد البشرية برقم (4027838) ومعتمد بمساند"
                        : "Kafaa Recruitment Office • Licensed by HRSD (#4027838)"}
                    </span>
                  </div>
                </div>
              </form>
            </>
          ) : (
            /* SUCCESS CONFIRMATION VOUCHER / VIP TICKET */
            <div className="text-center py-6 animate-in fade-in zoom-in-95 duration-200">
              {/* Animated Success Badge */}
              <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-emerald-100 to-teal-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-lg ring-8 ring-emerald-50">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black mb-2 border border-emerald-200">
                <BadgeCheck className="w-4 h-4" />
                <span>{isAr ? "تم تسجيل الحجز بنجاح" : "Booking Confirmed"}</span>
              </div>

              <h3 className="text-2xl font-black text-[#0a2c3d]">
                {isAr ? "تم حجز السيرة بنجاح!" : "Reservation Confirmed!"}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                {isAr
                  ? `شكراً لك أ. ${clientName}، تم تجميد السيرة مؤقتاً لصالحك لمدة 24 ساعة.`
                  : `Thank you ${clientName}. Worker [${worker.referenceCode}] is on hold for you.`}
              </p>

              {/* VIP Digital Voucher Pass */}
              <div className="my-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-[#f0f8f9] border border-[#207281]/25 text-start max-w-md mx-auto shadow-sm relative overflow-hidden">
                {/* Top strip */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                  <div>
                    <span className="text-[11px] text-slate-500 block font-medium">
                      {isAr ? "رقم الطلب المرجعي:" : "Order Tracking Code:"}
                    </span>
                    <span className="font-mono text-base font-black text-[#207281]">
                      {trackingCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95"
                    title={isAr ? "نسخ الرمز" : "Copy Code"}
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-black">
                          {isAr ? "تم النسخ" : "Copied"}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#207281]" />
                        <span>{isAr ? "نسخ" : "Copy"}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Candidate Summary Inside Voucher */}
                <div className="pt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{isAr ? "العاملة:" : "Worker:"}</span>
                    <span className="font-bold text-slate-900">
                      {worker.fullNameAr || worker.fullNameEn}{" "}
                      <span className="font-mono text-[#207281]">[{worker.referenceCode}]</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{isAr ? "اسم العميل:" : "Client:"}</span>
                    <span className="font-bold text-slate-900">{clientName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{isAr ? "رقم الجوال:" : "Mobile:"}</span>
                    <span className="font-mono font-bold text-slate-900" dir="ltr">
                      {clientPhone}
                    </span>
                  </div>
                  {clientCity && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{isAr ? "مدينة الوصول:" : "City:"}</span>
                      <span className="font-bold text-slate-900">{clientCity}</span>
                    </div>
                  )}
                  {visaNumber && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{isAr ? "رقم التأشيرة:" : "Visa:"}</span>
                      <span className="font-mono font-bold text-slate-900">{visaNumber}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2.5 max-w-sm mx-auto">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-[#25D366] hover:bg-[#20bd5a] hover:shadow-lg hover:shadow-emerald-500/25 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-[0.99]"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white" />
                  <span>
                    {isAr
                      ? "تأكيد الطلب الفوري عبر واتساب"
                      : "Confirm via WhatsApp"}
                  </span>
                </a>

                <Link
                  href={`/track?query=${encodeURIComponent(trackingCode)}`}
                  onClick={onClose}
                  className="w-full py-3 bg-[#f0f8f9] hover:bg-[#e4f3f5] text-[#207281] rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 border border-[#207281]/20 transition-all cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isAr ? "تتبع حالة الطلب" : "Track Order Status"}</span>
                </Link>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 text-slate-500 hover:text-slate-800 text-xs font-bold cursor-pointer transition-colors"
                >
                  {isAr ? "إغلاق النافذة" : "Close Window"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
