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
  getWafidStatusConfig,
  getTrainingStatusConfig,
  getWekalaStatusConfig,
  getVisaStampingConfig,
  getAirportOptions,
} from "./custom-dropdowns";
import { getContractDuration, generateContractWhatsAppUrl } from "./operations-utils";
import { InlineClientEditor } from "./inline-client-editor";
import { useTranslation } from "@/lib/i18n";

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
  const { language, direction } = useTranslation();
  const isAr = language === "ar";
  const [isEditingClient, setIsEditingClient] = useState(false);
  const activeContract =
    contracts.find((c) => c.id === (selectedDetailId || contracts[0]?.id)) ||
    contracts[0];

  const wafidOptions = getWafidStatusConfig(isAr);
  const trainingOptions = getTrainingStatusConfig(isAr);
  const visaStampingOptions = getVisaStampingConfig(isAr);
  const localizedAirportOptions =
    airportOptions && airportOptions.length > 0
      ? airportOptions
      : getAirportOptions(isAr);

  return (
    <div
      dir={direction}
      className="flex flex-col lg:flex-row gap-5 p-5 bg-slate-50/60 min-h-[680px]"
    >
      {/* 1. Master List (Right/Left according to dir) */}
      <div className="w-full lg:w-96 shrink-0 space-y-2.5 overflow-y-auto max-h-[750px] pr-1">
        <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
          <span>
            {isAr ? "قائمة المعاملات" : "Contracts List"} ({contracts.length}):
          </span>
          <span className="text-[10px] text-slate-400 font-sans font-normal">
            {isAr ? "اختر معاملة لإدارتها" : "Select contract to manage"}
          </span>
        </div>

        {contracts.map((c) => {
          const dur = getContractDuration(c.contractDate, isAr);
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
                        ? isAr
                          ? "إجراء جديد غير مقروء - اضغط للتحويل إلى مقروء (أخضر)"
                          : "New unread action - click to mark as read (green)"
                        : isAr
                          ? "تم الاطلاع والمراجعة (مقروء)"
                          : "Reviewed and up to date (read)"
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
                      {isAr ? "إجراء جديد" : "New Action"}
                    </span>
                  )}

                  <span
                    title={
                      isAr
                        ? `مهلة مساند (90 يوم): ${dur.label} (${dur.subLabel})`
                        : `Musaned SLA (90 days): ${dur.label} (${dur.subLabel})`
                    }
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
                    alt={
                      isAr
                        ? c.worker.fullNameAr || c.worker.fullNameEn
                        : c.worker.fullNameEn || c.worker.fullNameAr || ""
                    }
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <div className="font-bold text-slate-800 text-[11px] truncate">
                    {isAr
                      ? c.worker.fullNameAr || c.worker.fullNameEn
                      : c.worker.fullNameEn || c.worker.fullNameAr}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {isAr ? "تأشيرة" : "Visa"}: #{c.visaNumber}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5 flex items-center gap-1">
                    <Building2 className="w-2.5 h-2.5 text-[#207281] shrink-0" />
                    <span className="truncate">
                      {isAr
                        ? c.agency?.nameAr || c.agency?.nameEn || "مكتب خارجي"
                        : c.agency?.nameEn || c.agency?.nameAr || "Foreign Agency"}
                    </span>
                    <span>
                      ({c.agency?.country || (isAr ? c.worker.nationalityAr : c.worker.nationality) || c.worker.nationality})
                    </span>
                  </div>
                </div>
                <div className="shrink-0">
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
                      ? isAr
                        ? "مختومة"
                        : "Stamped"
                      : c.wekalaStatus === "need_wekala"
                        ? isAr
                          ? "تطلب وكالة"
                          : "Needs Wekala"
                        : isAr
                          ? "قيد الإجراء"
                          : "In Progress"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Interactive Detailed Workspace */}
      {!activeContract ? (
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[400px]">
          <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300" />
          <div className="text-sm font-bold text-slate-700">
            {isAr ? "لا توجد معاملة مختارة" : "No Contract Selected"}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {isAr
              ? "يرجى اختيار معاملة من القائمة الجانبية."
              : "Please select a contract from the side list."}
          </p>
        </div>
      ) : (
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          {/* Header */}
          {(() => {
            const dur = getContractDuration(activeContract.contractDate, isAr);
            const whatsappUrl = generateContractWhatsAppUrl(activeContract);

            return (
              <>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#207281] text-white font-mono font-bold text-xs">
                        {isAr ? "معاملة" : "Contract"} #{activeContract.serialNumber}
                      </span>
                      <span className="text-xs text-slate-400">
                        {isAr ? "تاريخ العقد" : "Contract Date"}: {activeContract.contractDate}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-slate-900 mt-1.5 flex items-center gap-2">
                      <span>
                        {isAr ? "العميل" : "Client"}: {activeContract.client.fullName}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {isAr ? "رقم التأشيرة" : "Visa No"}: {activeContract.visaNumber} • {isAr ? "المسؤول" : "Assigned"}:{" "}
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
                      {isAr ? "المهلة المعتمدة بمساند: 90 يوماً" : "Musaned SLA: 90 Days"}
                    </span>
                  </div>
                </div>

                {/* 2-Columns: Client vs Worker Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                          <span>{isAr ? "بيانات العميل (تلقائي من الحجز):" : "Client Details (Auto):"}</span>
                        </div>
                        {currentUserRole !== "external_agency" && activeContract.client.fullName !== "بانتظار تسجيل بيانات العميل" && (
                          <button
                            type="button"
                            onClick={() => setIsEditingClient(true)}
                            className="px-2 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10px] font-bold border border-teal-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                            title={isAr ? "تغيير وتعديل بيانات العميل والتأشيرة مباشرة بدون مودل" : "Edit client & visa details directly"}
                          >
                            <UserCog className="w-2.5 h-2.5" />
                            <span>{isAr ? "تغيير بيانات العميل" : "Edit Client"}</span>
                          </button>
                        )}
                      </div>
                      {activeContract.client.fullName === "بانتظار تسجيل بيانات العميل" ? (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2">
                          <div className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                            <span>{isAr ? "بانتظار تسجيل بيانات العميل والتأشيرة" : "Awaiting Client & Visa Details"}</span>
                          </div>
                          <p className="text-[11px] text-amber-800 leading-tight">
                            {isAr
                              ? "استقدام بالاسم: يرجى تسجيل بيانات الكفيل الجديد ورقم التأشيرة لاعتماد المعاملة."
                              : "Named recruitment: Please register sponsor details and visa number to approve contract."}
                          </p>
                          <button
                            type="button"
                            onClick={() => setIsEditingClient(true)}
                            className="w-full px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                          >
                            <UserCog className="w-3.5 h-3.5" />
                            <span>{isAr ? "تعبئة بيانات العميل والتأشيرة الآن" : "Fill Client & Visa Details Now"}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              {isAr ? "الهوية الوطنية:" : "National ID:"}
                            </span>
                            <span className="font-mono font-bold text-slate-800">
                              {activeContract.client.nationalId}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              {isAr ? "الميلاد بالهجري:" : "Hijri Birth Date:"}
                            </span>
                            <span className="font-mono font-bold text-slate-800">
                              {activeContract.client.hijriBirthDate || "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              {isAr ? "الجوال الأساسي (إلزامي):" : "Primary Phone (Req):"}
                            </span>
                            <span className="font-mono font-bold text-emerald-700">
                              {activeContract.client.primaryPhone}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              {isAr ? "جوال إضافي (اختياري):" : "Secondary Phone:"}
                            </span>
                            <span className="font-mono text-slate-700">
                              {activeContract.client.secondaryPhone || "—"}
                            </span>
                          </div>
                          <div className="col-span-2 pt-1 border-t border-slate-200/60 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">
                              {isAr ? "مدينة وجهة الوصول:" : "Arrival Destination City:"}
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
                      <span>{isAr ? "بيانات العاملة والمكتب الخارجي:" : "Worker & Agency Details:"}</span>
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
                        title={isAr ? "معاينة السيرة الذاتية (CV)" : "Preview CV"}
                      >
                        <Image
                          src={activeContract.worker.personalPhotoUrl}
                          alt={
                            isAr
                              ? activeContract.worker.fullNameAr || activeContract.worker.fullNameEn
                              : activeContract.worker.fullNameEn || activeContract.worker.fullNameAr || ""
                          }
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                          unoptimized
                        />
                      </a>
                      <div className="min-w-0 flex-1 text-xs">
                        <div
                          className="font-black text-slate-900 text-sm truncate"
                          title={
                            isAr
                              ? activeContract.worker.fullNameAr || activeContract.worker.fullNameEn
                              : activeContract.worker.fullNameEn || activeContract.worker.fullNameAr
                          }
                        >
                          {isAr
                            ? activeContract.worker.fullNameAr || activeContract.worker.fullNameEn
                            : activeContract.worker.fullNameEn || activeContract.worker.fullNameAr}
                        </div>
                        <div className="text-[11px] text-slate-600 font-mono font-bold mt-1">
                          {isAr ? "جواز" : "Passport"}: {activeContract.worker.passportNumber}
                        </div>
                        {currentUserRole !== "external_agency" && (
                          <div className="mt-2 pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onReassignWorker?.(activeContract)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold shadow-2xs transition-colors cursor-pointer"
                              title={isAr ? "تغيير العاملة واختيار بديلة للعقد في حال رغب العميل بعاملة أخرى" : "Reassign worker for this contract"}
                            >
                              <UserCheck className="w-3 h-3 text-amber-700" />
                              <span>{isAr ? "تغيير العاملة" : "Change Worker"}</span>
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
                              title={isAr ? "تعديل اسم العاملة ورقم الجواز في السيرة الذاتية (CV)" : "Edit worker CV details"}
                            >
                              <Edit3 className="w-3 h-3 text-slate-600" />
                              <span>{isAr ? "تعديل بيانات العاملة" : "Edit Worker Data"}</span>
                            </button>
                          </div>
                        )}
                        <div className="mt-2 flex items-center gap-2">
                          <a
                            href={
                              activeContract.worker.generatedCvPdfUrl ||
                              `/workers/${activeContract.worker.referenceCode}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#207281] text-white font-bold text-[10px] shadow-xs"
                          >
                            <FileText className="w-3 h-3" />
                            <span>{isAr ? "فتح السيرة الذاتية (CV)" : "Open CV"}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                          <span className="text-[10px] text-slate-500">
                            {activeContract.agency
                              ? `${isAr ? activeContract.agency.nameAr : activeContract.agency.nameEn || activeContract.agency.nameAr} (${activeContract.agency.country})`
                              : (isAr ? activeContract.worker.nationalityAr : activeContract.worker.nationality) || "—"}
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
                        {isAr
                          ? "مسار مساند والعمليات (تعديل مباشر وفوري بدون مودل):"
                          : "Musaned & Operations Pipeline (Direct inline editing):"}
                      </span>
                    </span>
                    {inlineSavingId === activeContract.id && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-500 text-white text-[10px] font-bold animate-pulse">
                        <Check className="w-3 h-3" />
                        <span>{isAr ? "تم الحفظ في قاعدة البيانات" : "Saved to Database"}</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    {/* Musaned Contract Number */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        {isAr ? "رقم عقد مساند:" : "Musaned Contract No:"}
                      </label>
                      <input
                        key={`split-musaned-${activeContract.id}-${activeContract.musanedContractNumber || ""}`}
                        type="text"
                        defaultValue={
                          activeContract.musanedContractNumber || ""
                        }
                        placeholder={isAr ? "مثال: 1094820" : "e.g. 1094820"}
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
                        {isAr ? "رقم عقد التوسط:" : "Intermediary Contract No:"}
                      </label>
                      <input
                        key={`split-interm-${activeContract.id}-${activeContract.intermediaryNumber || ""}`}
                        type="text"
                        defaultValue={activeContract.intermediaryNumber || ""}
                        placeholder={isAr ? "مثال: INT-9481" : "e.g. INT-9481"}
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
                        {isAr ? "الفحص الطبي (وافد):" : "Medical Check (Wafid):"}
                      </label>
                      <StatusSelectDropdown
                        value={activeContract.medicalStatus}
                        options={wafidOptions}
                        onChange={(val) =>
                          onInlineUpdate(activeContract.id, {
                            medicalStatus: val as "unspecified" | "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit",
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
                        {isAr ? "التدريب والتأهيل:" : "Training & Qualification:"}
                      </label>
                      <StatusSelectDropdown
                        value={activeContract.trainingStatusName || ""}
                        options={trainingOptions}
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
                        {isAr ? "الوكالة ورقم التفويض:" : "Wekala & Authorization No:"}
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
                            title={isAr ? "المكتب يطلب وكالة - انقر للاعتماد (Wekala Done)" : "Agency requested wekala - click to confirm"}
                          >
                            <Check className="w-4 h-4" />
                            <span>Wekala Done ✓</span>
                          </button>
                        ) : activeContract.wekalaStatus === "wekala_done" ? (
                          <div className="w-1/2 inline-flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold shadow-2xs">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              <span>{isAr ? "تمت الوكالة ✓" : "Wekala Done ✓"}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onInlineUpdate(activeContract.id, {
                                  wekalaStatus: "unspecified",
                                })
                              }
                              className="text-slate-400 hover:text-rose-500 text-xs cursor-pointer"
                              title={isAr ? "تراجع" : "Undo"}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="w-1/2 flex items-center justify-between px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
                            <span className="text-xs text-slate-400 font-medium">
                              {isAr ? "لم تُطلب" : "Not Requested"}
                            </span>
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
                          placeholder={isAr ? "رقم الوكالة..." : "Wekala No..."}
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
                        {isAr ? "ختم التأشيرة بالسفارة:" : "Visa Stamping at Embassy:"}
                      </label>
                      <StatusSelectDropdown
                        value={activeContract.visaStampingStatus}
                        options={visaStampingOptions}
                        onChange={(val) =>
                          onInlineUpdate(activeContract.id, {
                            visaStampingStatus: val as "unspecified" | "pending" | "visa_stamped" | "visa_rejected",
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
                      <span>{isAr ? "لوجستيات ومواعيد تذاكر الطيران:" : "Flight & Travel Logistics:"}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold block mb-1">
                          {isAr ? "تاريخ السفر:" : "Travel Date:"}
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
                          {isAr ? "تاريخ الوصول:" : "Arrival Date:"}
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
                          {isAr ? "ساعة الوصول:" : "Arrival Time:"}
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
                          {isAr ? "مطار الوصول:" : "Arrival Airport:"}
                        </label>
                        <StatusSelectDropdown
                          value={activeContract.arrivalAirport || ""}
                          options={localizedAirportOptions}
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
                  {currentUserRole !== "external_agency" ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {/* تم وصول العاملة (أرشفة) */}
                        <button
                          type="button"
                          onClick={() => onConfirmArrival?.(activeContract)}
                          className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                          title={isAr ? "تأكيد وصول العاملة وأرشفة المعاملة ونقلها إلى سجل المؤرشفين" : "Confirm worker arrival and move to archive"}
                        >
                          <PlaneLanding className="w-4 h-4" />
                          <span>{isAr ? "تم وصول العاملة (أرشفة)" : "Worker Arrived (Archive)"}</span>
                        </button>

                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center gap-1.5 border border-emerald-200 transition-all"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{isAr ? "واتساب للعميل" : "WhatsApp Client"}</span>
                        </a>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(activeContract)}
                          className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4 text-[#207281]" />
                          <span>{isAr ? "النافذة الشاملة" : "Comprehensive Window"}</span>
                        </button>

                        {currentUserRole === "admin" && (
                          <button
                            type="button"
                            onClick={() => onDeleteContract(activeContract)}
                            className="px-4 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>{isAr ? "حذف العقد" : "Delete Contract"}</span>
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-[#207281] bg-[#207281]/10 px-3.5 py-2 rounded-xl border border-[#207281]/20">
                      {isAr ? "متابعة مسار العقد (عرض فقط للمكتب)" : "Contract Pipeline Tracking (Agency View Only)"}
                    </span>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
