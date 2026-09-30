"use client";

import React, { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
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
import {
  RecruitmentContractItem,
  restoreArchivedContractAction,
} from "@/lib/actions/operations";

interface OperationsArchiveViewProps {
  initialContracts: RecruitmentContractItem[];
  totalArchived: number;
  arrivedThisMonth: number;
  currentUserId: string;
  currentUserRole: string;
}

export function OperationsArchiveView({
  initialContracts,
  totalArchived,
  arrivedThisMonth,
  currentUserRole,
}: OperationsArchiveViewProps) {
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
      const name = c.worker?.nationalityAr || c.worker?.nationality || "أخرى";
      map.set(name, (map.get(name) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [contracts]);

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
        (c) => (c.worker?.nationalityAr || c.worker?.nationality || "أخرى") === selectedNationality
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
          text: `تم استعادة معاملة العميل ${contractToRestore.client.fullName} بنجاح إلى مسار العمليات النشطة ✓`,
        });
        setContractToRestore(null);
      } else {
        setFeedback({
          type: "error",
          text: res.error || "فشلت عملية استعادة المعاملة",
        });
      }
      setTimeout(() => setFeedback(null), 4000);
    });
  };

  // Export CSV
  const handleExportCsv = () => {
    if (filteredContracts.length === 0) return;

    const headers = [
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
    ];

    const rows = filteredContracts.map((c) => [
      c.serialNumber,
      `"${c.client.fullName.replace(/"/g, '""')}"`,
      `"${c.client.nationalId}"`,
      `"${c.client.primaryPhone}"`,
      `"${c.worker.fullNameEn.replace(/"/g, '""')}"`,
      `"${c.worker.passportNumber}"`,
      `"${c.worker.nationalityAr}"`,
      `"${c.visaNumber}"`,
      `"${c.arrivalDate || ""}"`,
      `"${c.arrivalAirport || ""}"`,
      `"${c.archivedAt?.slice(0, 10) || ""}"`,
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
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
    <div className="space-y-6 pb-16">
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
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى مسار عمليات مساند</span>
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800 font-black">أرشيف المعاملات والعمالة الواصلة</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>تصدير إكسل ({filteredContracts.length})</span>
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
              <span>المعاملات المكتملة والأرشيف الرسمي</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              سجل المعاملات المؤرشفة والعمالة الواصلة
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              هنا تجد كافة العقود والمعاملات التي تم تأكيد وصول العاملة لها واستكمال كافة مراحلها بنجاح، محفوظة للرجوع إليها وللسجلات القانونية مع إمكانية استعادتها لأي سبب.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 w-full sm:w-auto">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 text-center min-w-[130px]">
              <div className="text-2xl font-black text-white font-mono">{contracts.length}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">إجمالي المؤرشفين</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 text-center min-w-[130px]">
              <div className="text-2xl font-black text-emerald-400 font-mono">{arrivedThisMonth}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">وصول هذا الشهر</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم العميل، العاملة، الجواز، التأشيرة..."
            className="w-full pr-10 pl-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#207281]/30 focus:border-[#207281]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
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
            <option value="all">كافة الجنسيات ({contracts.length})</option>
            {availableNationalities.map((nat) => (
              <option key={nat.name} value={nat.name}>
                {nat.name} ({nat.count})
              </option>
            ))}
          </select>

          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
            {filteredContracts.length} معاملة
          </span>
        </div>
      </div>

      {/* Contracts List */}
      {filteredContracts.length === 0 ? (
        <div className="p-16 bg-white rounded-3xl border border-slate-200 text-center text-slate-400 shadow-2xs">
          <Archive className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <h3 className="text-sm font-bold text-slate-700">لا توجد معاملات مؤرشفة مطابقة للبحث</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {contracts.length === 0
              ? "لم يتم أرشفة أي معاملة حتى الآن. عندما تصل العاملة يمكنك الضغط على زر (تم وصول العاملة) في مسار العمليات لنقلها إلى هنا."
              : "جرب تغيير مصطلح البحث أو الفلتر المختار."}
          </p>
          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-[#207281] text-white text-xs font-bold hover:bg-[#1a5d6a] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الانتقال لمسار العمليات</span>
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
                        تأشيرة #{c.visaNumber}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                      <span>عقد: {c.contractDate}</span>
                      <span>•</span>
                      <span>{c.agency?.nameAr || c.agency?.nameEn || "مكتب خارجي"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تم الوصول والأرشفة</span>
                  </span>
                </div>
              </div>

              {/* Panels: Worker & Client Details */}
              <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Client Info Panel */}
                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                  <div className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#207281]" />
                    <span>بيانات العميل والكفيل</span>
                  </div>

                  <div className="text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">الهوية الوطنية:</span>
                      <span className="font-mono font-bold text-slate-700">{c.client.nationalId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">رقم الجوال:</span>
                      <span className="font-mono font-bold text-slate-700 dir-ltr">{c.client.primaryPhone}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">مدينة الوصول:</span>
                      <span className="font-bold text-slate-700">{c.arrivalCity || "غير محدد"}</span>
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
                      {c.worker.fullNameAr || c.worker.fullNameEn}
                    </div>
                    <div className="text-slate-500 text-[11px] truncate">
                      {c.worker.fullNameEn}
                    </div>
                    <div className="text-slate-500 text-[10px] font-mono">
                      جواز: #{c.worker.passportNumber}
                    </div>
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <span>الجنسية: {c.worker.nationalityAr}</span>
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
                        تأكيد الوصول: {c.arrivalDate || c.travelDate || "تم تأكيد الوصول"}
                        {c.arrivalTime && ` (${c.arrivalTime})`}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        المطار: {c.arrivalAirport || c.arrivalCity || "مطار الوصول المعتمد"}
                      </div>
                    </div>
                  </div>

                  {c.archivedAt && (
                    <div className="text-[10px] text-slate-400 font-mono">
                      تاريخ الأرشفة: {c.archivedAt.slice(0, 10)}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-4 bg-slate-50/90 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/${c.client.primaryPhone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>مراسلة العميل</span>
                  </a>

                  {c.worker.generatedCvPdfUrl && (
                    <a
                      href={c.worker.generatedCvPdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#207281]" />
                      <span>السيرة الذاتية</span>
                    </a>
                  )}
                </div>

                {/* Restore Button */}
                <button
                  type="button"
                  onClick={() => setContractToRestore(c)}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="استعادة هذه المعاملة ونقلها إلى مسار العمليات النشطة مجدداً"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                  <span>استعادة للعمليات النشطة</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {contractToRestore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">استعادة المعاملة من الأرشيف</h3>
                <p className="text-xs text-slate-400 mt-0.5">معاملة #{contractToRestore.serialNumber}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              هل أنت متأكد من رغبتك في استعادة معاملة العميل{" "}
              <strong className="text-slate-900">{contractToRestore.client.fullName}</strong> والعاملة{" "}
              <strong className="text-slate-900">
                {contractToRestore.worker.fullNameAr || contractToRestore.worker.fullNameEn}
              </strong>{" "}
              وإعادتها إلى مسار العمليات الجارية؟
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setContractToRestore(null)}
                disabled={isPending}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleRestore}
                disabled={isPending}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isPending ? "جاري الاستعادة..." : "تأكيد الاستعادة"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
