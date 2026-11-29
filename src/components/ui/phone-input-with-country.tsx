"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Search, Check, Globe } from "lucide-react";
import { extractDigits } from "@/lib/utils/digits";

export interface CountryCallingCode {
  code: string;         // e.g. "+966"
  dialCode: string;     // e.g. "966"
  countryAr: string;    // e.g. "المملكة العربية السعودية"
  countryEn: string;    // e.g. "Saudi Arabia"
  shortNameAr: string;  // e.g. "السعودية"
  shortNameEn: string;  // e.g. "KSA"
  flag: string;         // e.g. "🇸🇦"
  placeholder: string;  // e.g. "05XXXXXXXX"
  patternHint?: string; // e.g. "05XXXXXXXX"
}

export const POPULAR_COUNTRY_CODES: CountryCallingCode[] = [
  {
    code: "+966",
    dialCode: "966",
    countryAr: "المملكة العربية السعودية",
    countryEn: "Saudi Arabia",
    shortNameAr: "السعودية",
    shortNameEn: "KSA",
    flag: "🇸🇦",
    placeholder: "05XXXXXXXX",
    patternHint: "05XXXXXXXX",
  },
  {
    code: "+970",
    dialCode: "970",
    countryAr: "دولة فلسطين",
    countryEn: "Palestine",
    shortNameAr: "فلسطين",
    shortNameEn: "Palestine",
    flag: "🇵🇸",
    placeholder: "059XXXXXXX",
    patternHint: "059XXXXXXX",
  },
  {
    code: "+972",
    dialCode: "972",
    countryAr: "فلسطين / رمز دولي",
    countryEn: "Palestine / Int",
    shortNameAr: "فلسطين / 972+",
    shortNameEn: "Palestine (+972)",
    flag: "🇵🇸",
    placeholder: "059XXXXXXX",
    patternHint: "059XXXXXXX",
  },
  {
    code: "+971",
    dialCode: "971",
    countryAr: "الإمارات العربية المتحدة",
    countryEn: "United Arab Emirates",
    shortNameAr: "الإمارات",
    shortNameEn: "UAE",
    flag: "🇦🇪",
    placeholder: "05XXXXXXXX",
    patternHint: "05XXXXXXXX",
  },
  {
    code: "+965",
    dialCode: "965",
    countryAr: "دولة الكويت",
    countryEn: "Kuwait",
    shortNameAr: "الكويت",
    shortNameEn: "Kuwait",
    flag: "🇰🇼",
    placeholder: "XXXXXXXX",
    patternHint: "8 أرقام",
  },
  {
    code: "+974",
    dialCode: "974",
    countryAr: "دولة قطر",
    countryEn: "Qatar",
    shortNameAr: "قطر",
    shortNameEn: "Qatar",
    flag: "🇶🇦",
    placeholder: "XXXXXXXX",
    patternHint: "8 أرقام",
  },
  {
    code: "+973",
    dialCode: "973",
    countryAr: "مملكة البحرين",
    countryEn: "Bahrain",
    shortNameAr: "البحرين",
    shortNameEn: "Bahrain",
    flag: "🇧🇭",
    placeholder: "XXXXXXXX",
    patternHint: "8 أرقام",
  },
  {
    code: "+968",
    dialCode: "968",
    countryAr: "سلطنة عُمان",
    countryEn: "Oman",
    shortNameAr: "عُمان",
    shortNameEn: "Oman",
    flag: "🇴🇲",
    placeholder: "XXXXXXXX",
    patternHint: "8 أرقام",
  },
  {
    code: "+962",
    dialCode: "962",
    countryAr: "المملكة الأردنية الهاشمية",
    countryEn: "Jordan",
    shortNameAr: "الأردن",
    shortNameEn: "Jordan",
    flag: "🇯🇴",
    placeholder: "07XXXXXXXX",
    patternHint: "07XXXXXXXX",
  },
  {
    code: "+20",
    dialCode: "20",
    countryAr: "جمهورية مصر العربية",
    countryEn: "Egypt",
    shortNameAr: "مصر",
    shortNameEn: "Egypt",
    flag: "🇪🇬",
    placeholder: "01XXXXXXXXX",
    patternHint: "01XXXXXXXXX",
  },
  {
    code: "+964",
    dialCode: "964",
    countryAr: "جمهورية العراق",
    countryEn: "Iraq",
    shortNameAr: "العراق",
    shortNameEn: "Iraq",
    flag: "🇮🇶",
    placeholder: "07XXXXXXXXX",
    patternHint: "07XXXXXXXXX",
  },
  {
    code: "+967",
    dialCode: "967",
    countryAr: "الجمهورية اليمنية",
    countryEn: "Yemen",
    shortNameAr: "اليمن",
    shortNameEn: "Yemen",
    flag: "🇾🇪",
    placeholder: "7XXXXXXXX",
    patternHint: "7XXXXXXXX",
  },
  {
    code: "+212",
    dialCode: "212",
    countryAr: "المملكة المغربية",
    countryEn: "Morocco",
    shortNameAr: "المغرب",
    shortNameEn: "Morocco",
    flag: "🇲🇦",
    placeholder: "6XXXXXXXX",
    patternHint: "9 أرقام",
  },
  {
    code: "+216",
    dialCode: "216",
    countryAr: "الجمهورية التونسية",
    countryEn: "Tunisia",
    shortNameAr: "تونس",
    shortNameEn: "Tunisia",
    flag: "🇹🇳",
    placeholder: "XXXXXXXX",
    patternHint: "8 أرقام",
  },
  {
    code: "+213",
    dialCode: "213",
    countryAr: "الجمهورية الجزائرية",
    countryEn: "Algeria",
    shortNameAr: "الجزائر",
    shortNameEn: "Algeria",
    flag: "🇩🇿",
    placeholder: "XXXXXXXXX",
    patternHint: "9 أرقام",
  },
  {
    code: "+249",
    dialCode: "249",
    countryAr: "جمهورية السودان",
    countryEn: "Sudan",
    shortNameAr: "السودان",
    shortNameEn: "Sudan",
    flag: "🇸🇩",
    placeholder: "9XXXXXXXX",
    patternHint: "9 أرقام",
  },
  {
    code: "+961",
    dialCode: "961",
    countryAr: "الجمهورية اللبنانية",
    countryEn: "Lebanon",
    shortNameAr: "لبنان",
    shortNameEn: "Lebanon",
    flag: "🇱🇧",
    placeholder: "XXXXXXXX",
    patternHint: "8 أرقام",
  },
  {
    code: "+963",
    dialCode: "963",
    countryAr: "الجمهورية العربية السورية",
    countryEn: "Syria",
    shortNameAr: "سوريا",
    shortNameEn: "Syria",
    flag: "🇸🇾",
    placeholder: "9XXXXXXXX",
    patternHint: "9 أرقام",
  },
  {
    code: "+90",
    dialCode: "90",
    countryAr: "الجمهورية التركية",
    countryEn: "Turkey",
    shortNameAr: "تركيا",
    shortNameEn: "Turkey",
    flag: "🇹🇷",
    placeholder: "5XXXXXXXXX",
    patternHint: "10 أرقام",
  },
  {
    code: "+44",
    dialCode: "44",
    countryAr: "المملكة المتحدة",
    countryEn: "United Kingdom",
    shortNameAr: "بريطانيا",
    shortNameEn: "UK",
    flag: "🇬🇧",
    placeholder: "7XXXXXXXXX",
    patternHint: "10 أرقام",
  },
  {
    code: "+1",
    dialCode: "1",
    countryAr: "الولايات المتحدة / كندا",
    countryEn: "USA / Canada",
    shortNameAr: "أمريكا/كندا",
    shortNameEn: "USA/CA",
    flag: "🇺🇸",
    placeholder: "XXXXXXXXXX",
    patternHint: "10 أرقام",
  },
];

