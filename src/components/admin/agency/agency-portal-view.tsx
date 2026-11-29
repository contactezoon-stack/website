"use client";

import React, { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { resolveNationality } from "@/lib/utils/nationality";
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
  ArrowLeft,
  Send
} from "lucide-react";
import { 
  AgencyCandidateItem, 
  AgencyPortalStats, 
  updateAgencyCandidateOperationAction 
} from "@/lib/actions/agency";
import { getAgencyDictionary } from "@/i18n/dictionaries/agency";
import { useTranslation } from "@/i18n/context";
import {
  StatusSelectDropdown,
  StatusItemConfig,
  getWafidStatusConfig,
  getTrainingStatusConfig,
  getWekalaStatusConfig,
  getVisaStampingConfig,
  getAirportOptions,
} from "@/components/admin/operations/custom-dropdowns";
import { getContractDuration } from "@/components/admin/operations/operations-utils";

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
  airportOptions?: StatusItemConfig[];
}

export function AgencyPortalView({
  initialCandidates,
  agencyInfo,
  initialStats,
  availableAgencies,
  currentUserRole,
  airportOptions,
}: AgencyPortalViewProps) {
  const router = useRouter();
  const { locale: appLocale, setLocale: setAppLocale } = useTranslation();
  // Language Switcher State (Default: "en" for international overseas partner convenience, or app locale)
  const [lang, setLang] = useState<"en" | "ar">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kafaa_agency_lang");
      if (saved === "en" || saved === "ar") return saved;
    }
    return (appLocale as "en" | "ar") || "en";
  });
  const [viewMode, setViewMode] = useState<"cards" | "table">("table");

  // Keep synced with appLocale if changed in parent
  useEffect(() => {
    if (appLocale === "ar" || appLocale === "en") {
      const timer = window.setTimeout(() => setLang(appLocale), 0);
      return () => window.clearTimeout(timer);
    }
  }, [appLocale]);

  const handleToggleLang = (newLang: "en" | "ar") => {
    setLang(newLang);
    setAppLocale(newLang);
    localStorage.setItem("kafaa_agency_lang", newLang);
  };

  const t = getAgencyDictionary(lang);
  const isRtl = lang === "ar";

  const trainingStatusOptions = React.useMemo(() => getTrainingStatusConfig(isRtl), [isRtl]);
  const wafidStatusOptions = React.useMemo(() => getWafidStatusConfig(isRtl), [isRtl]);
  const wekalaStatusOptions = React.useMemo(() => getWekalaStatusConfig(isRtl), [isRtl]);
  const visaStatusOptions = React.useMemo(() => getVisaStampingConfig(isRtl), [isRtl]);
  const defaultAirportOptions = React.useMemo(() => getAirportOptions(isRtl), [isRtl]);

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
              ...(partial.trainingStatusName !== undefined ? { trainingStatusName: partial.trainingStatusName, trainingStatus: partial.trainingStatusName } : {}),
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
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error && err.message ? err.message : t.feedback.unexpectedError,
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

      {/* 0. Top Overseas Partner Agencies Country Switcher - ONLY FOR ADMIN / INTERNAL STAFF */}
      {currentUserRole !== "external_agency" && availableAgencies && availableAgencies.length > 1 && (
        <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2 px-1">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Building2 className="w-4 h-4 text-[#207281]" />
              <span>
                {isRtl
                  ? "مكاتب الاستقدام الخارجية المعتمدة (الدول الست المعتمدة):"
                  : "Authorized Overseas Partner Agencies (6 Approved Countries):"}
              </span>
            </div>
            {currentUserRole === "external_agency" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {isRtl
                    ? "بوابة الوكالة الخارجية المعتمدة"
                    : "Authorized Agency Portal"}
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {availableAgencies.map((ag) => {
              const natMeta = resolveNationality(ag.countryCode);
              const isSelected = ag.id === agencyInfo.id;
              return (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => router.push(`/admin/agency?agencyId=${ag.id}`)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer border ${
                    isSelected
                      ? "bg-[#207281] text-white border-[#207281] shadow-xs scale-[1.01]"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-[#207281]/40 hover:bg-slate-100/80"
                  }`}
                >
                  <span className="text-base shrink-0">{natMeta.flag}</span>
                  <div className="text-start">
                    <div className="font-extrabold text-[12px] leading-tight flex items-center gap-1.5">
                      <span>{isRtl ? natMeta.nameAr : natMeta.nameEn}</span>
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      )}
                    </div>
                    <div
                      className={`text-[10px] leading-tight truncate max-w-[140px] font-medium ${
                        isSelected ? "text-emerald-100" : "text-slate-500"
                      }`}
                    >
                      {isRtl ? ag.nameAr : ag.nameEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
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
            {/* Switcher for admin / internal staff to supervise other agencies */}
            {currentUserRole !== "external_agency" && availableAgencies.length > 1 && (
              <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2.5 rounded-xl border border-white/15 text-xs font-bold text-white">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>{t.overseasPartner}</span>
                <select
                  value={agencyInfo.id}
                  onChange={(e) => {
                    router.push(`/admin/agency?agencyId=${e.target.value}`);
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
                onClick={() => setStatusFilter(tab.id as "all" | "contracted" | "medical" | "visa" | "flights")}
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
                          {c.candidateName}
                        </div>
                        <div className="text-xs text-slate-600 font-mono mt-1 font-bold">
                          {lang === "ar" ? "جواز:" : "Pass:"} {c.passportNumber}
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
                                medicalStatus: e.target.value as AgencyCandidateItem["medicalStatus"],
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
                          {c.wekalaStatus === "wekala_done" ? (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold shadow-2xs w-full justify-between">
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                <span>{lang === "ar" ? "تمت الوكالة والتفويض ✓" : "Wekala Done ✓"}</span>
                              </span>
                              {c.wekalaNumber && (
                                <span className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-emerald-200 text-emerald-700 font-bold">
                                  #{c.wekalaNumber}
                                </span>
                              )}
                            </div>
                          ) : c.wekalaStatus === "need_wekala" ? (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold shadow-2xs w-full">
                              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                              <span>{lang === "ar" ? "تم طلب وكالة ⏳ (بانتظار كفاءة)" : "Requested ⏳ (Pending Kafaa)"}</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleInlineUpdate(c.contractId!, c.id, {
                                  wekalaStatus: "need_wekala",
                                })
                              }
                              className="w-full py-2 px-3 rounded-xl bg-[#207281] hover:bg-[#185b67] text-white text-xs font-bold shadow-2xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                              title={lang === "ar" ? "طلب إصدار وكالة وتفويض إلكتروني من إدارة كفاءة" : "Request electronic Wekala from Kafaa"}
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{lang === "ar" ? "طلب وكالة إلكترونية" : "Request Wekala"}</span>
                            </button>
                          )}
                          <div className="mt-1.5">
                            <input
                              key={`agency-card-wekala-${c.id}-${c.wekalaNumber || ""}`}
                              type="text"
                              defaultValue={c.wekalaNumber || ""}
                              placeholder={lang === "ar" ? "رقم الوكالة..." : "Wekala #..."}
                              onBlur={(e) => {
                                const val = e.target.value.trim();
                                if (val !== (c.wekalaNumber || "")) {
                                  handleInlineUpdate(c.contractId!, c.id, {
                                    wekalaNumber: val,
                                  });
                                }
                              }}
                              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-center focus:outline-hidden focus:border-[#207281]"
                              title={lang === "ar" ? "رقم الوكالة والتفويض" : "Wekala Number"}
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
                                visaStampingStatus: e.target.value as AgencyCandidateItem["visaStatus"],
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
        /* MODERN UNIFIED TABLE VIEW (Matches Employee & Admin Layout)    */
        /* Strict Permissions: Columns A-M Read-only, N-V Editable       */
        /* ============================================================== */
        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-700 font-bold whitespace-nowrap select-none">
                  <th className="py-3.5 px-4 text-center">
                    {lang === "ar" ? "المعاملة والمهلة" : "Contract & Timer"}
                  </th>
                  <th className="py-3.5 px-4">
                    {lang === "ar" ? "بيانات العميل والتأشيرة" : "Client & Visa Info"}
                  </th>
                  <th className="py-3.5 px-4">
                    {lang === "ar" ? "العاملة والمكتب الخارجي" : "Candidate & Profile"}
                  </th>
                  <th className="py-3.5 px-3 text-center">
                    {lang === "ar" ? "عقود مساند والتوسط" : "Musaned & Brokerage"}
                  </th>
                  <th className="py-3.5 px-3 text-center">
                    {lang === "ar" ? "مراحل الاستقدام" : "Recruitment Pipeline"}
                  </th>
                  <th className="py-3.5 px-3 text-center">
                    {lang === "ar" ? "بيانات الرحلة والتذاكر" : "Flight & Arrival"}
                  </th>
                  <th className="py-3.5 px-3 text-center">
                    {lang === "ar" ? "الإجراءات" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredCandidates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-slate-400">
                      <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <div className="text-sm font-bold text-slate-700">{t.table.noResultsTitle}</div>
                      <p className="text-xs text-slate-400 mt-1">{t.table.noResultsSub}</p>
                    </td>
                  </tr>
                ) : (
                  filteredCandidates.map((c) => {
                    const hasContract = Boolean(c.contractId);
                    const dur = getContractDuration(c.contractDate || "");

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                        {/* 1. Contract Serial & 90-Day Duration (READ-ONLY) */}
                        <td className="py-4 px-4 text-center align-top whitespace-nowrap">
                          {hasContract ? (
                            <>
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono font-bold text-xs">
                                <span>#{c.contractSerial}</span>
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
                              {c.contractDate && (
                                <div className="text-[10px] text-slate-400 font-mono mt-2 flex items-center justify-center gap-1">
                                  <Calendar className="w-3 h-3 text-slate-400" />
                                  <span>{c.contractDate}</span>
                                </div>
                              )}
                            </>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                              {lang === "ar" ? "بانتظار التعاقد" : "Awaiting Contract"}
                            </span>
                          )}
                        </td>

                        {/* 2. Client & Visa Details (STRICTLY READ-ONLY) */}
                        <td className="py-4 px-4 align-top">
                          {hasContract ? (
                            <>
                              <div className="font-black text-slate-900 text-sm">
                                {c.clientName || (lang === "ar" ? "عميل كفاءة" : "Kafaa Client")}
                              </div>
                              <div className="text-xs text-slate-500 font-mono flex flex-wrap items-center gap-1.5 mt-1">
                                <span className="font-bold text-slate-700">
                                  {lang === "ar" ? "هوية:" : "ID:"} {c.nationalId ? `${c.nationalId.slice(0, 3)}****${c.nationalId.slice(-3)}` : "—"}
                                </span>
                                {c.hijriBirthDate && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="font-sans text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                      هـ: {c.hijriBirthDate}
                                    </span>
                                  </>
                                )}
                              </div>
                              <div className="text-xs text-slate-700 flex flex-wrap items-center gap-2 mt-1.5">
                                {c.visaNumber && (
                                  <span className="font-mono font-bold text-[#207281] bg-[#207281]/10 px-2 py-0.5 rounded-md">
                                    {lang === "ar" ? "تأشيرة:" : "Visa:"} #{c.visaNumber}
                                  </span>
                                )}
                                {c.arrivalCity && (
                                  <span className="text-[11px] text-slate-500 font-medium">
                                    {c.arrivalCity}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                                <User className="w-3 h-3 text-slate-400" />
                                <span>
                                  {lang === "ar" ? "المسؤول:" : "Lead:"} {c.assignedEmployeeName || (lang === "ar" ? "إدارة العمليات" : "Operations")}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="text-slate-400 text-xs italic">
                              {lang === "ar" ? "سيرة متاحة للحجز" : "Available for Booking"}
                            </div>
                          )}
                        </td>

                        {/* 3. Worker & Overseas Agency (READ-ONLY) */}
                        <td className="py-4 px-4 align-top">
                          <div className="flex items-center gap-3">
                            <a
                              href={c.cvPdfUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative w-11 h-13 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs group cursor-pointer block"
                              title={lang === "ar" ? "معاينة السيرة الذاتية (CV)" : "View CV"}
                            >
                              {c.photoUrl ? (
                                <Image
                                  src={c.photoUrl}
                                  alt={c.candidateName}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform"
                                  unoptimized
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs">
                                  {c.candidateName.charAt(0)}
                                </div>
                              )}
                            </a>
                            <div className="min-w-0">
                              <div
                                className="font-black text-slate-900 text-xs truncate max-w-[200px]"
                                title={c.candidateName}
                              >
                                {c.candidateName}
                              </div>
                              <div className="text-[11px] text-slate-600 font-mono font-bold mt-1">
                                {c.passportNumber}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 4. Musaned & Brokerage Contracts (STRICTLY READ-ONLY FOR AGENCY) */}
                        <td className="py-4 px-3 align-top whitespace-nowrap text-center">
                          {hasContract ? (
                            <div className="space-y-2">
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold block mb-1">
                                  {lang === "ar" ? "عقد مساند:" : "Musaned #:"}
                                </span>
                                <div
                                  className="w-28 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-700 text-center shadow-2xs mx-auto select-all"
                                  title={lang === "ar" ? "رقم عقد مساند (للقراءة فقط)" : "Musaned Contract (Read-only)"}
                                >
                                  {c.musanedContractNumber || "— غير مدخل —"}
                                </div>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold block mb-1">
                                  {lang === "ar" ? "عقد التوسط:" : "Brokerage #:"}
                                </span>
                                <div
                                  className="w-28 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-700 text-center shadow-2xs mx-auto select-all"
                                  title={lang === "ar" ? "رقم عقد التوسط (للقراءة فقط)" : "Brokerage Contract (Read-only)"}
                                >
                                  {c.intermediaryNumber || "— غير مدخل —"}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs font-mono">—</span>
                          )}
                        </td>

                        {/* 5. Pipeline Stages - Portal-based Selects (EDITABLE N -> Q) */}
                        <td className="py-4 px-3 align-top whitespace-nowrap">
                          {hasContract ? (
                            <div className="space-y-1.5">
                              {/* Column N: Wafid Medical */}
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                                  {lang === "ar" ? "فحص:" : "Med:"}
                                </span>
                                <StatusSelectDropdown
                                  value={c.medicalStatus}
                                  options={wafidStatusOptions}
                                  onChange={(val) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      medicalStatus: val as AgencyCandidateItem["medicalStatus"],
                                    })
                                  }
                                  size="sm"
                                />
                              </div>

                              {/* Column O: Training */}
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                                  {lang === "ar" ? "تدريب:" : "Train:"}
                                </span>
                                <StatusSelectDropdown
                                  value={c.trainingStatusName || c.trainingStatus || ""}
                                  options={trainingStatusOptions}
                                  onChange={(val) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      trainingStatusName: val,
                                    })
                                  }
                                  size="sm"
                                />
                              </div>

                              {/* Column P: Wekala & Delegation (Agency Side: Request Wekala Button / Status Badge + Wekala Number Input) */}
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                                  {lang === "ar" ? "وكالة:" : "Wek:"}
                                </span>
                                {c.wekalaStatus === "wekala_done" ? (
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold shadow-2xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                    <span>{lang === "ar" ? "تمت الوكالة ✓" : "Wekala Done ✓"}</span>
                                  </div>
                                ) : c.wekalaStatus === "need_wekala" ? (
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-[10px] font-bold shadow-2xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                                    <span>{lang === "ar" ? "تم طلب وكالة ⏳" : "Requested ⏳"}</span>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleInlineUpdate(c.contractId!, c.id, {
                                        wekalaStatus: "need_wekala",
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[#207281] hover:bg-[#185b67] text-white text-[10px] font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                                    title={lang === "ar" ? "إرسال طلب إصدار وكالة إلكترونية لإدارة كفاءة" : "Request electronic Wekala from Kafaa"}
                                  >
                                    <Send className="w-3 h-3" />
                                    <span>{lang === "ar" ? "طلب وكالة" : "Request Wekala"}</span>
                                  </button>
                                )}
                                <input
                                  key={`agency-wekala-num-${c.id}-${c.wekalaNumber || ""}`}
                                  type="text"
                                  defaultValue={c.wekalaNumber || ""}
                                  placeholder={lang === "ar" ? "رقم الوكالة..." : "Wekala #..."}
                                  onBlur={(e) => {
                                    const val = e.target.value.trim();
                                    if (val !== (c.wekalaNumber || "")) {
                                      handleInlineUpdate(c.contractId!, c.id, {
                                        wekalaNumber: val,
                                      });
                                    }
                                  }}
                                  className="w-24 px-1.5 py-0.5 bg-slate-50 border border-slate-200 rounded text-[10px] font-mono text-center focus:outline-hidden focus:border-[#207281]"
                                  title={lang === "ar" ? "رقم الوكالة / التفويض الإلكتروني" : "Wekala / Authorization Number"}
                                />
                              </div>

                              {/* Column Q: Saudi Embassy Visa Stamping */}
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                                  {lang === "ar" ? "تأشيرة:" : "Visa:"}
                                </span>
                                <StatusSelectDropdown
                                  value={c.visaStatus}
                                  options={visaStatusOptions}
                                  onChange={(val) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      visaStampingStatus: val as AgencyCandidateItem["visaStatus"],
                                    })
                                  }
                                  size="sm"
                                />
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs font-mono text-center block">—</span>
                          )}
                        </td>

                        {/* 6. Flight Logistics & Arrival Airport (EDITABLE S -> V) */}
                        <td className="py-4 px-3 align-top whitespace-nowrap">
                          {hasContract ? (
                            <div className="space-y-1.5 text-xs">
                              {/* Column S: Travel Date */}
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                                  {lang === "ar" ? "سفر:" : "Dep:"}
                                </span>
                                <input
                                  key={`travel-t-${c.id}-${c.travelDate || ""}`}
                                  type="date"
                                  defaultValue={c.travelDate || ""}
                                  onChange={(e) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      travelDate: e.target.value,
                                    })
                                  }
                                  className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono"
                                />
                              </div>

                              {/* Column T: Arrival Date */}
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                                  {lang === "ar" ? "وصول:" : "Arr:"}
                                </span>
                                <input
                                  key={`arrd-t-${c.id}-${c.arrivalDate || ""}`}
                                  type="date"
                                  defaultValue={c.arrivalDate || ""}
                                  onChange={(e) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      arrivalDate: e.target.value,
                                    })
                                  }
                                  className="px-1.5 py-0.5 bg-white border border-[#207281]/40 text-[#207281] font-bold rounded text-[11px] font-mono"
                                />
                              </div>

                              {/* Column U: Arrival Time */}
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] text-slate-400 font-bold w-12 text-left">
                                  {lang === "ar" ? "وقت:" : "Time:"}
                                </span>
                                <input
                                  key={`arrt-t-${c.id}-${c.arrivalTime || ""}`}
                                  type="time"
                                  defaultValue={c.arrivalTime || ""}
                                  onChange={(e) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      arrivalTime: e.target.value,
                                    })
                                  }
                                  className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono"
                                />
                              </div>

                              {/* Column V: Arrival Airport (Dynamic airports with search!) */}
                              <div className="flex items-center gap-1">
                                <Plane className="w-3 h-3 text-[#207281] shrink-0" />
                                <StatusSelectDropdown
                                  value={c.arrivalAirport || ""}
                                  options={airportOptions && airportOptions.length > 0 ? airportOptions : defaultAirportOptions}
                                  onChange={(val) =>
                                    handleInlineUpdate(c.contractId!, c.id, {
                                      arrivalAirport: val,
                                    })
                                  }
                                  size="sm"
                                />
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs font-mono text-center block">—</span>
                          )}
                        </td>

                        {/* 7. Actions */}
                        <td className="py-4 px-3 text-center align-top whitespace-nowrap">
                          <div className="inline-flex flex-col items-center gap-1.5">
                            {savingId === c.id ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs animate-pulse">
                                <Check className="w-3.5 h-3.5" />
                                <span>{lang === "ar" ? "تم الحفظ" : "Saved"}</span>
                              </span>
                            ) : hasContract ? (
                              <button
                                type="button"
                                onClick={() => setEditingCandidate({ ...c })}
                                className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-[#207281]/10 hover:text-[#207281] transition-colors cursor-pointer shadow-2xs"
                                title={lang === "ar" ? "تعديل في نافذة شاملة" : "Edit candidate details"}
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </div>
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
        <div className="fixed inset-0 z-[9999] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4" dir={isRtl ? "rtl" : "ltr"}>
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
              {/* Medical Status & Training Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    {t.modal.medicalLabel}
                  </label>
                  <select
                    value={editingCandidate.medicalStatus}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        medicalStatus: e.target.value as AgencyCandidateItem["medicalStatus"],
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

                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    {lang === "ar" ? "التدريب والتأهيل:" : "Training Status:"}
                  </label>
                  <select
                    value={editingCandidate.trainingStatusName || editingCandidate.trainingStatus || ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        trainingStatusName: e.target.value,
                        trainingStatus: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs cursor-pointer focus:outline-hidden focus:border-emerald-600"
                  >
                    {trainingStatusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Wekala & Visa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    {t.modal.wekalaLabel}
                  </label>
                  {editingCandidate.wekalaStatus === "wekala_done" ? (
                    <div className="px-3.5 py-2.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-800 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <span>{lang === "ar" ? "تمت الوكالة والتفويض ✓" : "Wekala Done ✓"}</span>
                      </span>
                    </div>
                  ) : editingCandidate.wekalaStatus === "need_wekala" ? (
                    <div className="px-3.5 py-2.5 bg-amber-50 border border-amber-300 rounded-xl text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                      <span>{lang === "ar" ? "تم طلب وكالة ⏳ (بانتظار كفاءة)" : "Requested ⏳ (Pending Admin)"}</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCandidate({
                          ...editingCandidate,
                          wekalaStatus: "need_wekala",
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-[#207281] hover:bg-[#185b67] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{lang === "ar" ? "طلب وكالة إلكترونية" : "Request Wekala"}</span>
                    </button>
                  )}
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    {t.modal.wekalaNumLabel}
                  </label>
                  <input
                    type="text"
                    value={editingCandidate.wekalaNumber || ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        wekalaNumber: e.target.value,
                      })
                    }
                    placeholder={t.modal.wekalaNumPlaceholder || "WK-2026-XXXX"}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-hidden focus:border-[#207281]"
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
                      visaStatus: e.target.value as AgencyCandidateItem["visaStatus"],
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
                    {(airportOptions && airportOptions.length > 0 ? airportOptions : defaultAirportOptions).map((a: StatusItemConfig) => (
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
