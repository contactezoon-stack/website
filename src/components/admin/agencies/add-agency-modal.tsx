"use client";

import React, { useState, useTransition, useEffect } from "react";
import {
  X,
  Building2,
  Globe,
  User,
  Phone,
  Mail,
  ShieldCheck,
  FileText,
  Save,
  AlertCircle,
  Sparkles,
  KeyRound,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { createAgencyAction, translateAgencyNameAction } from "@/lib/actions/agencies-admin";
import type { CountryDropdownOption } from "@/types/country";
import { getActiveCountriesDropdownAction } from "@/lib/actions/countries";
import Link from "next/link";
import { useTranslation } from "@/i18n/context";

interface AddAgencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newAgencyId: string) => void;
  availableCountries?: CountryDropdownOption[];
}

const FALLBACK_COUNTRIES: CountryDropdownOption[] = [
  { value: "PH", code: "PH", nameAr: "الفلبين", nameEn: "Philippines", nationalityAr: "فلبينية", nationalityEn: "Filipino", flagEmoji: "🇵🇭", flagUrl: "https://flagcdn.com/w80/ph.png", phonePrefix: "+63", defaultSalary: 1500, defaultPrice: 14490 },
  { value: "ET", code: "ET", nameAr: "إثيوبيا", nameEn: "Ethiopia", nationalityAr: "إثيوبية", nationalityEn: "Ethiopian", flagEmoji: "🇪🇹", flagUrl: "https://flagcdn.com/w80/et.png", phonePrefix: "+251", defaultSalary: 1000, defaultPrice: 6900 },
  { value: "KE", code: "KE", nameAr: "كينيا", nameEn: "Kenya", nationalityAr: "كينية", nationalityEn: "Kenyan", flagEmoji: "🇰🇪", flagUrl: "https://flagcdn.com/w80/ke.png", phonePrefix: "+254", defaultSalary: 1100, defaultPrice: 8500 },
  { value: "UG", code: "UG", nameAr: "أوغندا", nameEn: "Uganda", nationalityAr: "أوغندية", nationalityEn: "Ugandan", flagEmoji: "🇺🇬", flagUrl: "https://flagcdn.com/w80/ug.png", phonePrefix: "+256", defaultSalary: 1000, defaultPrice: 7500 },
  { value: "ID", code: "ID", nameAr: "إندونيسيا", nameEn: "Indonesia", nationalityAr: "إندونيسية", nationalityEn: "Indonesian", flagEmoji: "🇮🇩", flagUrl: "https://flagcdn.com/w80/id.png", phonePrefix: "+62", defaultSalary: 1750, defaultPrice: 17500 },
  { value: "LK", code: "LK", nameAr: "سيرلانكا", nameEn: "Sri Lanka", nationalityAr: "سيرلانكية", nationalityEn: "Sri Lankan", flagEmoji: "🇱🇰", flagUrl: "https://flagcdn.com/w80/lk.png", phonePrefix: "+94", defaultSalary: 1300, defaultPrice: 12500 },
  { value: "BI", code: "BI", nameAr: "بوروندي", nameEn: "Burundi", nationalityAr: "بوروندية", nationalityEn: "Burundian", flagEmoji: "🇧🇮", flagUrl: "https://flagcdn.com/w80/bi.png", phonePrefix: "+257", defaultSalary: 900, defaultPrice: 7500 },
  { value: "BD", code: "BD", nameAr: "بنغلاديش", nameEn: "Bangladesh", nationalityAr: "بنغلاديشية", nationalityEn: "Bangladeshi", flagEmoji: "🇧🇩", flagUrl: "https://flagcdn.com/w80/bd.png", phonePrefix: "+880", defaultSalary: 1000, defaultPrice: 9500 },
  { value: "IN", code: "IN", nameAr: "الهند", nameEn: "India", nationalityAr: "هندية", nationalityEn: "Indian", flagEmoji: "🇮🇳", flagUrl: "https://flagcdn.com/w80/in.png", phonePrefix: "+91", defaultSalary: 1200, defaultPrice: 11000 },
];

