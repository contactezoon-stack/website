"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Users2,
  Search,
  PlusCircle,
  FileText,
  ExternalLink,
  LayoutGrid,
  Table2,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Eye
} from "lucide-react";
import { AgencyCandidateItem, AgencyPortalStats } from "@/lib/actions/agency";
import { useTranslation } from "@/i18n/context";
import { isUnoptimizedImageSrc } from "@/lib/utils/image";

interface AgencyWorkersViewProps {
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
}

export function AgencyWorkersView({
  initialCandidates,
  agencyInfo,
  initialStats,
  currentUserRole,
}: AgencyWorkersViewProps) {
  const { locale } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [candidates] = useState<AgencyCandidateItem[]>(initialCandidates);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const filteredCandidates = candidates.filter((c) => {
    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      c.candidateName.toLowerCase().includes(q) ||
      (c.candidateNameAr && c.candidateNameAr.includes(q)) ||
      c.passportNumber.toLowerCase().includes(q) ||
      c.candidateCode.toLowerCase().includes(q) ||
      (c.profession && c.profession.toLowerCase().includes(q));

    if (!matchSearch) return false;

    if (statusFilter === "available") {
      return c.workerStatus === "published" || c.workerStatus === "available";
    }
    if (statusFilter === "reserved") {
      return c.workerStatus === "reserved";
    }
    if (statusFilter === "contracted") {
      return c.workerStatus === "contracted";
    }
    if (statusFilter === "pending") {
      return c.workerStatus === "pending_admin_review";
    }

    return true;
  });

  const getStatusBadge = (status: string) => {
    if (status === "published" || status === "available") {
      return {
        label: isAr ? "متاحة للحجز" : "Available",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    }
    if (status === "reserved") {
      return {
        label: isAr ? "محجوزة لعميل" : "Reserved",
        className: "bg-amber-50 text-amber-700 border-amber-200",
      };
    }
    if (status === "contracted") {
      return {
        label: isAr ? "تم التعاقد" : "Contracted",
        className: "bg-blue-50 text-blue-700 border-blue-200",
      };
    }
    return {
      label: isAr ? "بانتظار مراجعة الإدارة" : "Pending Review",
      className: "bg-slate-100 text-slate-700 border-slate-200",
    };
  };

  return (
    <div className={`space-y-6 ${isAr ? "text-right" : "text-left"}`} dir={isAr ? "rtl" : "ltr"}>
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-700 mb-1.5">
            <Users2 className="w-4 h-4" />
            <span>{isAr ? "دليل الكوادر المرفوعة" : "Agency Candidates Directory"}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isAr ? "السير الذاتية الخاصة بالمكتب" : "Agency Uploaded CVs"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            {isAr
              ? `إدارة كافة الكوادر والسير الذاتية المسجلة تحت مكتب ${agencyInfo.nameAr}: تتبع الحالات، الأسماء، وأرقام الجوازات.`
              : `All worker CVs registered under ${agencyInfo.nameEn || agencyInfo.nameAr}: review status, codes, and passports.`}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/admin/agency"
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            {isAr ? "لوحة الإحصائيات" : "Dashboard"}
          </Link>
          <Link
            href="/admin/workers/new"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-2 shadow-xs transition-colors cursor-pointer hover:scale-105"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? "رفع سيرة ذاتية جديدة" : "Add Candidate"}</span>
          </Link>
        </div>
      </div>

      {/* Status Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer ${
            statusFilter === "all"
              ? "bg-[#207281] text-white border-[#207281] shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-[#207281]/40"
          }`}
        >
          <div className="text-[11px] font-bold opacity-80 mb-0.5">{isAr ? "كافة السير" : "All CVs"}</div>
          <div className="text-2xl font-black font-mono">{candidates.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("available")}
          className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer ${
            statusFilter === "available"
              ? "bg-emerald-700 text-white border-emerald-700 shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-emerald-300"
          }`}
        >
          <div className="text-[11px] font-bold opacity-80 mb-0.5">{isAr ? "متاحة للحجز" : "Available"}</div>
          <div className="text-2xl font-black font-mono">{initialStats.availableWorkers || 0}</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("reserved")}
          className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer ${
            statusFilter === "reserved"
              ? "bg-amber-600 text-white border-amber-600 shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-amber-300"
          }`}
        >
          <div className="text-[11px] font-bold opacity-80 mb-0.5">{isAr ? "محجوزة لعميل" : "Reserved"}</div>
          <div className="text-2xl font-black font-mono">{initialStats.reservedWorkers || 0}</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("contracted")}
          className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer ${
            statusFilter === "contracted"
              ? "bg-blue-700 text-white border-blue-700 shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-blue-300"
          }`}
        >
          <div className="text-[11px] font-bold opacity-80 mb-0.5">{isAr ? "تم التعاقد" : "Contracted"}</div>
          <div className="text-2xl font-black font-mono">{initialStats.contractedWorkers || 0}</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("pending")}
          className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer ${
            statusFilter === "pending"
              ? "bg-slate-800 text-white border-slate-800 shadow-md"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-400"
          }`}
        >
          <div className="text-[11px] font-bold opacity-80 mb-0.5">{isAr ? "بانتظار الاعتماد" : "Pending Review"}</div>
          <div className="text-2xl font-black font-mono">{initialStats.pendingReview || 0}</div>
        </button>
      </div>

      {/* Search & Layout Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-3 w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 ms-1 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isAr ? "بحث بالاسم، كود المرشحة، رقم الجواز، أو المهنة..." : "Search candidate name, code, passport, profession..."}
            className="w-full bg-transparent text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:outline-hidden"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} className="text-slate-400 hover:text-slate-600 text-xs font-bold">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "grid" ? "bg-white text-[#207281] shadow-2xs" : "text-slate-500 hover:text-slate-900"
              }`}
              title={isAr ? "عرض بطاقات" : "Grid view"}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "table" ? "bg-white text-[#207281] shadow-2xs" : "text-slate-500 hover:text-slate-900"
              }`}
              title={isAr ? "عرض جدول" : "Table view"}
            >
              <Table2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Candidates List / Grid */}
      {filteredCandidates.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
          <Users2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700">
            {isAr ? "لا توجد سير ذاتية مطابقة لخيارات البحث" : "No matching candidates found"}
          </p>
          <Link
            href="/admin/workers/new"
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? "رفع سيرة ذاتية جديدة" : "Add New Candidate"}</span>
          </Link>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredCandidates.map((c) => {
            const badge = getStatusBadge(c.workerStatus);
            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-md hover:border-[#207281]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-4/3 w-full rounded-xl overflow-hidden bg-slate-100 mb-3 border border-slate-100">
                    {c.photoUrl ? (
                      <Image src={c.photoUrl} alt={c.candidateName} fill unoptimized={isUnoptimizedImageSrc(c.photoUrl)} className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-black text-slate-400 text-lg">
                        {c.candidateName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="absolute top-2 start-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border backdrop-blur-xs ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-slate-900 truncate">
                      {isAr ? c.candidateNameAr || c.candidateName : c.candidateName}
                    </h3>
                    <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between">
                      <span>{c.candidateCode}</span>
                      <span>جواز: {c.passportNumber}</span>
                    </div>
                    <div className="text-xs font-bold text-[#207281]">
                      {c.profession}
                    </div>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center gap-2">
                  {c.cvPdfUrl ? (
                    <a
                      href={c.cvPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold text-center flex items-center justify-center gap-1 border border-slate-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isAr ? "معاينة CV" : "View CV"}</span>
                    </a>
                  ) : (
                    <Link
                      href={`/workers/${c.candidateCode}`}
                      target="_blank"
                      className="flex-1 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold text-center flex items-center justify-center gap-1 border border-slate-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isAr ? "معاينة الملف" : "Profile"}</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-black text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4 text-start">{isAr ? "المرشحة" : "Candidate"}</th>
                  <th className="py-3.5 px-4 text-start">{isAr ? "الكود ورقم الجواز" : "Code & Passport"}</th>
                  <th className="py-3.5 px-4 text-start">{isAr ? "المهنة" : "Profession"}</th>
                  <th className="py-3.5 px-4 text-start">{isAr ? "حالة السيرة" : "Status"}</th>
                  <th className="py-3.5 px-4 text-center">{isAr ? "الإجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((c) => {
                  const badge = getStatusBadge(c.workerStatus);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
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
                          <div>
                            <div className="font-extrabold text-slate-900">
                              {isAr ? c.candidateNameAr || c.candidateName : c.candidateName}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {c.candidateName}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-800">{c.candidateCode}</div>
                        <div className="text-[10px] text-slate-500 font-mono">جواز: {c.passportNumber}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800">{c.profession}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${badge.className}`}>
                          {badge.label}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <Link
                          href={`/workers/${c.candidateCode}`}
                          target="_blank"
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#207281] hover:text-white text-slate-700 text-xs font-bold transition-all inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isAr ? "معاينة الملف" : "View"}</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