interface PhoneInputWithCountryProps {
  value: string;
  onChange: (localValue: string, fullInternationalValue: string, callingCode: string) => void;
  defaultCallingCode?: string;
  placeholder?: string;
  error?: string;
  onBlur?: () => void;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
  locale?: string;
}

export function validatePhoneNumber(
  localPhone: string,
  callingCode: string = "+966",
  locale: string = "ar"
): string {
  const isAr = locale !== "en";
  const clean = extractDigits(localPhone);

  if (!clean) {
    return isAr ? "رقم الجوال مطلوب" : "Phone number is required";
  }

  // Saudi Arabia (+966)
  if (callingCode === "+966") {
    const isSaudi = /^(05\d{8}|5\d{8})$/.test(clean);
    if (!isSaudi) {
      return isAr
        ? "يرجى إدخال رقم جوال سعودي صحيح (مثال: 05XXXXXXXX أو 5XXXXXXXX)"
        : "Please enter a valid Saudi mobile number (e.g. 05XXXXXXXX)";
    }
    return "";
  }

  // Palestine (+970 / +972)
  if (callingCode === "+970" || callingCode === "+972") {
    // 9 or 10 digits, typically starting with 59 / 059 or 56 / 056 or landline 2, 4, 8, 9
    const isPalestine = /^(0?5[69]\d{7}|0?[2489]\d{6,7}|\d{8,10})$/.test(clean);
    if (!isPalestine) {
      return isAr
        ? "يرجى إدخال رقم جوال فلسطيني صحيح (مثال: 059XXXXXXX)"
        : "Please enter a valid Palestine mobile (e.g. 059XXXXXXX)";
    }
    return "";
  }

  // General International Validation
  if (clean.length < 7 || clean.length > 15) {
    return isAr
      ? "يرجى التأكد من صحة رقم الهاتف المدخل"
      : "Please enter a valid phone number (7-15 digits)";
  }

  return "";
}

