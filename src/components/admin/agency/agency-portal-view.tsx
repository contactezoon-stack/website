"use client";

import React, { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Stethoscope, 
  Plane, 
  Calendar, 
  Clock, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Edit3, 
  X,
  ExternalLink,
  Building2,
  FileText,
  Check,
  RefreshCw,
  Globe,
  MapPin,
  ShieldCheck,
  PlusCircle,
  LayoutGrid,
  Table2,
  User,
  ArrowRight,
  ArrowLeft
} from "lucide-react";
import { 
  AgencyCandidateItem, 
  AgencyPortalStats, 
  updateAgencyCandidateOperationAction 
} from "@/lib/actions/agency";
import { getAgencyDictionary } from "@/i18n/dictionaries/agency";

interface AgencyPortalViewProps {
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
  availableAgencies: { id: string; nameAr: string; nameEn: string; countryCode: string }[];
  currentUserRole: string;
}

export function AgencyPortalView({
  initialCandidates,
  agencyInfo,
  initialStats,
  availableAgencies,
  currentUserRole,
}: AgencyPortalViewProps) {
  // Language Switcher State (Default: "en" for international overseas partner convenience)
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Load language preference from localStorage if set
  useEffect(() => {
    const saved = localStorage.getItem("kafaa_agency_lang");
    if (saved === "en" || saved === "ar") {
      setLang(saved);
    }
  }, []);

  const handleToggleLang = (newLang: "en" | "ar") => {
    setLang(newLang);
    localStorage.setItem("kafaa_agency_lang", newLang);
  };

  const t = getAgencyDictionary(lang);
  const isRtl = lang === "ar";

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
          text: t.feedback.inlineSuccess,
        });
      } else {
        setFeedback({
          type: "error",
          text: res.error || t.feedback.inlineError,
        });
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || t.feedback.unexpectedError,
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
          text: t.feedback.saveSuccess,
        });
        setEditingCandidate(null);
      } else {
        setFeedback({
          type: "error",
          text: res.error || t.feedback.saveError,
        });
      }
      setTimeout(() => setFeedback(null), 4000);
    });
  };

  return (
    <div className={`space-y-6 ${isRtl ? "text-right" : "text-left"}`} dir={isRtl ? "rtl" : "ltr"}>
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
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Executive Banner with Language Switcher */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-950 via-slate-900 to-[#0a2c3d] text-white p-6 sm:p-8 shadow-xl border border-emerald-800/30">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-[#207281]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            {/* Top Tag & Language Selector */}
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
                <Globe className="w-3.5 h-3.5" />
                <span>{t.portalTitle}</span>
              </span>

              {/* Strict Language Switcher: English vs Arabic */}
              <div className="inline-flex items-center bg-white/10 p-1 rounded-xl border border-white/15 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => handleToggleLang("en")}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    lang === "en"
                      ? "bg-emerald-600 text-white shadow-xs font-black"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <span>English</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleLang("ar")}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    lang === "ar"
                      ? "bg-emerald-600 text-white shadow-xs font-black"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <span>العربية</span>
                </button>
              </div>

              {agencyInfo.licenseNumber && (
                <span className="text-xs text-slate-300 font-mono">
                  {t.license} <strong>{agencyInfo.licenseNumber}</strong>
                </span>
              )}
            </div>

            {/* Agency Name */}
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {lang === "ar" ? agencyInfo.nameAr : agencyInfo.nameEn}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 font-medium leading-relaxed max-w-2xl">
              {t.portalSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 self-start lg:self-center">
            {/* Admin Switcher for testing/viewing other agencies */}
            {(currentUserRole === "admin" || currentUserRole === "employee") && availableAgencies.length > 1 && (
              <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2.5 rounded-xl border border-white/15 text-xs font-bold text-white">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>{t.overseasPartner}</span>
                <select
                  value={agencyInfo.id}
                  onChange={(e) => {
                    window.location.href = `/admin/agency?agencyId=${e.target.value}`;
                  }}
                  className="bg-transparent font-bold text-emerald-300 focus:outline-hidden cursor-pointer"
                >
                  {availableAgencies.map((a) => (
                    <option key={a.id} value={a.id} className="text-slate-900">
                      {lang === "ar" ? a.nameAr : a.nameEn} ({a.countryCode})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Link
              href="/admin/workers/new"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-900/40 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.uploadBtn}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. KPI Stats Cards (Pure English or Pure Arabic) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            {t.stats.total}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {initialStats.totalCandidates}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {t.stats.totalSub}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            {t.stats.pending}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">
            {initialStats.pendingReview}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {t.stats.pendingSub}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            {t.stats.medical}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 font-mono">
            {initialStats.medicalInProgress}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {t.stats.medicalSub}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            {t.stats.flights}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono">
            {initialStats.confirmedFlights}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {t.stats.flightsSub}
          </div>
        </div>
      </div>

      {/* 3. Security Policy Scope Notice */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{t.securityNotice.text}</span>
        </div>
        <span className="font-mono text-[11px] text-slate-400 shrink-0 font-bold">
          {t.securityNotice.badge}
        </span>
      </div>

      {/* 4. Filter Tabs, Search Bar, and View Mode Switcher */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto bg-slate-100 p-1.5 rounded-xl">
            {[
              { id: "all", label: t.tabs.all, count: candidates.length },
              { id: "contracted", label: t.tabs.contracted, count: candidates.filter((c) => c.contractId).length },
              {
                id: "medical",
                label: t.tabs.medical,
                count: candidates.filter((c) => c.medicalStatus === "need_payment" || c.medicalStatus === "new" || c.medicalStatus === "under_view").length,
              },
              { id: "visa", label: t.tabs.visa, count: candidates.filter((c) => c.visaStatus === "visa_stamped").length },
              { id: "flights", label: t.tabs.flights, count: candidates.filter((c) => c.travelDate || c.arrivalDate).length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  statusFilter === tab.id
                    ? "bg-white text-slate-900 shadow-2xs font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* View Mode Switcher: Cards vs Table */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-white text-emerald-800 shadow-2xs font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.viewMode.cards}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-emerald-800 shadow-2xs font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Table2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.viewMode.table}</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isRtl ? "right-3.5" : "left-3.5"}`} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.searchPlaceholder}
                className={`w-full py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-emerald-600 focus:bg-white transition-all ${
                  isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 5. Main Content: Cards View OR Table View */}
      {viewMode === "cards" ? (
        /* ============================================================== */
        /* CARDS GRID VIEW                                                */
        /* ============================================================== */
        filteredCandidates.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300" />
            <div className="text-sm font-bold text-slate-700">{t.table.noResultsTitle}</div>
            <p className="text-xs text-slate-400 mt-1">{t.table.noResultsSub}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {filteredCandidates.map((c) => {
              const hasContract = Boolean(c.contractId);

              return (
                <div
                  key={c.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  {/* Card Header */}
                  <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-3 bg-gradient-to-r from-slate-50 via-white to-slate-50 rounded-t-3xl">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-14 rounded-2xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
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
                        <div className="font-black text-slate-900 text-sm">
                          {lang === "ar" && c.candidateNameAr ? c.candidateNameAr : c.candidateName}
                        </div>
                        {lang === "en" && c.candidateNameAr && (
                          <div className="text-xs text-slate-400 font-sans mt-0.5">
                            {c.candidateNameAr}
                          </div>
                        )}
                        <div className="text-xs text-slate-600 font-mono mt-1 flex items-center gap-2">
                          <span className="text-emerald-700 font-bold">[{c.candidateCode}]</span>
                          <span className="text-slate-300">•</span>
                          <span>{c.passportNumber}</span>
                          <span className="text-slate-300">•</span>
                          <span className="font-sans font-medium text-slate-700">{c.profession}</span>
                        </div>
                      </div>
                    </div>

                    {/* Contract Status Badge */}
                    <div className="shrink-0">
                      {hasContract ? (
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#207281]/10 text-[#207281] font-mono font-bold text-xs shadow-2xs">
                            {t.cards.contractPrefix}{c.contractSerial}
                          </span>
                          <div className="text-[11px] text-slate-500 font-medium mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{t.cards.destination} <strong>{c.arrivalCity}</strong></span>
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                          {t.cards.availableBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body: Operational Pipeline Stages */}
                  {hasContract ? (
                    <div className="p-5 space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {/* Wafid Medical */}
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">
                            {t.cards.medicalLabel}
                          </label>
                          <select
                            value={c.medicalStatus}
                            onChange={(e) =>
                              handleInlineUpdate(c.contractId!, c.id, {
                                medicalStatus: e.target.value as any,
                              })
                            }
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-600 cursor-pointer shadow-2xs"
                          >
                            {t.medicalOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Wekala & Delegation */}
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">
                            {t.cards.wekalaLabel}
                          </label>
                          <div className="flex gap-1.5 items-center">
                            <select
                              value={c.wekalaStatus}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  wekalaStatus: e.target.value as any,
                                })
                              }
                              className="w-1/2 px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer shadow-2xs"
                            >
                              {t.wekalaOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              defaultValue={c.wekalaNumber}
                              placeholder={t.cards.wekalaPlaceholder}
                              onBlur={(e) => {
                                const val = e.target.value.trim();
                                if (val !== c.wekalaNumber) {
                                  handleInlineUpdate(c.contractId!, c.id, {
                                    wekalaNumber: val,
                                  });
                                }
                              }}
                              className="w-1/2 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-center"
                            />
                          </div>
                        </div>

                        {/* Visa Stamping */}
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">
                            {t.cards.visaLabel}
                          </label>
                          <select
                            value={c.visaStatus}
                            onChange={(e) =>
                              handleInlineUpdate(c.contractId!, c.id, {
                                visaStampingStatus: e.target.value as any,
                              })
                            }
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer shadow-2xs"
                          >
                            {t.visaOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Flight & Travel Logistics Panel */}
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold">{t.cards.depLabel}</span>
                            <input
                              type="date"
                              defaultValue={c.travelDate}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  travelDate: e.target.value,
                                })
                              }
                              className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold">{t.cards.arrLabel}</span>
                            <input
                              type="date"
                              defaultValue={c.arrivalDate}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  arrivalDate: e.target.value,
                                })
                              }
                              className="px-2 py-1 bg-white border border-emerald-300 font-bold text-emerald-800 rounded-lg text-xs font-mono"
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold">{t.cards.timeLabel}</span>
                            <input
                              type="time"
                              defaultValue={c.arrivalTime}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  arrivalTime: e.target.value,
                                })
                              }
                              className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 w-full sm:w-auto">
                          <Plane className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <select
                            value={c.arrivalAirport}
                            onChange={(e) =>
                              handleInlineUpdate(c.contractId!, c.id, {
                                arrivalAirport: e.target.value,
                              })
                            }
                            className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                          >
                            {t.airportOptions.map((a) => (
                              <option key={a.value} value={a.value}>
                                {a.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 text-center text-slate-400 text-xs">
                      {t.cards.notContractedDesc}
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="p-4 sm:p-5 pt-3 rounded-b-3xl border-t border-slate-100 flex items-center justify-between bg-white">
                    <div>
                      {savingId === c.id ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs animate-pulse">
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.table.saved}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-mono">
                          {c.lastUpdated ? `Updated: ${c.lastUpdated}` : ""}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {c.cvPdfUrl && (
                        <a
                          href={c.cvPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{t.cards.viewCvBtn}</span>
                        </a>
                      )}

                      {hasContract && (
                        <button
                          type="button"
                          onClick={() => setEditingCandidate({ ...c })}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{t.cards.editBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* ============================================================== */
        /* MODERN TABLE VIEW                                              */
        /* ============================================================== */
        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-slate-700 font-bold whitespace-nowrap select-none">
                  <th className={`py-3.5 px-4 ${isRtl ? "text-right" : "text-left"}`}>{t.table.candidate}</th>
                  <th className={`py-3.5 px-4 ${isRtl ? "text-right" : "text-left"}`}>{t.table.passportRole}</th>
                  <th className={`py-3.5 px-4 ${isRtl ? "text-right" : "text-left"}`}>{t.table.contractCity}</th>
                  <th className="py-3.5 px-3 text-center">{t.table.medical}</th>
                  <th className="py-3.5 px-3 text-center">{t.table.wekala}</th>
                  <th className="py-3.5 px-3 text-center">{t.table.visa}</th>
                  <th className="py-3.5 px-3 text-center">{t.table.flights}</th>
                  <th className="py-3.5 px-3 text-center">{t.table.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredCandidates.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-slate-400">
                      <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <div className="text-sm font-bold text-slate-700">{t.table.noResultsTitle}</div>
                      <p className="text-xs text-slate-400 mt-1">{t.table.noResultsSub}</p>
                    </td>
                  </tr>
                ) : (
                  filteredCandidates.map((c) => {
                    const hasContract = Boolean(c.contractId);

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                        {/* Candidate Avatar, Name & Code */}
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-13 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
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
                                {lang === "ar" && c.candidateNameAr ? c.candidateNameAr : c.candidateName}
                              </div>
                              {lang === "en" && c.candidateNameAr && (
                                <div className="text-[11px] text-slate-400 font-sans">
                                  {c.candidateNameAr}
                                </div>
                              )}
                              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold mt-1">
                                <span>[{c.candidateCode}]</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Passport & Profession */}
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <div className="font-mono font-bold text-slate-900 text-xs">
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
                              className="inline-flex items-center gap-1 text-[10px] text-[#207281] font-bold mt-1.5 hover:underline"
                            >
                              <FileText className="w-3 h-3" />
                              <span>{t.table.viewCv}</span>
                              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                            </a>
                          )}
                        </td>

                        {/* Contract Serial & Destination City */}
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          {hasContract ? (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#207281]/10 text-[#207281] font-mono font-bold text-xs shadow-2xs">
                                {t.cards.contractPrefix}{c.contractSerial}
                              </span>
                              <div className="text-xs text-slate-600 font-medium mt-1.5 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{t.table.destination} <strong>{c.arrivalCity}</strong></span>
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                              {t.table.noContract}
                            </span>
                          )}
                        </td>

                        {/* Medical (Wafid) Dropdown */}
                        <td className="py-4 px-3 align-top whitespace-nowrap text-center">
                          {hasContract ? (
                            <select
                              value={c.medicalStatus}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  medicalStatus: e.target.value as any,
                                })
                              }
                              className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-600 cursor-pointer shadow-2xs"
                            >
                              {t.medicalOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-slate-400 text-xs font-mono">—</span>
                          )}
                        </td>

                        {/* Wekala & Delegation */}
                        <td className="py-4 px-3 align-top whitespace-nowrap text-center">
                          {hasContract ? (
                            <div className="space-y-1.5 inline-block text-center">
                              <select
                                value={c.wekalaStatus}
                                onChange={(e) =>
                                  handleInlineUpdate(c.contractId!, c.id, {
                                    wekalaStatus: e.target.value as any,
                                  })
                                }
                                className="px-2.5 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer shadow-2xs block"
                              >
                                {t.wekalaOptions.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                defaultValue={c.wekalaNumber}
                                placeholder={t.cards.wekalaPlaceholder}
                                onBlur={(e) => {
                                  const val = e.target.value.trim();
                                  if (val !== c.wekalaNumber) {
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      wekalaNumber: val,
                                    });
                                  }
                                }}
                                className="w-28 px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-center"
                              />
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs font-mono">—</span>
                          )}
                        </td>

                        {/* Saudi Visa Stamping */}
                        <td className="py-4 px-3 align-top whitespace-nowrap text-center">
                          {hasContract ? (
                            <select
                              value={c.visaStatus}
                              onChange={(e) =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  visaStampingStatus: e.target.value as any,
                                })
                              }
                              className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer shadow-2xs"
                            >
                              {t.visaOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-slate-400 text-xs font-mono">—</span>
                          )}
                        </td>

                        {/* Flight Itinerary */}
                        <td className="py-4 px-3 align-top whitespace-nowrap">
                          {hasContract ? (
                            <div className="space-y-1.5 text-xs inline-block">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold w-10">{t.table.dep}</span>
                                <input
                                  type="date"
                                  defaultValue={c.travelDate}
                                  onChange={(e) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      travelDate: e.target.value,
                                    })
                                  }
                                  className="px-1.5 py-0.5 bg-white border border-slate-200 rounded-lg text-[11px] font-mono"
                                />
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold w-10">{t.table.arr}</span>
                                <input
                                  type="date"
                                  defaultValue={c.arrivalDate}
                                  onChange={(e) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      arrivalDate: e.target.value,
                                    })
                                  }
                                  className="px-1.5 py-0.5 bg-white border border-emerald-300 font-bold text-emerald-800 rounded-lg text-[11px] font-mono"
                                />
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold w-10">{t.table.time}</span>
                                <input
                                  type="time"
                                  defaultValue={c.arrivalTime}
                                  onChange={(e) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      arrivalTime: e.target.value,
                                    })
                                  }
                                  className="px-1.5 py-0.5 bg-white border border-slate-200 rounded-lg text-[11px] font-mono"
                                />
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs font-mono text-center block">—</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-3 text-center align-top whitespace-nowrap">
                          {savingId === c.id ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs animate-pulse">
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.table.saved}</span>
                            </span>
                          ) : hasContract ? (
                            <button
                              type="button"
                              onClick={() => setEditingCandidate({ ...c })}
                              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-[#207281]/10 hover:text-[#207281] text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs mx-auto"
                              title="Open detailed update modal"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>{t.table.edit}</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Detailed Edit Modal (Pure English or Pure Arabic) */}
      {editingCandidate && editingCandidate.contractId && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-fadeIn relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {t.modal.title} #[{editingCandidate.candidateCode}]
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  {lang === "ar" && editingCandidate.candidateNameAr ? editingCandidate.candidateNameAr : editingCandidate.candidateName} ({editingCandidate.profession})
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {t.modal.passport} {editingCandidate.passportNumber} • {t.modal.destination} {editingCandidate.arrivalCity}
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
                <label className="font-bold text-slate-700 block mb-1.5">
                  {t.modal.medicalLabel}
                </label>
                <select
                  value={editingCandidate.medicalStatus}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      medicalStatus: e.target.value as any,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs cursor-pointer focus:outline-hidden focus:border-emerald-600"
                >
                  {t.medicalOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Wekala & Visa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    {t.modal.wekalaLabel}
                  </label>
                  <select
                    value={editingCandidate.wekalaStatus}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        wekalaStatus: e.target.value as any,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs cursor-pointer focus:outline-hidden focus:border-emerald-600"
                  >
                    {t.wekalaOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    {t.modal.wekalaNumLabel}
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
                    placeholder={t.modal.wekalaNumPlaceholder}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-hidden focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Visa Stamping */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  {t.modal.visaLabel}
                </label>
                <select
                  value={editingCandidate.visaStatus}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      visaStatus: e.target.value as any,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs cursor-pointer focus:outline-hidden focus:border-emerald-600"
                >
                  {t.visaOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Flight Logistics */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Plane className="w-4 h-4 text-emerald-700" />
                  <span>{t.modal.flightsHeader}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-500 font-bold block mb-1">
                      {t.modal.depDate}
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
                    <label className="text-[11px] text-slate-500 font-bold block mb-1">
                      {t.modal.arrDate}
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
                    <label className="text-[11px] text-slate-500 font-bold block mb-1">
                      {t.modal.arrTime}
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
                  <label className="text-[11px] text-slate-500 font-bold block mb-1">
                    {t.modal.airportLabel}
                  </label>
                  <select
                    value={editingCandidate.arrivalAirport}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        arrivalAirport: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {t.airportOptions.map((a) => (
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
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  {t.modal.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  {isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{isPending ? t.modal.savingBtn : t.modal.saveBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