export function AddAgencyModal({
  isOpen,
  onClose,
  onSuccess,
  availableCountries,
}: AddAgencyModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const countries = availableCountries && availableCountries.length > 0
    ? availableCountries
    : FALLBACK_COUNTRIES;

  const [selectedCountry, setSelectedCountry] = useState<CountryDropdownOption>(
    () => countries[0] || FALLBACK_COUNTRIES[0]
  );
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState(countries[0]?.phonePrefix || "+63");
  const [email, setEmail] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [isVerified, setIsVerified] = useState(true);
  const [notes, setNotes] = useState("");
  const [portalPassword, setPortalPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCountrySelect = (code: string) => {
    const found = countries.find((c) => c.code === code) || countries[0];
    setSelectedCountry(found);
    if (!phone || phone.startsWith("+")) {
      setPhone(found.phonePrefix);
    }
  };

  const handleAutoTranslate = async () => {
    if (!nameAr.trim()) {
      setErrorMsg(isAr ? "يرجى كتابة اسم المكتب بالعربية أولاً للترجمة" : "Please enter the Arabic name first to translate");
      return;
    }
    setIsTranslating(true);
    setErrorMsg(null);
    try {
      const res = await translateAgencyNameAction(nameAr);
      if (res.success && res.translatedText) {
        setNameEn(res.translatedText);
      } else {
        setErrorMsg(res.error || (isAr ? "تعذرت الترجمة التلقائية" : "Auto-translation failed"));
      }
    } catch {
      setErrorMsg(isAr ? "حدث خطأ أثناء الترجمة" : "Error during translation");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleGeneratePassword = () => {
    const rand = Math.floor(100 + Math.random() * 900);
    const countryTag = (selectedCountry.code || "kf").toLowerCase();
    setPortalPassword(`Kafaa@2026!${countryTag}${rand}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nameAr.trim() || !nameEn.trim()) {
      setErrorMsg(isAr ? "يرجى إدخال اسم المكتب باللغتين العربية والإنجليزية" : "Please provide agency name in both Arabic and English");
      return;
    }
    if (!contactPerson.trim()) {
      setErrorMsg(isAr ? "يرجى كتابة اسم الشخص المسؤول في المكتب الخارجي" : "Please specify contact person / manager");
      return;
    }
    if (!phone.trim() || phone.length < 7) {
      setErrorMsg(isAr ? "يرجى إدخال رقم جوال أو واتساب صحيح مع المفتاح الدولي" : "Please provide valid phone/WhatsApp with country code");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg(isAr ? "يرجى إدخال بريد إلكتروني صحيح" : "Please provide a valid email address");
      return;
    }

    startTransition(async () => {
      const res = await createAgencyAction({
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        country: selectedCountry.nameAr,
        countryCode: selectedCountry.code,
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        licenseNumber: licenseNumber.trim() || undefined,
        isVerified,
        notes: notes.trim() || undefined,
        portalPassword: portalPassword.trim() || undefined,
      });

      if (res.success && res.agencyId) {
        onSuccess(res.agencyId);
        onClose();
      } else {
        setErrorMsg(res.error || (isAr ? "فشل إضافة المكتب الخارجي" : "Failed to add external agency"));
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60" dir={direction}>
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Luxury Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 via-teal-50/20 to-white dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#207281] to-[#0a2c3d] text-white flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                {isAr ? "إضافة مكتب / وكالة إرسال خارجية" : "Add External Agency / Partner"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? "تسجيل شريك تعاقد معتمد دولياً وربطه بمنصة مساند" : "Register accredited overseas partner and link to Musaned"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق النافذة" : "Close modal"}
            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4.5">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 font-bold animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Country & Agency Identity */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                <Globe className="w-4 h-4 text-[#207281]" />
                <span>{isAr ? "دولة المكتب الخارجي" : "Agency Country"}</span>
                <span className="text-rose-500">*</span>
              </div>
              <Link
                href="/admin/countries"
                target="_blank"
                className="text-[11px] text-[#207281] hover:underline font-bold flex items-center gap-1"
              >
                <span>{isAr ? "إدارة دول الاستقدام" : "Manage Countries"}</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Country Selector Dropdown + Popular Quick Chips */}
            <div className="space-y-2">
              <div className="relative">
                <select
                  value={selectedCountry.code}
                  onChange={(e) => handleCountrySelect(e.target.value)}
                  className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white appearance-none rtl:pr-9 rtl:pl-8 ltr:pl-9 ltr:pr-8 focus:outline-none focus:ring-2 focus:ring-[#207281] cursor-pointer"
                >
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flagEmoji || "🌐"} {isAr ? c.nameAr : c.nameEn} ({isAr ? c.nameEn : c.nameAr}) - {isAr ? "مفتاح:" : "Prefix:"} {c.phonePrefix}
                    </option>
                  ))}
                </select>
                <div className="absolute rtl:right-3 ltr:left-3 top-3 pointer-events-none text-base">
                  {selectedCountry.flagUrl ? (
                    <img src={selectedCountry.flagUrl} alt="" className="w-5 h-3.5 rounded object-cover inline-block" />
                  ) : (
                    <span>{selectedCountry.flagEmoji || "🌐"}</span>
                  )}
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute rtl:left-3 ltr:right-3 top-3 pointer-events-none" />
              </div>

              {/* Quick Country Pills (Top destinations in 1 neat row) */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
                <span className="text-[11px] text-slate-400 font-medium shrink-0 rtl:ml-1 ltr:mr-1">
                  {isAr ? "شائع:" : "Popular:"}
                </span>
                {countries.slice(0, 6).map((c) => {
                  const isSelected = selectedCountry.code === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleCountrySelect(c.code)}
                      className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                        isSelected
                          ? "bg-[#207281] text-white border-[#207281] shadow-2xs"
                          : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span>{c.flagEmoji || "🌐"}</span>
                      <span className="rtl:mr-1 ltr:ml-1">{isAr ? c.nameAr : c.nameEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Arabic & English Name Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? "اسم المكتب بالعربية" : "Agency Name (Arabic)"} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  onBlur={() => {
                    if (nameAr.trim() && !nameEn.trim()) {
                      handleAutoTranslate();
                    }
                  }}
                  placeholder={isAr ? "مثال: وكالة مانيلا الدولية للاستقدام" : "e.g. Manila Global Agency (Arabic text)"}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] font-medium"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? "الاسم بالإنجليزية (English)" : "Agency Name (English)"} <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={isTranslating || !nameAr.trim()}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#207281] dark:text-teal-300 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded-md transition-all cursor-pointer disabled:opacity-40"
                    title={isAr ? "ترجمة تلقائية من الاسم العربي" : "Auto-translate from Arabic"}
                  >
                    {isTranslating ? (
                      <RefreshCw className="w-3 h-3 animate-spin text-[#207281]" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-[#207281]" />
                    )}
                    <span>{isTranslating ? (isAr ? "يترجم..." : "Translating...") : (isAr ? "ترجمة ✨" : "Translate ✨")}</span>
                  </button>
                </div>
                <input
                  type="text"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Manila Global Placement Agency"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] font-medium text-left"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 2: Contact Details */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
              <User className="w-4 h-4 text-[#207281]" />
              <span>{isAr ? "بيانات الاتصال والمسؤول الخارجي" : "Contact Details & Overseas Representative"}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? "الشخص المسؤول / المدير" : "Contact Person / Director"} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute rtl:right-3 ltr:left-3 top-3" />
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder={isAr ? "مثال: Maria Santos" : "e.g. Maria Santos"}
                    className="w-full text-xs rtl:pr-8.5 rtl:pl-3 ltr:pl-8.5 ltr:pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? "رقم الواتساب / الجوال" : "WhatsApp / Phone"} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute rtl:right-3 ltr:left-3 top-3" />
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={`${selectedCountry.phonePrefix}912345678`}
                    className="w-full text-xs rtl:pr-8.5 rtl:pl-3 ltr:pl-8.5 ltr:pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] text-left font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? "البريد الإلكتروني" : "Email Address"} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute rtl:right-3 ltr:left-3 top-3" />
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="partner@agency.com"
                    className="w-full text-xs rtl:pr-8.5 rtl:pl-3 ltr:pl-8.5 ltr:pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] text-left font-medium"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Licensing & Musaned Accreditation */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-[#207281]" />
              <span>{isAr ? "التراخيص واعتماد مساند" : "Licensing & Musaned Accreditation"}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? "رقم ترخيص وزارة العمل / مساند بالخارج" : "Overseas Ministry / Musaned License No."}
                </label>
                <div className="relative">
                  <FileText className="w-3.5 h-3.5 text-slate-400 absolute rtl:right-3 ltr:left-3 top-3" />
                  <input
                    type="text"
                    dir="ltr"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder={isAr ? "POEA-2024-8841 أو NEA-KE-7712" : "POEA-2024-8841 or NEA-KE-7712"}
                    className="w-full text-xs rtl:pr-8.5 rtl:pl-3 ltr:pl-8.5 ltr:pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] font-mono text-left"
                  />
                </div>
              </div>

              {/* Modern Switch Card */}
              <div
                onClick={() => setIsVerified(!isVerified)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isVerified
                    ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isVerified ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white">
                      {isVerified
                        ? (isAr ? "شريك معتمد وموثق مساند ✓" : "Musaned Accredited Partner ✓")
                        : (isAr ? "قيد التدقيق (غير معتمد بعد)" : "Under Review (Unverified)")}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isVerified
                        ? (isAr ? "تفعيل رفع السير الذاتية وتحديث الرحلات" : "Enables CV uploads & flights tracking")
                        : (isAr ? "انقر لتفعيل اعتماد المكتب" : "Click to verify partner")}
                    </div>
                  </div>
                </div>
                <div
                  className={`w-9 h-5 rounded-full transition-colors relative flex items-center px-0.5 ${
                    isVerified ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                      isVerified ? (isAr ? "translate-x-0" : "translate-x-4") : (isAr ? "-translate-x-4" : "translate-x-0")
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Portal Credentials (Compact & Clean) */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                <KeyRound className="w-4 h-4 text-[#207281]" />
                <span>{isAr ? "حساب دخول البوابة الخارجية (اختياري)" : "Overseas Portal Account (Optional)"}</span>
              </div>
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="text-[11px] font-bold text-[#207281] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{isAr ? "توليد كلمة سر آمنة" : "Generate password"}</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                dir="ltr"
                value={portalPassword}
                onChange={(e) => setPortalPassword(e.target.value)}
                placeholder={isAr ? "أدخل كلمة مرور أو اضغط توليد كلمة سر" : "Enter password or click generate"}
                className="w-full text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] font-mono text-left"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={showPassword ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Section 5: Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? "ملاحظات داخلية / تفاصيل التعاقد" : "Internal Notes / Contract Details"}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isAr ? "شروط الضمان، مدة الاستبدال (90 يوماً)، عمولة التوسط، أوقات التواصل الرسمية..." : "Warranty terms, replacement period (90 days), commission, office hours..."}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] resize-none font-medium"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 sticky bottom-0 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#207281] to-[#0a2c3d] hover:opacity-95 active:scale-98 rounded-xl flex items-center gap-2 shadow-sm disabled:opacity-50 transition-all cursor-pointer"
            >
              {isPending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isAr ? "حفظ واعتماد المكتب الخارجي" : "Save & Accredit Agency"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
