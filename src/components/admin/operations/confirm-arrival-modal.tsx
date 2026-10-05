"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle2, PlaneLanding, X, AlertCircle, Calendar, MapPin, User } from "lucide-react";
import { RecruitmentContractItem } from "@/lib/actions/operations";
import { useTranslation } from "@/lib/i18n";

interface ConfirmArrivalModalProps {
  isOpen: boolean;
  contract: RecruitmentContractItem | null;
  onClose: () => void;
  onConfirm: (contractId: string) => Promise<void>;
  isPending: boolean;
}

export function ConfirmArrivalModal({
  isOpen,
  contract,
  onClose,
  onConfirm,
  isPending,
}: ConfirmArrivalModalProps) {
  const { language, direction } = useTranslation();
  const isAr = language === "ar";

  if (!isOpen || !contract) return null;

  return (
    <div
      dir={direction}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70"
    >
      <div 
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-[#207281] p-6 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className={`absolute top-5 ${isAr ? "left-5" : "right-5"} text-white/80 hover:text-white bg-black/10 hover:bg-black/20 p-2 rounded-full transition-colors cursor-pointer`}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
              <PlaneLanding className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">
                {isAr ? "تأكيد وصول العاملة" : "Confirm Worker Arrival"}
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5">
                {isAr
                  ? "أرشفة المعاملة ونقلها إلى سجل العمالة الواصلة والمؤرشفين"
                  : "Archive contract and move to arrived workers record"}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Worker & Client Preview Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-4">
            <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300 shadow-xs">
              <Image
                src={contract.worker.personalPhotoUrl}
                alt={
                  isAr
                    ? contract.worker.fullNameAr || contract.worker.fullNameEn
                    : contract.worker.fullNameEn || contract.worker.fullNameAr || ""
                }
                fill
                className="object-cover"
                unoptimized
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[#207281] text-white font-mono font-bold text-[10px]">
                  #{contract.serialNumber}
                </span>
                <span className="text-xs font-bold text-slate-800 truncate">
                  {isAr
                    ? contract.worker.fullNameAr || contract.worker.fullNameEn
                    : contract.worker.fullNameEn || contract.worker.fullNameAr}
                </span>
              </div>

              <div className="text-[11px] text-slate-500 font-mono">
                {isAr ? "جواز" : "Passport"}: #{contract.worker.passportNumber} •{" "}
                {(isAr ? contract.worker.nationalityAr : contract.worker.nationality) || contract.worker.nationalityAr}
              </div>

              <div className="text-[11px] text-slate-700 font-medium flex items-center gap-1.5 pt-1 border-t border-slate-200/60 mt-1">
                <User className="w-3.5 h-3.5 text-[#207281] shrink-0" />
                <span>
                  {isAr ? "العميل: " : "Client: "}
                  <strong className="text-slate-900">{contract.client.fullName}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Logistics Summary */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/60 space-y-1">
              <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                <Calendar className="w-3 h-3 text-emerald-600" />
                <span>{isAr ? "تاريخ وتوقيت الرحلة" : "Flight Date & Time"}</span>
              </div>
              <div className="font-bold text-emerald-950 text-[11px]">
                {contract.arrivalDate || contract.travelDate || (isAr ? "لم يحدد" : "Not Set")}
                {contract.arrivalTime && ` (${contract.arrivalTime})`}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-200/60 space-y-1">
              <div className="text-[10px] text-teal-700 font-bold flex items-center gap-1">
                <MapPin className="w-3 h-3 text-teal-600" />
                <span>{isAr ? "المطار والوجهة" : "Airport & Destination"}</span>
              </div>
              <div className="font-bold text-teal-950 text-[11px] truncate">
                {contract.arrivalAirport || contract.arrivalCity || (isAr ? "غير محدد" : "Unspecified")}
              </div>
            </div>
          </div>

          {/* Informative Notice */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold">
                {isAr ? "ماذا يحدث بعد تأكيد الوصول؟" : "What happens after confirming arrival?"}
              </span>
              <p className="text-amber-800 leading-relaxed text-[11px]">
                {isAr
                  ? "سيتم أرشفة هذه المعاملة واكتمالها، وإزالتها من شاشة مسار العمليات الجارية، وحفظ كامل بياناتها في صفحة المؤرشفين، مع إمكانية استعادتها في أي وقت إذا لزم الأمر."
                  : "This contract will be marked complete and archived, moved out of the active operations pipeline to the Archive page, with the option to restore it at any time."}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-5 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            {isAr ? "إلغاء التراجع" : "Cancel"}
          </button>

          <button
            type="button"
            onClick={() => onConfirm(contract.id)}
            disabled={isPending}
            className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isPending ? (
              <span>{isAr ? "جاري الأرشفة..." : "Archiving..."}</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>{isAr ? "تأكيد الوصول والأرشفة فوراً" : "Confirm Arrival & Archive"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
