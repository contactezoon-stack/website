"use client";

import React, { useState } from "react";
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
  Sparkles,
  UserCheck,
  UserCog,
  RefreshCw,
  Clock,
  PlaneLanding,
} from "lucide-react";
import { RecruitmentContractItem, updateContractStatusAction } from "@/lib/actions/operations";
import {
  StatusSelectDropdown,
  StatusItemConfig,
  WAFID_STATUS_CONFIG,
  TRAINING_STATUS_CONFIG,
  WEKALA_STATUS_CONFIG,
  VISA_STAMPING_CONFIG,
  AIRPORT_OPTIONS,
} from "./custom-dropdowns";
import { getContractDuration, generateContractWhatsAppUrl } from "./operations-utils";
import { InlineClientEditor } from "./inline-client-editor";

interface OperationsSplitViewProps {
  contracts: RecruitmentContractItem[];
  selectedDetailId: string | null;
  onSelectDetailId: (id: string) => void;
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

export function OperationsSplitView({
  contracts,
  selectedDetailId,
  onSelectDetailId,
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
}: OperationsSplitViewProps) {
  const [isEditingClient, setIsEditingClient] = useState(false);
  const activeContract =
    contracts.find((c) => c.id === (selectedDetailId || contracts[0]?.id)) ||
    contracts[0];

  return (
    <div className="flex flex-col lg:flex-row gap-5 p-5 bg-slate-50/60 min-h-[680px]">
      {/* 1. Master List (Right) */}
      <div className="w-full lg:w-96 shrink-0 space-y-2.5 overflow-y-auto max-h-[750px] pr-1">
        <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
          <span>قائمة المعاملات ({contracts.length}):</span>
          <span className="text-[10px] text-slate-400 font-sans font-normal">
            اختر معاملة لإدارتها
          </span>
        </div>

        {contracts.map((c) => {
          const dur = getContractDuration(c.contractDate);
          const isSelected = (selectedDetailId || contracts[0]?.id) === c.id;
          const isUnread = Boolean(unreadContractIds?.has(c.id));

          return (
            <div
              key={c.id}
              onClick={() => {
                onSelectDetailId(c.id);
                onMarkAsRead?.(c.id);
              }}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                isSelected
                  ? "bg-white border-[#207281] shadow-md ring-2 ring-[#207281]/20"
                  : isUnread
                    ? "bg-amber-50/50 hover:bg-white border-rose-300 shadow-xs hover:border-rose-400 ring-1 ring-rose-200"
                    : "bg-white/80 hover:bg-white border-slate-200/80 shadow-2xs hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  {/* Activity Indicator: Red if unread, Green if read */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMarkAsRead?.(c.id);
                    }}
                    className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center cursor-pointer group"
                    title={
                      isUnread
                        ? "إجراء جديد غير مقروء - اضغط للتحويل إلى مقروء (أخضر)"
                        : "تم الاطلاع والمراجعة (مقروء)"
                    }
                  >
                    {isUnread ? (
                      <>
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600 shadow-2xs border border-white group-hover:scale-125 transition-transform"></span>
                      </>
                    ) : (
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-2xs border border-white group-hover:scale-125 transition-transform"></span>
                    )}
                  </button>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono font-bold text-slate-700 text-[10px]">
                    #{c.serialNumber}
                  </span>
                  <span className="font-black text-slate-900 text-xs truncate max-w-[140px]">
                    {c.client.fullName}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isUnread && (
                    <span className="px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 text-[9px] font-bold border border-rose-200 animate-pulse">
                      إجراء جديد
                    </span>
                  )}

                  <span
                    title={`مهلة مساند (90 يوم): ${dur.label} (${dur.subLabel})`}
                    className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold border flex items-center gap-1 ${
                      dur.level === "green"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : dur.level === "orange"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    <Clock className="w-2.5 h-2.5 shrink-0" />
                    <span>{dur.subLabel}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative w-8 h-10 rounded-lg overflow-hidden bg-slate-200 shrink-0 border border-slate-200">
                  <Image
                    src={c.worker.personalPhotoUrl}
                    alt={c.worker.fullNameAr || c.worker.fullNameEn}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <div className="font-bold text-slate-800 text-[11px] truncate">
                    {c.worker.fullNameAr || c.worker.fullNameEn}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    تأشيرة: #{c.visaNumber}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5 flex items-center gap-1">
                    <Building2 className="w-2.5 h-2.5 text-[#207281] shrink-0" />
                    <span className="truncate">{c.agency?.nameAr || c.agency?.nameEn || "مكتب خارجي"}</span>
                    <span>({c.agency?.country || c.worker.nationalityAr || c.worker.nationality})</span>
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      c.visaStampingStatus === "visa_stamped"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : c.wekalaStatus === "need_wekala"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-blue-50 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {c.visaStampingStatus === "visa_stamped"
                      ? "مختومة"
                      : c.wekalaStatus === "need_wekala"
                        ? "تطلب وكالة"
                        : "قيد الإجراء"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Interactive Detailed Workspace (Left) */}
      {!activeContract ? (
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[400px]">
          <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300" />
          <div className="text-sm font-bold text-slate-700">لا توجد معاملة مختارة</div>
          <p className="text-xs text-slate-400 mt-1">يرجى اختيار معاملة من القائمة الجانبية.</p>
        </div>
      ) : (
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          {/* Header */}
          {(() => {
            const dur = getContractDuration(activeContract.contractDate);
            const whatsappUrl = generateContractWhatsAppUrl(activeContract);

            return (
              <>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#207281] text-white font-mono font-bold text-xs">
                        معاملة #{activeContract.serialNumber}
                      </span>
                      <span className="text-xs text-slate-400">
                        تاريخ العقد: {activeContract.contractDate}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-slate-900 mt-1.5 flex items-center gap-2">
                      <span>العميل: {activeContract.client.fullName}</span>
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      رقم التأشيرة: {activeContract.visaNumber} • المسؤول:{" "}
                      {activeContract.assignedEmployee?.name || "—"}
                    </p>
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-1.5">
                    {dur.level === "green" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>{dur.label}</span>
                        <span className="text-[10px] text-emerald-600 font-mono">
                          ({dur.subLabel})
                        </span>
                      </span>
                    )}
                    {dur.level === "orange" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-bold text-xs shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        <span>{dur.label}</span>
                        <span className="text-[10px] text-amber-700 font-mono">
                          ({dur.subLabel})
                        </span>
                      </span>
                    )}
                    {dur.level === "red" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 font-bold text-xs shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                        <span>{dur.label}</span>
                        <span className="text-[10px] text-rose-600 font-mono">
                          ({dur.subLabel})
                        </span>
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400 font-medium">
                      المهلة المعتمدة بمساند: 90 يوماً
                    </span>
                  </div>
                </div>

                {/* 2-Columns: Client vs Worker Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Client Info Panel */}
                  {/* Client Info Panel */}
                  {isEditingClient && onUpdateClientDetails ? (
                    <div className="md:col-span-2">
                      <InlineClientEditor
                        contract={activeContract}
                        onSave={onUpdateClientDetails}
                        onCancel={() => setIsEditingClient(false)}
                      />
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                      <div className="font-bold text-slate-900 text-xs flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <User className="w-4 h-4 text-[#207281]" />
                          <span>بيانات العميل (تلقائي من الحجز):</span>
                        </div>
                        {activeContract.client.fullName !== "بانتظار تسجيل بيانات العميل" && (
                          <button
                            type="button"
                            onClick={() => setIsEditingClient(true)}
                            className="px-2 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10px] font-bold border border-teal-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                            title="تغيير وتعديل بيانات العميل والتأشيرة مباشرة بدون مودل"
                          >
                            <UserCog className="w-2.5 h-2.5" />
                            <span>تغيير بيانات العميل</span>
                          </button>
                        )}
                      </div>
                      {activeContract.client.fullName === "بانتظار تسجيل بيانات العميل" ? (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2">
                          <div className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                            <span>بانتظار تسجيل بيانات العميل والتأشيرة</span>
                          </div>
                          <p className="text-[11px] text-amber-800 leading-tight">
                            استقدام بالاسم: يرجى تسجيل بيانات الكفيل الجديد ورقم التأشيرة لاعتماد المعاملة.
                          </p>
                          <button
                            type="button"
                            onClick={() => setIsEditingClient(true)}
                            className="w-full px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                          >
                            <UserCog className="w-3.5 h-3.5" />
                            <span>تعبئة بيانات العميل والتأشيرة الآن</span>
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              الهوية الوطنية:
                            </span>
                            <span className="font-mono font-bold text-slate-800">
                              {activeContract.client.nationalId}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              الميلاد بالهجري:
                            </span>
                            <span className="font-mono font-bold text-slate-800">
                              {activeContract.client.hijriBirthDate || "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              الجوال الأساسي (إلزامي):
                            </span>
                            <span className="font-mono font-bold text-emerald-700">
                              {activeContract.client.primaryPhone}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              جوال إضافي (اختياري):
                            </span>
                            <span className="font-mono text-slate-700">
                              {activeContract.client.secondaryPhone || "—"}
                            </span>
                          </div>
                          <div className="col-span-2 pt-1 border-t border-slate-200/60 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">
                              مدينة وجهة الوصول:
                            </span>
                            <span className="font-bold text-[#207281]">
                              {activeContract.arrivalCity || "—"}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Worker Info Panel */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                    <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#207281]" />
                      <span>بيانات العاملة والمكتب الخارجي:</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <a
                        href={
                          activeContract.worker.generatedCvPdfUrl ||
                          `/cv/${activeContract.worker.referenceCode}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative w-14 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs group cursor-pointer block"
                        title="معاينة السيرة الذاتية (CV)"
                      >
                        <Image
                          src={activeContract.worker.personalPhotoUrl}
                          alt={activeContract.worker.fullNameEn}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                          unoptimized
                        />
                      </a>
                      <div className="min-w-0 flex-1 text-xs">
                        <div
                          className="font-black text-slate-900 text-sm truncate"
                          title={activeContract.worker.fullNameEn}
                        >
                          {activeContract.worker.fullNameEn}
                        </div>
                        <div className="text-[11px] text-slate-600 font-mono font-bold mt-1">
                          جواز: {activeContract.worker.passportNumber}
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onReassignWorker?.(activeContract)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold shadow-2xs transition-colors cursor-pointer"
                            title="تغيير العاملة واختيار بديلة للعقد في حال رغب العميل بعاملة أخرى"
                          >
                            <UserCheck className="w-3 h-3 text-amber-700" />
                            <span>تغيير العاملة</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onEditWorker?.({
                                id: activeContract.worker.id,
                                fullNameEn: activeContract.worker.fullNameEn,
                                fullNameAr: activeContract.worker.fullNameAr,
                                passportNumber: activeContract.worker.passportNumber,
                                personalPhotoUrl: activeContract.worker.personalPhotoUrl,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-bold shadow-2xs transition-colors cursor-pointer"
                            title="تعديل اسم العاملة ورقم الجواز في السيرة الذاتية (CV)"
                          >
                            <Edit3 className="w-3 h-3 text-slate-600" />
                            <span>تعديل بيانات العاملة</span>
                          </button>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <a
                            href={
                              activeContract.worker.generatedCvPdfUrl ||
                              `/cv/${activeContract.worker.referenceCode}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#207281] text-white font-bold text-[10px] shadow-xs"
                          >
                            <FileText className="w-3 h-3" />
                            <span>فتح السيرة الذاتية (CV)</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                          <span className="text-[10px] text-slate-500">
                            {activeContract.agency
                              ? `${activeContract.agency.nameAr} (${activeContract.agency.country})`
                              : (activeContract.worker.nationalityAr || "غير محدد")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct Inline Editing: Stages & Details */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-[#f0f8f9] to-slate-50 border border-[#207281]/20 space-y-4">
                  <div className="font-black text-slate-900 text-xs flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[#207281]">
                      <Sparkles className="w-4 h-4" />
                      <span>
                        مسار مساند والعمليات (تعديل مباشر وفوري بدون مودل):
                      </span>
                    </span>
                    {inlineSavingId === activeContract.id && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-500 text-white text-[10px] font-bold animate-pulse">
                        <Check className="w-3 h-3" />
                        <span>تم الحفظ في قاعدة البيانات</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    {/* Musaned Contract Number */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        رقم عقد مساند:
                      </label>
                      <input
                        key={`split-musaned-${activeContract.id}-${activeContract.musanedContractNumber || ""}`}
                        type="text"
                        defaultValue={
                          activeContract.musanedContractNumber || ""
                        }
                        placeholder="مثال: 1094820"
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (
                            val !==
                            (activeContract.musanedContractNumber || "")
                          ) {
                            onInlineUpdate(activeContract.id, {
                              musanedContractNumber: val,
                            });
                          }
                        }}
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl font-mono font-bold text-emerald-800 text-xs shadow-2xs focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    {/* Intermediary Contract Number */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        رقم عقد التوسط:
                      </label>
                      <input
                        key={`split-interm-${activeContract.id}-${activeContract.intermediaryNumber || ""}`}
                        type="text"
                        defaultValue={activeContract.intermediaryNumber || ""}
                        placeholder="مثال: INT-9481"
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (
                            val !== (activeContract.intermediaryNumber || "")
                          ) {
                            onInlineUpdate(activeContract.id, {
                              intermediaryNumber: val,
                            });
                          }
                        }}
                        className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl font-mono font-bold text-blue-800 text-xs shadow-2xs focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Wafid Medical */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        الفحص الطبي (وافد):
                      </label>
                      <StatusSelectDropdown
                        value={activeContract.medicalStatus}
                        options={WAFID_STATUS_CONFIG}
                        onChange={(val) =>
                          onInlineUpdate(activeContract.id, {
                            medicalStatus: val as any,
                          })
                        }
                        className="w-full"
                        triggerClassName="w-full py-2 text-xs"
                        size="default"
                      />
                    </div>

                    {/* Training */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        التدريب والتأهيل:
                      </label>
                      <StatusSelectDropdown
                        value={activeContract.trainingStatusName || ""}
                        options={TRAINING_STATUS_CONFIG}
                        onChange={(val) =>
                          onInlineUpdate(activeContract.id, {
                            trainingStatusName: val,
                          })
                        }
                        className="w-full"
                        triggerClassName="w-full py-2 text-xs"
                        size="default"
                      />
                    </div>

                    {/* Wekala */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        الوكالة ورقم التفويض:
                      </label>
                      <div className="flex gap-1.5 items-center">
                        {activeContract.wekalaStatus === "need_wekala" ? (
                          <button
                            type="button"
                            onClick={() =>
                              onInlineUpdate(activeContract.id, {
                                wekalaStatus: "wekala_done",
                              })
                            }
                            className="w-1/2 py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-all active:scale-95 animate-pulse hover:animate-none cursor-pointer flex items-center justify-center gap-1.5"
                            title="المكتب يطلب وكالة - انقر للاعتماد (Wekala Done)"
                          >
                            <Check className="w-4 h-4" />
                            <span>Wekala Done ✓</span>
                          </button>
                        ) : activeContract.wekalaStatus === "wekala_done" ? (
                          <div className="w-1/2 inline-flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold shadow-2xs">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              <span>تمت الوكالة ✓</span>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onInlineUpdate(activeContract.id, {
                                  wekalaStatus: "unspecified",
                                })
                              }
                              className="text-slate-400 hover:text-rose-500 text-xs cursor-pointer"
                              title="تراجع"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="w-1/2 flex items-center justify-between px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
                            <span className="text-xs text-slate-400 font-medium">لم تُطلب</span>
                            <button
                              type="button"
                              onClick={() =>
                                onInlineUpdate(activeContract.id, {
                                  wekalaStatus: "wekala_done",
                                })
                              }
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-bold border border-slate-200 cursor-pointer"
                            >
                              + Done
                            </button>
                          </div>
                        )}
                        <input
                          key={`split-wekala-${activeContract.id}-${activeContract.wekalaNumber || ""}`}
                          type="text"
                          defaultValue={activeContract.wekalaNumber || ""}
                          placeholder="رقم الوكالة..."
                          onBlur={(e) => {
                            const val = e.target.value.trim();
                            if (val !== (activeContract.wekalaNumber || "")) {
                              onInlineUpdate(activeContract.id, {
                                wekalaNumber: val,
                              });
                            }
                          }}
                          className="w-1/2 px-2.5 py-2 bg-white border border-slate-200 rounded-xl font-mono text-xs text-center shadow-2xs focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    {/* Visa Stamping */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        ختم التأشيرة بالسفارة:
                      </label>
                      <StatusSelectDropdown
                        value={activeContract.visaStampingStatus}
                        options={VISA_STAMPING_CONFIG}
                        onChange={(val) =>
                          onInlineUpdate(activeContract.id, {
                            visaStampingStatus: val as any,
                          })
                        }
                        className="w-full"
                        triggerClassName="w-full py-2 text-xs"
                        size="default"
                      />
                    </div>
                  </div>

                  {/* Flight & Travel Logistics */}
                  <div className="pt-3 border-t border-[#207281]/15 space-y-2">
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-[#207281]" />
                      <span>لوجستيات ومواعيد تذاكر الطيران:</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold block mb-1">
                          تاريخ السفر:
                        </label>
                        <input
                          key={`sp-trav-${activeContract.id}-${activeContract.travelDate || ""}`}
                          type="date"
                          defaultValue={activeContract.travelDate || ""}
                          onChange={(e) =>
                            onInlineUpdate(activeContract.id, {
                              travelDate: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold block mb-1">
                          تاريخ الوصول:
                        </label>
                        <input
                          key={`sp-arrd-${activeContract.id}-${activeContract.arrivalDate || ""}`}
                          type="date"
                          defaultValue={activeContract.arrivalDate || ""}
                          onChange={(e) =>
                            onInlineUpdate(activeContract.id, {
                              arrivalDate: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-[#207281]/40 text-[#207281] font-bold rounded-xl font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold block mb-1">
                          ساعة الوصول:
                        </label>
                        <input
                          key={`sp-arrt-${activeContract.id}-${activeContract.arrivalTime || ""}`}
                          type="time"
                          defaultValue={activeContract.arrivalTime || ""}
                          onChange={(e) =>
                            onInlineUpdate(activeContract.id, {
                              arrivalTime: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold block mb-1">
                          مطار الوصول:
                        </label>
                        <StatusSelectDropdown
                          value={activeContract.arrivalAirport || ""}
                          options={airportOptions && airportOptions.length > 0 ? airportOptions : AIRPORT_OPTIONS}
                          onChange={(val) =>
                            onInlineUpdate(activeContract.id, {
                              arrivalAirport: val,
                            })
                          }
                          className="w-full"
                          triggerClassName="w-full py-1.5 text-xs"
                          size="default"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* تم وصول العاملة (أرشفة) */}
                    <button
                      type="button"
                      onClick={() => onConfirmArrival?.(activeContract)}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                      title="تأكيد وصول العاملة وأرشفة المعاملة ونقلها إلى سجل المؤرشفين"
                    >
                      <PlaneLanding className="w-4 h-4" />
                      <span>تم وصول العاملة (أرشفة)</span>
                    </button>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center gap-1.5 border border-emerald-200 transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>واتساب للعميل</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(activeContract)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4 text-[#207281]" />
                      <span>النافذة الشاملة</span>
                    </button>

                    {currentUserRole === "admin" && (
                      <button
                        type="button"
                        onClick={() => onDeleteContract(activeContract)}
                        className="px-4 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>حذف العقد</span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
