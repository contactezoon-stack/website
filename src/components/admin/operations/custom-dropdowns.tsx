"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { 
  ChevronDown, 
  Check, 
  Building2, 
  Globe, 
  ArrowUpDown, 
  Plane, 
  Search,
  Sparkles
} from "lucide-react";

// Hook to close dropdown when clicking outside
export function useClickOutside(
  ref: React.RefObject<HTMLElement | null>, 
  handler: () => void,
  active: boolean = true
) {
  useEffect(() => {
    if (!active) return;
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ref, handler, active]);
}

// =========================================================================
// 1. TOP BAR FILTER DROPDOWNS (Agency, Nationality, Sort)
// =========================================================================

export interface FilterOption {
  value: string;
  label: string;
  flag?: string;
  count?: number;
  icon?: React.ReactNode;
}

interface FilterDropdownProps {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: FilterOption[];
  onChange: (val: string) => void;
  className?: string;
}

export function FilterDropdown({
  label,
  icon,
  value,
  options,
  onChange,
  className = "",
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside(dropdownRef, () => setIsOpen(false), isOpen);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];
  const isFiltered = value !== "all";

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`relative inline-block text-right ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer select-none shadow-2xs ${
          isFiltered
            ? "bg-[#207281] text-white border-[#207281] shadow-xs hover:bg-[#1a5d6a]"
            : "bg-white text-slate-700 border-slate-200/90 hover:bg-slate-50 hover:border-slate-300"
        }`}
      >
        <span className={isFiltered ? "text-white" : "text-[#207281]"}>{icon}</span>
        <span className="truncate max-w-[150px] sm:max-w-[200px]">
          {selectedOption ? selectedOption.label : label}
        </span>
        {selectedOption?.flag && <span>{selectedOption.flag}</span>}
        {isFiltered && selectedOption?.count !== undefined && (
          <span className="px-1.5 py-0.2 bg-white/20 rounded-md text-[10px] font-mono">
            {selectedOption.count}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180" : ""
          } ${isFiltered ? "text-white/80" : "text-slate-400"}`}
        />
      </button>

      {/* Floating Menu Popover */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 w-64 max-w-[90vw] bg-white rounded-2xl shadow-xl border border-slate-200/90 p-1.5 z-50 animate-in fade-in-0 zoom-in-95 duration-150">
          {/* Quick Search if more than 5 options */}
          {options.length > 5 && (
            <div className="p-1 mb-1 border-b border-slate-100">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="بحث سريع..."
                  className="w-full pr-8 pl-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white"
                  autoFocus
                />
              </div>
            </div>
          )}

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto space-y-0.5 custom-scrollbar">
            {filteredOptions.length === 0 ? (
              <div className="py-3 text-center text-xs text-slate-400">لا توجد نتائج</div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                      setSearch("");
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold transition-all text-right cursor-pointer ${
                      isSelected
                        ? "bg-[#f0f8f9] text-[#207281] font-black"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {opt.flag && <span className="text-sm shrink-0">{opt.flag}</span>}
                      {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                      <span className="truncate">{opt.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 mr-2">
                      {opt.count !== undefined && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {opt.count}
                        </span>
                      )}
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#207281]" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 2. STATUS PILL DROPDOWNS (Wafid, Training, Wekala, Visa Stamping)
// =========================================================================

export interface StatusItemConfig {
  value: string;
  label: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

interface StatusSelectDropdownProps {
  value: string;
  options: StatusItemConfig[];
  onChange: (val: string) => void;
  className?: string;
  triggerClassName?: string;
  size?: "sm" | "default";
}

export function StatusSelectDropdown({
  value,
  options,
  onChange,
  className = "",
  triggerClassName = "",
  size = "sm",
}: StatusSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});

  const hasSearch = options.length > 7;

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeOption =
    options.find((opt) => opt.value === value) ||
    options.find((opt) => value && (opt.value.includes(value) || value.includes(opt.value))) ||
    options[0];

  const filteredOptions = useMemo(() => {
    if (!hasSearch || !searchTerm.trim()) return options;
    const q = searchTerm.toLowerCase().trim();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q)
    );
  }, [options, searchTerm, hasSearch]);

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = Math.min(360, Math.min(options.length, 8) * 36 + 60);
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < dropdownHeight && spaceAbove > dropdownHeight;

    const width = hasSearch ? 270 : 230;
    let rightOffset = window.innerWidth - rect.right;
    if (rightOffset < 10) rightOffset = 10;
    if (rightOffset + width > window.innerWidth) {
      rightOffset = Math.max(10, window.innerWidth - width - 10);
    }

    setMenuStyle({
      position: "fixed",
      top: openUp ? undefined : `${rect.bottom + 6}px`,
      bottom: openUp ? `${window.innerHeight - rect.top + 6}px` : undefined,
      right: `${rightOffset}px`,
      width: `${width}px`,
      zIndex: 999999,
    });
  };

  const toggleDropdown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOpen) {
      setSearchTerm("");
      updatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Close when clicking outside or when parent window scrolls/resizes
  useEffect(() => {
    if (!isOpen) return;

    function handleMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        (buttonRef.current && buttonRef.current.contains(target)) ||
        (menuRef.current && menuRef.current.contains(target))
      ) {
        return;
      }
      setIsOpen(false);
    }

    function handleScrollOrResize(e: Event) {
      // CRITICAL FIX: Do NOT close if the scroll happens inside the dropdown menu itself!
      if (
        menuRef.current &&
        (e.target === menuRef.current || menuRef.current.contains(e.target as Node))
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

  return (
    <div className={`relative inline-block text-right ${className}`}>
      {/* Trigger Button - Modern Pill Badge */}
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleDropdown}
        className={`inline-flex items-center justify-between gap-1.5 rounded-xl border transition-all cursor-pointer font-bold select-none shadow-2xs hover:shadow-sm ${
          size === "sm" ? "px-2 py-1 text-[10px]" : "px-3 py-1.5 text-xs"
        } ${activeOption?.badgeBg || "bg-slate-50"} ${activeOption?.badgeText || "text-slate-700"} ${
          activeOption?.badgeBorder || "border-slate-200"
        } ${triggerClassName}`}
      >
        <span className="flex items-center gap-1.5 truncate">
          {activeOption?.dotColor && (
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeOption.dotColor}`} />
          )}
          <span className="truncate">{activeOption?.label || value || "— غير محدد —"}</span>
        </span>
        <ChevronDown
          className={`w-3 h-3 transition-transform duration-200 shrink-0 opacity-70 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Floating Menu via Portal - Outside Table, No Scrolling */}
      {mounted && isOpen && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-1.5 animate-in fade-in-0 zoom-in-95 duration-150 select-none z-[999999]"
        >
          {hasSearch && (
            <div className="p-1 mb-1 border-b border-slate-100 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
              <input
                type="text"
                autoFocus
                placeholder="بحث سريع بكود المطار أو الاسم..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#207281] text-slate-800"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchTerm("");
                  }}
                  className="text-[11px] text-slate-400 hover:text-slate-600 px-1"
                >
                  ✕
                </button>
              )}
            </div>
          )}

          <div className="space-y-0.5 max-h-64 overflow-y-auto custom-scrollbar">
            {filteredOptions.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400">
                لا توجد مطارات مطابقة للبحث
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all text-right cursor-pointer ${
                      isSelected
                        ? `${opt.badgeBg} ${opt.badgeText} border ${opt.badgeBorder}`
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dotColor}`} />
                      <span className="truncate">{opt.label}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0 mr-2" />}
                  </button>
                );
              })
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// Preset configurations for operations stages
export const WAFID_STATUS_CONFIG: StatusItemConfig[] = [
  {
    value: "unspecified",
    label: "— غير محدد —",
    dotColor: "bg-slate-300",
    badgeBg: "bg-slate-50",
    badgeText: "text-slate-500",
    badgeBorder: "border-slate-200",
  },
  {
    value: "no_gcc",
    label: "1- بدون موعد (No GCC)",
    dotColor: "bg-slate-400",
    badgeBg: "bg-slate-50",
    badgeText: "text-slate-700",
    badgeBorder: "border-slate-300",
  },
  {
    value: "need_payment",
    label: "2- بانتظار السداد",
    dotColor: "bg-amber-500",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-300",
  },
  {
    value: "new",
    label: "3- موجود للموعد (New)",
    dotColor: "bg-cyan-500",
    badgeBg: "bg-cyan-50",
    badgeText: "text-cyan-800",
    badgeBorder: "border-cyan-300",
  },
  {
    value: "under_view",
    label: "4- تحت الفحص (Under view)",
    dotColor: "bg-blue-500",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-800",
    badgeBorder: "border-blue-300",
  },
  {
    value: "fit",
    label: "5- لائق طبياً ومجاز (Fit) ✓",
    dotColor: "bg-emerald-500",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-300",
  },
  {
    value: "unfit",
    label: "6- غير لائق طبياً (Unfit) ✕",
    dotColor: "bg-rose-500",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-800",
    badgeBorder: "border-rose-300",
  },
];

