"use client";

import React, { useState, useTransition } from "react";
import {
  X,
  Globe2,
  DollarSign,
  Clock,
  Save,
  AlertCircle,
  Sparkles,
  Phone,
  CheckCircle2,
  Search,
} from "lucide-react";
import { createCountryAction } from "@/lib/actions/countries";
import type { CreateCountryInput } from "@/types/country";
import { ALL_WORLD_COUNTRIES, GlobalCountryData } from "@/data/all-world-countries";
import { CountryFlag } from "@/components/ui/country-flag";
import { CountrySelectCombobox } from "./country-select-combobox";
import { useTranslation } from "@/i18n/context";

interface AddCountryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (countryId: string) => void;
}

export function AddCountryModal({ isOpen, onClose, onSuccess }: AddCountryModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [selectedCode, setSelectedCode] = useState<string>("");
  const [code, setCode] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nationalityAr, setNationalityAr] = useState("");
  const [nationalityEn, setNationalityEn] = useState("");
  const [flagEmoji, setFlagEmoji] = useState("🌐");
  const [flagUrl, setFlagUrl] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+");
  const [defaultSalary, setDefaultSalary] = useState(1200);
  const [defaultPrice, setDefaultPrice] = useState(11500);
  const [priceMuslim, setPriceMuslim] = useState(11500);
  const [priceNonMuslim, setPriceNonMuslim] = useState(11500);
  const [visaProcessingDays, setVisaProcessingDays] = useState(isAr ? "30 - 45 يوم" : "30 - 45 days");
  const [notes, setNotes] = useState("");

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelectCountry = (country: GlobalCountryData) => {
    setSelectedCode(country.code);
    setCode(country.code);
    setNameAr(country.nameAr);
    setNameEn(country.nameEn);
    setNationalityAr(country.nationalityAr);
    setNationalityEn(country.nationalityEn);
    setFlagEmoji(country.emoji);
    setPhonePrefix(country.phonePrefix);
    setDefaultSalary(country.defaultSalary);
    setDefaultPrice(country.defaultPrice);
    setPriceMuslim(country.defaultPriceMuslim ?? country.defaultPrice);
    setPriceNonMuslim(country.defaultPriceNonMuslim ?? country.defaultPrice);
    // Automatically record official Flagcdn SVG URL
    setFlagUrl(`https://flagcdn.com/${country.code.toLowerCase()}.svg`);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 2) {
      setErrorMsg(
        isAr
          ? "يرجى اختيار دولة من القائمة أو إدخال رمز الدولة (ISO Code)"
          : "Please select a country or enter a valid ISO code"
      );
      return;
    }
    if (!nameAr.trim() || !nameEn.trim()) {
      setErrorMsg(
        isAr
          ? "يرجى التأكد من اسم الدولة بالعربية والإنجليزية"
          : "Please ensure country names in Arabic and English are filled"
      );
      return;
    }
    if (!nationalityAr.trim() || !nationalityEn.trim()) {
      setErrorMsg(
        isAr
          ? "يرجى التأكد من مسمى الجنسية بالعربية والإنجليزية"
          : "Please ensure nationality names in Arabic and English are filled"
      );
      return;
    }

    startTransition(async () => {
      const finalFlagUrl =
        flagUrl.trim() || `https://flagcdn.com/${cleanCode.toLowerCase()}.svg`;

      const payload: CreateCountryInput = {
        code: cleanCode,
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        nationalityAr: nationalityAr.trim(),
        nationalityEn: nationalityEn.trim(),
        flagEmoji: flagEmoji.trim() || "🌐",
        flagUrl: finalFlagUrl,
        phonePrefix: phonePrefix.trim() || "+",
        defaultSalary: Number(defaultSalary) || 1200,
        defaultPrice: Number(priceNonMuslim) || Number(defaultPrice) || 11500,
        priceMuslim: Number(priceMuslim) || Number(defaultPrice) || 11500,
        priceNonMuslim: Number(priceNonMuslim) || Number(defaultPrice) || 11500,
        currency: "SAR",
        visaProcessingDays: visaProcessingDays.trim() || (isAr ? "30 - 45 يوم" : "30 - 45 days"),
        isActive: true,
        displayOrder: 99,
        notes: notes.trim() || undefined,
      };

      const res = await createCountryAction(payload);
      if (res.success && res.countryId) {
        onSuccess(res.countryId);
        onClose();
      } else {
        setErrorMsg(res.error || (isAr ? "فشل حفظ دولة الاستقدام" : "Failed to save recruitment country"));
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-100" dir={direction}>
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-teal-50/70 via-slate-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white border border-teal-200 flex items-center justify-center text-[#207281] shadow-2xs">
              <Globe2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                {isAr ? "إضافة دولة استقدام جديدة" : "Add New Recruitment Country"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAr
                  ? "اختر الدولة من القائمة ليتم ربط العلم والبيانات تلقائياً"
                  : "Select a country from the catalog to auto-populate flag and official details"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 font-bold animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Country Selector */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50/90 via-emerald-50/40 to-slate-50 border-2 border-teal-500/30 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#207281]" />
                <span>
                  {isAr
                    ? "اختر الدولة من قائمة دول العالم (Select Country)"
                    : "Select Country from Global Catalog"}
                </span>
                <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-bold text-teal-800 bg-teal-100/90 px-2.5 py-0.5 rounded-full border border-teal-200">
                {isAr ? "تسجيل العلم تلقائياً ⚡" : "Auto Flag ⚡"}
              </span>
            </div>

            <p className="text-[11px] text-slate-600">
              {isAr
                ? "اختر الدولة أو ابحث عنها وسيتم تلقائياً استدعاء علمها الرسمي وتسجيل رابطه ومفتاحها الدولي ومسمياتها باللغتين:"
                : "Search or pick a country to auto-populate its official flag, dialing prefix, and localized names:"}
            </p>

            <CountrySelectCombobox
              value={selectedCode}
              onChange={handleSelectCountry}
              placeholder={
                isAr
                  ? "اضغط هنا للبحث واختيار الدولة من بين 252 دولة..."
                  : "Click here to search and select from 252 countries..."
              }
            />
          </div>

          {/* 2. Live Flag & Info Preview Card */}
          {code && (
            <div className="p-4 rounded-2xl bg-white border-2 border-teal-500/30 shadow-xs flex items-center justify-between gap-4 animate-in fade-in duration-200">
              <div className="flex items-center gap-3.5">
                <div className="relative shrink-0">
                  <CountryFlag
                    code={code}
                    name={isAr ? nameAr : nameEn}
                    emoji={flagEmoji}
                    format="svg"
                    className="w-14 h-10 rounded-xl border border-slate-200 shadow-2xs"
                  />
                  <span className="text-base absolute -bottom-1 rtl:-left-1 ltr:-right-1 select-none">
                    {flagEmoji}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-black text-slate-900">{isAr ? nameAr : nameEn}</h4>
                    <span className="text-xs font-sans text-slate-500">({isAr ? nameEn : nameAr})</span>
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-200">
                      {code}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 mt-1 flex-wrap">
                    <span>
                      {isAr ? "الجنسية" : "Nationality"}:{" "}
                      <strong className="text-slate-800">
                        {isAr ? nationalityAr : nationalityEn}
                      </strong>{" "}
                      ({isAr ? nationalityEn : nationalityAr})
                    </span>
                    <span>•</span>
                    <span>
                      {isAr ? "المفتاح" : "Prefix"}:{" "}
                      <strong className="font-mono text-[#207281]">{phonePrefix}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-start sm:text-end shrink-0">
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isAr ? "علم SVG مسجل" : "SVG Flag Linked"}</span>
                </span>
              </div>
            </div>
          )}

          {/* 3. Editable Country Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "رمز الدولة (ISO Code)" : "ISO Country Code"}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                maxLength={4}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder={isAr ? "مثال: PH أو VN" : "e.g. PH or VN"}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono font-bold uppercase focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "رمز الإيموجي أو العلم" : "Flag Emoji"}
              </label>
              <input
                type="text"
                value={flagEmoji}
                onChange={(e) => setFlagEmoji(e.target.value)}
                placeholder="🇵🇭"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white text-center"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "المفتاح الهاتفي الدولي" : "Phone Prefix"}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={phonePrefix}
                onChange={(e) => setPhonePrefix(e.target.value)}
                placeholder="+84"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-[#207281] focus:bg-white text-left"
                required
              />
            </div>
          </div>

          {/* Country Name AR & EN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "اسم الدولة بالعربية" : "Country Name (Arabic)"}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder={isAr ? "مثال: فيتنام" : "e.g. فيتنام"}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "اسم الدولة بالإنجليزية" : "Country Name (English)"}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Vietnam"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-[#207281] focus:bg-white text-left"
                required
              />
            </div>
          </div>

          {/* Nationality AR & EN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "مسمى الجنسية بالعربية" : "Nationality (Arabic)"}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nationalityAr}
                onChange={(e) => setNationalityAr(e.target.value)}
                placeholder={isAr ? "مثال: فيتنامية" : "e.g. فيتنامية"}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "مسمى الجنسية بالإنجليزية" : "Nationality (English)"}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={nationalityEn}
                onChange={(e) => setNationalityEn(e.target.value)}
                placeholder="e.g. Vietnamese"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-[#207281] focus:bg-white text-left"
                required
              />
            </div>
          </div>

          {/* Financials & Duration (Muslim & Non-Muslim Prices) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "الراتب الشهري المقترح (ر.س)" : "Monthly Salary (SAR)"}
              </label>
              <input
                type="number"
                min={500}
                max={15000}
                value={defaultSalary}
                onChange={(e) => setDefaultSalary(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0a2c3d] mb-1 flex items-center justify-between">
                <span>{isAr ? "سعر استقدام (مسلمة)" : "Fee (Muslim)"}</span>
                <span className="text-[10px] text-teal-700 font-normal">
                  {isAr ? "ر.س" : "SAR"}
                </span>
              </label>
              <input
                type="number"
                min={1000}
                max={50000}
                value={priceMuslim}
                onChange={(e) => setPriceMuslim(Number(e.target.value))}
                className="w-full bg-teal-50/50 border border-teal-200 rounded-xl px-3.5 py-2.5 text-xs text-teal-900 font-mono font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>{isAr ? "سعر استقدام (غير مسلمة)" : "Fee (Non-Muslim)"}</span>
                <span className="text-[10px] text-slate-500 font-normal">
                  {isAr ? "ر.س" : "SAR"}
                </span>
              </label>
              <input
                type="number"
                min={1000}
                max={50000}
                value={priceNonMuslim}
                onChange={(e) => setPriceNonMuslim(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-mono font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "مدة الإنجاز والوصول المقدرة" : "Est. Arrival Timeline"}
              </label>
              <input
                type="text"
                value={visaProcessingDays}
                onChange={(e) => setVisaProcessingDays(e.target.value)}
                placeholder={isAr ? "30 - 45 يوم" : "30 - 45 days"}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isAr
                ? "ملاحظات وتعليمات الاستقدام من هذه الدولة (اختياري)"
                : "Recruitment Notes & Embassy Instructions (Optional)"}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isAr
                  ? "شروط السفارة، التخصصات المتوفرة، كفاءة اللغة، متطلبات الفحص الطبي..."
                  : "Embassy terms, vocations, language proficiency, medical check rules..."
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white resize-none"
            />
          </div>

          {/* Submit buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 transition shadow-md disabled:opacity-50 cursor-pointer active:scale-95"
            >
              {isPending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isAr ? "حفظ واعتماد الدولة" : "Save & Approve Country"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
