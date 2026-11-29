"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Stethoscope, 
  GraduationCap, 
  Plane, 
  Calendar, 
  Clock, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Edit3, 
  X,
  ExternalLink,
  ChevronDown,
  Building2,
  FileText,
  Check,
  RefreshCw,
  Globe,
  MapPin,
  ShieldCheck,
  UserCheck
} from "lucide-react";
import { 
  AgencyCandidateItem, 
  AgencyPortalStats, 
  updateAgencyCandidateOperationAction 
} from "@/lib/actions/agency";

interface AgencyOperationsTableProps {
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
  stats: AgencyPortalStats;
  availableAgencies: { id: string; nameAr: string; nameEn: string; countryCode: string }[];
  currentUserRole: string;
}

const MEDICAL_OPTIONS = [
  { value: "unspecified", labelEn: "— Unspecified —", labelAr: "— غير محدد —", color: "bg-slate-100 text-slate-600" },
  { value: "no_gcc", labelEn: "1- No GCC Appointment", labelAr: "لا يوجد موعد", color: "bg-slate-100 text-slate-700" },
  { value: "need_payment", labelEn: "2- Need Payment", labelAr: "بانتظار سداد الرسوم", color: "bg-amber-100 text-amber-800" },
  { value: "new", labelEn: "3- New Appointment", labelAr: "موعد جديد مؤكد", color: "bg-blue-100 text-blue-800" },
  { value: "under_view", labelEn: "4- Under View / Lab", labelAr: "قيد الفحص والمختبر", color: "bg-purple-100 text-purple-800" },
  { value: "fit", labelEn: "5- Fit (Medical Passed)", labelAr: "لائق طبياً ومطابق", color: "bg-emerald-100 text-emerald-800" },
  { value: "unfit", labelEn: "6- Unfit (Rejected)", labelAr: "غير لائق طبياً", color: "bg-red-100 text-red-800" },
];

const WEKALA_OPTIONS = [
  { value: "unspecified", labelEn: "— Unspecified —", labelAr: "— غير محدد —", color: "bg-slate-100 text-slate-600" },
  { value: "need_wekala", labelEn: "Need Wekala (نطلب وكالة)", labelAr: "المكتب يطلب وكالة", color: "bg-amber-100 text-amber-800" },
  { value: "wekala_done", labelEn: "Wekala Issued (تمت الوكالة)", labelAr: "تم إصدار الوكالة", color: "bg-emerald-100 text-emerald-800" },
];

const VISA_OPTIONS = [
  { value: "unspecified", labelEn: "— Unspecified —", labelAr: "— غير محدد —", color: "bg-slate-100 text-slate-600" },
  { value: "pending", labelEn: "Pending Embassy (قيد الإجراء)", labelAr: "قيد الإجراء بالسفارة", color: "bg-amber-100 text-amber-800" },
  { value: "visa_stamped", labelEn: "Visa Stamped (تم الختم)", labelAr: "تم ختم التأشيرة بنجاح", color: "bg-emerald-100 text-emerald-800" },
  { value: "visa_rejected", labelEn: "Visa Rejected (مرفوضة)", labelAr: "تم رفض التأشيرة", color: "bg-red-100 text-red-800" },
];

const AIRPORT_OPTIONS = [
  { value: "", label: "— Select Airport —" },
  { value: "ELQ (مطار الأمير نايف بن عبدالعزيز الدولي بالقصيم)", label: "ELQ - Gassim Airport (مطار القصيم)" },
  { value: "RUH (مطار الملك خالد الدولي بالرياض)", label: "RUH - King Khalid Intl (مطار الرياض)" },
  { value: "JED (مطار الملك عبدالعزيز الدولي بجدة)", label: "JED - King Abdulaziz Intl (مطار جدة)" },
  { value: "DMM (مطار الملك فهد الدولي بالدمام)", label: "DMM - King Fahd Intl (مطار الدمام)" },
];

