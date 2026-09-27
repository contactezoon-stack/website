"use client";

import React, { useState } from "react";
import { 
  Stethoscope, 
  GraduationCap, 
  FileKey, 
  Stamp, 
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
  ChevronDown
} from "lucide-react";

export interface AgencyCandidateOperation {
  id: string;
  candidateCode: string;
  candidateName: string;
  passportNumber: string;
  profession: string;
  // Columns N -> V
  medicalStatus: "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit";
  trainingStatus: string;
  wekalaStatus: "need_wekala" | "wekala_done";
  visaStatus: "pending" | "visa_stamped" | "visa_rejected";
  travelDate: string;
  arrivalDate: string;
  arrivalTime: string;
  arrivalAirport: string;
  lastUpdated: string;
}

const INITIAL_CANDIDATES: AgencyCandidateOperation[] = [
  {
    id: "cand_1",
    candidateCode: "PH-4821",
    candidateName: "Maria Santos",
    passportNumber: "P8921443B",
    profession: "Housemaid (عاملة منزلية)",
    medicalStatus: "fit",
    trainingStatus: "NC II Certified (مكتمل ومجاز)",
    wekalaStatus: "wekala_done",
    visaStatus: "visa_stamped",
    travelDate: "2026-09-29",
    arrivalDate: "2026-09-30",
    arrivalTime: "16:30",
    arrivalAirport: "ELQ (Gassim Airport)",
    lastUpdated: "Today 10:30 AM",
  },
  {
    id: "cand_2",
    candidateCode: "PH-5012",
    candidateName: "Rosalinda Flores",
    passportNumber: "P4410982A",
    profession: "Housemaid (عاملة منزلية)",
    medicalStatus: "under_view",
    trainingStatus: "TESDA In-Training (قيد التدريب)",
    wekalaStatus: "need_wekala",
    visaStatus: "pending",
    travelDate: "",
    arrivalDate: "",
    arrivalTime: "",
    arrivalAirport: "RUH (Riyadh Airport)",
    lastUpdated: "Yesterday 04:15 PM",
  },
  {
    id: "cand_3",
    candidateCode: "PH-6120",
    candidateName: "Jasmine Reyes",
    passportNumber: "P7765123C",
    profession: "Caregiver (رعاية مسنين)",
    medicalStatus: "need_payment",
    trainingStatus: "Enrolled (تم التسجيل بالمركز)",
    wekalaStatus: "need_wekala",
    visaStatus: "pending",
    travelDate: "",
    arrivalDate: "",
    arrivalTime: "",
    arrivalAirport: "RUH (Riyadh Airport)",
    lastUpdated: "2 days ago",
  },
  {
    id: "cand_4",
    candidateCode: "PH-3990",
    candidateName: "Lourdes De Guzman",
    passportNumber: "P3129845D",
    profession: "Housemaid (عاملة منزلية)",
    medicalStatus: "fit",
    trainingStatus: "NC II Certified (مكتمل ومجاز)",
    wekalaStatus: "wekala_done",
    visaStatus: "pending",
    travelDate: "2026-10-05",
    arrivalDate: "2026-10-06",
    arrivalTime: "08:15",
    arrivalAirport: "JED (Jeddah Airport)",
    lastUpdated: "3 days ago",
  },
];

const MEDICAL_OPTIONS = [
  { value: "no_gcc", labelEn: "1- No GCC Appointment", labelAr: "لا يوجد موعد", color: "bg-slate-100 text-slate-700" },
  { value: "need_payment", labelEn: "2- Need Payment", labelAr: "بانتظار سداد الرسوم", color: "bg-amber-100 text-amber-800" },
  { value: "new", labelEn: "3- New Appointment", labelAr: "موعد جديد مؤكد", color: "bg-blue-100 text-blue-800" },
  { value: "under_view", labelEn: "4- Under View / Lab", labelAr: "قيد الفحص والمختبر", color: "bg-purple-100 text-purple-800" },
  { value: "fit", labelEn: "5- Fit (Medical Passed)", labelAr: "لائق طبياً ومطابق", color: "bg-emerald-100 text-emerald-800" },
  { value: "unfit", labelEn: "6- Unfit (Rejected)", labelAr: "غير لائق طبياً", color: "bg-red-100 text-red-800" },
];

