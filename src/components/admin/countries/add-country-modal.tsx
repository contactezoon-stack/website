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

interface AddCountryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (countryId: string) => void;
}

export function AddCountryModal({ isOpen, onClose, onSuccess }: AddCountryModalProps) {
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
  const [visaProcessingDays, setVisaProcessingDays] = useState("30 - 45 يوم");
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
      setErrorMsg("يرجى اختيار دولة من القائمة أو إدخال رمز الدولة (ISO Code)");
      return;
    }
    if (!nameAr.trim() || !nameEn.trim()) {
      setErrorMsg("يرجى التأكد من اسم الدولة بالعربية والإنجليزية");
      return;
    }
    if (!nationalityAr.trim() || !nationalityEn.trim()) {
      setErrorMsg("يرجى التأكد من مسمى الجنسية بالعربية والإنجليزية");
      return;
    }

    startTransition(async () => {
      // Auto-construct Flagcdn SVG URL if not already set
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
        visaProcessingDays: visaProcessingDays.trim() || "30 - 45 يوم",
        isActive: true,
        displayOrder: 99,
        notes: notes.trim() || undefined,
      };

      const res = await createCountryAction(payload);
      if (res.success && res.countryId) {
        onSuccess(res.countryId);
        onClose();
      } else {
        setErrorMsg(res.error || "فشل حفظ دولة الاستقدام");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-100">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-teal-50/70 via-slate-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white border border-teal-200 flex items-center justify-center text-[#207281] shadow-2xs">
              <Globe2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                إضافة دولة استقدام جديدة
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                اختر الدولة من القائمة ليتم ربط العلم والبيانات تلقائياً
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

          {/* 1. Country Selector (The Main Select requested by user) */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50/90 via-emerald-50/40 to-slate-50 border-2 border-teal-500/30 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#207281]" />
                <span>اختر الدولة من قائمة دول العالم (Select Country)</span>
                <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-bold text-teal-800 bg-teal-100/90 px-2.5 py-0.5 rounded-full border border-teal-200">
                تسجيل العلم تلقائياً ⚡
              </span>
            </div>
            
            <p className="text-[11px] text-slate-600">
              اختر الدولة أو ابحث عنها وسيتم تلقائياً استدعاء علمها الرسمي وتسجيل رابطه ومفتاحها الدولي ومسمياتها باللغتين:
            </p>

            {/* Custom Searchable Combobox with all 252 world countries */}
            <CountrySelectCombobox
              value={selectedCode}
              onChange={handleSelectCountry}
              placeholder="اضغط هنا للبحث واختيار الدولة من بين 252 دولة..."
            />
          </div>

          {/* 2. Live Flag & Info Preview Card (Shows when a country is selected) */}
          {code && (
            <div className="p-4 rounded-2xl bg-white border-2 border-teal-500/30 shadow-xs flex items-center justify-between gap-4 animate-in fade-in duration-200">
              <div className="flex items-center gap-3.5">
                <div className="relative shrink-0">
                  <CountryFlag
                    code={code}
                    name={nameAr}
                    emoji={flagEmoji}
                    format="svg"
                    className="w-14 h-10 rounded-xl border border-slate-200 shadow-2xs"
                  />
                  <span className="text-base absolute -bottom-1 -left-1 select-none">
                    {flagEmoji}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-black text-slate-900">{nameAr}</h4>
                    <span className="text-xs font-sans text-slate-500">({nameEn})</span>
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-200">
                      {code}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 mt-1 flex-wrap">
                    <span>الجنسية: <strong className="text-slate-800">{nationalityAr}</strong> ({nationalityEn})</span>
                    <span>•</span>
                    <span>المفتاح: <strong className="font-mono text-[#207281]">{phonePrefix}</strong></span>
                  </div>
                </div>
              </div>

              <div className="text-start sm:text-end shrink-0">
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>علم SVG مسجل</span>
                </span>
              </div>
            </div>
          )}

          {/* 3. Editable Country Details (Pre-filled from select) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                رمز الدولة (ISO Code) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                maxLength={4}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="مثال: PH أو VN"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono font-bold uppercase focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                رمز الإيموجي أو العلم
              </label>
              <input
                type="text"
                value={flagEmoji}
                onChange={(e) => setFlagEmoji(e.target.value)}
                placeholder="مثال: 🇵🇭"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white text-center"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                المفتاح الهاتفي الدولي <span className="text-rose-500">*</span>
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
                اسم الدولة بالعربية <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder="مثال: فيتنام"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                اسم الدولة بالإنجليزية (English Name) <span className="text-rose-500">*</span>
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
                مسمى الجنسية بالعربية <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nationalityAr}
                onChange={(e) => setNationalityAr(e.target.value)}
                placeholder="مثال: فيتنامية"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                مسمى الجنسية بالإنجليزية <span className="text-rose-500">*</span>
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
                الراتب الشهري المقترح (ر.س)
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
                <span>سعر استقدام (مسلمة)</span>
                <span className="text-[10px] text-teal-700 font-normal">ر.س</span>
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
                <span>سعر استقدام (غير مسلمة)</span>
                <span className="text-[10px] text-slate-500 font-normal">ر.س</span>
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
                مدة الإنجاز والوصول المقدرة
              </label>
              <input
                type="text"
                value={visaProcessingDays}
                onChange={(e) => setVisaProcessingDays(e.target.value)}
                placeholder="30 - 45 يوم"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ملاحظات وتعليمات الاستقدام من هذه الدولة (اختياري)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="شروط السفارة، التخصصات المتوفرة، كفاءة اللغة، متطلبات الفحص الطبي..."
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
              إلغاء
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
              <span>حفظ واعتماد الدولة</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
