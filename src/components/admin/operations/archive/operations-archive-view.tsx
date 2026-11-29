"use client";

import React, { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
  ArrowLeft,
  Search,
  RotateCcw,
  PlaneLanding,
  Calendar,
  Building2,
  User,
  Phone,
  CreditCard,
  MapPin,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  AlertCircle,
  X,
} from "lucide-react";
import { useTranslation } from "@/context/translation-context";
import {
  RecruitmentContractItem,
  restoreArchivedContractAction,
  getOperationsExportAction,
} from "@/lib/actions/operations";

import { csvCell } from "@/lib/security/csv";
import { buildWhatsAppUrl } from "@/lib/utils/whatsapp";

interface OperationsArchiveViewProps {
  canExport: boolean;
  initialContracts: RecruitmentContractItem[];
  totalArchived: number;
  arrivedThisMonth: number;
  currentUserId: string;
  currentUserRole: string;
}

export function OperationsArchiveView({
  canExport,
  initialContracts,
  totalArchived,
  arrivedThisMonth,
  currentUserRole,
}: OperationsArchiveViewProps) {
  const { t, locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [contracts, setContracts] = useState<RecruitmentContractItem[]>(initialContracts);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNationality, setSelectedNationality] = useState("all");
  const [isPending, startTransition] = useTransition();
  const [contractToRestore, setContractToRestore] = useState<RecruitmentContractItem | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Extract unique worker nationalities
  const availableNationalities = useMemo(() => {
    const map = new Map<string, number>();
    contracts.forEach((c) => {
      const name = isAr
        ? (c.worker?.nationalityAr || c.worker?.nationality || "أخرى")
        : (c.worker?.nationality || c.worker?.nationalityAr || "Other");
      map.set(name, (map.get(name) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [contracts, isAr]);

  // Filtered contracts
  const filteredContracts = useMemo(() => {
    let list = [...contracts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.client.fullName.toLowerCase().includes(q) ||
          c.client.nationalId.includes(q) ||
          c.client.primaryPhone.includes(q) ||
          c.worker.fullNameEn.toLowerCase().includes(q) ||
          c.worker.fullNameAr.toLowerCase().includes(q) ||
          c.worker.passportNumber.toLowerCase().includes(q) ||
          c.visaNumber.includes(q) ||
          String(c.serialNumber).includes(q)
      );
    }

    if (selectedNationality !== "all") {
      list = list.filter(
        (c) =>
          (c.worker?.nationalityAr || c.worker?.nationality || "أخرى") === selectedNationality ||
          (c.worker?.nationality || c.worker?.nationalityAr || "Other") === selectedNationality
      );
    }

    return list;
  }, [contracts, searchQuery, selectedNationality]);

  // Handle Restore
  const handleRestore = () => {
    if (!contractToRestore) return;

    startTransition(async () => {
      const res = await restoreArchivedContractAction(contractToRestore.id);
      if (res.success) {
        setContracts((prev) => prev.filter((c) => c.id !== contractToRestore.id));
        setFeedback({
          type: "success",
          text: isAr
            ? `تم استعادة معاملة العميل ${contractToRestore.client.fullName} بنجاح إلى مسار العمليات النشطة ✓`
            : `Transaction for client ${contractToRestore.client.fullName} restored successfully to active operations ✓`,
        });
        setContractToRestore(null);
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "فشلت عملية استعادة المعاملة" : "Failed to restore transaction"),
        });
      }
      setTimeout(() => setFeedback(null), 4000);
    });
  };

  // Export CSV
  const handleExportCsv = async () => {
    if (!canExport || filteredContracts.length === 0) return;
    const permitted = await getOperationsExportAction(filteredContracts.map((contract) => contract.id), true);
    if (!permitted?.length) return;

    const headers = isAr
      ? [
          "رقم المعاملة",
          "اسم العميل",
          "رقم الهوية",
          "رقم الجوال",
          "اسم العاملة بالإنجليزي",
          "رقم الجواز",
          "الجنسية",
          "رقم التأشيرة",
          "تاريخ الوصول",
          "مطار الوصول",
          "تاريخ الأرشفة",
        ]
      : [
          "Transaction #",
          "Client Name",
          "National ID",
          "Phone Number",
          "Worker Name (EN)",
          "Passport #",
          "Nationality",
          "Visa #",
          "Arrival Date",
          "Arrival Airport",
          "Archived Date",
        ];

    const rows = permitted.map((c) => [
      c.serialNumber,
      c.client.fullName,
      c.client.nationalId,
      c.client.primaryPhone,
      c.worker.fullNameEn,
      c.worker.passportNumber,
      isAr ? c.worker.nationalityAr : (c.worker.nationality || c.worker.nationalityAr),
      c.visaNumber,
      c.arrivalDate || "",
      c.arrivalAirport || "",
      c.archivedAt?.slice(0, 10) || "",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.map((h) => csvCell(h)).join(","), ...rows.map((e) => e.map((cell) => csvCell(cell)).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `archived_contracts_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div dir={direction} className="space-y-6 pb-16">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-bold shadow-lg transition-all border ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-800"
              : "bg-red-500/10 border-red-500/30 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2 text-xs">
          <Link
            href="/admin/operations"
            className="text-slate-500 hover:text-[#207281] flex items-center gap-1 font-bold transition-colors"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? "العودة إلى مسار عمليات مساند" : "Back to Musaned Operations"}</span>
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800 font-black">
            {isAr ? "أرشيف المعاملات والعمالة الواصلة" : "Transactions & Arrived Workers Archive"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            aria-disabled={!canExport}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isAr ? `تصدير CSV (${filteredContracts.length})` : `Export CSV (${filteredContracts.length})`}</span>
          </button>
        </div>
      </div>

      {/* Executive Hero Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-[#207281] text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <PlaneLanding className="w-3.5 h-3.5" />
              <span>{isAr ? "المعاملات المكتملة والأرشيف الرسمي" : "Completed Transactions & Official Archive"}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              {isAr ? "سجل المعاملات المؤرشفة والعمالة الواصلة" : "Archived Transactions & Arrived Workers Record"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isAr
                ? "هنا تجد كافة العقود والمعاملات التي تم تأكيد وصول العاملة لها واستكمال كافة مراحلها بنجاح، محفوظة للرجوع إليها وللسجلات القانونية مع إمكانية استعادتها لأي سبب."
                : "Here you can find all contracts and transactions where worker arrival was confirmed and all stages successfully completed, archived for legal and reference purposes with restore capability."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 w-full sm:w-auto">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 text-center min-w-[130px]">
              <div className="text-2xl font-black text-white font-mono">{contracts.length}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">{isAr ? "إجمالي المؤرشفين" : "Total Archived"}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 text-center min-w-[130px]">
              <div className="text-2xl font-black text-emerald-400 font-mono">{arrivedThisMonth}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">{isAr ? "وصول هذا الشهر" : "Arrived This Month"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3.5" : "left-3.5"}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? "بحث باسم العميل، العاملة، الجواز، التأشيرة..." : "Search by client, worker, passport, visa..."}
            className={`w-full py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#207281]/30 focus:border-[#207281] ${
              isAr ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className={`absolute top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer ${
                isAr ? "left-3" : "right-3"
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedNationality}
            onChange={(e) => setSelectedNationality(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#207281]/30"
          >
            <option value="all">
              {isAr ? `كافة الجنسيات (${contracts.length})` : `All Nationalities (${contracts.length})`}
            </option>
            {availableNationalities.map((nat) => (
              <option key={nat.name} value={nat.name}>
                {nat.name} ({nat.count})
              </option>
            ))}
          </select>

          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
            {isAr ? `${filteredContracts.length} معاملة` : `${filteredContracts.length} transactions`}
          </span>
        </div>
      </div>

      {/* Contracts List */}
      {filteredContracts.length === 0 ? (
        <div className="p-16 bg-white rounded-3xl border border-slate-200 text-center text-slate-400 shadow-2xs">
          <Archive className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <h3 className="text-sm font-bold text-slate-700">
            {isAr ? "لا توجد معاملات مؤرشفة مطابقة للبحث" : "No archived transactions match your search"}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {contracts.length === 0
              ? isAr
                ? "لم يتم أرشفة أي معاملة حتى الآن. عندما تصل العاملة يمكنك الضغط على زر (تم وصول العاملة) في مسار العمليات لنقلها إلى هنا."
                : "No transactions archived yet. When a worker arrives, click 'Worker Arrived' in operations to move it here."
              : isAr
              ? "جرب تغيير مصطلح البحث أو الفلتر المختار."
              : "Try changing the search query or selected filter."}
          </p>
          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-[#207281] text-white text-xs font-bold hover:bg-[#1a5d6a] transition-colors"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? "الانتقال لمسار العمليات" : "Go to Operations"}</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredContracts.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-xl bg-slate-800 text-white font-mono font-bold text-xs shadow-xs">
                    #{c.serialNumber}
                  </span>
                  <div>
                    <div className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <span>{c.client.fullName}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-mono text-[#207281] font-bold">
                        {isAr ? `تأشيرة #${c.visaNumber}` : `Visa #${c.visaNumber}`}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                      <span>{isAr ? "عقد:" : "Contract:"} {c.contractDate}</span>
                      <span>•</span>
                      <span>
                        {isAr
                          ? (c.agency?.nameAr || c.agency?.nameEn || "مكتب خارجي")
                          : (c.agency?.nameEn || c.agency?.nameAr || "External Agency")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isAr ? "تم الوصول والأرشفة" : "Arrived & Archived"}</span>
                  </span>
                </div>
              </div>

              {/* Panels: Worker & Client Details */}
              <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Client Info Panel */}
                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                  <div className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#207281]" />
                    <span>{isAr ? "بيانات العميل والكفيل" : "Client & Sponsor Details"}</span>
                  </div>

                  <div className="text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">{isAr ? "الهوية الوطنية:" : "National ID:"}</span>
                      <span className="font-mono font-bold text-slate-700">{c.client.nationalId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">{isAr ? "رقم الجوال:" : "Phone Number:"}</span>
                      <span className="font-mono font-bold text-slate-700 dir-ltr">{c.client.primaryPhone}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">{isAr ? "مدينة الوصول:" : "Arrival City:"}</span>
                      <span className="font-bold text-slate-700">
                        {c.arrivalCity || (isAr ? "غير محدد" : "Not specified")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Worker Info Panel */}
                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex gap-3">
                  <div className="relative w-14 h-18 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300 shadow-2xs">
                    <Image
                      src={c.worker.personalPhotoUrl}
                      alt={c.worker.fullNameAr || c.worker.fullNameEn}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1 text-xs">
                    <div className="font-black text-slate-900 text-xs truncate">
                      {isAr ? (c.worker.fullNameAr || c.worker.fullNameEn) : (c.worker.fullNameEn || c.worker.fullNameAr)}
                    </div>
                    <div className="text-slate-500 text-[11px] truncate">
                      {isAr ? c.worker.fullNameEn : c.worker.fullNameAr}
                    </div>
                    <div className="text-slate-500 text-[10px] font-mono">
                      {isAr ? "جواز:" : "Passport:"} #{c.worker.passportNumber}
                    </div>
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <span>
                        {isAr
                          ? `الجنسية: ${c.worker.nationalityAr}`
                          : `Nationality: ${c.worker.nationality || c.worker.nationalityAr}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Logistics & Arrival Record */}
              <div className="px-4 sm:px-5 pb-4">
                <div className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-200/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <PlaneLanding className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-emerald-950 text-xs">
                        {isAr ? "تأكيد الوصول:" : "Arrival Confirmed:"}{" "}
                        {c.arrivalDate || c.travelDate || (isAr ? "تم تأكيد الوصول" : "Confirmed")}
                        {c.arrivalTime && ` (${c.arrivalTime})`}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        {isAr ? "المطار:" : "Airport:"}{" "}
                        {c.arrivalAirport || c.arrivalCity || (isAr ? "مطار الوصول المعتمد" : "Confirmed Airport")}
                      </div>
                    </div>
                  </div>

                  {c.archivedAt && (
                    <div className="text-[10px] text-slate-400 font-mono">
                      {isAr ? "تاريخ الأرشفة:" : "Archived Date:"} {c.archivedAt.slice(0, 10)}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-4 bg-slate-50/90 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <a
                    href={buildWhatsAppUrl(c.client.primaryPhone)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{isAr ? "مراسلة العميل" : "Chat with Client"}</span>
                  </a>

                  {c.worker.generatedCvPdfUrl && (
                    <a
                      href={c.worker.generatedCvPdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#207281]" />
                      <span>{isAr ? "السيرة الذاتية" : "CV Profile"}</span>
                    </a>
                  )}
                </div>

                {/* Restore Button */}
                <button
                  type="button"
                  onClick={() => setContractToRestore(c)}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title={
                    isAr
                      ? "استعادة هذه المعاملة ونقلها إلى مسار العمليات النشطة مجدداً"
                      : "Restore this transaction back to active operations"
                  }
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                  <span>{isAr ? "استعادة للعمليات النشطة" : "Restore to Active"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {contractToRestore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70" dir={direction}>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {isAr ? "استعادة المعاملة من الأرشيف" : "Restore Transaction from Archive"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isAr ? "معاملة" : "Transaction"} #{contractToRestore.serialNumber}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {isAr ? (
                <>
                  هل أنت متأكد من رغبتك في استعادة معاملة العميل{" "}
                  <strong className="text-slate-900">{contractToRestore.client.fullName}</strong> والعاملة{" "}
                  <strong className="text-slate-900">
                    {contractToRestore.worker.fullNameAr || contractToRestore.worker.fullNameEn}
                  </strong>{" "}
                  وإعادتها إلى مسار العمليات الجارية؟
                </>
              ) : (
                <>
                  Are you sure you want to restore the transaction for client{" "}
                  <strong className="text-slate-900">{contractToRestore.client.fullName}</strong> and worker{" "}
                  <strong className="text-slate-900">
                    {contractToRestore.worker.fullNameEn || contractToRestore.worker.fullNameAr}
                  </strong>{" "}
                  back to active operations?
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setContractToRestore(null)}
                disabled={isPending}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleRestore}
                disabled={isPending}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isPending
                  ? isAr
                    ? "جاري الاستعادة..."
                    : "Restoring..."
                  : isAr
                  ? "تأكيد الاستعادة"
                  : "Confirm Restore"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
