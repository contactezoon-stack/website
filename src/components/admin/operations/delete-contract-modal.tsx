"use client";

import React from "react";
import { Trash2, RefreshCw } from "lucide-react";
import { RecruitmentContractItem } from "@/lib/actions/operations";
import { useTranslation } from "@/lib/i18n";

interface DeleteContractModalProps {
  contract: RecruitmentContractItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
  isPending: boolean;
}

export function DeleteContractModal({
  contract,
  isOpen,
  onClose,
  onConfirmDelete,
  isPending,
}: DeleteContractModalProps) {
  const { language, direction } = useTranslation();
  const isAr = language === "ar";

  if (!isOpen || !contract) return null;

  return (
    <div
      dir={direction}
      className="fixed inset-0 z-[10000] bg-slate-950/75 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn relative">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 border border-rose-100">
          <Trash2 className="w-6 h-6" />
        </div>

        <h3 className="text-base font-black text-slate-900">
          {isAr ? "تأكيد حذف عقد مساند" : "Confirm Delete Musaned Contract"}
        </h3>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          {isAr
            ? `هل أنت متأكد من حذف العقد رقم #${contract.serialNumber} للعميل (${contract.client.fullName})؟`
            : `Are you sure you want to delete contract #${contract.serialNumber} for client (${contract.client.fullName})?`}
        </p>

        <div className="my-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
          {isAr
            ? "💡 سيتم فك حجز العاملة فوراً وإعادتها للعرض العام في الكتالوج."
            : "💡 The worker will be immediately unassigned and restored to the public catalog."}
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {isAr ? "إلغاء" : "Cancel"}
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={onConfirmDelete}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
          >
            {isPending ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>{isAr ? "نعم، حذف العقد" : "Yes, Delete Contract"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
