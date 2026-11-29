"use client";

import React, { useState, useTransition } from "react";
import {
  X,
  Globe2,
  Save,
  AlertCircle,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { updateCountryAction, deleteCountryAction } from "@/lib/actions/countries";
import type { RecruitmentCountryItem, UpdateCountryInput } from "@/types/country";
import { CountryFlag } from "@/components/ui/country-flag";
import { useTranslation } from "@/i18n/context";

interface EditCountryModalProps {
  country: RecruitmentCountryItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onDeleted?: (countryId: string) => void;
}

export function EditCountryModal({
  country,
  isOpen,
  onClose,
  onSuccess,
  onDeleted,
}: EditCountryModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [code, setCode] = useState(country.code);
  const [nameAr, setNameAr] = useState(country.nameAr);
  const [nameEn, setNameEn] = useState(country.nameEn);
  const [nationalityAr, setNationalityAr] = useState(country.nationalityAr);
  const [nationalityEn, setNationalityEn] = useState(country.nationalityEn);
  const [flagEmoji, setFlagEmoji] = useState(country.flagEmoji || "🌐");
  const [flagUrl, setFlagUrl] = useState(country.flagUrl || "");
  const [phonePrefix, setPhonePrefix] = useState(country.phonePrefix || "+");
  const [defaultSalary, setDefaultSalary] = useState(country.defaultSalary);
  const [defaultPrice, setDefaultPrice] = useState(country.defaultPrice);
  const [priceMuslim, setPriceMuslim] = useState<number>(country.priceMuslim ?? country.defaultPrice);
  const [priceNonMuslim, setPriceNonMuslim] = useState<number>(country.priceNonMuslim ?? country.defaultPrice);
  const [visaProcessingDays, setVisaProcessingDays] = useState(country.visaProcessingDays || (isAr ? "30 - 45 يوم" : "30 - 45 days"));
  const [isActive, setIsActive] = useState(country.isActive);
  const [displayOrder, setDisplayOrder] = useState(country.displayOrder);
  const [notes, setNotes] = useState(country.notes || "");

  const [isPending, startTransition] = useTransition();
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nameAr.trim() || !nameEn.trim()) {
      setErrorMsg(
        isAr
          ? "يرجى كتابة اسم الدولة بالعربية والإنجليزية"
          : "Please enter the country name in both Arabic and English"
      );
      return;
    }

    startTransition(async () => {
      const payload: UpdateCountryInput = {
        code: code.trim().toUpperCase(),
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        nationalityAr: nationalityAr.trim(),
        nationalityEn: nationalityEn.trim(),
        flagEmoji: flagEmoji.trim() || "🌐",
        flagUrl: flagUrl.trim() || `https://flagcdn.com/w80/${code.trim().toLowerCase()}.png`,
        phonePrefix: phonePrefix.trim() || "+",
        defaultSalary: Number(defaultSalary) || 1200,
        defaultPrice: Number(priceNonMuslim) || Number(defaultPrice) || 11500,
        priceMuslim: Number(priceMuslim) || Number(defaultPrice) || 11500,
        priceNonMuslim: Number(priceNonMuslim) || Number(defaultPrice) || 11500,
        visaProcessingDays: visaProcessingDays.trim(),
        isActive,
        displayOrder: Number(displayOrder) || 0,
        notes: notes.trim() || undefined,
      };

      const res = await updateCountryAction(country.id, payload);
      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setErrorMsg(res.error || (isAr ? "فشل تعديل بيانات الدولة" : "Failed to update country details"));
      }
    });
  };

  const handleDelete = async () => {
    if (country.linkedAgenciesCount && country.linkedAgenciesCount > 0) {
      alert(
        isAr
          ? `لا يمكن حذف دولة (${country.nameAr}) لوجود ${country.linkedAgenciesCount} وكالات خارجية مرتبطة بها. يرجى إيقاف تفعيل الدولة بدلاً من ذلك.`
          : `Cannot delete country (${country.nameEn}) because ${country.linkedAgenciesCount} overseas agencies are linked to it. Please deactivate the country instead.`
      );
      return;
    }

    if (
      !window.confirm(
        isAr
          ? `هل أنت متأكد من رغبتك في حذف دولة الاستقدام (${country.nameAr}) نهائياً؟`
          : `Are you sure you want to permanently delete country (${country.nameEn})?`
      )
    ) {
      return;
    }

    setIsDeleting(true);
    setErrorMsg(null);
    try {
      const res = await deleteCountryAction(country.id);
      if (res.success) {
        if (onDeleted) onDeleted(country.id);
        onClose();
      } else {
        setErrorMsg(res.error || (isAr ? "فشل حذف الدولة" : "Failed to delete country"));
      }
    } catch {
      setErrorMsg(isAr ? "حدث خطأ أثناء محاولة الحذف" : "Error occurred during deletion");
    } finally {
      setIsDeleting(false);
    }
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
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-slate-900">
                  {isAr ? "تعديل بيانات دولة الاستقدام" : "Edit Recruitment Country"}
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[10px] font-mono font-bold">
                  {country.code}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAr
                  ? "تحديث الأسعار المعتمدة، الرواتب، الشروط وحالة التفعيل"
                  : "Update approved prices, salaries, terms, and active status"}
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

          {/* Active status & order */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#207281] focus:ring-[#207281] accent-[#207281] cursor-pointer"
                />
                <span className="text-xs font-black text-slate-900">
                  {isAr ? "تفعيل دولة الاستقدام في النظام" : "Enable Country in System"}
                </span>
              </label>
              <p className="text-[11px] text-slate-500 mt-0.5 rtl:pr-6 ltr:pl-6">
                {isAr
                  ? "عند الإيقاف لن تظهر الدولة في خيارات إضافة المكاتب أو فلاتر العملاء."
                  : "When disabled, the country will not appear in agency forms or client filters."}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="text-xs font-bold text-slate-600">
                {isAr ? "الترتيب:" : "Order:"}
              </span>
              <input
                type="number"
                min={0}
                max={999}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-16 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-mono font-bold text-center"
              />
            </div>
          </div>

          {/* Code, Flag & Prefix */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "رمز الدولة (ISO Code)" : "ISO Country Code"}
              </label>
              <input
                type="text"
                maxLength={4}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono font-bold uppercase focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "رمز العلم (Emoji)" : "Flag Emoji"}
              </label>
              <input
                type="text"
                value={flagEmoji}
                onChange={(e) => setFlagEmoji(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white text-center"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "المفتاح الهاتفي الدولي" : "Phone Prefix"}
              </label>
              <input
                type="text"
                dir="ltr"
                value={phonePrefix}
                onChange={(e) => setPhonePrefix(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-[#207281] focus:bg-white text-left"
                required
              />
            </div>
          </div>

          {/* Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "اسم الدولة بالعربية" : "Country Name (Arabic)"}
              </label>
              <input
                type="text"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "اسم الدولة بالإنجليزية" : "Country Name (English)"}
              </label>
              <input
                type="text"
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-[#207281] focus:bg-white text-left"
                required
              />
            </div>
          </div>

          {/* Nationality */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "الجنسية بالعربية" : "Nationality (Arabic)"}
              </label>
              <input
                type="text"
                value={nationalityAr}
                onChange={(e) => setNationalityAr(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "الجنسية بالإنجليزية" : "Nationality (English)"}
              </label>
              <input
                type="text"
                dir="ltr"
                value={nationalityEn}
                onChange={(e) => setNationalityEn(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-[#207281] focus:bg-white text-left"
                required
              />
            </div>
          </div>

          {/* Financials & Duration (Muslim & Non-Muslim Prices) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? "الراتب الشهري (ر.س)" : "Monthly Salary (SAR)"}
              </label>
              <input
                type="number"
                min={500}
                max={5000}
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
                {isAr ? "مدة الإنجاز والوصول" : "Arrival Timeline"}
              </label>
              <input
                type="text"
                value={visaProcessingDays}
                onChange={(e) => setVisaProcessingDays(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#207281] focus:bg-white"
              />
            </div>
          </div>

          {/* Flag Preview & Auto-Sync */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CountryFlag
                code={code}
                name={isAr ? nameAr : nameEn}
                emoji={flagEmoji}
                format="svg"
                className="w-12 h-8 rounded-lg border border-slate-200 shadow-2xs shrink-0"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">
                  {isAr
                    ? "علم الدولة الرسمي مسجل تلقائياً من Flagcdn (SVG)"
                    : "Official flag auto-linked from Flagcdn (SVG)"}
                </div>
                <div className="text-[10px] text-slate-400 font-mono" dir="ltr">
                  https://flagcdn.com/{code.toLowerCase()}.svg
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFlagUrl(`https://flagcdn.com/${code.toLowerCase()}.svg`)}
              className="text-[11px] font-bold text-[#207281] hover:underline cursor-pointer"
            >
              {isAr ? "تحديث الرابط" : "Update URL"}
            </button>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? "ملاحظات داخلية" : "Internal Notes"}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white resize-none"
            />
          </div>

          {/* Linked agencies notice */}
          {country.linkedAgenciesCount !== undefined && country.linkedAgenciesCount > 0 && (
            <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#207281] shrink-0" />
              <span>
                {isAr ? (
                  <>
                    مرتبط بهذه الدولة حالياً <strong>{country.linkedAgenciesCount} وكالات ومكاتب إرسال خارجية</strong> معتمدة.
                  </>
                ) : (
                  <>
                    Currently linked to <strong>{country.linkedAgenciesCount} accredited overseas recruitment agencies</strong>.
                  </>
                )}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              disabled={isDeleting || (country.linkedAgenciesCount !== undefined && country.linkedAgenciesCount > 0)}
              onClick={handleDelete}
              className="px-4 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              title={
                country.linkedAgenciesCount
                  ? isAr
                    ? "لا يمكن الحذف لوجود مكاتب مرتبطة"
                    : "Cannot delete country with linked agencies"
                  : isAr
                  ? "حذف الدولة"
                  : "Delete Country"
              }
            >
              <Trash2 className="w-4 h-4" />
              <span>
                {isDeleting
                  ? isAr
                    ? "جاري الحذف..."
                    : "Deleting..."
                  : isAr
                  ? "حذف الدولة"
                  : "Delete Country"}
              </span>
            </button>

            <div className="flex items-center gap-2">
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
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 transition shadow-md disabled:opacity-50 cursor-pointer"
              >
                {isPending ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isAr ? "حفظ التعديلات" : "Save Changes"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
