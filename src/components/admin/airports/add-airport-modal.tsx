"use client";

import React, { useState } from "react";
import { X, Plane, Check, AlertCircle } from "lucide-react";
import { createAirportAction } from "@/lib/actions/airports";
import { type AirportItem, type CreateAirportInput, AIRPORT_COLOR_PRESETS } from "@/types/airport";
import { useTranslation } from "@/i18n/context";

interface AddAirportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAirportAdded: (airport: AirportItem) => void;
}

export function AddAirportModal({
  isOpen,
  onClose,
  onAirportAdded,
}: AddAirportModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [formData, setFormData] = useState<CreateAirportInput>({
    iataCode: "",
    icaoCode: "",
    nameAr: "",
    nameEn: "",
    shortNameAr: "",
    shortNameEn: "",
    cityNameAr: "",
    cityNameEn: "",
    countryCode: "SA",
    countryNameAr: "المملكة العربية السعودية",
    isInternational: true,
    isActive: true,
    displayOrder: 10,
    additionalPrice: 0,
    colorTheme: "teal",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    const iata = formData.iataCode.trim().toUpperCase();
    if (!iata || iata.length < 3 || iata.length > 5) {
      setErrorMessage(
        isAr
          ? "رمز المطار (IATA Code) يجب أن يتكون من 3 إلى 5 أحرف إنجليزية كبيرة (مثل RUH أو ELQ)."
          : "Airport IATA code must be 3 to 5 uppercase letters (e.g. RUH or ELQ)."
      );
      return;
    }
    if (!formData.nameAr.trim() || !formData.nameEn.trim()) {
      setErrorMessage(
        isAr
          ? "يرجى كتابة الاسم الرسمي للمطار باللغتين العربية والإنجليزية."
          : "Please enter the official airport name in both Arabic and English."
      );
      return;
    }
    if (!formData.cityNameAr.trim() || !formData.cityNameEn.trim()) {
      setErrorMessage(
        isAr
          ? "يرجى كتابة اسم المدينة بالعربية والإنجليزية."
          : "Please enter the city name in both Arabic and English."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createAirportAction({
        ...formData,
        iataCode: iata,
      });

      if (res.success && res.airport) {
        onAirportAdded(res.airport);
        onClose();
        // Reset form
        setFormData({
          iataCode: "",
          icaoCode: "",
          nameAr: "",
          nameEn: "",
          shortNameAr: "",
          shortNameEn: "",
          cityNameAr: "",
          cityNameEn: "",
          countryCode: "SA",
          countryNameAr: "المملكة العربية السعودية",
          isInternational: true,
          isActive: true,
          displayOrder: 10,
          additionalPrice: 0,
          colorTheme: "teal",
          notes: "",
        });
      } else {
        setErrorMessage(res.error || (isAr ? "فشل حفظ بيانات المطار، يرجى المحاولة ثانية." : "Failed to save airport, please try again."));
      }
    } catch {
      setErrorMessage(isAr ? "حدث خطأ أثناء الاتصال بالخادم." : "Connection error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const colorThemes = [
    { key: "teal", label: isAr ? "بترولي كفاءة" : "Kafaa Teal", class: "bg-[#207281]" },
    { key: "blue", label: isAr ? "أزرق ملكي" : "Royal Blue", class: "bg-blue-600" },
    { key: "indigo", label: isAr ? "نيلي" : "Indigo", class: "bg-indigo-600" },
    { key: "amber", label: isAr ? "ذهبي / عنبري" : "Amber / Gold", class: "bg-amber-600" },
    { key: "emerald", label: isAr ? "زمردي" : "Emerald", class: "bg-emerald-600" },
    { key: "purple", label: isAr ? "بنفسجي" : "Purple", class: "bg-purple-600" },
    { key: "cyan", label: isAr ? "سماوي" : "Cyan", class: "bg-cyan-600" },
    { key: "rose", label: isAr ? "وردي داكن" : "Rose", class: "bg-rose-600" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 overflow-y-auto" dir={direction}>
      <div
        className={`relative w-full max-w-2xl bg-white dark:bg-[#182023] rounded-2xl border border-[#e2dfda] dark:border-[#283438] p-6 max-h-[90vh] overflow-y-auto ${
          isAr ? "text-right" : "text-left"
        }`}
        style={{ boxShadow: "0 4px 20px -2px rgba(0, 0, 0, 0.1)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e2dfda] dark:border-[#283438]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#eaf5f7] dark:bg-[#1f2c30] text-[#248895]">
              <Plane className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111618] dark:text-white">
                {isAr ? "إضافة مطار استقبال جديد" : "Add New Arrival Airport"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? "تسجيل مطار وصول معتمد ليظهر ديناميكياً في مسار عمليات مساند وتتبع الرحلات"
                  : "Register accredited arrival airport to dynamically populate in Musaned operations"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-[#202b2f] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Row 1: Codes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "كود المطار IATA (إلزامي)" : "IATA Code (Required)"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={5}
                placeholder={isAr ? "مثال: ELQ أو RUH أو JED" : "e.g. ELQ, RUH, JED"}
                value={formData.iataCode}
                onChange={(e) =>
                  setFormData({ ...formData, iataCode: e.target.value.toUpperCase() })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm font-mono uppercase text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                {isAr ? "رمز اتحاد النقل الجوي المكون من 3 أحرف" : "3-letter International Air Transport code"}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "كود المطار المنظمة الدولية ICAO (اختياري)" : "ICAO Code (Optional)"}
              </label>
              <input
                type="text"
                maxLength={5}
                placeholder={isAr ? "مثال: OEGS أو OERK" : "e.g. OEGS or OERK"}
                value={formData.icaoCode || ""}
                onChange={(e) =>
                  setFormData({ ...formData, icaoCode: e.target.value.toUpperCase() })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm font-mono uppercase text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                {isAr ? "رمز المنظمة الدولية للطيران المدني" : "4-letter International Civil Aviation code"}
              </span>
            </div>
          </div>

          {/* Row 2: Official Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "اسم المطار بالعربية" : "Airport Name (Arabic)"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={isAr ? "مطار الأمير نايف بن عبدالعزيز الدولي بالقصيم" : "مطار الأمير نايف بالقصيم"}
                value={formData.nameAr}
                onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "اسم المطار بالإنجليزية" : "Airport Name (English)"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                dir="ltr"
                placeholder="Prince Naif Bin Abdulaziz Int. Airport"
                value={formData.nameEn}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895] text-left"
              />
            </div>
          </div>

          {/* Row 3: Short Names for Dropdowns & Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "الاسم المختصر بالعربية (للقوائم السريعة)" : "Short Name (Arabic)"}
              </label>
              <input
                type="text"
                placeholder={isAr ? "مثال: مطار القصيم" : "مطار القصيم"}
                value={formData.shortNameAr || ""}
                onChange={(e) =>
                  setFormData({ ...formData, shortNameAr: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "الاسم المختصر بالإنجليزية" : "Short Name (English)"}
              </label>
              <input
                type="text"
                dir="ltr"
                placeholder="e.g. Gassim Airport"
                value={formData.shortNameEn || ""}
                onChange={(e) =>
                  setFormData({ ...formData, shortNameEn: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895] text-left"
              />
            </div>
          </div>

          {/* Row 4: City & Region */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "المدينة / المنطقة بالعربية" : "City / Region (Arabic)"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={isAr ? "مثال: القصيم / بريدة" : "القصيم / بريدة"}
                value={formData.cityNameAr}
                onChange={(e) =>
                  setFormData({ ...formData, cityNameAr: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "المدينة بالإنجليزية" : "City (English)"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                dir="ltr"
                placeholder="e.g. Al-Qassim / Buraidah"
                value={formData.cityNameEn}
                onChange={(e) =>
                  setFormData({ ...formData, cityNameEn: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895] text-left"
              />
            </div>
          </div>

          {/* Row 5: Type & Order & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "نوع المطار" : "Airport Type"}
              </label>
              <select
                value={formData.isInternational ? "international" : "domestic"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isInternational: e.target.value === "international",
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              >
                <option value="international">
                  {isAr ? "مطار دولي (رحلات خارجية)" : "International (Overseas)"}
                </option>
                <option value="domestic">
                  {isAr ? "مطار داخلي / إقليمي" : "Domestic / Regional"}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "ترتيب العرض بالقائمة" : "Display Order"}
              </label>
              <input
                type="number"
                min={1}
                max={999}
                value={formData.displayOrder ?? 10}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    displayOrder: parseInt(e.target.value) || 10,
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white font-mono focus:outline-hidden focus:border-[#248895]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "حالة التفعيل" : "Status"}
              </label>
              <select
                value={formData.isActive ? "active" : "inactive"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isActive: e.target.value === "active",
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              >
                <option value="active">
                  {isAr ? "نشط (يظهر في الاختيارات)" : "Active (Visible in choices)"}
                </option>
                <option value="inactive">
                  {isAr ? "معطل مؤقتاً" : "Temporarily Inactive"}
                </option>
              </select>
            </div>
          </div>

          {/* Row 6: Additional Airport Fee / التسعيرة الإضافية للمطار */}
          <div className="p-4 rounded-2xl bg-[#f0f8f9] dark:bg-[#19272b] border border-[#248895]/25 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#1b6b77] dark:text-[#58c0ce] flex items-center gap-1.5">
                <span>💰</span>
                <span>
                  {isAr
                    ? "رسوم وتكلفة الاستقبال الإضافية بالمطار (ر.س)"
                    : "Airport Reception Surcharge (SAR)"}
                </span>
              </label>
              <span className="text-[10px] text-slate-500 font-medium">
                {isAr ? "تضاف على إجمالي تكلفة الاستقدام" : "Added to total recruitment price"}
              </span>
            </div>
            <div className="relative">
              <input
                type="number"
                min={0}
                step={50}
                placeholder="0"
                value={formData.additionalPrice ?? 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    additionalPrice: Math.max(0, parseInt(e.target.value) || 0),
                  })
                }
                className="w-full rtl:ps-3.5 rtl:pe-12 ltr:pe-12 ltr:ps-3.5 py-2.5 rounded-xl border border-[#248895]/30 bg-white dark:bg-[#111618] text-sm font-mono font-bold text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895]"
              />
              <span className="absolute rtl:end-3.5 ltr:right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#248895] pointer-events-none">
                {isAr ? "ر.س" : "SAR"}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              💡{" "}
              {isAr ? (
                <>
                  <strong>توضيح التسعيرة:</strong> مثلاً إذا كان استقدام العاملة 12,000 ر.س والرسوم هنا 500 ر.س، سيصبح المجموع 12,500 ر.س. ضع <strong>0</strong> إذا كان الاستقبال بدون رسوم إضافية.
                </>
              ) : (
                <>
                  <strong>Pricing Note:</strong> If recruitment cost is 12,000 SAR and airport surcharge is 500 SAR, total will be 12,500 SAR. Enter <strong>0</strong> if no surcharge applies.
                </>
              )}
            </p>
          </div>

          {/* Row 7: Color Theme Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {isAr ? "لون شارة المطار في جداول العمليات" : "Airport Badge Theme Color"}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {colorThemes.map((c) => {
                const isSelected = formData.colorTheme === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setFormData({ ...formData, colorTheme: c.key })}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[#248895] bg-[#eaf5f7] dark:bg-[#1f2c30] text-[#111618] dark:text-white font-medium"
                        : "border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${c.class}`} />
                    <span className="truncate">{c.label}</span>
                    {isSelected && (
                      <Check className={`w-3.5 h-3.5 text-[#248895] ${isAr ? "mr-auto" : "ml-auto"}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 8: Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {isAr ? "ملاحظات داخلية (اختياري)" : "Internal Notes (Optional)"}
            </label>
            <textarea
              rows={2}
              placeholder={
                isAr
                  ? "مثال: تعليمات فريق الاستقبال بالمطار، بوابات القدوم الدولي، إلخ..."
                  : "e.g. Reception team instructions, international arrival terminal, etc."
              }
              value={formData.notes || ""}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] bg-white dark:bg-[#111618] text-sm text-[#111618] dark:text-white focus:outline-hidden focus:border-[#248895] resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#e2dfda] dark:border-[#283438]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202b2f] transition-colors cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#248895] hover:bg-[#1b6b77] text-white text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isAr ? "جاري الحفظ..." : "Saving..."}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isAr ? "إضافة المطار الآن" : "Add Airport Now"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
