"use client";

import React, { useState, useTransition } from "react";
import {
  X,
  Ban,
  AlertTriangle,
  Building2,
  ShieldAlert,
  CheckCircle2,
  Info,
} from "lucide-react";
import type { AdminAgencyItem } from "@/types/agency-admin";
import { toggleAgencyBlockAction } from "@/lib/actions/agencies-admin";
import { useTranslation } from "@/i18n/context";

interface BlockAgencyModalProps {
  agency: AdminAgencyItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: { isBlocked: boolean; blockReason: string | null }) => void;
}

const PRESET_REASONS = [
  {
    ar: "مخالفة اشتراطات منصة مساند أو وزارة الموارد البشرية",
    en: "Violation of Musaned or HRSD Ministry regulations",
  },
  {
    ar: "تأخر متكرر وغير مبرر في إصدار التأشيرات وسفر العمالة",
    en: "Frequent unjustified delays in visa issuance or worker departures",
  },
  {
    ar: "ارتفاع نسبة عدم اللياقة في الفحص الطبي (Unfit)",
    en: "High medical unfit rate (GCC Wafid)",
  },
  {
    ar: "شكاوى متكررة وملاحظات سلبية من أصحاب العمل",
    en: "Repeated complaints or negative feedback from employers",
  },
  {
    ar: "إيقاف احترازي مؤقت لأغراض التدقيق والمراجعة الإدارية",
    en: "Temporary precautionary suspension for administrative audit",
  },
  {
    ar: "عدم تجديد التراخيص الحكومية وسريان الوكالة",
    en: "Expired government license or recruitment agency accreditation",
  },
];

export function BlockAgencyModal({
  agency,
  isOpen,
  onClose,
  onSuccess,
}: BlockAgencyModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const defaultReason = isAr ? PRESET_REASONS[0].ar : PRESET_REASONS[0].en;
  const [reason, setReason] = useState(agency.blockReason || defaultReason);
  const [customNotes, setCustomNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConfirmBlock = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const finalReason = customNotes.trim()
      ? `${reason} - ${customNotes.trim()}`
      : reason;

    if (!finalReason.trim()) {
      setErrorMsg(isAr ? "يرجى اختيار أو كتابة سبب الحظر" : "Please select or enter a block reason");
      return;
    }

    startTransition(async () => {
      const res = await toggleAgencyBlockAction(agency.id, true, finalReason);
      if (res.success) {
        onSuccess({
          isBlocked: true,
          blockReason: finalReason,
        });
        onClose();
      } else {
        setErrorMsg(res.error || (isAr ? "فشل حظر المكتب" : "Failed to block agency"));
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60" dir={direction}>
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-rose-200/80 dark:border-rose-900/60 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-rose-100 dark:border-rose-950/60 bg-gradient-to-r from-rose-50/80 via-white to-rose-50/40 dark:from-rose-950/40 dark:via-slate-900 dark:to-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-xs">
              <Ban className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{isAr ? "حظر وإيقاف التعامل مع المكتب" : "Block Agency & Suspend Operations"}</span>
              </h2>
              <p className="text-xs text-rose-600/80 dark:text-rose-400 font-medium">
                {isAr ? "إيقاف الصلاحيات التشغيلية وحساب البوابة لهذا المكتب" : "Suspend operational privileges and portal account for this agency"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق النافذة" : "Close modal"}
            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleConfirmBlock} className="p-5 sm:p-6 space-y-4.5 overflow-y-auto max-h-[75vh]">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Agency Mini Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-2xs shrink-0 font-bold text-sm border border-slate-200 dark:border-slate-600">
                <Building2 className="w-5 h-5 text-[#207281]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                  {isAr ? agency.nameAr : (agency.nameEn || agency.nameAr)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {isAr ? agency.nameEn : agency.nameAr} • <span className="font-semibold">{agency.country} ({agency.countryCode})</span>
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 shrink-0">
              {isAr ? "سيتم الحظر" : "Will be blocked"}
            </span>
          </div>

          {/* Preset Reasons */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
              {isAr ? "سبب الحظر المعتمد" : "Approved Block Reason"} <span className="text-rose-500">*</span>
            </label>
            <div className="space-y-1.5">
              {PRESET_REASONS.map((p) => {
                const text = isAr ? p.ar : p.en;
                const isSelected = reason === text || reason === p.ar;
                return (
                  <button
                    key={p.ar}
                    type="button"
                    onClick={() => setReason(text)}
                    className={`w-full text-right rtl:text-right ltr:text-left px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all flex items-center justify-between cursor-pointer border ${
                      isSelected
                        ? "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200 font-bold shadow-2xs"
                        : "bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{text}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 rtl:mr-2 ltr:ml-2" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
              {isAr ? "تفاصيل وملاحظات إضافية (اختياري)" : "Additional Details & Notes (Optional)"}
            </label>
            <textarea
              rows={2}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder={isAr ? "أدخل أي ملاحظات خاصة بقرار الإدارة أو رقم التعميم..." : "Enter any notes regarding management decree or circular..."}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none font-medium"
            />
          </div>

          {/* Operational Impact Notice */}
          <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{isAr ? "الآثار المترتبة على الحظر:" : "Consequences of blocking:"}</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-amber-800 dark:text-amber-300/90 text-[10px] rtl:pr-1 ltr:pl-1">
              <li>{isAr ? "تعطيل إمكانية تسجيل الدخول لبوابة الوكالة الخارجية فوراً." : "Immediate disabling of agency portal login access."}</li>
              <li>{isAr ? "منع إضافة أو إسناد أي كوادر أو سير ذاتية جديدة لهذا المكتب." : "Preventing adding or assigning any new candidates or CVs to this agency."}</li>
              <li>{isAr ? "تمييز المكتب في لوحة التحكم بشارة \"محظور\" مع توثيق السبب للمشرفين." : "Marking agency as \"Blocked\" in admin panel with reason logged."}</li>
              <li>{isAr ? "يمكن لمدير النظام إلغاء الحظر وإعادة تفعيل المكتب في أي وقت." : "System admin can unblock and reactivate the agency at any time."}</li>
            </ul>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-98 rounded-xl flex items-center gap-2 shadow-sm disabled:opacity-50 transition-all cursor-pointer"
            >
              {isPending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Ban className="w-4 h-4" />
              )}
              <span>{isAr ? "تأكيد حظر المكتب" : "Confirm Agency Block"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