export function AgencyOperationsTable({
  initialCandidates,
  agencyInfo,
  availableAgencies,
  currentUserRole,
}: AgencyOperationsTableProps) {
  const [candidates, setCandidates] = useState<AgencyCandidateItem[]>(initialCandidates);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "contracted" | "medical" | "visa" | "flights">("all");
  const [editingCandidate, setEditingCandidate] = useState<AgencyCandidateItem | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Search & Filter
  const filteredCandidates = candidates.filter((c) => {
    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      c.candidateName.toLowerCase().includes(q) ||
      (c.candidateNameAr && c.candidateNameAr.includes(q)) ||
      c.passportNumber.toLowerCase().includes(q) ||
      c.candidateCode.toLowerCase().includes(q) ||
      (c.arrivalCity && c.arrivalCity.toLowerCase().includes(q));

    if (!matchSearch) return false;

    if (statusFilter === "contracted") return Boolean(c.contractId);
    if (statusFilter === "medical") {
      return (
        c.medicalStatus === "need_payment" ||
        c.medicalStatus === "new" ||
        c.medicalStatus === "under_view"
      );
    }
    if (statusFilter === "visa") return c.visaStatus === "visa_stamped";
    if (statusFilter === "flights") return Boolean(c.travelDate || c.arrivalDate);

    return true;
  });

  // Direct Inline Update
  const handleInlineUpdate = async (
    contractId: string,
    candidateId: string,
    partial: Parameters<typeof updateAgencyCandidateOperationAction>[1]
  ) => {
    // Optimistic local update
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              ...(partial.medicalStatus !== undefined ? { medicalStatus: partial.medicalStatus } : {}),
              ...(partial.wekalaStatus !== undefined ? { wekalaStatus: partial.wekalaStatus } : {}),
              ...(partial.wekalaNumber !== undefined ? { wekalaNumber: partial.wekalaNumber } : {}),
              ...(partial.visaStampingStatus !== undefined ? { visaStatus: partial.visaStampingStatus } : {}),
              ...(partial.travelDate !== undefined ? { travelDate: partial.travelDate } : {}),
              ...(partial.arrivalDate !== undefined ? { arrivalDate: partial.arrivalDate } : {}),
              ...(partial.arrivalTime !== undefined ? { arrivalTime: partial.arrivalTime } : {}),
              ...(partial.arrivalAirport !== undefined ? { arrivalAirport: partial.arrivalAirport } : {}),
            }
          : c
      )
    );

    setSavingId(candidateId);

    try {
      const res = await updateAgencyCandidateOperationAction(contractId, partial);
      if (res.success) {
        setFeedback({
          type: "success",
          text: "Updated successfully! Changes reflected in Kafaa Operations. / تم حفظ التعديل بنجاح في مسار كفاءة.",
        });
      } else {
        setFeedback({
          type: "error",
          text: res.error || "Failed to update operation / تعذر حفظ التعديل",
        });
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error && err.message ? err.message : "Error saving update / حدث خطأ أثناء الحفظ",
      });
    } finally {
      setTimeout(() => setSavingId(null), 1000);
      setTimeout(() => setFeedback(null), 3500);
    }
  };

  // Save from Modal
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCandidate || !editingCandidate.contractId) return;

    startTransition(async () => {
      const res = await updateAgencyCandidateOperationAction(
        editingCandidate.contractId!,
        {
          medicalStatus: editingCandidate.medicalStatus,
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
          text: "Candidate operation saved successfully! / تم حفظ بيانات المرشحة بنجاح",
        });
        setEditingCandidate(null);
      } else {
        setFeedback({
          type: "error",
          text: res.error || "Failed to update / تعذر الحفظ",
        });
      }
      setTimeout(() => setFeedback(null), 4000);
    });
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden space-y-0">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`p-4 mx-6 mt-6 rounded-2xl flex items-center justify-between gap-3 text-xs font-bold shadow-lg transition-all border ${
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
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header and Controls */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black text-slate-900">
              Candidate Logistics & Operations Pipeline
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              {agencyInfo.country} ({agencyInfo.countryCode})
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Update medical Wafid status, visa stamping, and flight arrivals directly into the central database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Admin Switcher for testing/viewing other agencies */}
          {(currentUserRole === "admin" || currentUserRole === "employee") && availableAgencies.length > 1 && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <Building2 className="w-3.5 h-3.5 text-[#207281]" />
              <span>Agency:</span>
              <select
                value={agencyInfo.id}
                onChange={(e) => {
                  window.location.href = `/admin/agency?agencyId=${e.target.value}`;
                }}
                className="bg-transparent font-bold text-slate-900 focus:outline-hidden cursor-pointer"
              >
                {availableAgencies.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nameEn} ({a.countryCode})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search candidate, code, passport..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-emerald-600 focus:bg-white transition-all"
            />
          </div>
        </div>
      </div>

      {/* Tabs Filter Bar */}
      <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-2">
        {[
          { id: "all", label: `All Candidates (${candidates.length})` },
          { id: "contracted", label: `Active Musaned Contracts (${candidates.filter((c) => c.contractId).length})` },
          { id: "medical", label: `Medical In-Progress (${candidates.filter((c) => c.medicalStatus === "need_payment" || c.medicalStatus === "new" || c.medicalStatus === "under_view").length})` },
          { id: "visa", label: `Visa Stamped (${candidates.filter((c) => c.visaStatus === "visa_stamped").length})` },
          { id: "flights", label: `Departures & Flights (${candidates.filter((c) => c.travelDate || c.arrivalDate).length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id as "all" | "contracted" | "medical" | "visa" | "flights")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === tab.id
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-start text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold whitespace-nowrap select-none">
              <th className="py-3 px-4">Candidate | المرشحة</th>
              <th className="py-3 px-3">Passport & Profession</th>
              <th className="py-3 px-3">Contract & City</th>
              <th className="py-3 px-3">Medical (Wafid)</th>
              <th className="py-3 px-3">Wekala & Delegation</th>
              <th className="py-3 px-3">Saudi Visa Stamping</th>
              <th className="py-3 px-3">Flight Itinerary</th>
              <th className="py-3 px-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {filteredCandidates.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <div className="text-sm font-bold text-slate-600">No candidates match your search</div>
                  <p className="text-xs text-slate-400 mt-0.5">Try resetting search filters or upload a new candidate.</p>
                </td>
              </tr>
            ) : (
              filteredCandidates.map((c) => {
                const hasContract = Boolean(c.contractId);

                return (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    {/* 1. Candidate Info */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-12 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
                          {c.photoUrl ? (
                            <Image
                              src={c.photoUrl}
                              alt={c.candidateName}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs">
                              {c.candidateName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-black text-slate-900 text-xs">
                            {c.candidateName}
                          </div>
                          {c.candidateNameAr && (
                            <div className="text-[11px] text-slate-500 font-sans">
                              {c.candidateNameAr}
                            </div>
                          )}
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold mt-1">
                            <span>{c.candidateCode}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 2. Passport & Profession */}
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-800 text-xs">
                        {c.passportNumber}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {c.profession}
                      </div>
                      {c.cvPdfUrl && (
                        <a
                          href={c.cvPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold mt-1 hover:underline"
                        >
                          <FileText className="w-3 h-3" />
                          <span>View CV PDF</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </td>

                    {/* 3. Contract & Destination City */}
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      {hasContract ? (
                        <div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#207281]/10 text-[#207281] font-mono font-bold text-[11px]">
                            Contract #{c.contractSerial}
                          </span>
                          <div className="text-[11px] text-slate-500 font-mono mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>Destination: {c.arrivalCity}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                          Pending Booking / متاح
                        </span>
                      )}
                    </td>

                    {/* 4. Medical (Wafid) */}
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      {hasContract ? (
                        <select
                          value={c.medicalStatus}
                          onChange={(e) =>
                            handleInlineUpdate(c.contractId!, c.id, {
                              medicalStatus: e.target.value as AgencyCandidateItem["medicalStatus"],
                            })
                          }
                          className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-600 cursor-pointer shadow-2xs"
                        >
                          {MEDICAL_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.labelEn}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-slate-400 text-xs italic">—</span>
                      )}
                    </td>

                    {/* 5. Wekala & Delegation */}
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      {hasContract ? (
                        <div className="space-y-1">
                          <select
                            value={c.wekalaStatus}
                            onChange={(e) =>
                              handleInlineUpdate(c.contractId!, c.id, {
                                wekalaStatus: e.target.value as AgencyCandidateItem["wekalaStatus"],
                              })
                            }
                            className="px-2 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer shadow-2xs block"
                          >
                            {WEKALA_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.labelEn}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            defaultValue={c.wekalaNumber}
                            placeholder="Wekala # (اختياري)"
                            onBlur={(e) => {
                              const val = e.target.value.trim();
                              if (val !== c.wekalaNumber) {
                                handleInlineUpdate(c.contractId!, c.id, {
                                  wekalaNumber: val,
                                });
                              }
                            }}
                            className="w-28 px-1.5 py-0.5 bg-slate-50 border border-slate-200 rounded text-[11px] font-mono"
                          />
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">—</span>
                      )}
                    </td>

                    {/* 6. Saudi Visa Stamping */}
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      {hasContract ? (
                        <select
                          value={c.visaStatus}
                          onChange={(e) =>
                            handleInlineUpdate(c.contractId!, c.id, {
                              visaStampingStatus: e.target.value as AgencyCandidateItem["visaStatus"],
                            })
                          }
                          className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer shadow-2xs"
                        >
                          {VISA_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.labelEn}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-slate-400 text-xs italic">—</span>
                      )}
                    </td>

                    {/* 7. Flight Itinerary */}
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      {hasContract ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-bold w-10">Dep:</span>
                            <input
                              type="date"
                              defaultValue={c.travelDate}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  travelDate: e.target.value,
                                })
                              }
                              className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono"
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-bold w-10">Arr:</span>
                            <input
                              type="date"
                              defaultValue={c.arrivalDate}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  arrivalDate: e.target.value,
                                })
                              }
                              className="px-1.5 py-0.5 bg-white border border-emerald-300 font-bold text-emerald-800 rounded text-[11px] font-mono"
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-bold w-10">Time:</span>
                            <input
                              type="time"
                              defaultValue={c.arrivalTime}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  arrivalTime: e.target.value,
                                })
                              }
                              className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono"
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">—</span>
                      )}
                    </td>

                    {/* 8. Actions */}
                    <td className="py-3.5 px-3 text-center align-top whitespace-nowrap">
                      {savingId === c.id ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-[10px] animate-pulse">
                          <Check className="w-3 h-3" />
                          <span>Saved ✓</span>
                        </span>
                      ) : hasContract ? (
                        <button
                          type="button"
                          onClick={() => setEditingCandidate({ ...c })}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="Open detailed update modal"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[10px]">No contract</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingCandidate && editingCandidate.contractId && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-fadeIn relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  Update Candidate Logistics # {editingCandidate.candidateCode}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  {editingCandidate.candidateName} ({editingCandidate.profession})
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Passport: {editingCandidate.passportNumber} • Destination: {editingCandidate.arrivalCity}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingCandidate(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="py-4 space-y-4 text-xs">
              {/* Medical Status */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Wafid Medical Examination:
                </label>
                <select
                  value={editingCandidate.medicalStatus}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      medicalStatus: e.target.value as AgencyCandidateItem["medicalStatus"],
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs"
                >
                  {MEDICAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.labelEn} ({opt.labelAr})
                    </option>
                  ))}
                </select>
              </div>

              {/* Wekala & Visa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Wekala / Delegation:
                  </label>
                  <select
                    value={editingCandidate.wekalaStatus}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        wekalaStatus: e.target.value as AgencyCandidateItem["wekalaStatus"],
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs"
                  >
                    {WEKALA_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Wekala Number:
                  </label>
                  <input
                    type="text"
                    value={editingCandidate.wekalaNumber}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        wekalaNumber: e.target.value,
                      })
                    }
                    placeholder="e.g. WK-9841"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
                  />
                </div>
              </div>

              {/* Visa Stamping */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Saudi Embassy Visa Stamping:
                </label>
                <select
                  value={editingCandidate.visaStatus}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      visaStatus: e.target.value as AgencyCandidateItem["visaStatus"],
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs"
                >
                  {VISA_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.labelEn} ({opt.labelAr})
                    </option>
                  ))}
                </select>
              </div>

              {/* Flight Logistics */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Plane className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Flight Itinerary & Airport:</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">
                      Departure Date:
                    </label>
                    <input
                      type="date"
                      value={editingCandidate.travelDate}
                      onChange={(e) =>
                        setEditingCandidate({
                          ...editingCandidate,
                          travelDate: e.target.value,
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">
                      Arrival Date:
                    </label>
                    <input
                      type="date"
                      value={editingCandidate.arrivalDate}
                      onChange={(e) =>
                        setEditingCandidate({
                          ...editingCandidate,
                          arrivalDate: e.target.value,
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-emerald-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">
                      Arrival Time:
                    </label>
                    <input
                      type="time"
                      value={editingCandidate.arrivalTime}
                      onChange={(e) =>
                        setEditingCandidate({
                          ...editingCandidate,
                          arrivalTime: e.target.value,
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1">
                    Destination Airport:
                  </label>
                  <select
                    value={editingCandidate.arrivalAirport}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        arrivalAirport: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                  >
                    {AIRPORT_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingCandidate(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
                >
                  {isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
