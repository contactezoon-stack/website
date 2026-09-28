"use client";

import React from "react";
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
} from "lucide-react";
import { RecruitmentContractItem, updateContractStatusAction } from "@/lib/actions/operations";
import {
  StatusSelectDropdown,
  WAFID_STATUS_CONFIG,
  TRAINING_STATUS_CONFIG,
  WEKALA_STATUS_CONFIG,
  VISA_STAMPING_CONFIG,
  AIRPORT_OPTIONS,
} from "./custom-dropdowns";
import { getContractDuration, generateContractWhatsAppUrl } from "./operations-utils";

interface OperationsSplitViewProps {
  contracts: RecruitmentContractItem[];
  selectedDetailId: string | null;
  onSelectDetailId: (id: string) => void;
  inlineSavingId: string | null;
  onInlineUpdate: (
    contractId: string,
    partial: Parameters<typeof updateContractStatusAction>[1]
  ) => void;
  onOpenEdit: (c: RecruitmentContractItem) => void;
  onDeleteContract: (c: RecruitmentContractItem) => void;
  currentUserRole: string;
}

export function OperationsSplitView({
  contracts,
  selectedDetailId,
  onSelectDetailId,
  inlineSavingId,
  onInlineUpdate,
  onOpenEdit,
  onDeleteContract,
  currentUserRole,
}: OperationsSplitViewProps) {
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

          return (
            <div
              key={c.id}
              onClick={() => onSelectDetailId(c.id)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? "bg-white border-[#207281] shadow-md ring-2 ring-[#207281]/20"
                  : "bg-white/80 hover:bg-white border-slate-200/80 shadow-2xs hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono font-bold text-slate-700 text-[10px]">
                    #{c.serialNumber}
                  </span>
                  <span className="font-black text-slate-900 text-xs truncate max-w-[150px]">
                    {c.client.fullName}
                  </span>
                </div>

                {dur.level === "green" && (
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-emerald-500"
                    title={dur.label}
                  />
                )}
                {dur.level === "orange" && (
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"
                    title={dur.label}
                  />
                )}
                {dur.level === "red" && (
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse"
                    title={dur.label}
                  />
                )}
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
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                    <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <User className="w-4 h-4 text-[#207281]" />
                      <span>بيانات العميل (تلقائي من الحجز):</span>
                    </div>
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
                  </div>

                  {/* Worker Info Panel */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                    <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#207281]" />
                      <span>بيانات العاملة والمكتب الخارجي:</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
                        <Image
                          src={activeContract.worker.personalPhotoUrl}
                          alt={
                            activeContract.worker.fullNameAr ||
                            activeContract.worker.fullNameEn
                          }
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="min-w-0 flex-1 text-xs">
                        <div className="font-black text-slate-900 text-sm truncate">
                          {activeContract.worker.fullNameAr ||
                            activeContract.worker.fullNameEn}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono truncate">
                          {activeContract.worker.fullNameEn}
                        </div>
                        <div className="text-[11px] text-slate-600 font-mono mt-1">
                          كود:{" "}
                          <span className="text-[#207281] font-bold">
                            [{activeContract.worker.referenceCode}]
                          </span>{" "}
                          • جواز: {activeContract.worker.passportNumber}
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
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
                        <StatusSelectDropdown
                          value={activeContract.wekalaStatus}
                          options={WEKALA_STATUS_CONFIG}
                          onChange={(val) =>
                            onInlineUpdate(activeContract.id, {
                              wekalaStatus: val as any,
                            })
                          }
                          className="w-1/2"
                          triggerClassName="w-full py-2 text-xs"
                          size="default"
                        />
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
                          className="w-1/2 px-2.5 py-2 bg-white border border-slate-200 rounded-xl font-mono text-xs text-center shadow-2xs"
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
                          options={AIRPORT_OPTIONS}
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
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>إرسال تقرير المعاملة للعميل بالواتساب</span>
                  </a>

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