export const TRAINING_STATUS_CONFIG: StatusItemConfig[] = [
  {
    value: "",
    label: "— غير محدد —",
    dotColor: "bg-slate-300",
    badgeBg: "bg-slate-50",
    badgeText: "text-slate-500",
    badgeBorder: "border-slate-200",
  },
  {
    value: "مستمر في التدريب والتأهيل",
    label: "مستمر في التدريب",
    dotColor: "bg-indigo-500",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-800",
    badgeBorder: "border-indigo-200",
  },
  {
    value: "بانتظار استكمال شهادة المهارة",
    label: "بانتظار الشهادة",
    dotColor: "bg-purple-500",
    badgeBg: "bg-purple-50",
    badgeText: "text-purple-800",
    badgeBorder: "border-purple-200",
  },
  {
    value: "اجتاز التدريب وحصل على الشهادة",
    label: "اجتاز التدريب ✓",
    dotColor: "bg-emerald-500",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-200",
  },
  {
    value: "بانتظار البصمة والفحص النهائي",
    label: "بانتظار البصمة",
    dotColor: "bg-cyan-500",
    badgeBg: "bg-cyan-50",
    badgeText: "text-cyan-800",
    badgeBorder: "border-cyan-200",
  },
  {
    value: "تدريب مهني مكثف",
    label: "تدريب مكثف",
    dotColor: "bg-amber-500",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-200",
  },
];

