"use client";

import React, { useState, useEffect } from "react";
import { X, Save, RefreshCw, AlertCircle, CheckCircle2, User, CreditCard } from "lucide-react";
import Image from "next/image";
import { updateWorkerDetailsAction } from "@/lib/actions/operations";

interface EditWorkerModalProps {
  isOpen: boolean;
  worker: {
    id: string;
    fullNameEn: string;
    fullNameAr?: string | null;
    passportNumber: string;
    personalPhotoUrl: string;
  } | null;
  onClose: () => void;
  onSuccess: (updated: { id: string; fullNameEn: string; passportNumber: string }) => void;
}

export function EditWorkerModal({
  isOpen,
  worker,
  onClose,
  onSuccess,
}: EditWorkerModalProps) {
  const [fullNameEn, setFullNameEn] = useState("");
  const [fullNameAr, setFullNameAr] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (worker) {
      setFullNameEn(worker.fullNameEn || "");
      setFullNameAr(worker.fullNameAr || "");
      setPassportNumber(worker.passportNumber || "");
      setError(null);
    }
  }, [worker]);

  if (!isOpen || !worker) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullNameEn.trim()) {
      setError("يرجى إدخال اسم العاملة باللغة الإنجليزية");
      return;
    }
    if (!passportNumber.trim()) {
      setError("يرجى إدخال رقم جواز السفر");
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      const res = await updateWorkerDetailsAction(worker.id, {
        fullNameEn: fullNameEn.trim(),
        fullNameAr: fullNameAr.trim() || undefined,
        passportNumber: passportNumber.trim().toUpperCase(),
      });

      if (res.success) {
        onSuccess({
          id: worker.id,
          fullNameEn: fullNameEn.trim(),
          passportNumber: passportNumber.trim().toUpperCase(),
        });
        onClose();
      } else {
        setError(res.error || "فشل تحديث بيانات العاملة");
      }
    } catch (err: any) {
      setError(err?.message || "حدث خطأ غير متوقع أثناء الحفظ");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-13 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
              <Image
                src={worker.personalPhotoUrl}
                alt={worker.fullNameEn}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">
                تعديل بيانات العاملة
              </h3>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                تحديث الاسم ورقم الجواز في السيرة الذاتية (CV)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-bold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Full Name English */}
          <div>
            <label className="font-bold text-slate-700 text-xs block mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#207281]" />
              <span>اسم العاملة بالإنجليزي (Full Name - English) *</span>
            </label>
            <input
              type="text"
              required
              value={fullNameEn}
              onChange={(e) => setFullNameEn(e.target.value)}
              placeholder="مثال: JANE DOE"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs focus:outline-hidden focus:border-[#207281] focus:bg-white transition-colors"
            />
          </div>

          {/* Passport Number */}
          <div>
            <label className="font-bold text-slate-700 text-xs block mb-1.5 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#207281]" />
              <span>رقم جواز السفر (Passport Number) *</span>
            </label>
            <input
              type="text"
              required
              value={passportNumber}
              onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
              placeholder="مثال: P8912401B"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-xs focus:outline-hidden focus:border-[#207281] focus:bg-white transition-colors uppercase tracking-wider"
            />
          </div>

          {/* Optional Arabic Name */}
          <div>
            <label className="font-bold text-slate-600 text-xs block mb-1.5">
              <span>الاسم بالعربي (اختياري)</span>
            </label>
            <input
              type="text"
              value={fullNameAr}
              onChange={(e) => setFullNameAr(e.target.value)}
              placeholder="الاسم المعرب للعاملة إن وجد"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-[#207281] focus:bg-white transition-colors"
            />
          </div>

          <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 leading-relaxed font-medium">
            💡 يتم تطبيق وحفظ هذا التعديل مباشرة في سجل السيرة الذاتية (Worker CV) بقاعدة البيانات، وينعكس تلقائياً في كافة العقود والبوابات التابعة لهذه العاملة.
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185b67] active:scale-95 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{isPending ? "جاري الحفظ..." : "حفظ التعديلات في السيرة ✓"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
