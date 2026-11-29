"use client";

import React, { useState } from "react";
import {
  Check,
  X,
  RefreshCw,
  AlertCircle,
  User,
  CreditCard,
  Calendar,
  FileText,
  MapPin,
  Phone,
  UserCog,
} from "lucide-react";
import { RecruitmentContractItem } from "@/lib/actions/operations";
import { HijriDatePicker } from "@/components/ui/hijri-date-picker";
import { useTranslation } from "@/lib/i18n";

interface InlineClientEditorProps {
  contract: RecruitmentContractItem;
  onSave: (
    contractId: string,
    clientId: string,
    data: {
      fullName: string;
      nationalId: string;
      primaryPhone: string;
      secondaryPhone?: string | null;
      hijriBirthDate?: string | null;
      visaNumber: string;
      arrivalCity?: string | null;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

export function InlineClientEditor({
  contract,
  onSave,
  onCancel,
}: InlineClientEditorProps) {
  const { language, direction } = useTranslation();
  const isAr = language === "ar";

  const isPlaceholderClient = contract.client.fullName === "بانتظار تسجيل بيانات العميل";
  const [fullName, setFullName] = useState(isPlaceholderClient ? "" : (contract.client.fullName || ""));
  const [nationalId, setNationalId] = useState(isPlaceholderClient ? "" : (contract.client.nationalId || ""));
  const [hijriBirthDate, setHijriBirthDate] = useState(
    contract.client.hijriBirthDate || ""
  );
  const [visaNumber, setVisaNumber] = useState(isPlaceholderClient ? "" : (contract.visaNumber || ""));
  const [arrivalCity, setArrivalCity] = useState(contract.arrivalCity || (isAr ? "القصيم" : "Qassim"));
  const [primaryPhone, setPrimaryPhone] = useState(
    isPlaceholderClient ? "" : (contract.client.primaryPhone || "")
  );
  const [secondaryPhone, setSecondaryPhone] = useState(
    contract.client.secondaryPhone || ""
  );

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const trimmedName = fullName.trim();
    const cleanNationalId = nationalId.replace(/\D/g, "").trim();
    const cleanVisaNumber = visaNumber.replace(/\D/g, "").trim();
    const trimmedPhone = primaryPhone.trim();

    if (!trimmedName) {
      setError(isAr ? "يرجى إدخال اسم العميل" : "Please enter client name");
      return;
    }
    if (cleanNationalId.length !== 10) {
      setError(isAr ? "رقم الهوية يجب أن يتكون من 10 أرقام بالضبط" : "National ID must be exactly 10 digits");
      return;
    }
    if (cleanVisaNumber.length !== 10) {
      setError(isAr ? "رقم التأشيرة يجب أن يتكون من 10 أرقام بالضبط" : "Visa number must be exactly 10 digits");
      return;
    }
    if (!trimmedPhone) {
      setError(isAr ? "رقم الجوال الأساسي مطلوب" : "Primary phone is required");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const res = await onSave(contract.id, contract.client.id, {
        fullName: trimmedName,
        nationalId: cleanNationalId,
        primaryPhone: trimmedPhone,
        secondaryPhone: secondaryPhone.trim() || null,
        hijriBirthDate: hijriBirthDate.trim() || null,
        visaNumber: cleanVisaNumber,
        arrivalCity: arrivalCity.trim() || (isAr ? "القصيم" : "Qassim"),
      });

      if (res.success) {
        onCancel(); // Close the inline editor
      } else {
        setError(res.error || (isAr ? "فشل حفظ التعديلات" : "Failed to save changes"));
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : (isAr ? "حدث خطأ غير متوقع أثناء الحفظ" : "An unexpected error occurred")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onCancel();
    }
  };

  return (
    <div
      dir={direction}
      onKeyDown={handleKeyDown}
      className="bg-gradient-to-b from-amber-50/70 via-white to-amber-50/40 border-2 border-amber-300/80 rounded-2xl p-3 shadow-md text-xs space-y-2.5 min-w-[280px] max-w-[340px] animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Editor Header */}
      <div className="flex items-center justify-between border-b border-amber-200/70 pb-2">
        <div className="flex items-center gap-1.5 font-black text-amber-900 text-xs">
          <UserCog className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {isPlaceholderClient
              ? isAr
                ? "تسجيل بيانات العميل والتأشيرة"
                : "Register Client & Visa Details"
              : isAr
                ? "تعديل بيانات العميل والتأشيرة"
                : "Edit Client & Visa Details"}
          </span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-amber-100/60 transition-colors cursor-pointer"
          title={isAr ? "إلغاء التعديل (Esc)" : "Cancel editing (Esc)"}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {isPlaceholderClient && (
        <div className="p-2 rounded-xl bg-amber-100/80 border border-amber-300 text-amber-900 text-[11px] leading-tight font-medium">
          {isAr
            ? "عقد استقدام بالاسم: الحقول فارغة لتسجيل بيانات الكفيل الجديد ورقم التأشيرة لمتابعة مسار مساند."
            : "Named recruitment: Fields are open to register sponsor details and visa number."}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-bold flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Field: Full Name */}
      <div>
        <label htmlFor={`inline-client-name-${contract.id}`} className="text-xs text-slate-700 font-bold block mb-1 flex items-center gap-1">
          <User className="w-3.5 h-3.5 text-slate-500" />
          <span>{isAr ? "اسم العميل الرباعي:" : "Client Full Name:"}</span>
        </label>
        <input
          id={`inline-client-name-${contract.id}`}
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={isAr ? "مثال: سلطان بن فهد المطيري" : "e.g. Sultan Al-Mutairi"}
          className="w-full min-h-[40px] text-xs font-bold px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281] focus:ring-1 focus:ring-[#207281]"
        />
      </div>

      {/* Row: National ID & Hijri Birth Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label htmlFor={`inline-client-nid-${contract.id}`} className="text-xs text-slate-700 font-bold block mb-1 flex items-center gap-1">
            <CreditCard className="w-3.5 h-3.5 text-slate-500" />
            <span>{isAr ? "رقم الهوية:" : "National ID:"}</span>
          </label>
          <input
            id={`inline-client-nid-${contract.id}`}
            type="text"
            maxLength={10}
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ""))}
            placeholder={isAr ? "10 أرقام" : "10 digits"}
            className="w-full min-h-[40px] text-xs font-mono font-bold px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
          />
        </div>
        <div>
          <span className="text-xs text-slate-700 font-bold block mb-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>{isAr ? "الميلاد هجري:" : "Hijri Birth Date:"}</span>
          </span>
          <HijriDatePicker
            value={hijriBirthDate}
            onChange={(val) => setHijriBirthDate(val)}
            placeholder={isAr ? "1405/08/12هـ" : "1405/08/12H"}
          />
        </div>
      </div>

      {/* Row: Visa Number & Arrival City */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label htmlFor={`inline-client-visa-${contract.id}`} className="text-xs text-slate-700 font-bold block mb-1 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-[#207281]" />
            <span className="text-[#207281]">{isAr ? "رقم التأشيرة:" : "Visa Number:"}</span>
          </label>
          <input
            id={`inline-client-visa-${contract.id}`}
            type="text"
            maxLength={10}
            value={visaNumber}
            onChange={(e) => setVisaNumber(e.target.value.replace(/\D/g, ""))}
            placeholder={isAr ? "10 أرقام" : "10 digits"}
            className="w-full min-h-[40px] text-xs font-mono font-bold px-2.5 py-1.5 bg-teal-50/50 border border-[#207281] rounded-lg text-[#207281] focus:outline-hidden focus:ring-1 focus:ring-[#207281]"
          />
        </div>
        <div>
          <label htmlFor={`inline-client-city-${contract.id}`} className="text-xs text-slate-700 font-bold block mb-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-500" />
            <span>{isAr ? "المدينة / الوجهة:" : "City / Dest:"}</span>
          </label>
          <input
            id={`inline-client-city-${contract.id}`}
            type="text"
            value={arrivalCity}
            onChange={(e) => setArrivalCity(e.target.value)}
            placeholder={isAr ? "عنيزة، الرياض..." : "Riyadh, Qassim..."}
            className="w-full min-h-[40px] text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
          />
        </div>
      </div>

      {/* Row: Primary Phone & Secondary Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label htmlFor={`inline-client-phone1-${contract.id}`} className="text-xs text-slate-700 font-bold block mb-1 flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-emerald-700" />
            <span>{isAr ? "الجوال الأساسي:" : "Primary Phone:"}</span>
          </label>
          <input
            id={`inline-client-phone1-${contract.id}`}
            type="text"
            value={primaryPhone}
            onChange={(e) => setPrimaryPhone(e.target.value)}
            placeholder="05xxxxxxxx"
            className="w-full min-h-[40px] text-xs font-mono font-bold px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
          />
        </div>
        <div>
          <label htmlFor={`inline-client-phone2-${contract.id}`} className="text-xs text-slate-700 font-bold block mb-1 flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-slate-500" />
            <span>{isAr ? "جوال إضافي:" : "Secondary Phone:"}</span>
          </label>
          <input
            id={`inline-client-phone2-${contract.id}`}
            type="text"
            value={secondaryPhone}
            onChange={(e) => setSecondaryPhone(e.target.value)}
            placeholder={isAr ? "اختياري" : "Optional"}
            className="w-full min-h-[40px] text-xs font-mono px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200/60">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
        >
          {isAr ? "إلغاء" : "Cancel"}
        </button>
        <button
          type="button"
          onClick={() => handleSubmit()}
          disabled={isSaving}
          className="px-3.5 py-1.5 rounded-lg bg-[#207281] hover:bg-[#1a5d6a] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer disabled:opacity-50 active:scale-95"
        >
          {isSaving ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
          <span>{isSaving ? (isAr ? "جاري الحفظ..." : "Saving...") : (isAr ? "حفظ التعديلات ✓" : "Save Changes ✓")}</span>
        </button>
      </div>
    </div>
  );
}