export const WEKALA_STATUS_CONFIG: StatusItemConfig[] = [
  {
    value: "unspecified",
    label: "— غير محدد —",
    dotColor: "bg-slate-300",
    badgeBg: "bg-slate-50",
    badgeText: "text-slate-500",
    badgeBorder: "border-slate-200",
  },
  {
    value: "need_wekala",
    label: "يطلب وكالة",
    dotColor: "bg-rose-500",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-800",
    badgeBorder: "border-rose-300",
  },
  {
    value: "wekala_done",
    label: "تمت الوكالة ✓",
    dotColor: "bg-emerald-500",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-300",
  },
];

export const VISA_STAMPING_CONFIG: StatusItemConfig[] = [
  {
    value: "unspecified",
    label: "— غير محدد —",
    dotColor: "bg-slate-300",
    badgeBg: "bg-slate-50",
    badgeText: "text-slate-500",
    badgeBorder: "border-slate-200",
  },
  {
    value: "pending",
    label: "قيد الختم بالسفارة",
    dotColor: "bg-amber-500",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-300",
  },
  {
    value: "visa_stamped",
    label: "مختومة (Stamped) ✓",
    dotColor: "bg-emerald-500",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-300",
  },
  {
    value: "visa_rejected",
    label: "مرفوضة ✕",
    dotColor: "bg-rose-500",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-800",
    badgeBorder: "border-rose-300",
  },
];

export const AIRPORT_OPTIONS: StatusItemConfig[] = [
  {
    value: "",
    label: "— غير محدد —",
    dotColor: "bg-slate-300",
    badgeBg: "bg-slate-50",
    badgeText: "text-slate-500",
    badgeBorder: "border-slate-200",
  },
  {
    value: "ELQ (مطار الأمير نايف بن عبدالعزيز الدولي بالقصيم)",
    label: "ELQ (مطار القصيم)",
    dotColor: "bg-[#207281]",
    badgeBg: "bg-[#f0f8f9]",
    badgeText: "text-[#207281]",
    badgeBorder: "border-[#207281]/30",
  },
  {
    value: "RUH (مطار الملك خالد الدولي بالرياض)",
    label: "RUH (مطار الرياض)",
    dotColor: "bg-blue-600",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-800",
    badgeBorder: "border-blue-200",
  },
  {
    value: "JED (مطار الملك عبدالعزيز الدولي بجدة)",
    label: "JED (مطار جدة)",
    dotColor: "bg-indigo-600",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-800",
    badgeBorder: "border-indigo-200",
  },
  {
    value: "DMM (مطار الملك فهد الدولي بالدمام)",
    label: "DMM (مطار الدمام)",
    dotColor: "bg-amber-600",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-200",
  },
];
