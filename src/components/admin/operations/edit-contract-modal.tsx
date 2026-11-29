"use client";

import React, { useState, useEffect } from "react";
import { Plane, RefreshCw, Check } from "lucide-react";
import { RecruitmentContractItem, updateContractStatusAction } from "@/lib/actions/operations";
import { StatusItemConfig, getAirportOptions, AIRPORT_OPTIONS } from "./custom-dropdowns";
import { useTranslation } from "@/lib/i18n";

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
  const { language, direction } = useTranslation();
  const isAr = language === "ar";

  const [medicalStatus, setMedicalStatus] =
    useState<RecruitmentContractItem["medicalStatus"]>("unspecified");
  const [wekalaStatus, setWekalaStatus] =
    useState<RecruitmentContractItem["wekalaStatus"]>("unspecified");
  const [wekalaNumber, setWekalaNumber] = useState("");
  const [visaStampingStatus, setVisaStampingStatus] =
    useState<RecruitmentContractItem["visaStampingStatus"]>("unspecified");
  const [musanedContractNumber, setMusanedContractNumber] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [arrivalAirport, setArrivalAirport] = useState("");
  const [arrivalCity, setArrivalCity] = useState("");

  const localizedAirportOptions =
    airportOptions && airportOptions.length > 0
      ? airportOptions
      : getAirportOptions(isAr);

  useEffect(() => {
    if (!contract) return;
    const timer = window.setTimeout(() => {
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
    }, 0);
    return () => window.clearTimeout(timer);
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
    <div
      dir={direction}
      className="fixed inset-0 z-[9999] bg-slate-950/75 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-fadeIn relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/20">
              {isAr ? "تحديث مسار العملية" : "Update Pipeline"} #{contract.serialNumber}
            </span>
            <h3 className="text-base font-black text-slate-900 mt-1">
              {isAr ? "معاملة العميل: " : "Client Contract: "}{contract.client.fullName}
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              {isAr ? "العاملة: " : "Worker: "}
              {isAr
                ? contract.worker.fullNameAr || contract.worker.fullNameEn
                : contract.worker.fullNameEn || contract.worker.fullNameAr || ""}{" "}
              • {isAr ? "التأشيرة: " : "Visa: "}
              {contract.visaNumber}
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
                {isAr ? "حالة الفحص الطبي (وافد):" : "Medical Check Status (Wafid):"}
              </label>
              <select
                value={medicalStatus}
                onChange={(e) =>
                  setMedicalStatus(
                    e.target.value as RecruitmentContractItem["medicalStatus"]
                  )
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-[#207281] text-xs cursor-pointer"
              >
                <option value="unspecified">{isAr ? "— غير محدد —" : "— Unspecified —"}</option>
                <option value="no_gcc">
                  {isAr ? "1- ما في موعد (No GCC)" : "1- No Appointment (No GCC)"}
                </option>
                <option value="need_payment">
                  {isAr
                    ? "2- حجز موعد بانتظار السداد (Need payment)"
                    : "2- Booked Awaiting Payment (Need Payment)"}
                </option>
                <option value="new">
                  {isAr
                    ? "3- الموعد موجود بانتظار الفحص (New)"
                    : "3- Appointment Booked (New)"}
                </option>
                <option value="under_view">
                  {isAr
                    ? "4- تحت الفحص والمراجعة (Under view)"
                    : "4- Under Review / Pending (Under View)"}
                </option>
                <option value="fit">{isAr ? "5- لائق طبياً ومجاز (Fit)" : "5- Fit (Passed)"}</option>
                <option value="unfit">
                  {isAr ? "6- غير لائق طبياً (Unfit)" : "6- Unfit (Failed)"}
                </option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                {isAr ? "حالة الوكالة والتفويض (Wekala):" : "Wekala & Authorization Status:"}
              </label>
              {wekalaStatus === "need_wekala" && (
                <div className="mb-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-800">
                  <span className="font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    {isAr ? "المكتب الخارجي أرسل طلب وكالة!" : "Foreign Agency requested Wekala!"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setWekalaStatus("wekala_done")}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    {isAr ? "✓ إنجاز الوكالة (Wekala Done)" : "✓ Complete Wekala (Done)"}
                  </button>
                </div>
              )}
              <select
                value={wekalaStatus}
                onChange={(e) =>
                  setWekalaStatus(
                    e.target.value as RecruitmentContractItem["wekalaStatus"]
                  )
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-[#207281] text-xs cursor-pointer"
              >
                {wekalaStatus === "need_wekala" && (
                  <option value="need_wekala" disabled>
                    {isAr
                      ? "⏳ طلب وارد من المكتب الخارجي (Need Wekala)"
                      : "⏳ Request from Agency (Need Wekala)"}
                  </option>
                )}
                <option value="unspecified">
                  {isAr
                    ? "لم تُطلب بعد / غير محدد (Unspecified)"
                    : "Not Requested / Unspecified"}
                </option>
                <option value="wekala_done">
                  {isAr
                    ? "✓ تم إنجاز الوكالة والتفويض (Wekala Done)"
                    : "✓ Wekala Completed (Done)"}
                </option>
              </select>
            </div>
          </div>

          {/* Row 2: Wekala Number & Visa Stamping */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                {isAr ? "رقم التفويض أو الوكالة:" : "Wekala / Authorization No:"}
              </label>
              <input
                type="text"
                value={wekalaNumber}
                onChange={(e) => setWekalaNumber(e.target.value)}
                placeholder={isAr ? "مثال: WK-2026-9481" : "e.g. WK-2026-9481"}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-hidden focus:border-[#207281]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                {isAr ? "ختم التأشيرة بالسفارة:" : "Visa Stamping at Embassy:"}
              </label>
              <select
                value={visaStampingStatus}
                onChange={(e) =>
                  setVisaStampingStatus(
                    e.target.value as RecruitmentContractItem["visaStampingStatus"]
                  )
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-[#207281] text-xs cursor-pointer"
              >
                <option value="unspecified">{isAr ? "— غير محدد —" : "— Unspecified —"}</option>
                <option value="pending">
                  {isAr ? "قيد الإجراء بالسفارة (Pending)" : "In Progress at Embassy (Pending)"}
                </option>
                <option value="visa_stamped">
                  {isAr
                    ? "تم ختم التأشيرة بنجاح (Visa Stamped)"
                    : "Visa Stamped Successfully"}
                </option>
                <option value="visa_rejected">
                  {isAr
                    ? "تم الرفض بالسفارة (Visa Rejected)"
                    : "Rejected at Embassy (Visa Rejected)"}
                </option>
              </select>
            </div>
          </div>

          {/* Row 3: Musaned Contract # & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                {isAr ? "رقم عقد مساند:" : "Musaned Contract No:"}
              </label>
              <input
                type="text"
                value={musanedContractNumber}
                onChange={(e) => setMusanedContractNumber(e.target.value)}
                placeholder={isAr ? "مثال: 1094820" : "e.g. 1094820"}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-hidden focus:border-[#207281]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                {isAr ? "مدينة وصول العميل:" : "Client Destination City:"}
              </label>
              <input
                type="text"
                value={arrivalCity}
                onChange={(e) => setArrivalCity(e.target.value)}
                placeholder={isAr ? "عنيزة، بريدة، الرياض..." : "Qassim, Riyadh, Jeddah..."}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-[#207281]"
              />
            </div>
          </div>

          {/* Row 4: Travel & Flight Logistics */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Plane className="w-4 h-4 text-[#207281]" />
              <span>{isAr ? "تنسيق الرحلة وتذاكر الطيران:" : "Flight & Travel Logistics:"}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 font-bold block mb-1">
                  {isAr ? "تاريخ السفر:" : "Travel Date:"}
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
                  {isAr ? "تاريخ الوصول:" : "Arrival Date:"}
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
                  {isAr ? "موعد الوصول:" : "Arrival Time:"}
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
                {isAr ? "مطار الوصول:" : "Arrival Airport:"}
              </label>
              <select
                value={arrivalAirport}
                onChange={(e) => setArrivalAirport(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
              >
                {localizedAirportOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label || opt.value}
                  </option>
                ))}
                {arrivalAirport &&
                  !localizedAirportOptions.some((opt) => opt.value === arrivalAirport) && (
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
              {isAr ? "إلغاء" : "Cancel"}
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
              <span>{isAr ? "حفظ التعديلات والتحديث" : "Save Changes & Update"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
