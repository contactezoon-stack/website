"use client";

import React, { useState, useTransition } from "react";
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
} from "lucide-react";
import { createAgencyAction } from "@/lib/actions/agencies-admin";

interface AddAgencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newAgencyId: string) => void;
}

const APPROVED_COUNTRIES = [
  { nameAr: "الفلبين", nameEn: "Philippines", code: "PH", flag: "🇵🇭", defaultPrefix: "+63" },
  { nameAr: "إثيوبيا", nameEn: "Ethiopia", code: "ET", flag: "🇪🇹", defaultPrefix: "+251" },
  { nameAr: "كينيا", nameEn: "Kenya", code: "KE", flag: "🇰🇪", defaultPrefix: "+254" },
  { nameAr: "أوغندا", nameEn: "Uganda", code: "UG", flag: "🇺🇬", defaultPrefix: "+256" },
  { nameAr: "إندونيسيا", nameEn: "Indonesia", code: "ID", flag: "🇮🇩", defaultPrefix: "+62" },
  { nameAr: "سيرلانكا", nameEn: "Sri Lanka", code: "LK", flag: "🇱🇰", defaultPrefix: "+94" },
];

export function AddAgencyModal({
  isOpen,
  onClose,
  onSuccess,
}: AddAgencyModalProps) {
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(APPROVED_COUNTRIES[0]);
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState(APPROVED_COUNTRIES[0].defaultPrefix);
  const [email, setEmail] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [isVerified, setIsVerified] = useState(true);
  const [notes, setNotes] = useState("");
  const [portalPassword, setPortalPassword] = useState("");

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCountryChange = (code: string) => {
    const found = APPROVED_COUNTRIES.find((c) => c.code === code) || APPROVED_COUNTRIES[0];
    setSelectedCountry(found);
    if (!phone || phone.startsWith("+")) {
      setPhone(found.defaultPrefix);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nameAr.trim() || !nameEn.trim()) {
      setErrorMsg("يرجى إدخال اسم المكتب باللغتين العربية والإنجليزية");
      return;
    }
    if (!contactPerson.trim()) {
      setErrorMsg("يرجى كتابة اسم الشخص المسؤول في المكتب الخارجي");
      return;
    }
    if (!phone.trim() || phone.length < 7) {
      setErrorMsg("يرجى إدخال رقم جوال أو واتساب صحيح للمكتب مع المفتاح الدولي");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("يرجى إدخال بريد إلكتروني صحيح");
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
        email: email.trim(),
        licenseNumber: licenseNumber.trim() || undefined,
        isVerified,
        notes: notes.trim() || undefined,
        portalPassword: portalPassword.trim() || undefined,
      });

      if (res.success && res.agencyId) {
        onSuccess(res.agencyId);
        onClose();
      } else {
        setErrorMsg(res.error || "فشل إضافة المكتب الخارجي");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                إضافة مكتب / وكالة إرسال خارجية جديدة
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تسجيل شريك تعاقد خارجي معتمد وربطه بمسار عمليات مساند وبوابة الوكالات
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Country Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              دولة المكتب الخارجي <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {APPROVED_COUNTRIES.map((country) => {
                const isSelected = selectedCountry.code === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleCountryChange(country.code)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      isSelected
                        ? "border-teal-500 bg-teal-50 text-teal-900 dark:bg-teal-950/50 dark:text-teal-200 ring-2 ring-teal-500/20"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <span className="text-base">{country.flag}</span>
                    <div className="text-right">
                      <div>{country.nameAr}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{country.nameEn}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Names in AR and EN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                اسم المكتب بالعربية <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder="مثال: وكالة مانيلا الدولية للاستقدام"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                اسم المكتب بالإنجليزية (Official English Name) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Manila Global Placement Agency"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                required
              />
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الشخص المسؤول / المدير <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="مثال: Maria Santos"
                  className="w-full text-xs pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                رقم الواتساب / الجوال <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+639171234567"
                  className="w-full text-xs pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 text-left"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                البريد الإلكتروني <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="partner@agency.com"
                  className="w-full text-xs pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 text-left"
                  required
                />
              </div>
            </div>
          </div>

          {/* License & Verification */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                رقم ترخيص وزارة العمل / مساند بالخارج
              </label>
              <input
                type="text"
                dir="ltr"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="مثال: POEA-2024-8841 أو NEA-KE-7712"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-3 p-3 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                />
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    شريك معتمد وموثق في مساند
                  </div>
                  <div className="text-[10px] text-slate-500">
                    تفعيل الصلاحية التشغيلية للمكتب لرفع السير وتحديث بيانات الرحلات
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Portal Access Credentials */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#207281]" />
                <span>حساب دخول البوابة الخارجية للمكتب (اختياري)</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  const randomCode = Math.random().toString(36).substring(2, 6);
                  setPortalPassword(`Kafaa@${selectedCountry.code.toLowerCase()}!${randomCode}`);
                }}
                className="text-[11px] text-[#207281] hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>توليد كلمة سر</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-500">
              اسم المستخدم هو البريد الإلكتروني المدخل أعلاه. عند تحديد كلمة مرور سيتم تفعيل حساب دخول المكتب فوراً.
            </p>
            <input
              type="text"
              dir="ltr"
              value={portalPassword}
              onChange={(e) => setPortalPassword(e.target.value)}
              placeholder="أدخل كلمة مرور (مثال: Kafaa@2026!ph) أو اضغط توليد كلمة سر"
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              ملاحظات داخلية / تفاصيل اتفاقية التعاقد
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="شروط الضمان، مدة الاستبدال (90 يوماً)، عمولة التوسط، أوقات التواصل الرسمية..."
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>

          {/* Auto training notice */}
          <div className="p-3 bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/40 rounded-xl text-xs text-teal-900 dark:text-teal-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
            <span>
              سيتم تلقائياً توليد مسار التدريب والتأهيل القياسي الخاص بـ <strong>{selectedCountry.nameAr}</strong> لهذا المكتب فور إنشائه.
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-[#0a2c3d] hover:opacity-95 rounded-xl flex items-center gap-2 shadow-sm disabled:opacity-50 transition-all"
            >
              {isPending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              حفظ واعتماد المكتب الخارجي
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
