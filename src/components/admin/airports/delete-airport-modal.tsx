"use client";

import React, { useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { deleteAirportAction } from "@/lib/actions/airports";
import type { AirportItem } from "@/types/airport";

interface DeleteAirportModalProps {
  airport: AirportItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAirportDeleted: (id: string) => void;
}

export function DeleteAirportModal({
  airport,
  isOpen,
  onClose,
  onAirportDeleted,
}: DeleteAirportModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !airport) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const res = await deleteAirportAction(airport.id);
      if (res.success) {
        onAirportDeleted(airport.id);
        onClose();
      } else {
        setErrorMessage(res.error || "تعذر حذف المطار.");
      }
    } catch {
      setErrorMessage("حدث خطأ أثناء الاتصال بالخادم.");
    } finally {
      setIsDeleting(false);
    }
  };

  const hasContracts = airport.linkedContractsCount > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div
        className="relative w-full max-w-md bg-white dark:bg-[#182023] rounded-2xl border border-[#e2dfda] dark:border-[#283438] p-6 text-right"
        style={{ boxShadow: "0 4px 20px -2px rgba(0, 0, 0, 0.1)" }}
        dir="rtl"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 shrink-0">
            <AlertTriangle className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-[#111618] dark:text-white">
              تأكيد حذف المطار ({airport.iataCode})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              هل أنت متأكد من رغبتك في حذف <strong className="text-slate-800 dark:text-slate-200">{airport.nameAr}</strong> من قائمة المطارات المعتمدة؟
            </p>

            {hasContracts && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                <strong>تنبيه:</strong> يوجد حالياً{" "}
                <span className="font-mono font-bold underline">{airport.linkedContractsCount}</span> عقود
                مسجلة على هذا المطار. يفضل تعطيل المطار بدلاً من حذفه تفادياً لأي تعارض في السجلات.
              </div>
            )}

            {errorMessage && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300">
                {errorMessage}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl border border-[#e2dfda] dark:border-[#283438] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202b2f] transition-colors"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting || hasContracts}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs"
              >
                {isDeleting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>جاري الحذف...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>حذف المطار نهائياً</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
