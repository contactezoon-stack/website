"use client";

import React, { useState, useEffect } from "react";
import { Plane, RefreshCw, Check } from "lucide-react";
import { RecruitmentContractItem, updateContractStatusAction } from "@/lib/actions/operations";
import { StatusItemConfig, AIRPORT_OPTIONS } from "./custom-dropdowns";

interface EditContractModalProps {
  contract: RecruitmentContractItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    contractId: string,
    data: Parameters<typeof updateContractStatusAction>[1]
  ) => void;
  isPending: boolean;
  airportOptions?: StatusItemConfig[];
}

export function EditContractModal({
  contract,
  isOpen,
  onClose,
  onSave,
  isPending,
  airportOptions,
}: EditContractModalProps) {
  const [medicalStatus, setMedicalStatus] = useState<any>("unspecified");
  const [wekalaStatus, setWekalaStatus] = useState<any>("unspecified");
  const [wekalaNumber, setWekalaNumber] = useState("");
  const [visaStampingStatus, setVisaStampingStatus] = useState<any>("unspecified");
  const [musanedContractNumber, setMusanedContractNumber] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [arrivalAirport, setArrivalAirport] = useState("");
  const [arrivalCity, setArrivalCity] = useState("");

  useEffect(() => {
    if (contract) {
      setMedicalStatus(contract.medicalStatus || "unspecified");
      setWekalaStatus(contract.wekalaStatus || "unspecified");
      setWekalaNumber(contract.wekalaNumber || "");
      setVisaStampingStatus(contract.visaStampingStatus || "unspecified");
      setMusanedContractNumber(contract.musanedContractNumber || "");
      setTravelDate(contract.travelDate || "");
      setArrivalDate(contract.arrivalDate || "");
      setArrivalTime(contract.arrivalTime || "");
      setArrivalAirport(contract.arrivalAirport || "");
      setArrivalCity(contract.arrivalCity || "");
    }
  }, [contract]);

  if (!isOpen || !contract) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(contract.id, {
      medicalStatus,
      wekalaStatus,
      wekalaNumber,
      visaStampingStatus,
      musanedContractNumber,
      travelDate,
      arrivalDate,
      arrivalTime,
      arrivalAirport,
      arrivalCity,
    });
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/75 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-fadeIn relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/20">
              تحديث مسار العملية #{contract.serialNumber}
            </span>
            <h3 className="text-base font-black text-slate-900 mt-1">
              معاملة العميل: {contract.client.fullName}
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              العاملة: {contract.worker.fullNameAr || contract.worker.fullNameEn} • التأشيرة: {contract.visaNumber}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs">
          {/* Row 1: Medical & Wekala */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                حالة الفحص الطبي (وافد):
              </label>
              <select
                value={medicalStatus}
                onChange={(e) => setMedicalStatus(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-[#207281] text-xs cursor-pointer"
              >
                <option value="unspecified">— غير محدد —</option>
                <option value="no_gcc">1- ما في موعد (No GCC)</option>
                <option value="need_payment">
                  2- حجز موعد بانتظار السداد (Need payment)
                </option>
                <option value="new">3- الموعد موجود بانتظار الفحص (New)</option>
                <option value="under_view">
                  4- تحت الفحص والمراجعة (Under view)
                </option>
                <option value="fit">5- لائق طبياً ومجاز (Fit)</option>
                <option value="unfit">6- غير لائق طبياً (Unfit)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                حالة الوكالة والتفويض (Wekala):
              </label>
              {wekalaStatus === "need_wekala" && (
                <div className="mb-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-800">
                  <span className="font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    المكتب الخارجي أرسل طلب وكالة!
                  </span>
                  <button
                    type="button"
                    onClick={() => setWekalaStatus("wekala_done")}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    ✓ إنجاز الوكالة (Wekala Done)
                  </button>
                </div>
              )}
              <select
                value={wekalaStatus}
                onChange={(e) => setWekalaStatus(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-[#207281] text-xs cursor-pointer"
              >
                {wekalaStatus === "need_wekala" && (
                  <option value="need_wekala" disabled>
                    ⏳ طلب وارد من المكتب الخارجي (Need Wekala)
                  </option>
                )}
                <option value="unspecified">لم تُطلب بعد / غير محدد (Unspecified)</option>
                <option value="wekala_done">
                  ✓ تم إنجاز الوكالة والتفويض (Wekala Done)
                </option>
              </select>
            </div>
          </div>

          {/* Row 2: Wekala Number & Visa Stamping */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                رقم التفويض أو الوكالة:
              </label>
              <input
                type="text"
                value={wekalaNumber}
                onChange={(e) => setWekalaNumber(e.target.value)}
                placeholder="مثال: WK-2026-9481"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-hidden focus:border-[#207281]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                ختم التأشيرة بالسفارة:
              </label>
              <select
                value={visaStampingStatus}
                onChange={(e) => setVisaStampingStatus(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-[#207281] text-xs cursor-pointer"
              >
                <option value="unspecified">— غير محدد —</option>
                <option value="pending">قيد الإجراء بالسفارة (Pending)</option>
                <option value="visa_stamped">
                  تم ختم التأشيرة بنجاح (Visa Stamped)
                </option>
                <option value="visa_rejected">
                  تم الرفض بالسفارة (Visa Rejected)
                </option>
              </select>
            </div>
          </div>

          {/* Row 3: Musaned Contract # & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                رقم عقد مساند:
              </label>
              <input
                type="text"
                value={musanedContractNumber}
                onChange={(e) => setMusanedContractNumber(e.target.value)}
                placeholder="مثال: 1094820"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-hidden focus:border-[#207281]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                مدينة وصول العميل:
              </label>
              <input
                type="text"
                value={arrivalCity}
                onChange={(e) => setArrivalCity(e.target.value)}
                placeholder="عنيزة، بريدة، الرياض..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-[#207281]"
              />
            </div>
          </div>

          {/* Row 4: Travel & Flight Logistics */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Plane className="w-4 h-4 text-[#207281]" />
              <span>تنسيق الرحلة وتذاكر الطيران:</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 font-bold block mb-1">
                  تاريخ السفر:
                </label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 font-bold block mb-1">
                  تاريخ الوصول:
                </label>
                <input
                  type="date"
                  value={arrivalDate}
                  onChange={(e) => setArrivalDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 font-bold block mb-1">
                  موعد الوصول:
                </label>
                <input
                  type="time"
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-500 font-bold block mb-1">
                مطار الوصول:
              </label>
              <select
                value={arrivalAirport}
                onChange={(e) => setArrivalAirport(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
              >
                {(airportOptions && airportOptions.length > 0 ? airportOptions : AIRPORT_OPTIONS).map(
                  (opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.value ? opt.value : opt.label}
                    </option>
                  )
                )}
                {arrivalAirport &&
                  !(airportOptions && airportOptions.length > 0
                    ? airportOptions
                    : AIRPORT_OPTIONS
                  ).some((opt) => opt.value === arrivalAirport) && (
                    <option value={arrivalAirport}>{arrivalAirport}</option>
                  )}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isPending}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              إلغاء
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185864] active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-[#207281]/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>حفظ التعديلات والتحديث</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
