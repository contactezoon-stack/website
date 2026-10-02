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
  const isPlaceholderClient = contract.client.fullName === "بانتظار تسجيل بيانات العميل";
  const [fullName, setFullName] = useState(isPlaceholderClient ? "" : (contract.client.fullName || ""));
  const [nationalId, setNationalId] = useState(isPlaceholderClient ? "" : (contract.client.nationalId || ""));
  const [hijriBirthDate, setHijriBirthDate] = useState(
    contract.client.hijriBirthDate || ""
  );
  const [visaNumber, setVisaNumber] = useState(isPlaceholderClient ? "" : (contract.visaNumber || ""));
  const [arrivalCity, setArrivalCity] = useState(contract.arrivalCity || "القصيم");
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
      setError("يرجى إدخال اسم العميل");
      return;
    }
    if (cleanNationalId.length !== 10) {
      setError("رقم الهوية يجب أن يتكون من 10 أرقام بالضبط");
      return;
    }
    if (cleanVisaNumber.length !== 10) {
      setError("رقم التأشيرة يجب أن يتكون من 10 أرقام بالضبط");
      return;
    }
    if (!trimmedPhone) {
      setError("رقم الجوال الأساسي مطلوب");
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
        arrivalCity: arrivalCity.trim() || "القصيم",
      });

      if (res.success) {
        onCancel(); // Close the inline editor
      } else {
        setError(res.error || "فشل حفظ التعديلات");
      }
    } catch (err: any) {
      setError(err?.message || "حدث خطأ غير متوقع أثناء الحفظ");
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
      onKeyDown={handleKeyDown}
      className="bg-gradient-to-b from-amber-50/70 via-white to-amber-50/40 border-2 border-amber-300/80 rounded-2xl p-3 shadow-md text-xs space-y-2.5 min-w-[280px] max-w-[340px] animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Editor Header */}
      <div className="flex items-center justify-between border-b border-amber-200/70 pb-2">
        <div className="flex items-center gap-1.5 font-black text-amber-900 text-xs">
          <UserCog className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{isPlaceholderClient ? "تسجيل بيانات العميل والتأشيرة" : "تعديل بيانات العميل والتأشيرة"}</span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-amber-100/60 transition-colors cursor-pointer"
          title="إلغاء التعديل (Esc)"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {isPlaceholderClient && (
        <div className="p-2 rounded-xl bg-amber-100/80 border border-amber-300 text-amber-900 text-[11px] leading-tight font-medium">
          عقد استقدام بالاسم: الحقول فارغة لتسجيل بيانات الكفيل الجديد ورقم التأشيرة لمتابعة مسار مساند.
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
        <label className="text-[10px] text-slate-600 font-bold block mb-1 flex items-center gap-1">
          <User className="w-3 h-3 text-slate-400" />
          <span>اسم العميل الرباعي:</span>
        </label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="مثال: سلطان بن فهد المطيري"
          className="w-full text-xs font-bold px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281] focus:ring-1 focus:ring-[#207281]"
        />
      </div>

      {/* Row: National ID & Hijri Birth Date */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-slate-600 font-bold block mb-1 flex items-center gap-1">
            <CreditCard className="w-3 h-3 text-slate-400" />
            <span>رقم الهوية:</span>
          </label>
          <input
            type="text"
            maxLength={10}
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ""))}
            placeholder="10 أرقام"
            className="w-full text-xs font-mono font-bold px-2 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-600 font-bold block mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>الميلاد هجري:</span>
          </label>
          <HijriDatePicker
            value={hijriBirthDate}
            onChange={(val) => setHijriBirthDate(val)}
            placeholder="1405/08/12هـ"
          />
        </div>
      </div>

      {/* Row: Visa Number & Arrival City */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-slate-600 font-bold block mb-1 flex items-center gap-1">
            <FileText className="w-3 h-3 text-[#207281]" />
            <span className="text-[#207281]">رقم التأشيرة:</span>
          </label>
          <input
            type="text"
            maxLength={10}
            value={visaNumber}
            onChange={(e) => setVisaNumber(e.target.value.replace(/\D/g, ""))}
            placeholder="10 أرقام"
            className="w-full text-xs font-mono font-bold px-2 py-1.5 bg-teal-50/50 border border-[#207281] rounded-lg text-[#207281] focus:outline-hidden focus:ring-1 focus:ring-[#207281]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-600 font-bold block mb-1 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400" />
            <span>المدينة / الوجهة:</span>
          </label>
          <input
            type="text"
            value={arrivalCity}
            onChange={(e) => setArrivalCity(e.target.value)}
            placeholder="عنيزة، الرياض..."
            className="w-full text-xs px-2 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
          />
        </div>
      </div>

      {/* Row: Primary Phone & Secondary Phone */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-slate-600 font-bold block mb-1 flex items-center gap-1">
            <Phone className="w-3 h-3 text-emerald-600" />
            <span>الجوال الأساسي:</span>
          </label>
          <input
            type="text"
            value={primaryPhone}
            onChange={(e) => setPrimaryPhone(e.target.value)}
            placeholder="05xxxxxxxx"
            className="w-full text-xs font-mono font-bold px-2 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-600 font-bold block mb-1 flex items-center gap-1">
            <Phone className="w-3 h-3 text-slate-400" />
            <span>جوال إضافي:</span>
          </label>
          <input
            type="text"
            value={secondaryPhone}
            onChange={(e) => setSecondaryPhone(e.target.value)}
            placeholder="اختياري"
            className="w-full text-xs font-mono px-2 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#207281]"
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
          إلغاء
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
          <span>{isSaving ? "جاري الحفظ..." : "حفظ التعديلات ✓"}</span>
        </button>
      </div>
    </div>
  );
}