export function PhoneInputWithCountry({
  value,
  onChange,
  defaultCallingCode = "+966",
  placeholder,
  error,
  onBlur,
  disabled = false,
  required = false,
  id,
  className = "",
  locale = "ar",
}: PhoneInputWithCountryProps) {
  const isAr = locale !== "en";
  const [selectedCode, setSelectedCode] = useState<string>(defaultCallingCode);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedCountry = useMemo(() => {
    return (
      POPULAR_COUNTRY_CODES.find((c) => c.code === selectedCode) ||
      POPULAR_COUNTRY_CODES[0]
    );
  }, [selectedCode]);

  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return POPULAR_COUNTRY_CODES;
    const q = searchQuery.toLowerCase().trim();
    return POPULAR_COUNTRY_CODES.filter(
      (c) =>
        c.code.includes(q) ||
        c.dialCode.includes(q) ||
        c.countryAr.toLowerCase().includes(q) ||
        c.countryEn.toLowerCase().includes(q) ||
        c.shortNameAr.toLowerCase().includes(q) ||
        c.shortNameEn.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Compute full international number
  const computeFullNumber = (callingCode: string, rawLocal: string): string => {
    const cleanDigits = extractDigits(rawLocal);
    if (!cleanDigits) return "";

    // If already starts with the dialCode digits or another recognized dialCode
    for (const c of POPULAR_COUNTRY_CODES) {
      if (cleanDigits.startsWith(c.dialCode) && cleanDigits.length > c.dialCode.length + 5) {
        return `+${cleanDigits}`;
      }
    }

    // Strip leading 0 for international formatting (e.g. 0592855602 -> +972592855602, 0532986666 -> +966532986666)
    const normalizedLocal = cleanDigits.startsWith("0") ? cleanDigits.slice(1) : cleanDigits;
    return `${callingCode}${normalizedLocal}`;
  };

  // Smart handler: automatically detect pasted/typed country prefixes & Arabic digits
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const normalizedInput = e.target.value
      .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
    const inputVal = normalizedInput.replace(/[^\d+]/g, "");

    // Check if user pasted/typed a number with international prefix (e.g. 972592855602, 00972592855602, +972592855602)
    let cleanDigits = inputVal.replace(/\D/g, "");
    if (cleanDigits.startsWith("00")) {
      cleanDigits = cleanDigits.slice(2);
    }

    let detectedCallingCode = selectedCode;
    let localDigits = cleanDigits;

    // Detect if cleanDigits starts with one of our dial codes
    for (const country of POPULAR_COUNTRY_CODES) {
      if (cleanDigits.startsWith(country.dialCode) && cleanDigits.length >= country.dialCode.length + 7) {
        detectedCallingCode = country.code;
        setSelectedCode(country.code);
        localDigits = cleanDigits.slice(country.dialCode.length);
        break;
      }
    }

    // Limit max 15 digits
    const finalLocal = localDigits.slice(0, 15);
    const fullIntl = computeFullNumber(detectedCallingCode, finalLocal);
    onChange(finalLocal, fullIntl, detectedCallingCode);
  };

  const handleSelectCountry = (country: CountryCallingCode) => {
    setSelectedCode(country.code);
    setIsOpen(false);
    setSearchQuery("");
    const fullIntl = computeFullNumber(country.code, value);
    onChange(value, fullIntl, country.code);
  };

  return (
    <div className={`w-full ${className}`}>
      <div
        className={`relative flex items-center bg-white dark:bg-slate-900 border rounded-xl transition-all ${
          error
            ? "border-red-500 focus-within:ring-2 focus-within:ring-red-500/15"
            : "border-slate-200 dark:border-slate-700 focus-within:border-[#207281] focus-within:ring-2 focus-within:ring-[#207281]/15"
        }`}
        dir="ltr"
      >
        {/* Country Code Selector Button */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setIsOpen(!isOpen)}
            className="min-h-[44px] px-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-r border-slate-200 dark:border-slate-700 rounded-l-xl text-xs font-mono font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition cursor-pointer select-none"
            title={isAr ? "اختيار مفتاح الدولة" : "Select Country Code"}
          >
            <span className="text-base leading-none">{selectedCountry.flag}</span>
            <span className="font-bold text-xs">{selectedCountry.code}</span>
            <ChevronDown className="w-3 h-3 text-slate-500" />
          </button>

          {/* Country Codes Dropdown Popover */}
          {isOpen && (
            <div className="absolute top-11 left-0 z-50 w-72 bg-white dark:bg-[#0b2535] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-150">
              {/* Search Box */}
              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 left-2.5" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? "ابحث عن الدولة أو المفتاح..." : "Search country or code..."}
                  className="w-full text-xs pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-[#207281]"
                />
              </div>

              {/* List */}
              <div className="max-h-60 overflow-y-auto space-y-1 scrollbar-thin">
                {filteredCountries.length > 0 ? (
                  filteredCountries.map((c) => {
                    const isSelected = c.code === selectedCode;
                    return (
                      <button
                        key={`${c.code}-${c.shortNameEn}`}
                        type="button"
                        onClick={() => handleSelectCountry(c)}
                        className={`w-full px-2.5 py-2 text-left text-xs rounded-xl flex items-center justify-between transition cursor-pointer ${
                          isSelected
                            ? "bg-[#207281] text-white font-bold"
                            : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-base leading-none shrink-0">{c.flag}</span>
                          <span className="truncate">
                            {isAr ? c.countryAr : c.countryEn}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <span
                            className={`font-mono text-xs font-bold ${
                              isSelected ? "text-white" : "text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {c.code}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="py-4 text-center text-xs text-slate-600 dark:text-slate-300">
                    {isAr ? "لا توجد نتائج مطابقة" : "No matching countries"}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Local Number Input */}
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          dir="ltr"
          required={required}
          disabled={disabled}
          value={value}
          onChange={handleInputChange}
          onBlur={onBlur}
          placeholder={placeholder || selectedCountry.placeholder}
          className="w-full min-h-[44px] px-3.5 bg-transparent text-xs font-mono font-bold text-slate-900 dark:text-white placeholder-slate-500 focus:outline-hidden"
        />
      </div>

      {/* Error Message */}
      {error && (
        <p role="alert" className="text-xs font-bold text-red-700 dark:text-red-400 mt-1.5 flex items-center gap-1" dir={isAr ? "rtl" : "ltr"}>
          <span aria-hidden="true">⚠</span>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
