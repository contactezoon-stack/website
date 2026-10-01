"use client";

import React, { useState, useTransition } from "react";
import {
  X,
  Building2,
  User,
  Phone,
  Mail,
  ShieldCheck,
  Save,
  AlertCircle,
  Trash2,
  Sparkles,
  RefreshCw,
  Ban,
  FileText,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import type { AdminAgencyItem } from "@/types/agency-admin";
import {
  updateAgencyAction,
  deleteAgencyAction,
  translateAgencyNameAction,
  toggleAgencyBlockAction,
} from "@/lib/actions/agencies-admin";

interface EditAgencyModalProps {
  agency: AdminAgencyItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: Partial<AdminAgencyItem>) => void;
  onDeleted?: (agencyId: string) => void;
}

export function EditAgencyModal({
  agency,
  isOpen,
  onClose,
  onSuccess,
  onDeleted,
}: EditAgencyModalProps) {
  const [nameAr, setNameAr] = useState(agency.nameAr);
  const [nameEn, setNameEn] = useState(agency.nameEn);
  const [contactPerson, setContactPerson] = useState(agency.contactPerson);
  const [phone, setPhone] = useState(agency.phone);
  const [email, setEmail] = useState(agency.email);
  const [licenseNumber, setLicenseNumber] = useState(agency.licenseNumber || "");
  const [isVerified, setIsVerified] = useState(agency.isVerified);
  const [isBlocked, setIsBlocked] = useState(Boolean(agency.isBlocked));
  const [blockReason, setBlockReason] = useState(agency.blockReason || "");
  const [notes, setNotes] = useState(agency.notes || "");

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  const handleAutoTranslate = async () => {
    if (!nameAr.trim()) {
      setErrorMsg("يرجى كتابة اسم المكتب بالعربية أولاً للترجمة");
      return;
    }
    setIsTranslating(true);
    setErrorMsg(null);
    try {
      const res = await translateAgencyNameAction(nameAr);
      if (res.success && res.translatedText) {
        setNameEn(res.translatedText);
      } else {
        setErrorMsg(res.error || "تعذرت الترجمة التلقائية");
      }
    } catch {
      setErrorMsg("حدث خطأ أثناء الترجمة");
    } finally {
      setIsTranslating(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nameAr.trim() || !nameEn.trim()) {
      setErrorMsg("اسم المكتب بالعربي والإنجليزي مطلوب");
      return;
    }
    if (!contactPerson.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg("اسم المسؤول ورقم الجوال والبريد الإلكتروني مطلوبة");
      return;
    }

    startTransition(async () => {
      const res = await updateAgencyAction(agency.id, {
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        licenseNumber: licenseNumber.trim() || undefined,
        isVerified,
        isBlocked,
        blockReason: isBlocked ? (blockReason.trim() || "تم حظر المكتب من قبل الإدارة") : undefined,
        notes: notes.trim() || undefined,
      });

      if (res.success) {
        onSuccess({
          nameAr: nameAr.trim(),
          nameEn: nameEn.trim(),
          contactPerson: contactPerson.trim(),
          phone: phone.trim(),
          email: email.trim().toLowerCase(),
          licenseNumber: licenseNumber.trim() || null,
          isVerified,
          isBlocked,
          blockReason: isBlocked ? (blockReason.trim() || "تم حظر المكتب من قبل الإدارة") : null,
          notes: notes.trim() || null,
        });
        onClose();
      } else {
        setErrorMsg(res.error || "فشل تحديث بيانات المكتب");
      }
    });
  };

  const handleDelete = () => {
    if (!confirm(`هل أنت متأكد تماماً من رغبتك في حذف مكتب "${agency.nameAr}"؟ سيتم إلغاء ارتباطه بالسير والعمليات.`)) {
      return;
    }

    setIsDeleting(true);
    startTransition(async () => {
      const res = await deleteAgencyAction(agency.id);
      setIsDeleting(false);

      if (res.success) {
        if (onDeleted) onDeleted(agency.id);
        onClose();
      } else {
        setErrorMsg(res.error || "فشل حذف المكتب");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Luxury Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 via-teal-50/20 to-white dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#207281] to-[#0a2c3d] text-white flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>تعديل بيانات المكتب الخارجي</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {agency.country} ({agency.countryCode})
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تحديث أرقام الاتصال، التراخيص، وحالة التوثيق أو الحظر
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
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

          {/* Section 1: Names */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="text-xs font-black text-slate-900 dark:text-white">
              اسم وهوية المكتب
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  اسم المكتب بالعربية <span className="text-rose-500">*</span>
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
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] font-medium"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    الاسم بالإنجليزية (English) <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={isTranslating || !nameAr.trim()}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#207281] dark:text-teal-300 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded-md transition-all cursor-pointer disabled:opacity-40"
                  >
                    {isTranslating ? (
                      <RefreshCw className="w-3 h-3 animate-spin text-[#207281]" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-[#207281]" />
                    )}
                    <span>{isTranslating ? "يترجم..." : "ترجمة ✨"}</span>
                  </button>
                </div>
                <input
                  type="text"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] font-medium text-left"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 2: Contact Information */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
              <User className="w-4 h-4 text-[#207281]" />
              <span>معلومات التواصل والمسؤول المباشر</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  الشخص المسؤول <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full text-xs pr-8.5 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  رقم الواتساب / الجوال <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-xs pr-8.5 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] text-left font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  البريد الإلكتروني <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs pr-8.5 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] text-left font-medium"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: License & Musaned Verification */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  رقم ترخيص الاستقدام الخارجي
                </label>
                <div className="relative">
                  <FileText className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    dir="ltr"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    className="w-full text-xs pr-8.5 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] font-mono text-left"
                  />
                </div>
              </div>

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
                      {isVerified ? "موثق بمساند ✓" : "قيد التدقيق"}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isVerified ? "معتمد لرفع السير" : "انقر للتفعيل"}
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
                      isVerified ? "translate-x-0" : "-translate-x-4"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Block / Suspend Agency Status */}
          <div className={`p-4 rounded-2xl border transition-all ${
            isBlocked
              ? "bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60"
              : "bg-slate-50/80 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/70"
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isBlocked ? "bg-rose-500 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                }`}>
                  <Ban className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <span>حالة تشغيل المكتب</span>
                    {isBlocked && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200 font-bold">
                        محظور حالياً
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {isBlocked
                      ? "المكتب معطل وموقوف عن العمل واستقبال السير"
                      : "المكتب نشط ويعمل بشكل طبيعي"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBlocked(!isBlocked)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  isBlocked
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-2xs"
                    : "bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800"
                }`}
              >
                {isBlocked ? "إلغاء الحظر وتفعيل المكتب" : "حظر هذا المكتب"}
              </button>
            </div>

            {/* Block Reason Field (when blocked) */}
            {isBlocked && (
              <div className="mt-3 pt-3 border-t border-rose-200/80 dark:border-rose-900/40 space-y-1.5">
                <label className="block text-xs font-bold text-rose-900 dark:text-rose-200">
                  سبب الحظر المسجل <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="مثال: مخالفة اشتراطات مساند، تأخر متكرر بالسفر..."
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-rose-900 dark:text-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                />
              </div>
            )}
          </div>

          {/* Section 5: Internal Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              ملاحظات داخلية
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="شروط الضمان، مدة الاستبدال (90 يوماً)، عمولة التوسط..."
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#207281] resize-none font-medium"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between sticky bottom-0 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending || isDeleting}
              className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer font-bold"
            >
              <Trash2 className="w-4 h-4" />
              <span>حذف المكتب</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#207281] to-[#0a2c3d] hover:opacity-95 rounded-xl flex items-center gap-2 shadow-sm disabled:opacity-50 transition-all cursor-pointer"
              >
                {isPending ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>حفظ التعديلات</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
