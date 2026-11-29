"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Sparkles,
  RotateCcw,
} from "lucide-react";

// =========================================================================
// 1. Hijri & Gregorian Astronomical Calculations & Helpers
// =========================================================================

export const HIJRI_MONTHS = [
  { num: 1, name: "محرم", en: "Muharram" },
  { num: 2, name: "صفر", en: "Safar" },
  { num: 3, name: "ربيع الأول", en: "Rabi' I" },
  { num: 4, name: "ربيع الآخر", en: "Rabi' II" },
  { num: 5, name: "جمادى الأولى", en: "Jumada I" },
  { num: 6, name: "جمادى الآخرة", en: "Jumada II" },
  { num: 7, name: "رجب", en: "Rajab" },
  { num: 8, name: "شعبان", en: "Sha'ban" },
  { num: 9, name: "رمضان", en: "Ramadan" },
  { num: 10, name: "شوال", en: "Shawwal" },
  { num: 11, name: "ذو القعدة", en: "Dhu al-Qi'dah" },
  { num: 12, name: "ذو الحجة", en: "Dhu al-Hijjah" },
];

export const WEEKDAYS_SHORT = ["سبت", "أحد", "إثن", "ثلا", "أربع", "خمس", "جمع"];

/**
 * تحويل التاريخ الهجري إلى ميلادي
 */
export function hijriToGregorian(hy: number, hm: number, hd: number): Date {
  const jd =
    Math.floor((11 * hy + 3) / 30) +
    354 * hy +
    30 * hm -
    Math.floor((hm - 1) / 2) +
    hd +
    1948440 -
    385;
  let l = jd + 68569;
  const n = Math.floor((4 * l) / 146097);
  l = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l + 1)) / 1461001);
  l = l - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l) / 2447);
  const gd = l - Math.floor((2447 * j) / 80);
  l = Math.floor(j / 11);
  const gm = j + 2 - 12 * l;
  const gy = 100 * (n - 49) + i + l;
  return new Date(gy, gm - 1, gd);
}

/**
 * الحصول على اليوم الحالي بالتقويم الهجري
 */
export function getTodayHijri(): { year: number; month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(new Date());
    let year = 1448,
      month = 1,
      day = 1;
    for (const p of parts) {
      if (p.type === "year") year = parseInt(p.value, 10);
      if (p.type === "month") month = parseInt(p.value, 10);
      if (p.type === "day") day = parseInt(p.value, 10);
    }
    return { year, month, day };
  } catch {
    return { year: 1448, month: 4, day: 21 };
  }
}

/**
 * عدد الأيام في الشهر الهجري (29 أو 30)
 */
export function getDaysInHijriMonth(hy: number, hm: number): number {
  const isLeap = (11 * hy + 14) % 30 < 11;
  if (hm === 12) return isLeap ? 30 : 29;
  return hm % 2 === 1 ? 30 : 29;
}

/**
 * يوم بداية الشهر الهجري في الأسبوع (0 = السبت، 1 = الأحد... 6 = الجمعة)
 */
export function getHijriMonthStartWeekday(hy: number, hm: number): number {
  const gDate = hijriToGregorian(hy, hm, 1);
  const day = gDate.getDay(); // 0 is Sunday, 6 is Saturday
  return (day + 1) % 7;
}

/**
 * استخراج السنة والشهر واليوم من نص مدخل
 */
export function parseHijriString(val?: string | null): {
  year: number;
  month: number;
  day: number;
} | null {
  if (!val) return null;
  const clean = val.replace(/[^\d\/\-]/g, "");
  const match = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (!match) return null;
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  if (year < 1300 || year > 1500) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 30) return null;
  return { year, month, day };
}

// =========================================================================
// 2. Component Props & Main Component
// =========================================================================

export interface HijriDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  minYear?: number;
  maxYear?: number;
  hasSuffix?: boolean; // يضيف "هـ" في نهاية القيمة
}

