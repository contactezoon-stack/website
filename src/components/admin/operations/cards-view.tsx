"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  User,
  Building2,
  FileText,
  ExternalLink,
  Plane,
  Check,
  MessageSquare,
  Edit3,
  Trash2,
  UserCheck,
  UserCog,
  RefreshCw,
  PlaneLanding,
} from "lucide-react";
import { RecruitmentContractItem, updateContractStatusAction } from "@/lib/actions/operations";
import {
  StatusSelectDropdown,
  StatusItemConfig,
  getWafidStatusConfig,
  getTrainingStatusConfig,
  getWekalaStatusConfig,
  getVisaStampingConfig,
  getAirportOptions,
  AIRPORT_OPTIONS,
} from "./custom-dropdowns";
import { getContractDuration, generateContractWhatsAppUrl } from "./operations-utils";
import { InlineClientEditor } from "./inline-client-editor";
import { useTranslation } from "@/lib/i18n";

interface OperationsCardsViewProps {
  contracts: RecruitmentContractItem[];
  inlineSavingId: string | null;
  onInlineUpdate: (
    contractId: string,
    partial: Parameters<typeof updateContractStatusAction>[1]
  ) => void;
  onUpdateClientDetails?: (
    contractId: string,
    clientId: string,
    data: {
      fullName: string;
      nationalId: string;
      primaryPhone: string;
      secondaryPhone?: string | null;
      hijriBirthDate?: string | null;
      visaNumber: string;
      arrivalCity?: string | null;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  onOpenEdit: (c: RecruitmentContractItem) => void;
  onDeleteContract: (c: RecruitmentContractItem) => void;
  currentUserRole: string;
  airportOptions?: StatusItemConfig[];
  onEditWorker?: (worker: {
    id: string;
    fullNameEn: string;
    fullNameAr?: string | null;
    passportNumber: string;
    personalPhotoUrl: string;
  }) => void;
  onReassignWorker?: (c: RecruitmentContractItem) => void;
  unreadContractIds?: Set<string>;
  onMarkAsRead?: (contractId: string) => void;
  onConfirmArrival?: (c: RecruitmentContractItem) => void;
}

export function OperationsCardsView({
  contracts,
  inlineSavingId,
  onInlineUpdate,
  onUpdateClientDetails,
  onOpenEdit,
  onDeleteContract,
  currentUserRole,
  airportOptions,
  onEditWorker,
  onReassignWorker,
  unreadContractIds,
  onMarkAsRead,
  onConfirmArrival,
}: OperationsCardsViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const [editingClientContractId, setEditingClientContractId] = useState<string | null>(null);

  const wafidOptions = useMemo(() => getWafidStatusConfig(isAr), [isAr]);
  const trainingOptions = useMemo(() => getTrainingStatusConfig(isAr), [isAr]);
  const wekalaOptions = useMemo(() => getWekalaStatusConfig(isAr), [isAr]);
  const visaStampingOptions = useMemo(() => getVisaStampingConfig(isAr), [isAr]);
  const defaultAirportOptions = useMemo(() => getAirportOptions(isAr), [isAr]);

  return (
    <div dir={direction} className="p-5 bg-slate-50/60 grid grid-cols-1 xl:grid-cols-2 gap-5">
      {contracts.map((c) => {
        const dur = getContractDuration(c.contractDate, isAr);
        const whatsappUrl = generateContractWhatsAppUrl(c);
        const isUnread = Boolean(unreadContractIds?.has(c.id));

        return (
          <div
            key={c.id}
            onClick={() => onMarkAsRead?.(c.id)}
            className={`bg-white rounded-3xl border transition-all flex flex-col justify-between ${
              isUnread
                ? "border-rose-300 ring-2 ring-rose-200/60 shadow-md"
                : "border-slate-200/90 shadow-sm hover:shadow-md"
            }`}
          >
            {/* 1. Card Header */}
            <div className="p-4 sm:p-5 rounded-t-3xl bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="relative inline-flex items-center">
                  {/* Real-time Activity Indicator: Red = New Unread Action, Green = Read/Seen */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMarkAsRead?.(c.id);
                    }}
                    className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center cursor-pointer z-20 group"
                    title={
                      isUnread
                        ? "إجراء جديد غير مقروء - اضغط للتحويل إلى مقروء (أخضر)"
                        : "تم الاطلاع والمراجعة (مقروء)"
                    }
                  >
                    {isUnread ? (
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600 shadow-2xs border-2 border-white group-hover:scale-125 transition-transform"></span>
                      </span>
                    ) : (
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-2xs border border-white group-hover:scale-125 transition-transform"></span>
                      </span>
                    )}
                  </button>
                  <span className="px-2.5 py-1 rounded-xl bg-[#207281] text-white font-mono font-bold text-xs shadow-xs">
                    #{c.serialNumber}
                  </span>
                </div>
                <div>
                  <div className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                    <span>{c.client.fullName}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs font-mono text-[#207281] font-bold">
                      تأشيرة #{c.visaNumber}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span>{isAr ? "تاريخ العقد: " : "Contract Date: "}{c.contractDate}</span>
                    <span>•</span>
                    <span className="text-slate-700 font-bold flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-[#207281]" />
                      <span>{c.agency?.nameAr || c.agency?.nameEn || (isAr ? "مكتب خارجي" : "Foreign Agency")}</span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        ({c.agency?.country || c.worker.nationalityAr || c.worker.nationality})
                      </span>
                    </span>
                    <span>•</span>
                    <span>{isAr ? "المسؤول: " : "Staff: "}{c.assignedEmployee?.name || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Musaned 90-Day Badge */}
              <div>
                {dur.level === "green" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>{dur.label}</span>
                    <span className="text-[10px] text-emerald-600 font-mono">
                      ({dur.subLabel})
                    </span>
                  </span>
                )}
                {dur.level === "orange" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-bold text-xs shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    <span>{dur.label}</span>
                    <span className="text-[10px] text-amber-700 font-mono">
                      ({dur.subLabel})
                    </span>
                  </span>
                )}
                {dur.level === "red" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 font-bold text-xs shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                    <span>{dur.label}</span>
                    <span className="text-[10px] text-rose-600 font-mono">
                      ({dur.subLabel})
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* 2. Split Panels: Client vs Worker Details */}
            <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Client Info Panel */}
              {editingClientContractId === c.id && onUpdateClientDetails ? (
                <div className="md:col-span-2">
                  <InlineClientEditor
                    contract={c}
                    onSave={onUpdateClientDetails}
                    onCancel={() => setEditingClientContractId(null)}
                  />
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                  <div className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-[#207281]" />
                      <span>{isAr ? "بيانات العميل والكفيل:" : "Client & Sponsor Info:"}</span>
                    </div>
                    {currentUserRole !== "external_agency" && c.client.fullName !== "بانتظار تسجيل بيانات العميل" && (
                      <button
                        type="button"
                        onClick={() => setEditingClientContractId(c.id)}
                        className="px-2 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10px] font-bold border border-teal-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                        title={isAr ? "تغيير وتعديل بيانات العميل والتأشيرة مباشرة بدون مودل" : "Edit client & visa details directly"}
                      >
                        <UserCog className="w-2.5 h-2.5" />
                        <span>{isAr ? "تغيير بيانات العميل" : "Edit Client"}</span>
                      </button>
                    )}
                  </div>
                  {c.client.fullName === "بانتظار تسجيل بيانات العميل" ? (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-1.5">
                      <div className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        <span>{isAr ? "بانتظار تسجيل بيانات العميل والتأشيرة" : "Awaiting Client & Visa Details"}</span>
                      </div>
                      <p className="text-[11px] text-amber-800 leading-tight">
                        {isAr 
                          ? "استقدام بالاسم: يرجى تسجيل بيانات الكفيل والتأشيرة لمتابعة المعاملة."
                          : "Named recruitment: please register sponsor and visa details to proceed."}
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingClientContractId(c.id)}
                        className="w-full mt-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                      >
                        <UserCog className="w-3.5 h-3.5" />
                        <span>{isAr ? "تعبئة بيانات العميل والتأشيرة" : "Fill Client Details"}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="text-xs text-slate-700 font-mono flex items-center justify-between">
                        <span className="text-slate-500 font-sans">
                          {isAr ? "الهوية الوطنية:" : "National ID:"}
                        </span>
                        <span className="font-bold">{c.client.nationalId}</span>
                      </div>
                      {c.client.hijriBirthDate && (
                        <div className="text-xs text-slate-700 flex items-center justify-between">
                          <span className="text-slate-500">{isAr ? "الميلاد الهجري:" : "Hijri Birth Date:"}</span>
                          <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                            {c.client.hijriBirthDate}
                          </span>
                        </div>
                      )}
                      <div className="text-xs text-slate-700 font-mono flex items-center justify-between">
                        <span className="text-slate-500 font-sans">
                          {isAr ? "الجوال الأساسي:" : "Primary Phone:"}
                        </span>
                        <span className="font-bold text-slate-900">
                          {c.client.primaryPhone}
                        </span>
                      </div>
                      {c.client.secondaryPhone && (
                        <div className="text-xs text-slate-700 font-mono flex items-center justify-between">
                          <span className="text-slate-500 font-sans">
                            {isAr ? "جوال إضافي:" : "Secondary Phone:"}
                          </span>
                          <span>{c.client.secondaryPhone}</span>
                        </div>
                      )}
                      <div className="text-xs text-slate-700 flex items-center justify-between pt-1 border-t border-slate-200/60">
                        <span className="text-slate-500">{isAr ? "وجهة الوصول:" : "Destination:"}</span>
                        <span className="font-bold text-[#207281]">
                          {c.arrivalCity || "—"}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Worker Info Panel */}
              <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                <div className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#207281]" />
                  <span>{isAr ? "بيانات العاملة والمكتب:" : "Worker & Agency Details:"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={
                      c.worker.generatedCvPdfUrl ||
                      `/cv/${c.worker.referenceCode}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative w-12 h-14 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs group cursor-pointer block"
                    title={isAr ? "معاينة السيرة الذاتية (CV)" : "Preview CV"}
                  >
                    <Image
                      src={c.worker.personalPhotoUrl}
                      alt={c.worker.fullNameEn}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                      unoptimized
                    />
                  </a>
                  <div className="min-w-0 flex-1">
                    <div className="font-black text-slate-900 text-xs truncate" title={isAr ? (c.worker.fullNameAr || c.worker.fullNameEn) : c.worker.fullNameEn}>
                      {isAr ? (c.worker.fullNameAr || c.worker.fullNameEn) : c.worker.fullNameEn}
                    </div>
                    <div className="text-[11px] text-slate-600 font-mono font-bold mt-1">
                      {isAr ? "جواز: " : "Passport: "}{c.worker.passportNumber}
                    </div>
                    {currentUserRole !== "external_agency" && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onReassignWorker?.(c)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-bold transition-colors cursor-pointer"
                          title={isAr ? "تغيير العاملة واختيار بديلة للعقد" : "Reassign worker"}
                        >
                          <UserCheck className="w-3 h-3 text-amber-700" />
                          <span>{isAr ? "تغيير العاملة" : "Change Worker"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onEditWorker?.({
                              id: c.worker.id,
                              fullNameEn: c.worker.fullNameEn,
                              fullNameAr: c.worker.fullNameAr,
                              passportNumber: c.worker.passportNumber,
                              personalPhotoUrl: c.worker.personalPhotoUrl,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[10px] font-bold transition-colors cursor-pointer"
                          title={isAr ? "تعديل اسم ورقم جواز العاملة في السيرة الذاتية (CV)" : "Edit worker details"}
                        >
                          <Edit3 className="w-3 h-3 text-slate-600" />
                          <span>{isAr ? "تعديل" : "Edit"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60 text-xs">
                  <span className="text-slate-600 shrink-0">{isAr ? "المكتب الخارجي:" : "Foreign Agency:"}</span>
                  <span
                    className="font-bold text-slate-800 text-xs text-end break-words"
                    title={c.agency ? `${c.agency.nameAr} (${c.agency.country})` : (c.worker.nationalityAr || "")}
                  >
                    {c.agency ? `${c.agency.nameAr} (${c.agency.country})` : (c.worker.nationalityAr || (isAr ? "غير محدد" : "Not set"))}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">{isAr ? "السيرة الذاتية:" : "CV / Profile:"}</span>
                  <a
                    href={
                      c.worker.generatedCvPdfUrl ||
                      `/workers/${c.worker.referenceCode}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#207281]/10 text-[#207281] hover:bg-[#207281]/20 font-bold text-[10px] transition-colors"
                  >
                    <FileText className="w-3 h-3" />
                    <span>{isAr ? "تحميل الـ CV" : "Download CV"}</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                </div>
              </div>
            </div>

            {/* 3. Inline Stages Pipeline */}
            <div className="p-4 sm:p-5 pt-0 space-y-3">
              {/* Musaned & Intermediary Contracts */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-[#f0f8f9]/50 border border-[#207281]/20">
                <div>
                  <label className="text-[11px] font-bold text-emerald-800 block mb-1">
                    {isAr ? "عقد مساند:" : "Musaned Contract:"}
                  </label>
                  <input
                    key={`card-musaned-${c.id}-${c.musanedContractNumber || ""}`}
                    type="text"
                    defaultValue={c.musanedContractNumber || ""}
                    placeholder={isAr ? "رقم مساند..." : "Musaned no..."}
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (val !== (c.musanedContractNumber || "")) {
                        onInlineUpdate(c.id, {
                          musanedContractNumber: val,
                        });
                      }
                    }}
                    className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-mono font-bold text-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-blue-800 block mb-1">
                    {isAr ? "عقد التوسط:" : "Mediation Contract:"}
                  </label>
                  <input
                    key={`card-interm-${c.id}-${c.intermediaryNumber || ""}`}
                    type="text"
                    defaultValue={c.intermediaryNumber || ""}
                    placeholder={isAr ? "عقد التوسط..." : "Mediation no..."}
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (val !== (c.intermediaryNumber || "")) {
                        onInlineUpdate(c.id, {
                          intermediaryNumber: val,
                        });
                      }
                    }}
                    className="w-full px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-mono font-bold text-blue-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Operational Dropdowns Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {/* Wafid */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">
                    {isAr ? "فحص وافد:" : "Wafid Exam:"}
                  </label>
                  <StatusSelectDropdown
                    value={c.medicalStatus}
                    options={wafidOptions}
                    onChange={(val) =>
                      onInlineUpdate(c.id, {
                        medicalStatus: val as "unspecified" | "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit",
                      })
                    }
                    className="w-full"
                    triggerClassName="w-full"
                    size="sm"
                  />
                </div>

                {/* Training */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">
                    {isAr ? "التدريب والتأهيل:" : "Training:"}
                  </label>
                  <StatusSelectDropdown
                    value={c.trainingStatusName || ""}
                    options={trainingOptions}
                    onChange={(val) =>
                      onInlineUpdate(c.id, {
                        trainingStatusName: val,
                      })
                    }
                    className="w-full"
                    triggerClassName="w-full"
                    size="sm"
                  />
                </div>

                {/* Wekala */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">
                    {isAr ? "الوكالة والتفويض:" : "Wekala & Auth:"}
                  </label>
                  <div className="flex gap-1 items-center">
                    {c.wekalaStatus === "need_wekala" ? (
                      <button
                        type="button"
                        onClick={() =>
                          onInlineUpdate(c.id, {
                            wekalaStatus: "wekala_done",
                          })
                        }
                        className="w-1/2 py-1 px-1.5 rounded-xl bg-amber-500 hover:bg-emerald-600 text-white font-bold text-[10px] shadow-sm transition-all active:scale-95 animate-pulse hover:animate-none cursor-pointer flex items-center justify-center gap-1"
                        title={isAr ? "المكتب يطلب وكالة - انقر للاعتماد (Wekala Done)" : "Agency requests Wekala - click to approve"}
                      >
                        <Check className="w-3 h-3" />
                        <span>Wekala Done ✓</span>
                      </button>
                    ) : c.wekalaStatus === "wekala_done" ? (
                      <div className="w-1/2 inline-flex items-center justify-between px-2 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span>{isAr ? "تمت الوكالة ✓" : "Wekala Done ✓"}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onInlineUpdate(c.id, {
                              wekalaStatus: "unspecified",
                            })
                          }
                          className="text-slate-400 hover:text-rose-500 text-[9px] cursor-pointer"
                          title={isAr ? "تراجع" : "Undo"}
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="w-1/2 flex items-center justify-between px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-xl">
                        <span className="text-[10px] text-slate-400 font-medium">{isAr ? "لم تُطلب" : "Not req."}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onInlineUpdate(c.id, {
                              wekalaStatus: "wekala_done",
                            })
                          }
                          className="px-1.5 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-[9px] font-bold border border-slate-200 cursor-pointer"
                        >
                          + Done
                        </button>
                      </div>
                    )}
                    <input
                      key={`card-wekala-${c.id}-${c.wekalaNumber || ""}`}
                      type="text"
                      defaultValue={c.wekalaNumber || ""}
                      placeholder={isAr ? "رقم الوكالة..." : "Wekala No..."}
                      onBlur={(e) => {
                        const val = e.target.value.trim();
                        if (val !== (c.wekalaNumber || "")) {
                          onInlineUpdate(c.id, { wekalaNumber: val });
                        }
                      }}
                      className="w-1/2 px-1 py-1 bg-white border border-slate-200 rounded-xl text-[10px] font-mono font-bold text-center focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Visa Stamping */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">
                    {isAr ? "ختم التأشيرة بالسفارة:" : "Visa Stamping:"}
                  </label>
                  <StatusSelectDropdown
                    value={c.visaStampingStatus}
                    options={visaStampingOptions}
                    onChange={(val) =>
                      onInlineUpdate(c.id, {
                        visaStampingStatus: val as "unspecified" | "pending" | "visa_stamped" | "visa_rejected",
                      })
                    }
                    className="w-full"
                    triggerClassName="w-full"
                    size="sm"
                  />
                </div>
              </div>

              {/* Flight & Airport Logistics */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400 font-bold">
                      {isAr ? "سفر:" : "Dept:"}
                    </span>
                    <input
                      key={`c-trav-${c.id}-${c.travelDate || ""}`}
                      type="date"
                      defaultValue={c.travelDate || ""}
                      onChange={(e) =>
                        onInlineUpdate(c.id, {
                          travelDate: e.target.value,
                        })
                      }
                      className="px-1.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400 font-bold">
                      {isAr ? "وصول:" : "Arrv:"}
                    </span>
                    <input
                      key={`c-arrd-${c.id}-${c.arrivalDate || ""}`}
                      type="date"
                      defaultValue={c.arrivalDate || ""}
                      onChange={(e) =>
                        onInlineUpdate(c.id, {
                          arrivalDate: e.target.value,
                        })
                      }
                      className="px-1.5 py-1 bg-white border border-[#207281]/40 text-[#207281] font-bold rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400 font-bold">
                      {isAr ? "وقت:" : "Time:"}
                    </span>
                    <input
                      key={`c-arrt-${c.id}-${c.arrivalTime || ""}`}
                      type="time"
                      defaultValue={c.arrivalTime || ""}
                      onChange={(e) =>
                        onInlineUpdate(c.id, {
                          arrivalTime: e.target.value,
                        })
                      }
                      className="px-1.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 w-full sm:w-auto">
                  <Plane className="w-3.5 h-3.5 text-[#207281] shrink-0" />
                  <StatusSelectDropdown
                    value={c.arrivalAirport || ""}
                    options={airportOptions && airportOptions.length > 0 ? airportOptions : defaultAirportOptions}
                    onChange={(val) =>
                      onInlineUpdate(c.id, {
                        arrivalAirport: val,
                      })
                    }
                    size="sm"
                  />
                </div>
              </div>
            </div>

            {/* 4. Card Footer: Quick Actions */}
            <div className="p-4 sm:p-5 pt-3 rounded-b-3xl border-t border-slate-100 flex items-center justify-between bg-white">
              <div className="text-xs text-slate-600">
                {inlineSavingId === c.id ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold animate-pulse">
                    <Check className="w-3.5 h-3.5" />
                    <span>{isAr ? "تم حفظ التعديل بنجاح ✓" : "Saved successfully ✓"}</span>
                  </span>
                ) : (
                  <span>{isAr ? "التعديلات تُحفظ تلقائياً فور التغيير" : "Changes auto-save immediately"}</span>
                )}
              </div>

              {currentUserRole !== "external_agency" ? (
                <div className="flex items-center gap-2">
                  {/* تم وصول العاملة (أرشفة) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onConfirmArrival?.(c);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black flex items-center gap-1.5 transition-all shadow-xs hover:shadow-md cursor-pointer"
                    title={isAr ? "تأكيد وصول العاملة وأرشفة المعاملة ونقلها إلى سجل المؤرشفين" : "Confirm arrival & archive contract"}
                  >
                    <PlaneLanding className="w-3.5 h-3.5" />
                    <span>{isAr ? "تم وصول العاملة" : "Worker Arrived"}</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                    title={isAr ? "إرسال تقرير بالواتساب" : "WhatsApp update"}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{isAr ? "واتساب للعميل" : "WhatsApp"}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onOpenEdit(c)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title={isAr ? "تعديل تفصيلي" : "Edit details"}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isAr ? "تعديل" : "Edit"}</span>
                  </button>

                  {currentUserRole === "admin" && (
                    <button
                      type="button"
                      onClick={() => onDeleteContract(c)}
                      className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                      title={isAr ? "حذف العقد" : "Delete Contract"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-xs font-bold text-[#207281] bg-[#207281]/10 px-3 py-1.5 rounded-xl border border-[#207281]/20">
                  {isAr ? "متابعة مسار العقد (عرض فقط)" : "Tracking (View Only)"}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
