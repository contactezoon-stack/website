"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
  Plane,
  Save,
  Edit3,
  X,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Clock,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Send,
  Building2,
  PlusCircle
} from "lucide-react";
import {
  AgencyCandidateItem,
  AgencyPortalStats,
  updateAgencyCandidateOperationAction,
} from "@/lib/actions/agency";
import { useTranslation } from "@/i18n/context";
import { isUnoptimizedImageSrc } from "@/lib/utils/image";
import {
  StatusSelectDropdown,
  getWafidStatusConfig,
  getTrainingStatusConfig,
  getWekalaStatusConfig,
  getVisaStampingConfig,
  getAirportOptions,
} from "@/components/admin/operations/custom-dropdowns";

interface AgencyContractsViewProps {
  initialCandidates: AgencyCandidateItem[];
  agencyInfo: {
    id: string;
    nameAr: string;
    nameEn: string;
    country: string;
    countryCode: string;
    contactPerson: string;
    phone: string;
    email: string;
    licenseNumber: string | null;
  };
  initialStats: AgencyPortalStats;
  currentUserRole: string;
  airportOptions?: { value: string; label: string; badgeBg: string; badgeText: string; badgeBorder: string }[];
}

export function AgencyContractsView({
  initialCandidates,
  agencyInfo,
  initialStats,
  currentUserRole,
  airportOptions,
}: AgencyContractsViewProps) {
  const { locale } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const trainingStatusOptions = React.useMemo(() => getTrainingStatusConfig(isAr), [isAr]);
  const wafidStatusOptions = React.useMemo(() => getWafidStatusConfig(isAr), [isAr]);
  const wekalaStatusOptions = React.useMemo(() => getWekalaStatusConfig(isAr), [isAr]);
  const visaStatusOptions = React.useMemo(() => getVisaStampingConfig(isAr), [isAr]);
  const defaultAirportOptions = React.useMemo(() => getAirportOptions(isAr), [isAr]);

  const [candidates, setCandidates] = useState<AgencyCandidateItem[]>(initialCandidates);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "medical" | "visa" | "flights">("all");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<AgencyCandidateItem | null>(null);
  const [isPending, startTransition] = useTransition();

  // Filter only items that have an active Musaned Contract (Columns A -> M)
  const contractsOnly = candidates.filter((c) => Boolean(c.contractId));

  const filteredContracts = contractsOnly.filter((c) => {
    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      c.candidateName.toLowerCase().includes(q) ||
      (c.candidateNameAr && c.candidateNameAr.includes(q)) ||
      c.passportNumber.toLowerCase().includes(q) ||
      c.candidateCode.toLowerCase().includes(q) ||
      (c.clientName && c.clientName.toLowerCase().includes(q)) ||
      (c.musanedContractNumber && c.musanedContractNumber.includes(q)) ||
      (c.arrivalCity && c.arrivalCity.toLowerCase().includes(q));

    if (!matchSearch) return false;

    if (filterMode === "medical") {
      return (
        c.medicalStatus === "need_payment" ||
        c.medicalStatus === "new" ||
        c.medicalStatus === "under_view"
      );
    }
    if (filterMode === "visa") return c.visaStatus === "visa_stamped";
    if (filterMode === "flights") return Boolean(c.travelDate || c.arrivalDate);

    return true;
  });

  const handleInlineUpdate = async (
    contractId: string | null,
    candidateId: string,
    field: string,
    value: string
  ) => {
    if (!contractId) return;

    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, [field]: value } : c))
    );

    const partial: Parameters<typeof updateAgencyCandidateOperationAction>[1] = {};
    if (field === "medicalStatus") partial.medicalStatus = value as AgencyCandidateItem["medicalStatus"];
    if (field === "trainingStatusName") partial.trainingStatusName = value;
    if (field === "wekalaStatus") partial.wekalaStatus = value as AgencyCandidateItem["wekalaStatus"];
    if (field === "wekalaNumber") partial.wekalaNumber = value;
    if (field === "visaStatus") partial.visaStampingStatus = value as AgencyCandidateItem["visaStatus"];
    if (field === "travelDate") partial.travelDate = value;
    if (field === "arrivalDate") partial.arrivalDate = value;
    if (field === "arrivalTime") partial.arrivalTime = value;
    if (field === "arrivalAirport") partial.arrivalAirport = value;

    setSavingId(candidateId);

    try {
      const res = await updateAgencyCandidateOperationAction(contractId, partial);
      if (res.success) {
        setFeedback({
          type: "success",
          text: isAr ? "تم حفظ وتحديث الإجراء بنجاح." : "Saved successfully.",
        });
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "فشل التحديث" : "Failed to update"),
        });
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error && err.message ? err.message : (isAr ? "حدث خطأ غير متوقع" : "Unexpected error"),
      });
    } finally {
      setTimeout(() => setSavingId(null), 1000);
      setTimeout(() => setFeedback(null), 3500);
    }
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCandidate || !editingCandidate.contractId) return;

    startTransition(async () => {
      const res = await updateAgencyCandidateOperationAction(
        editingCandidate.contractId!,
        {
          medicalStatus: editingCandidate.medicalStatus,
          trainingStatusName: editingCandidate.trainingStatusName || editingCandidate.trainingStatus,
          wekalaStatus: editingCandidate.wekalaStatus,
          wekalaNumber: editingCandidate.wekalaNumber,
          visaStampingStatus: editingCandidate.visaStatus,
          travelDate: editingCandidate.travelDate,
          arrivalDate: editingCandidate.arrivalDate,
          arrivalTime: editingCandidate.arrivalTime,
          arrivalAirport: editingCandidate.arrivalAirport,
        }
      );

      if (res.success) {
        setCandidates((prev) =>
          prev.map((c) => (c.id === editingCandidate.id ? { ...editingCandidate } : c))
        );
        setFeedback({
          type: "success",
          text: isAr ? "تم تحديث كافة بيانات المعاملة بنجاح." : "Contract operations updated successfully.",
        });
        setEditingCandidate(null);
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "حدث خطأ أثناء الحفظ" : "Save error"),
        });
      }
      setTimeout(() => setFeedback(null), 4000);
    });
  };

  return (
    <div className={`space-y-6 ${isAr ? "text-right" : "text-left"}`} dir={isAr ? "rtl" : "ltr"}>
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
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 mb-1.5">
            <FileText className="w-4 h-4" />
            <span>{isAr ? "مسار العمليات التشغيلية" : "Operational Contracts Track"}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isAr ? "عقود مساند الخاصة بالمكتب" : "Agency Musaned Contracts"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            {isAr
              ? `إدارة وتحديث مسار عقود مساند لكوادر ${agencyInfo.nameAr}: الفحص الطبي وافد، الوكالة، ختم التأشيرة، وتذاكر السفر.`
              : `Manage pipeline for ${agencyInfo.nameEn || agencyInfo.nameAr}: Wafid medical, Wekala, Visa stamping, and flight departures.`}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/admin/agency"
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            {isAr ? "لوحة الإحصائيات الرئيسية" : "Back to Dashboard"}
          </Link>
          <Link
            href="/admin/workers/new"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? "رفع كادر جديد" : "New Candidate"}</span>
          </Link>
        </div>
      </div>

      {/* Quick Status Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setFilterMode("all")}
          className={`p-4 rounded-2xl border text-start transition-all cursor-pointer ${
            filterMode === "all"
              ? "bg-[#207281] text-white border-[#207281] shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-[#207281]/40"
          }`}
        >
          <div className="text-xs font-bold opacity-80 mb-1">{isAr ? "كافة عقود مساند" : "All Contracts"}</div>
          <div className="text-2xl font-black font-mono">{contractsOnly.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setFilterMode("medical")}
          className={`p-4 rounded-2xl border text-start transition-all cursor-pointer ${
            filterMode === "medical"
              ? "bg-purple-700 text-white border-purple-700 shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-purple-300"
          }`}
        >
          <div className="text-xs font-bold opacity-80 mb-1">{isAr ? "فحص طبي قيد الإجراء" : "Medical Pending"}</div>
          <div className="text-2xl font-black font-mono">{initialStats.medicalInProgress}</div>
        </button>

        <button
          type="button"
          onClick={() => setFilterMode("visa")}
          className={`p-4 rounded-2xl border text-start transition-all cursor-pointer ${
            filterMode === "visa"
              ? "bg-teal-700 text-white border-teal-700 shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-teal-300"
          }`}
        >
          <div className="text-xs font-bold opacity-80 mb-1">{isAr ? "تأشيرات مختومة" : "Visa Stamped"}</div>
          <div className="text-2xl font-black font-mono">{initialStats.visaStamped}</div>
        </button>

        <button
          type="button"
          onClick={() => setFilterMode("flights")}
          className={`p-4 rounded-2xl border text-start transition-all cursor-pointer ${
            filterMode === "flights"
              ? "bg-sky-700 text-white border-sky-700 shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-sky-300"
          }`}
        >
          <div className="text-xs font-bold opacity-80 mb-1">{isAr ? "رحلات ومواعيد وصول" : "Flights Confirmed"}</div>
          <div className="text-2xl font-black font-mono">{initialStats.confirmedFlights}</div>
        </button>
      </div>

      {/* Search Input */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 ms-1 shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={isAr ? "بحث برقم عقد مساند، اسم العميل، اسم الكادر، الجواز، أو المدينة..." : "Search by Musaned #, client, candidate name, passport..."}
          className="w-full bg-transparent text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:outline-hidden"
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm("")} className="text-slate-400 hover:text-slate-600 text-xs font-bold">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Contracts Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filteredContracts.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">
              {isAr ? "لا توجد عقود مساند مطابقة لمعايير البحث" : "No matching Musaned contracts found"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isAr ? "ستظهر هنا العقود فور تعميدها لمرشحي هذا المكتب." : "Contracts will appear here when issued for your candidates."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-black text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4 text-start">{isAr ? "عقد مساند والعميل" : "Contract & Client"}</th>
                  <th className="py-3.5 px-4 text-start">{isAr ? "المرشحة والجواز" : "Candidate"}</th>
                  <th className="py-3.5 px-4 text-start">{isAr ? "الفحص الطبي (وافد)" : "Medical Status"}</th>
                  <th className="py-3.5 px-4 text-start">{isAr ? "الوكالة والتأشيرة" : "Wekala & Visa"}</th>
                  <th className="py-3.5 px-4 text-start">{isAr ? "الرحلة وتذكرة السفر" : "Flight & Arrival"}</th>
                  <th className="py-3.5 px-4 text-center">{isAr ? "الإجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContracts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Contract Info */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-mono font-black text-slate-900 text-[12px]">
                        {c.musanedContractNumber ? `#${c.musanedContractNumber}` : `عقد #${c.contractSerial || "—"}`}
                      </div>
                      <div className="text-[11px] font-bold text-slate-700 mt-0.5 truncate max-w-[170px]">
                        {c.clientName || "عميل كفاءة"}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {c.arrivalCity || "الرياض"} • {c.contractDate || "معتمد"}
                      </div>
                    </td>

                    {/* Candidate Info */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="flex items-center gap-2.5">
                        <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                          {c.photoUrl ? (
                            <Image src={c.photoUrl} alt={c.candidateName} fill unoptimized={isUnoptimizedImageSrc(c.photoUrl)} className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-slate-400 text-xs">
                              {c.candidateName.slice(0, 2)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-slate-900 truncate max-w-[150px]">
                            {isAr ? c.candidateNameAr || c.candidateName : c.candidateName}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {c.candidateCode} • جواز: {c.passportNumber}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {c.profession}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Medical Status (Inline Select) */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="w-44">
                        <StatusSelectDropdown
                          value={c.medicalStatus}
                          options={wafidStatusOptions}
                          onChange={(val) => handleInlineUpdate(c.contractId, c.id, "medicalStatus", val)}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-mono">
                        {c.lastUpdated ? `تحديث: ${c.lastUpdated}` : ""}
                      </div>
                    </td>

                    {/* Wekala & Visa */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="w-40 space-y-1.5">
                        <StatusSelectDropdown
                          value={c.visaStatus}
                          options={visaStatusOptions}
                          onChange={(val) => handleInlineUpdate(c.contractId, c.id, "visaStatus", val)}
                        />
                        <div className="text-[10px] font-mono text-slate-500">
                          {c.wekalaNumber ? `وكالة: ${c.wekalaNumber}` : (isAr ? "بانتظار الوكالة" : "No wekala")}
                        </div>
                      </div>
                    </td>

                    {/* Flight & Travel */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="text-[11px] font-bold text-slate-800">
                        {c.arrivalDate ? `وصول: ${c.arrivalDate}` : (isAr ? "لم تحدد الرحلة" : "No flight date")}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {c.arrivalAirport || "مطار الملك خالد الدولي"} {c.arrivalTime ? `(${c.arrivalTime})` : ""}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-center align-top">
                      <button
                        type="button"
                        onClick={() => setEditingCandidate(c)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#207281] hover:text-white text-slate-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 mx-auto"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isAr ? "تعديل المسار" : "Edit"}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingCandidate && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {isAr ? "تحديث المسار التشغيلي لعقد مساند" : "Update Musaned Pipeline"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingCandidate.candidateName} • جواز: {editingCandidate.passportNumber}
                  </p>
                </div>
              </div>
              <button onClick={() => setEditingCandidate(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Medical Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "حالة الفحص الطبي (وافد)" : "Medical Status"}
                  </label>
                  <StatusSelectDropdown
                    value={editingCandidate.medicalStatus}
                    options={wafidStatusOptions}
                    onChange={(val) => setEditingCandidate({ ...editingCandidate, medicalStatus: val as AgencyCandidateItem["medicalStatus"] })}
                  />
                </div>

                {/* Visa Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "حالة ختم التأشيرة" : "Visa Stamping Status"}
                  </label>
                  <StatusSelectDropdown
                    value={editingCandidate.visaStatus}
                    options={visaStatusOptions}
                    onChange={(val) => setEditingCandidate({ ...editingCandidate, visaStatus: val as AgencyCandidateItem["visaStatus"] })}
                  />
                </div>

                {/* Wekala Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "حالة الوكالة الإلكترونية" : "Wekala Status"}
                  </label>
                  <StatusSelectDropdown
                    value={editingCandidate.wekalaStatus}
                    options={wekalaStatusOptions}
                    onChange={(val) => setEditingCandidate({ ...editingCandidate, wekalaStatus: val as AgencyCandidateItem["wekalaStatus"] })}
                  />
                </div>

                {/* Wekala Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "رقم الوكالة" : "Wekala Number"}
                  </label>
                  <input
                    type="text"
                    value={editingCandidate.wekalaNumber || ""}
                    onChange={(e) => setEditingCandidate({ ...editingCandidate, wekalaNumber: e.target.value })}
                    placeholder="رقم الوكالة الإلكترونية"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#207281]"
                  />
                </div>

                {/* Travel Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "تاريخ السفر والمغادرة" : "Travel Date"}
                  </label>
                  <input
                    type="date"
                    value={editingCandidate.travelDate || ""}
                    onChange={(e) => setEditingCandidate({ ...editingCandidate, travelDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#207281]"
                  />
                </div>

                {/* Arrival Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "تاريخ الوصول إلى المملكة" : "Arrival Date"}
                  </label>
                  <input
                    type="date"
                    value={editingCandidate.arrivalDate || ""}
                    onChange={(e) => setEditingCandidate({ ...editingCandidate, arrivalDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#207281]"
                  />
                </div>

                {/* Arrival Time */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "وقت الوصول المجدول" : "Arrival Time"}
                  </label>
                  <input
                    type="time"
                    value={editingCandidate.arrivalTime || ""}
                    onChange={(e) => setEditingCandidate({ ...editingCandidate, arrivalTime: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#207281]"
                  />
                </div>

                {/* Arrival Airport */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? "مطار ومحطة الوصول" : "Arrival Airport"}
                  </label>
                  <input
                    type="text"
                    value={editingCandidate.arrivalAirport || ""}
                    onChange={(e) => setEditingCandidate({ ...editingCandidate, arrivalAirport: e.target.value })}
                    placeholder="مطار الملك خالد الدولي (الرياض)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#207281]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCandidate(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isPending ? (isAr ? "جارٍ الحفظ..." : "Saving...") : (isAr ? "حفظ التحديثات" : "Save Changes")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
