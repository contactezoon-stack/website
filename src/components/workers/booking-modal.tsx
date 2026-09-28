"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  FileCheck2,
  CheckCircle2,
  MessageCircle,
  Loader2,
  User,
  Phone,
  CreditCard,
  MapPin,
  AlertCircle,
  Lock,
} from "lucide-react";
import Image from "next/image";
import { WorkerCV } from "@/types/worker";
import { useTranslation } from "@/i18n/context";
import { submitPublicBookingAction } from "@/lib/actions/bookings";
import { publicBookingSchema } from "@/lib/validations/booking";

interface BookingModalProps {
  worker: WorkerCV;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (trackingCode: string) => void;
}

export function BookingModal({
  worker,
  isOpen,
  onClose,
  onSuccess,
}: BookingModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [mounted, setMounted] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [clientIdNumber, setClientIdNumber] = useState("");
  const [hijriBirthDate, setHijriBirthDate] = useState("");
  const [visaNumber, setVisaNumber] = useState("");
  const [clientCity, setClientCity] = useState("عنيزة");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  const isReserved = worker.status === "reserved";
  const isContracted = worker.status === "contracted";
  const isUnavailable = isReserved || isContracted;

  if (!isOpen || !mounted) return null;

  // Real-time Numeric Enforcement: strictly rejects any non-digit input
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setClientPhone(digitsOnly);
    if (fieldErrors.clientPhone) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.clientPhone;
        return next;
      });
    }
  };

  const handleSecondaryPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setSecondaryPhone(digitsOnly);
    if (fieldErrors.secondaryPhone) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.secondaryPhone;
        return next;
      });
    }
  };

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setClientIdNumber(digitsOnly);
    if (fieldErrors.clientIdNumber) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.clientIdNumber;
        return next;
      });
    }
  };

  const handleVisaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setVisaNumber(digitsOnly);
    if (fieldErrors.visaNumber) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.visaNumber;
        return next;
      });
    }
  };

  const handleHijriChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHijriBirthDate(e.target.value);
    if (fieldErrors.hijriBirthDate) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.hijriBirthDate;
        return next;
      });
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setClientName(e.target.value);
    if (fieldErrors.clientName) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.clientName;
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isUnavailable) {
      setError(
        isAr
          ? "عذراً، هذه العاملة محجوزة مؤقتاً أو تم التعاقد معها ولا يمكن حجزها الآن."
          : "Sorry, this worker is temporarily reserved or contracted.",
      );
      return;
    }

    // 1. Zod Validation (ensures strictly digits, exact length, Saudi formats)
    const validationResult = publicBookingSchema.safeParse({
      clientName,
      clientPhone,
      secondaryPhone: secondaryPhone || undefined,
      clientIdNumber,
      hijriBirthDate,
      visaNumber,
      clientCity: clientCity || undefined,
      workerCvId: worker.id,
      notes: notes || undefined,
    });

    if (!validationResult.success) {
      const errorsMap: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        if (field && !errorsMap[field]) {
          errorsMap[field] = issue.message;
        }
      });
      setFieldErrors(errorsMap);
      setError(validationResult.error.issues[0]?.message || "يرجى تصحيح الحقول المطلوبة");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const res = await submitPublicBookingAction({
        clientName: validationResult.data.clientName,
        clientPhone: validationResult.data.clientPhone,
        secondaryPhone: validationResult.data.secondaryPhone,
        clientIdNumber: validationResult.data.clientIdNumber,
        hijriBirthDate: validationResult.data.hijriBirthDate,
        visaNumber: validationResult.data.visaNumber,
        clientCity: validationResult.data.clientCity,
        workerCvId: worker.id,
        notes: notes || undefined,
      });

      if (res.success) {
        const code = res.trackingCode || "";
        setTrackingCode(code);
        setIsSubmitted(true);
        if (onSuccess) onSuccess(code);
      } else {
        setError(
          res.error ||
            (isAr ? "تعذر إتمام طلب الحجز" : "Failed to submit booking"),
        );
      }
    } catch (err: any) {
      setError(
        err?.message ||
          (isAr ? "حدث خطأ أثناء إرسال الحجز" : "An error occurred"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappMsg = `السلام عليكم مكتب كفاءة للإستقدام، قمت بحجز العاملة (${worker.fullNameAr || worker.fullNameEn}) بالكود [${worker.referenceCode}] برقم الطلب [${trackingCode}]، باسم (${clientName})، ورقم التأشيرة (${visaNumber})، أرجو تأكيد الحجز وإرسال العقد عبر مساند.`;
  const whatsappUrl = `https://api.whatsapp.com/send?phone=966532986666&text=${encodeURIComponent(whatsappMsg)}`;

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-slate-950/70 flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-200 relative animate-fadeIn"
        dir={direction}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 rtl:left-auto rtl:right-auto rtl:left-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
        >
          ✕
        </button>

        {!isSubmitted ? (
          <>
            {/* Header */}
            <div className="mb-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#207281] text-xs font-bold mb-2">
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>
                  {isAr
                    ? "حجز إلكتروني مبدئي وسريع"
                    : "Fast Electronic Reservation"}
                </span>
              </div>
              <h3 className="text-xl font-black text-[#0a2c3d]">
                {isAr
                  ? `حجز العاملة ${worker.fullNameAr || worker.fullNameEn}`
                  : `Reserve ${worker.fullNameEn}`}
              </h3>

              {/* Worker Mini Summary */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 mt-2.5">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <Image
                    src={worker.personalPhotoUrl}
                    alt={worker.fullNameAr || worker.fullNameEn}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-900">
                    كود السيرة:{" "}
                    <span className="font-mono text-[#207281]">
                      [{worker.referenceCode}]
                    </span>
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {worker.nationalityAr} • {worker.professionAr}
                  </div>
                  <div className="font-bold text-[#207281] font-mono mt-0.5">
                    تكلفة الاستقدام: {worker.recruitmentPrice} ر.س عبر مساند
                  </div>
                </div>
              </div>
            </div>

            {/* Status Warning if Reserved or Contracted */}
            {isReserved && (
              <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-2xl font-bold mb-4 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-black text-amber-950">
                    {isAr
                      ? "العاملة محجوزة مؤقتاً لعميل آخر"
                      : "Worker Temporarily Reserved"}
                  </div>
                  <div className="text-[11px] font-normal text-amber-800 mt-0.5 leading-relaxed">
                    {isAr
                      ? "هذه السيرة محجوزة حالياً لمدة 24 ساعة لتوثيق العقد عبر مساند. لا يمكن تسجيل حجز مكرر عليها. بإمكانك الاستفسار عبر واتساب أو تصفح باقي السير المتاحة."
                      : "This candidate is currently on a 24-hour hold for another client. Please check other available candidates or inquire via WhatsApp."}
                  </div>
                </div>
              </div>
            )}

            {isContracted && (
              <div className="p-3 bg-slate-100 border border-slate-200 text-slate-700 text-xs rounded-2xl font-bold mb-4 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-black text-slate-900">
                    {isAr
                      ? "تم التعاقد مع العاملة"
                      : "Worker Already Contracted"}
                  </div>
                  <div className="text-[11px] font-normal text-slate-600 mt-0.5 leading-relaxed">
                    {isAr
                      ? "تم توثيق عقد مساند لهذه السيرة رسمياً، يرجى تصفح باقي السير المتاحة."
                      : "Musaned contract has already been issued for this worker."}
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-bold mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              
              {/* Row 1: Client Full Name (Column G) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">G</span>
                    <span>{isAr ? "الاسم الكامل للعميل *" : "Client Full Name *"}</span>
                  </label>
                  {fieldErrors.clientName && (
                    <span className="text-[10px] font-bold text-red-600">
                      {fieldErrors.clientName}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  disabled={isUnavailable}
                  value={clientName}
                  onChange={handleNameChange}
                  placeholder={
                    isAr
                      ? "مثال: د. نورة السبيعي أو سلطان بن فهد المطيري"
                      : "e.g. Jassem Al-Harbi"
                  }
                  className={`w-full px-3.5 py-2.5 bg-[#f8fafb] border rounded-xl font-medium focus:outline-hidden focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                    fieldErrors.clientName
                      ? "border-red-400 focus:border-red-500 bg-red-50/20"
                      : "border-slate-200 focus:border-[#207281]"
                  }`}
                />
              </div>

              {/* Row 2: National ID & Hijri Birth Date (Column I) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* National ID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">I</span>
                      <span>{isAr ? "رقم الهوية / الإقامة *" : "National ID / Iqama *"}</span>
                    </label>
                    <span className={`text-[10px] font-mono font-bold ${clientIdNumber.length === 10 ? "text-emerald-600" : "text-slate-400"}`}>
                      {clientIdNumber.length}/10
                    </span>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    required
                    disabled={isUnavailable}
                    value={clientIdNumber}
                    onChange={handleIdChange}
                    placeholder="1XXXXXXXXX"
                    className={`w-full px-3.5 py-2.5 bg-[#f8fafb] border rounded-xl font-mono font-medium focus:outline-hidden focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                      fieldErrors.clientIdNumber
                        ? "border-red-400 focus:border-red-500 bg-red-50/20"
                        : "border-slate-200 focus:border-[#207281]"
                    }`}
                    dir="ltr"
                  />
                  {fieldErrors.clientIdNumber ? (
                    <p className="text-[10px] text-red-600 font-bold mt-1 leading-tight">
                      {fieldErrors.clientIdNumber}
                    </p>
                  ) : clientIdNumber.length > 0 && !/^[12]/.test(clientIdNumber) ? (
                    <p className="text-[10px] text-amber-600 font-bold mt-1 leading-tight">
                      {isAr ? "⚠️ يبدأ بـ 1 للمواطن أو 2 للمقيم" : "Starts with 1 or 2"}
                    </p>
                  ) : null}
                </div>

                {/* Hijri Birth Date */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">I</span>
                      <span>{isAr ? "تاريخ الميلاد بالهجري *" : "Hijri Birth Date *"}</span>
                    </label>
                    {fieldErrors.hijriBirthDate && (
                      <span className="text-[10px] font-bold text-red-600">
                        {fieldErrors.hijriBirthDate}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    disabled={isUnavailable}
                    value={hijriBirthDate}
                    onChange={handleHijriChange}
                    placeholder="مثال: 1403/05/18هـ"
                    className={`w-full px-3.5 py-2.5 bg-[#f8fafb] border rounded-xl font-medium focus:outline-hidden focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                      fieldErrors.hijriBirthDate
                        ? "border-red-400 focus:border-red-500 bg-red-50/20"
                        : "border-slate-200 focus:border-[#207281]"
                    }`}
                  />
                  <p className="text-[9px] text-slate-400 font-medium mt-1">
                    {isAr ? "سنة / شهر / يوم للتحقق بمساند" : "YYYY/MM/DD for Musaned verification"}
                  </p>
                </div>

              </div>

              {/* Row 3: Visa Number (Column H) & Destination City (Column F) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Visa Number */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">H</span>
                      <span>{isAr ? "رقم التأشيرة (10 أرقام) *" : "Visa Number (10 digits) *"}</span>
                    </label>
                    <span className={`text-[10px] font-mono font-bold ${visaNumber.length === 10 ? "text-emerald-600" : "text-slate-400"}`}>
                      {visaNumber.length}/10
                    </span>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    required
                    disabled={isUnavailable}
                    value={visaNumber}
                    onChange={handleVisaChange}
                    placeholder="10XXXXXXXX"
                    className={`w-full px-3.5 py-2.5 bg-[#f8fafb] border rounded-xl font-mono font-medium focus:outline-hidden focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                      fieldErrors.visaNumber
                        ? "border-red-400 focus:border-red-500 bg-red-50/20"
                        : "border-slate-200 focus:border-[#207281]"
                    }`}
                    dir="ltr"
                  />
                  {fieldErrors.visaNumber ? (
                    <p className="text-[10px] text-red-600 font-bold mt-1 leading-tight">
                      {fieldErrors.visaNumber}
                    </p>
                  ) : (
                    <p className="text-[9px] text-slate-400 font-medium mt-1">
                      {isAr ? "رقم التأشيرة الصادرة من مساند" : "Musaned issued visa number"}
                    </p>
                  )}
                </div>

                {/* Destination City */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">F</span>
                      <span>{isAr ? "مدينة الوصول *" : "Destination City *"}</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    required
                    disabled={isUnavailable}
                    value={clientCity}
                    onChange={(e) => setClientCity(e.target.value)}
                    placeholder={isAr ? "عنيزة / بريدة / الرياض" : "City"}
                    className="w-full px-3.5 py-2.5 bg-[#f8fafb] border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

              </div>

              {/* Row 4: Primary Phone (K.1) & Secondary Phone (K.2) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Primary Phone */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">K.1</span>
                      <span>{isAr ? "الجوال الأساسي *" : "Primary Mobile *"}</span>
                    </label>
                    <span className={`text-[10px] font-mono font-bold ${clientPhone.length === 10 ? "text-emerald-600" : "text-slate-400"}`}>
                      {clientPhone.length}/10
                    </span>
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    required
                    disabled={isUnavailable}
                    value={clientPhone}
                    onChange={handlePhoneChange}
                    placeholder="05XXXXXXXX"
                    className={`w-full px-3.5 py-2.5 bg-[#f8fafb] border rounded-xl font-mono font-medium focus:outline-hidden focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                      fieldErrors.clientPhone
                        ? "border-red-400 focus:border-red-500 bg-red-50/20"
                        : "border-slate-200 focus:border-[#207281]"
                    }`}
                    dir="ltr"
                  />
                  {fieldErrors.clientPhone ? (
                    <p className="text-[10px] text-red-600 font-bold mt-1">
                      {fieldErrors.clientPhone}
                    </p>
                  ) : clientPhone.length > 0 && !clientPhone.startsWith("05") ? (
                    <p className="text-[10px] text-amber-600 font-bold mt-1">
                      {isAr ? "⚠️ يجب أن يبدأ بـ 05" : "Must start with 05"}
                    </p>
                  ) : null}
                </div>

                {/* Secondary Phone (Optional) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">K.2</span>
                      <span>{isAr ? "جوال إضافي (اختياري)" : "Secondary Phone"}</span>
                    </label>
                    <span className="text-[9px] text-slate-400 font-sans">
                      {isAr ? "اختياري" : "Optional"}
                    </span>
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    disabled={isUnavailable}
                    value={secondaryPhone}
                    onChange={handleSecondaryPhoneChange}
                    placeholder="05XXXXXXXX"
                    className="w-full px-3.5 py-2.5 bg-[#f8fafb] border border-slate-200 rounded-xl font-mono font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    dir="ltr"
                  />
                </div>

              </div>

              {/* Client Notes / Special Requirements */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5 text-xs">
                    <MessageCircle className="w-3.5 h-3.5 text-[#207281]" />
                    <span>
                      {isAr
                        ? "ملاحظات أو متطلبات خاصة (اختياري)"
                        : "Special Requirements / Notes (Optional)"}
                    </span>
                  </label>
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      notes.length > 250 ? "text-amber-600" : "text-slate-400"
                    }`}
                  >
                    {notes.length}/300
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={300}
                  disabled={isUnavailable}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    isAr
                      ? "مثال: يفضل التواصل بعد العصر، رغبة بتوثيق مساند اليوم، تفضيل خبرة برعاية الأطفال أو كبار السن..."
                      : "e.g. Prefer afternoon call, ready for Musaned contract today, prefer childcare experience..."
                  }
                  className="w-full px-3.5 py-2.5 bg-[#f8fafb] border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed resize-none text-xs leading-relaxed transition-colors shadow-2xs"
                />

                {/* Quick note suggestion chips */}
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="text-[10px] text-slate-400 font-bold shrink-0">
                    {isAr ? "اقتراحات سريعة:" : "Quick tags:"}
                  </span>
                  {[
                    "تواصل واتساب فقط",
                    "الاتصال بعد العصر",
                    "التأشيرة جاهزة",
                    "رعاية أطفال",
                    "كبار سن",
                  ].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      disabled={isUnavailable}
                      onClick={() => {
                        if (!notes.includes(tag)) {
                          setNotes((prev) => (prev.trim() ? `${prev.trim()}، ${tag}` : tag));
                        }
                      }}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-[#eaf4f6] hover:text-[#207281] hover:border-[#207281]/40 border border-slate-200 text-slate-600 text-[10px] font-medium transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200/80 text-amber-800 text-[11px] leading-relaxed">
                {isAr
                  ? "يتم حجز السيرة مؤقتاً لمدة 24 ساعة، ويتواصل معك مستشار كفاءة فوراً لتوثيق العقد عبر منصة مساند الرسمية."
                  : "Worker is put on 24-hour hold while our advisor assists you with Musaned contract issuance."}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isUnavailable}
                className={`w-full py-3 rounded-xl font-black text-xs transition-all shadow-md mt-2 flex items-center justify-center gap-2 ${
                  isUnavailable
                    ? "bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed shadow-none"
                    : "bg-[#207281] hover:bg-[#185864] text-white cursor-pointer"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>
                      {isAr ? "جارٍ إرسال الطلب..." : "Submitting..."}
                    </span>
                  </>
                ) : isReserved ? (
                  <>
                    <Lock className="w-4 h-4 text-amber-700" />
                    <span className="text-amber-900">
                      {isAr
                        ? "محجوزة مؤقتاً (غير متاحة)"
                        : "Reserved (Unavailable)"}
                    </span>
                  </>
                ) : isContracted ? (
                  <>
                    <Lock className="w-4 h-4 text-slate-500" />
                    <span>{isAr ? "تم التعاقد مسبقاً" : "Contracted"}</span>
                  </>
                ) : (
                  <span>
                    {isAr
                      ? "تأكيد حجز السيرة وإرسال الطلب"
                      : "Confirm Reservation & Submit"}
                  </span>
                )}
              </button>
            </form>
          </>
        ) : (
          /* Success Screen */
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-black text-[#0a2c3d]">
              {isAr ? "تم تسجيل طلب الحجز بنجاح!" : "Reservation Confirmed!"}
            </h3>

            {trackingCode && (
              <div className="inline-block mt-2 px-3 py-1 bg-[#f0f8f9] border border-[#207281]/30 rounded-lg text-xs font-mono font-black text-[#207281]">
                {isAr ? "رقم الطلب المرجعي:" : "Tracking Code:"} {trackingCode}
              </div>
            )}

            <p className="text-xs text-slate-500 mt-2.5 mb-5 max-w-sm mx-auto leading-relaxed">
              {isAr
                ? `شكراً لك أ. ${clientName}، تم حجز العاملة [${worker.referenceCode}] لصالحك، وسيتواصل معك مستشار خدمة العملاء على رقمك (${clientPhone}) لإتمام التوثيق عبر مساند.`
                : `Thank you ${clientName}. Worker [${worker.referenceCode}] is on hold for you. Our team will contact you shortly.`}
            </p>

            <div className="flex flex-col gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>
                  {isAr
                    ? "تأكيد الطلب الفوري عبر واتساب"
                    : "Confirm via WhatsApp"}
                </span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 text-slate-500 hover:text-slate-700 text-xs font-bold cursor-pointer"
              >
                {isAr ? "إغلاق النافذة" : "Close"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
