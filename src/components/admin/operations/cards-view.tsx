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

interface OperationsCardsViewProps {
  contracts: RecruitmentContractItem[];
  inlineSavingId: string | null;
  onInlineUpdate: (
    contractId: string,
    partial: Parameters<typeof updateContractStatusAction>[1]
  ) => void;
  onOpenEdit: (c: RecruitmentContractItem) => void;
  onDeleteContract: (c: RecruitmentContractItem) => void;
  currentUserRole: string;
}

export function OperationsCardsView({
  contracts,
  inlineSavingId,
  onInlineUpdate,
  onOpenEdit,
  onDeleteContract,
  currentUserRole,
}: OperationsCardsViewProps) {
  return (
    <div className="p-5 bg-slate-50/60 grid grid-cols-1 xl:grid-cols-2 gap-5">
      {contracts.map((c) => {
        const dur = getContractDuration(c.contractDate);
        const whatsappUrl = generateContractWhatsAppUrl(c);

        return (
          <div
            key={c.id}
            className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            {/* 1. Card Header */}
            <div className="p-4 sm:p-5 rounded-t-3xl bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-xl bg-[#207281] text-white font-mono font-bold text-xs shadow-xs">
                  #{c.serialNumber}
                </span>
                <div>
                  <div className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                    <span>{c.client.fullName}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs font-mono text-[#207281] font-bold">
                      تأشيرة #{c.visaNumber}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    تاريخ العقد: {c.contractDate} • المسؤول:{" "}
                    {c.assignedEmployee?.name || "—"}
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
              <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                <div className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#207281]" />
                  <span>بيانات العميل والكفيل:</span>
                </div>
                <div className="text-xs text-slate-700 font-mono flex items-center justify-between">
                  <span className="text-slate-500 font-sans">
                    الهوية الوطنية:
                  </span>
                  <span className="font-bold">{c.client.nationalId}</span>
                </div>
                {c.client.hijriBirthDate && (
                  <div className="text-xs text-slate-700 flex items-center justify-between">
                    <span className="text-slate-500">الميلاد الهجري:</span>
                    <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                      {c.client.hijriBirthDate}
                    </span>
                  </div>
                )}
                <div className="text-xs text-slate-700 font-mono flex items-center justify-between">
                  <span className="text-slate-500 font-sans">
                    الجوال الأساسي:
                  </span>
                  <span className="font-bold text-slate-900">
                    {c.client.primaryPhone}
                  </span>
                </div>
                {c.client.secondaryPhone && (
                  <div className="text-xs text-slate-700 font-mono flex items-center justify-between">
                    <span className="text-slate-500 font-sans">
                      جوال إضافي:
                    </span>
                    <span>{c.client.secondaryPhone}</span>
                  </div>
                )}
                <div className="text-xs text-slate-700 flex items-center justify-between pt-1 border-t border-slate-200/60">
                  <span className="text-slate-500">وجهة الوصول:</span>
                  <span className="font-bold text-[#207281]">
                    {c.arrivalCity || "—"}
                  </span>
                </div>
              </div>

              {/* Worker Info Panel */}
              <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                <div className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#207281]" />
                  <span>بيانات العاملة والمكتب:</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-14 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
                    <Image
                      src={c.worker.personalPhotoUrl}
                      alt={c.worker.fullNameAr || c.worker.fullNameEn}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-black text-slate-900 text-xs truncate">
                      {c.worker.fullNameAr || c.worker.fullNameEn}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      {c.worker.fullNameEn}
                    </div>
                    <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                      كود:{" "}
                      <span className="text-[#207281] font-bold">
                        [{c.worker.referenceCode}]
                      </span>{" "}
                      • جواز: {c.worker.passportNumber}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-xs">
                  <span className="text-slate-500">المكتب الخارجي:</span>
                  <span className="font-bold text-slate-800 text-[11px] truncate max-w-[130px]">
                    {c.agency ? `${c.agency.nameAr} (${c.agency.country})` : (c.worker.nationalityAr || "غير محدد")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">السيرة الذاتية:</span>
                  <a
                    href={
                      c.worker.generatedCvPdfUrl ||
                      `/cv/${c.worker.referenceCode}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#207281]/10 text-[#207281] hover:bg-[#207281]/20 font-bold text-[10px] transition-colors"
                  >
                    <FileText className="w-3 h-3" />
                    <span>تحميل الـ CV</span>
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
                    عقد مساند:
                  </label>
                  <input
                    key={`card-musaned-${c.id}-${c.musanedContractNumber || ""}`}
                    type="text"
                    defaultValue={c.musanedContractNumber || ""}
                    placeholder="رقم مساند..."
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
                    عقد التوسط:
                  </label>
                  <input
                    key={`card-interm-${c.id}-${c.intermediaryNumber || ""}`}
                    type="text"
                    defaultValue={c.intermediaryNumber || ""}
                    placeholder="عقد التوسط..."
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
                    فحص وافد:
                  </label>
                  <StatusSelectDropdown
                    value={c.medicalStatus}
                    options={WAFID_STATUS_CONFIG}
                    onChange={(val) =>
                      onInlineUpdate(c.id, {
                        medicalStatus: val as any,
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
                    التدريب والتأهيل:
                  </label>
                  <StatusSelectDropdown
                    value={c.trainingStatusName || ""}
                    options={TRAINING_STATUS_CONFIG}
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
                    الوكالة والتفويض:
                  </label>
                  <div className="flex gap-1 items-center">
                    <StatusSelectDropdown
                      value={c.wekalaStatus}
                      options={WEKALA_STATUS_CONFIG}
                      onChange={(val) =>
                        onInlineUpdate(c.id, {
                          wekalaStatus: val as any,
                        })
                      }
                      className="w-1/2"
                      triggerClassName="w-full"
                      size="sm"
                    />
                    <input
                      key={`card-wekala-${c.id}-${c.wekalaNumber || ""}`}
                      type="text"
                      defaultValue={c.wekalaNumber || ""}
                      placeholder="رقم الوكالة..."
                      onBlur={(e) => {
                        const val = e.target.value.trim();
                        if (val !== (c.wekalaNumber || "")) {
                          onInlineUpdate(c.id, { wekalaNumber: val });
                        }
                      }}
                      className="w-1/2 px-1 py-1 bg-white border border-slate-200 rounded-xl text-[10px] font-mono font-bold text-center"
                    />
                  </div>
                </div>

                {/* Visa Stamping */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">
                    ختم التأشيرة بالسفارة:
                  </label>
                  <StatusSelectDropdown
                    value={c.visaStampingStatus}
                    options={VISA_STAMPING_CONFIG}
                    onChange={(val) =>
                      onInlineUpdate(c.id, {
                        visaStampingStatus: val as any,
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
                      سفر:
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
                      وصول:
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
                      وقت:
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
                    options={AIRPORT_OPTIONS}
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
              <div className="text-[11px] text-slate-400">
                {inlineSavingId === c.id ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold animate-pulse">
                    <Check className="w-3.5 h-3.5" />
                    <span>تم حفظ التعديل بنجاح ✓</span>
                  </span>
                ) : (
                  <span>التعديلات تُحفظ تلقائياً فور التغيير</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                  title="إرسال تقرير بالواتساب"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>واتساب للعميل</span>
                </a>

                <button
                  type="button"
                  onClick={() => onOpenEdit(c)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="تعديل تفصيلي"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>

                {currentUserRole === "admin" && (
                  <button
                    type="button"
                    onClick={() => onDeleteContract(c)}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                    title="حذف العقد"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
