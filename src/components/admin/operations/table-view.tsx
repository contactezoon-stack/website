"use client";

import React from "react";
import Image from "next/image";
import {
  Calendar,
  Phone,
  User,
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

interface OperationsTableViewProps {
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

export function OperationsTableView({
  contracts,
  inlineSavingId,
  onInlineUpdate,
  onOpenEdit,
  onDeleteContract,
  currentUserRole,
}: OperationsTableViewProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-right text-xs border-collapse">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-700 font-bold whitespace-nowrap select-none">
            <th className="py-3.5 px-4 text-center">المعاملة والمهلة</th>
            <th className="py-3.5 px-4">بيانات العميل والتأشيرة</th>
            <th className="py-3.5 px-4">العاملة والمكتب الخارجي</th>
            <th className="py-3.5 px-3 text-center">عقود مساند والتوسط</th>
            <th className="py-3.5 px-3 text-center">مراحل الاستقدام</th>
            <th className="py-3.5 px-3 text-center">بيانات الرحلة والتذاكر</th>
            <th className="py-3.5 px-3 text-center">الإجراءات</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium">
          {contracts.map((c) => {
            const dur = getContractDuration(c.contractDate);
            const whatsappUrl = generateContractWhatsAppUrl(c);

            return (
              <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                {/* 1. Contract Serial & 90-Day Duration */}
                <td className="py-4 px-4 text-center align-top whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono font-bold text-xs">
                    <span>#{c.serialNumber}</span>
                  </div>
                  <div className="mt-2">
                    {dur.level === "green" && (
                      <span className="inline-flex flex-col items-center px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-[10px] shadow-2xs">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>{dur.label}</span>
                        </span>
                        <span className="text-[9px] text-emerald-600 font-mono mt-0.5">
                          ({dur.subLabel})
                        </span>
                      </span>
                    )}
                    {dur.level === "orange" && (
                      <span className="inline-flex flex-col items-center px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-bold text-[10px] shadow-2xs">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          <span>{dur.label}</span>
                        </span>
                        <span className="text-[9px] text-amber-700 font-mono mt-0.5">
                          ({dur.subLabel})
                        </span>
                      </span>
                    )}
                    {dur.level === "red" && (
                      <span className="inline-flex flex-col items-center px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 font-bold text-[10px] shadow-2xs">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                          <span>{dur.label}</span>
                        </span>
                        <span className="text-[9px] text-rose-600 font-mono mt-0.5">
                          ({dur.subLabel})
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-2 flex items-center justify-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    <span>{c.contractDate}</span>
                  </div>
                </td>

                {/* 2. Client & Visa Details */}
                <td className="py-4 px-4 align-top">
                  <div className="font-black text-slate-900 text-sm">
                    {c.client.fullName}
                  </div>
                  <div className="text-xs text-slate-500 font-mono flex flex-wrap items-center gap-1.5 mt-1">
                    <span className="font-bold text-slate-700">
                      هوية: {c.client.nationalId}
                    </span>
                    {c.client.hijriBirthDate && (
                      <>
                        <span className="text-slate-300">•</span>
                        <span className="font-sans text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                          هـ: {c.client.hijriBirthDate}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-slate-700 flex flex-wrap items-center gap-2 mt-1.5">
                    <span className="font-mono font-bold text-[#207281] bg-[#207281]/10 px-2 py-0.5 rounded-md">
                      تأشيرة: #{c.visaNumber}
                    </span>
                    {c.arrivalCity && (
                      <span className="text-[11px] text-slate-500 font-medium">
                        {c.arrivalCity}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono mt-1.5 flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span className="font-bold text-slate-800">
                      {c.client.primaryPhone}
                    </span>
                    {c.client.secondaryPhone && (
                      <span className="text-slate-400">
                        / {c.client.secondaryPhone}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    <span>
                      المسؤول: {c.assignedEmployee?.name || "—"}
                    </span>
                  </div>
                </td>

                {/* 3. Worker & Foreign Agency */}
                <td className="py-4 px-4 align-top">
                  <div className="flex items-start gap-3">
                    <div className="relative w-11 h-13 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
                      <Image
                        src={c.worker.personalPhotoUrl}
                        alt={c.worker.fullNameAr || c.worker.fullNameEn}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div>
                      <div className="font-black text-slate-900 text-xs">
                        {c.worker.fullNameAr || c.worker.fullNameEn}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {c.worker.fullNameEn}
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono mt-1 flex items-center gap-1.5">
                        <span className="text-[#207281] font-bold">
                          [{c.worker.referenceCode}]
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="font-bold">
                          {c.worker.passportNumber}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <a
                          href={
                            c.worker.generatedCvPdfUrl ||
                            `/cv/${c.worker.referenceCode}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#207281]/10 text-[#207281] hover:bg-[#207281]/20 font-bold text-[10px] transition-colors"
                          title="معاينة الـ CV"
                        >
                          <FileText className="w-3 h-3" />
                          <span>معاينة الـ CV</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                        </a>
                        <span
                          className="text-[10px] text-slate-500 font-medium truncate max-w-[130px]"
                          title={c.agency ? `${c.agency.nameAr} (${c.agency.country})` : (c.worker.nationalityAr || "غير محدد")}
                        >
                          {c.agency ? `${c.agency.nameAr} (${c.agency.country})` : (c.worker.nationalityAr || "غير محدد")}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>

                {/* 4. Musaned & Intermediary Contracts */}
                <td className="py-4 px-3 align-top whitespace-nowrap text-center">
                  <div className="space-y-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">
                        عقد مساند:
                      </span>
                      <input
                        key={`musaned-${c.id}-${c.musanedContractNumber || ""}`}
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
                        onKeyDown={(e) => {
                          if (e.key === "Enter")
                            (e.target as HTMLInputElement).blur();
                        }}
                        className="w-28 px-2 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-mono font-bold text-emerald-800 text-center focus:outline-hidden focus:ring-2 focus:ring-emerald-500 shadow-2xs placeholder:text-emerald-400/70"
                        title="عقد مساند - يُحفظ تلقائياً عند التغيير"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">
                        عقد التوسط:
                      </span>
                      <input
                        key={`interm-${c.id}-${c.intermediaryNumber || ""}`}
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
                        onKeyDown={(e) => {
                          if (e.key === "Enter")
                            (e.target as HTMLInputElement).blur();
                        }}
                        className="w-28 px-2 py-1 bg-white border border-blue-300 rounded-lg text-xs font-mono font-bold text-blue-800 text-center focus:outline-hidden focus:ring-2 focus:ring-blue-500 shadow-2xs placeholder:text-blue-400/70"
                        title="عقد التوسط - يُحفظ تلقائياً عند التغيير"
                      />
                    </div>
                  </div>
                </td>

                {/* 5. Pipeline Stages - Portal-based Selects */}
                <td className="py-4 px-3 align-top whitespace-nowrap">
                  <div className="space-y-1.5">
                    {/* Wafid Medical */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                        فحص:
                      </span>
                      <StatusSelectDropdown
                        value={c.medicalStatus}
                        options={WAFID_STATUS_CONFIG}
                        onChange={(val) =>
                          onInlineUpdate(c.id, {
                            medicalStatus: val as any,
                          })
                        }
                        size="sm"
                      />
                    </div>

                    {/* Training */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                        تدريب:
                      </span>
                      <StatusSelectDropdown
                        value={c.trainingStatusName || ""}
                        options={TRAINING_STATUS_CONFIG}
                        onChange={(val) =>
                          onInlineUpdate(c.id, {
                            trainingStatusName: val,
                          })
                        }
                        size="sm"
                      />
                    </div>

                    {/* Wekala */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                        وكالة:
                      </span>
                      <StatusSelectDropdown
                        value={c.wekalaStatus}
                        options={WEKALA_STATUS_CONFIG}
                        onChange={(val) =>
                          onInlineUpdate(c.id, {
                            wekalaStatus: val as any,
                          })
                        }
                        size="sm"
                      />
                      <input
                        key={`wekala-table-${c.id}-${c.wekalaNumber || ""}`}
                        type="text"
                        defaultValue={c.wekalaNumber || ""}
                        placeholder="رقم الوكالة..."
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (val !== (c.wekalaNumber || "")) {
                            onInlineUpdate(c.id, {
                              wekalaNumber: val,
                            });
                          }
                        }}
                        className="w-20 px-1 py-0.5 text-[10px] font-mono font-bold bg-white border border-slate-200 rounded text-center"
                        title="رقم التفويض - عدل مباشرة"
                      />
                    </div>

                    {/* Visa Stamping */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                        تأشيرة:
                      </span>
                      <StatusSelectDropdown
                        value={c.visaStampingStatus}
                        options={VISA_STAMPING_CONFIG}
                        onChange={(val) =>
                          onInlineUpdate(c.id, {
                            visaStampingStatus: val as any,
                          })
                        }
                        size="sm"
                      />
                    </div>
                  </div>
                </td>

                {/* 6. Flight Logistics & Airport */}
                <td className="py-4 px-3 align-top whitespace-nowrap">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                        سفر:
                      </span>
                      <input
                        key={`travel-t-${c.id}-${c.travelDate || ""}`}
                        type="date"
                        defaultValue={c.travelDate || ""}
                        onChange={(e) =>
                          onInlineUpdate(c.id, {
                            travelDate: e.target.value,
                          })
                        }
                        className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                        وصول:
                      </span>
                      <input
                        key={`arrd-t-${c.id}-${c.arrivalDate || ""}`}
                        type="date"
                        defaultValue={c.arrivalDate || ""}
                        onChange={(e) =>
                          onInlineUpdate(c.id, {
                            arrivalDate: e.target.value,
                          })
                        }
                        className="px-1.5 py-0.5 bg-white border border-[#207281]/40 text-[#207281] font-bold rounded text-[11px] font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                        وقت:
                      </span>
                      <input
                        key={`arrt-t-${c.id}-${c.arrivalTime || ""}`}
                        type="time"
                        defaultValue={c.arrivalTime || ""}
                        onChange={(e) =>
                          onInlineUpdate(c.id, {
                            arrivalTime: e.target.value,
                          })
                        }
                        className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <Plane className="w-3 h-3 text-[#207281] shrink-0" />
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
                </td>

                {/* 7. Actions */}
                <td className="py-4 px-3 text-center align-top whitespace-nowrap">
                  <div className="inline-flex flex-col items-center gap-1.5">
                    {inlineSavingId === c.id ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-300 text-[10px] font-bold animate-pulse">
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>تم الحفظ</span>
                      </span>
                    ) : (
                      <>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors shadow-2xs"
                          title="إرسال تقرير بالواتساب للعميل"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </a>

                        <button
                          type="button"
                          onClick={() => onOpenEdit(c)}
                          className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-[#207281]/10 hover:text-[#207281] transition-colors cursor-pointer shadow-2xs"
                          title="تعديل في نافذة شاملة"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {currentUserRole === "admin" && (
                          <button
                            type="button"
                            onClick={() => onDeleteContract(c)}
                            className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer shadow-2xs"
                            title="حذف العقد"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