export function HijriDatePicker({
  value,
  onChange,
  placeholder = "1405/08/12هـ",
  className = "",
  inputClassName = "",
  disabled = false,
  minYear = 1350,
  maxYear = 1460,
  hasSuffix = true,
}: HijriDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});

  const today = useMemo(() => getTodayHijri(), []);

  // Parse current value or fallback
  const parsed = useMemo(() => parseHijriString(value), [value]);

  // View state for browsing the calendar (Current year and month in view)
  const [viewYear, setViewYear] = useState<number>(parsed?.year || 1405);
  const [viewMonth, setViewMonth] = useState<number>(parsed?.month || 8);
  const [selectedDay, setSelectedDay] = useState<number | null>(parsed?.day || null);

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Sync internal view when value changes from outside
  useEffect(() => {
    if (!parsed) return;
    const timer = window.setTimeout(() => {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setSelectedDay(parsed.day);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [parsed]);

  // Position calculation for Floating Portal
  const updatePosition = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const popoverWidth = 320;
    const popoverHeight = 390;

    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < popoverHeight && rect.top > popoverHeight;

    let left = rect.left;
    if (left + popoverWidth > window.innerWidth - 12) {
      left = window.innerWidth - popoverWidth - 12;
    }
    if (left < 12) left = 12;

    setPopoverStyle({
      position: "fixed",
      top: openUp ? undefined : `${rect.bottom + 6}px`,
      bottom: openUp ? `${window.innerHeight - rect.top + 6}px` : undefined,
      left: `${left}px`,
      width: `${popoverWidth}px`,
      zIndex: 999999,
    });
  };

  const toggleOpen = () => {
    if (disabled) return;
    if (!isOpen) {
      updatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Close when clicking outside or resizing window
  useEffect(() => {
    if (!isOpen) return;

    function handleMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        (containerRef.current && containerRef.current.contains(target)) ||
        (popoverRef.current && popoverRef.current.contains(target))
      ) {
        return;
      }
      setIsOpen(false);
    }

    function handleScrollOrResize(e: Event) {
      if (
        popoverRef.current &&
        (e.target === popoverRef.current || popoverRef.current.contains(e.target as Node))
      ) {
        return;
      }
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen]);

  // Handle month/year changes
  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => Math.max(minYear, y - 1));
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => Math.min(maxYear, y + 1));
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Day selection
  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    const mStr = String(viewMonth).padStart(2, "0");
    const dStr = String(day).padStart(2, "0");
    const formatted = `${viewYear}/${mStr}/${dStr}${hasSuffix ? "هـ" : ""}`;
    onChange(formatted);
    setIsOpen(false);
  };

  const handleSelectToday = () => {
    setViewYear(today.year);
    setViewMonth(today.month);
    handleSelectDay(today.day);
  };

  const handleClear = () => {
    setSelectedDay(null);
    onChange("");
    setIsOpen(false);
  };

  // Days in month & offset
  const daysInMonth = useMemo(() => getDaysInHijriMonth(viewYear, viewMonth), [viewYear, viewMonth]);
  const startWeekday = useMemo(() => getHijriMonthStartWeekday(viewYear, viewMonth), [viewYear, viewMonth]);

  // Approximate Gregorian equivalent for preview
  const currentGregorianPreview = useMemo(() => {
    const day = selectedDay || 1;
    const g = hijriToGregorian(viewYear, viewMonth, day);
    try {
      return new Intl.DateTimeFormat("ar-SA", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(g);
    } catch {
      return `${g.getFullYear()}/${g.getMonth() + 1}/${g.getDate()}`;
    }
  }, [viewYear, viewMonth, selectedDay]);

  // Years range
  const yearsList = useMemo(() => {
    const list: number[] = [];
    for (let y = maxYear; y >= minYear; y--) {
      list.push(y);
    }
    return list;
  }, [minYear, maxYear]);

  // Decade shortcut pills
  const decadeShortcuts = [1380, 1390, 1400, 1410, 1420, 1430, 1445];

  return (
    <div ref={containerRef} className={`relative inline-block w-full ${className}`}>
      {/* Input Field with Calendar Trigger */}
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full text-xs font-mono font-bold px-2.5 py-1.5 pl-8 bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-[#207281] focus:ring-1 focus:ring-[#207281] transition shadow-2xs ${inputClassName}`}
        />

        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              title="مسح التاريخ"
            >
              <X className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleOpen}
            disabled={disabled}
            className={`p-1 rounded-md transition cursor-pointer ${
              isOpen
                ? "bg-[#207281] text-white"
                : "text-slate-500 hover:text-[#207281] hover:bg-teal-50"
            }`}
            title="فتح التقويم الهجري"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Hijri Calendar Popover via Portal */}
      {mounted && isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            style={popoverStyle}
            dir="rtl"
            className="bg-white rounded-2xl shadow-2xl border-2 border-[#207281]/25 p-3.5 text-slate-800 animate-in fade-in-0 zoom-in-95 duration-150 select-none z-[999999] space-y-3 font-sans"
          >
            {/* 1. Header with Title & Sparkles */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5 font-black text-[#207281] text-xs">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>التقويم الهجري (أم القرى)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 2. Month & Year Selectors with Navigation Arrows */}
            <div className="flex items-center justify-between gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-teal-50 hover:text-[#207281] hover:border-teal-300 transition shadow-2xs cursor-pointer active:scale-95"
                title="الشهر السابق"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-1.5 flex-1">
                {/* Month Dropdown */}
                <select
                  value={viewMonth}
                  onChange={(e) => setViewMonth(parseInt(e.target.value, 10))}
                  className="flex-1 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#207281] cursor-pointer"
                >
                  {HIJRI_MONTHS.map((m) => (
                    <option key={m.num} value={m.num}>
                      {String(m.num).padStart(2, "0")} - {m.name}
                    </option>
                  ))}
                </select>

                {/* Year Dropdown */}
                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(parseInt(e.target.value, 10))}
                  className="w-24 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-mono font-bold text-slate-800 focus:outline-hidden focus:border-[#207281] cursor-pointer"
                >
                  {yearsList.map((y) => (
                    <option key={y} value={y}>
                      {y} هـ
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-teal-50 hover:text-[#207281] hover:border-teal-300 transition shadow-2xs cursor-pointer active:scale-95"
                title="الشهر التالي"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3. Fast Decade Quick-Jump Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-[10px]">
              <span className="text-slate-400 font-bold shrink-0 ml-1">قفز سريع:</span>
              {decadeShortcuts.map((dec) => (
                <button
                  key={dec}
                  type="button"
                  onClick={() => setViewYear(dec)}
                  className={`px-1.5 py-0.5 rounded-md font-mono transition shrink-0 cursor-pointer ${
                    Math.floor(viewYear / 10) === Math.floor(dec / 10)
                      ? "bg-[#207281] text-white font-bold"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                  }`}
                >
                  {dec}
                </button>
              ))}
            </div>

            {/* 4. Days Grid */}
            <div className="border border-slate-100 rounded-xl p-2 bg-white">
              {/* Weekday Labels */}
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-1.5">
                {WEEKDAYS_SHORT.map((w, idx) => (
                  <div key={idx} className="py-0.5">
                    {w}
                  </div>
                ))}
              </div>

              {/* Day Cells */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {/* Empty Offset Cells */}
                {Array.from({ length: startWeekday }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="w-8 h-8" />
                ))}

                {/* Days of Month */}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const isSelected =
                    selectedDay === day &&
                    parsed?.year === viewYear &&
                    parsed?.month === viewMonth;
                  const isToday =
                    today.year === viewYear &&
                    today.month === viewMonth &&
                    today.day === day;

                  return (
                    <button
                      key={`day-${day}`}
                      type="button"
                      onClick={() => handleSelectDay(day)}
                      className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition flex items-center justify-center cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-br from-[#207281] to-teal-700 text-white shadow-xs scale-105"
                          : isToday
                          ? "bg-amber-100 text-amber-900 border border-amber-300 font-black hover:bg-amber-200"
                          : "text-slate-700 hover:bg-teal-50 hover:text-[#207281]"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Gregorian Equivalent Preview Banner */}
            <div className="p-2 rounded-xl bg-teal-50/70 border border-teal-200/80 text-[11px] text-teal-900 flex items-center justify-between">
              <span className="text-teal-700 font-bold">الموافق ميلادياً:</span>
              <span className="font-bold font-mono text-[#207281]">
                {currentGregorianPreview}
              </span>
            </div>

            {/* 6. Footer Actions */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSelectToday}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3 text-slate-500" />
                  <span>اليوم</span>
                </button>
                {value && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-2 py-1 rounded-lg hover:bg-rose-50 text-rose-600 text-[11px] font-bold transition cursor-pointer"
                  >
                    مسح
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1 rounded-lg bg-[#207281] hover:bg-[#1a5b67] text-white text-[11px] font-bold transition cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <Check className="w-3 h-3" />
                <span>إغلاق</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