const WEKALA_OPTIONS = [
  { value: "need_wekala", labelEn: "Need Wekala (نطلب وكالة)", color: "bg-amber-100 text-amber-800" },
  { value: "wekala_done", labelEn: "Wekala Issued (تمت الوكالة)", color: "bg-emerald-100 text-emerald-800" },
];

const VISA_OPTIONS = [
  { value: "pending", labelEn: "Pending Embassy (قيد الإجراء)", color: "bg-amber-100 text-amber-800" },
  { value: "visa_stamped", labelEn: "Visa Stamped (تم الختم)", color: "bg-emerald-100 text-emerald-800" },
  { value: "visa_rejected", labelEn: "Visa Rejected (مرفوضة)", color: "bg-red-100 text-red-800" },
];

const AIRPORT_OPTIONS = [
  "ELQ (Gassim Airport - مطار القصيم)",
  "RUH (King Khalid Intl - مطار الرياض)",
  "JED (King Abdulaziz Intl - مطار جدة)",
  "DMM (King Fahd Intl - مطار الدمام)",
];

export function AgencyOperationsTable() {
  const [candidates, setCandidates] = useState<AgencyCandidateOperation[]>(INITIAL_CANDIDATES);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCandidate, setEditingCandidate] = useState<AgencyCandidateOperation | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const filteredCandidates = candidates.filter(
    (c) =>
      c.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.passportNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.candidateCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenEdit = (cand: AgencyCandidateOperation) => {
    setEditingCandidate({ ...cand });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCandidate) return;

    setCandidates((prev) =>
      prev.map((c) =>
        c.id === editingCandidate.id
          ? {
              ...editingCandidate,
              lastUpdated: "Just now (الآن)",
            }
          : c
      )
    );

    setSaveSuccessMsg(`Updated candidate ${editingCandidate.candidateName} (${editingCandidate.candidateCode}) successfully!`);
    setEditingCandidate(null);

    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 4000);
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-7 shadow-xs space-y-6">
      
      {/* Table Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Operational Pipeline | مسار الإجراءات وتحديثات السفر
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Update medical Wafid, training milestones, Wekala authorization, visa stamping, and flight details for your candidates.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Name or Passport..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 font-sans"
          />
        </div>
      </div>

      {/* Success Notification */}
      {saveSuccessMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{saveSuccessMsg}</span>
          </div>
          <button onClick={() => setSaveSuccessMsg(null)} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto -mx-5 sm:-mx-7">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-y border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-4">Candidate Details | بيانات العاملة</th>
              <th className="py-3.5 px-4">Medical (Wafid) | الفحص الطبي</th>
              <th className="py-3.5 px-4">Training | التدريب والتأهيل</th>
              <th className="py-3.5 px-4">Wekala | الوكالة والتفويض</th>
              <th className="py-3.5 px-4">Visa Status | ختم التأشيرة</th>
              <th className="py-3.5 px-4">Flight Schedule | مواعيد الرحلة</th>
              <th className="py-3.5 px-4">Arrival Airport | مطار الوصول</th>
              <th className="py-3.5 px-4 text-center">Action | إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {filteredCandidates.map((cand) => {
              const med = MEDICAL_OPTIONS.find((m) => m.value === cand.medicalStatus);
              const wek = WEKALA_OPTIONS.find((w) => w.value === cand.wekalaStatus);
              const vis = VISA_OPTIONS.find((v) => v.value === cand.visaStatus);

              return (
                <tr key={cand.id} className="hover:bg-slate-50/70 transition-colors">
                  
                  {/* Candidate info (L & M) */}
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="font-black text-slate-900">{cand.candidateName}</div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                      <span className="font-bold text-emerald-700">{cand.candidateCode}</span>
                      <span>•</span>
                      <span>{cand.passportNumber}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{cand.profession}</div>
                  </td>

                  {/* Column N: Medical */}
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${med?.color || "bg-slate-100 text-slate-700"}`}>
                      {med?.labelEn}
                    </span>
                  </td>

                  {/* Column O: Training */}
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="text-slate-800 font-bold text-[11px] flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                      <span>{cand.trainingStatus}</span>
                    </div>
                  </td>

                  {/* Column P: Wekala */}
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${wek?.color}`}>
                      {wek?.labelEn}
                    </span>
                  </td>

                  {/* Column Q: Visa Status */}
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${vis?.color}`}>
                      {vis?.labelEn}
                    </span>
                  </td>

                  {/* Columns R, S, T: Flight & Dates */}
                  <td className="py-4 px-4 whitespace-nowrap text-slate-600 text-[11px]">
                    {cand.travelDate ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1 font-bold text-slate-800">
                          <Plane className="w-3 h-3 text-emerald-600" />
                          <span>Depart: {cand.travelDate}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Arrive: {cand.arrivalDate} @ {cand.arrivalTime}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[10px]">No flight ticket yet</span>
                    )}
                  </td>

                  {/* Column U: Airport */}
                  <td className="py-4 px-4 whitespace-nowrap text-[11px] font-bold text-slate-700">
                    {cand.arrivalAirport}
                  </td>

                  {/* Action: Quick Update */}
                  <td className="py-4 px-4 text-center whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(cand)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs transition-colors border border-emerald-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>تحديث الحالة (Update)</span>
                    </button>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* EDIT MODAL */}
      {editingCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Candidate Status Update | تحديث حالة المعاملة
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {editingCandidate.candidateName} ({editingCandidate.candidateCode})
                </h3>
                <p className="text-xs text-slate-400 font-mono">Passport: {editingCandidate.passportNumber}</p>
              </div>

              <button
                type="button"
                onClick={() => setEditingCandidate(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              
              {/* Row 1: Medical & Training */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                    <span>الفحص الطبي المعتمد | Medical Status (Wafid / GCC)</span>
                  </label>
                  <select
                    value={editingCandidate.medicalStatus}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        medicalStatus: e.target.value as any,
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                  >
                    {MEDICAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                    <span>مرحلة التدريب والتأهيل | Training Milestone</span>
                  </label>
                  <input
                    type="text"
                    value={editingCandidate.trainingStatus}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        trainingStatus: e.target.value,
                      })
                    }
                    placeholder="e.g. NC II Certified or TESDA Stage..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Wekala & Visa Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <FileKey className="w-3.5 h-3.5 text-amber-600" />
                    <span>الوكالة والتفويض الإلكتروني | Wekala Authorization</span>
                  </label>
                  <select
                    value={editingCandidate.wekalaStatus}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        wekalaStatus: e.target.value as any,
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                  >
                    {WEKALA_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Stamp className="w-3.5 h-3.5 text-purple-600" />
                    <span>ختم التأشيرة بالسفارة | Visa Stamping Status</span>
                  </label>
                  <select
                    value={editingCandidate.visaStatus}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        visaStatus: e.target.value as any,
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                  >
                    {VISA_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Travel, Arrival, Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تاريخ السفر | Travel Date</span>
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
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تاريخ الوصول | Arrival Date</span>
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
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>توقيت الهبوط | Arrival Time</span>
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
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 4: Airport */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Plane className="w-3.5 h-3.5 text-emerald-600" />
                  <span>مطار الوصول بالمملكة | Arrival Airport</span>
                </label>
                <select
                  value={editingCandidate.arrivalAirport}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      arrivalAirport: e.target.value,
                    })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-emerald-600 focus:outline-none"
                >
                  {AIRPORT_OPTIONS.map((ap) => (
                    <option key={ap} value={ap}>
                      {ap}
                    </option>
                  ))}
                </select>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCandidate(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel (إلغاء)
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes (حفظ التعديلات)</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
