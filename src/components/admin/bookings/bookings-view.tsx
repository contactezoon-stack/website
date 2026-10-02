"use client";

import React, { useState, useEffect, useTransition } from "react";
import { 
  ClipboardList, 
  Search, 
  UserCheck, 
  MessageCircle, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowRight, 
  FileText, 
  Sparkles, 
  User, 
  MapPin, 
  ShieldCheck, 
  Copy, 
  Check, 
  XCircle,
  FileCheck2,
  RefreshCw,
  Send,
  Eye,
  Crown,
  ExternalLink,
  Hash,
  Building2,
  ChevronLeft,
  X,
  Trash2,
  ArrowUpRight
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { 
  BookingLeadItem, 
  BookingsStats, 
  claimBookingAction, 
  updateBookingStatusAction,
  deleteBookingAction,
  getBookingsAction 
} from "@/lib/actions/bookings";
import { checkEmployeeCooldownAction } from "@/lib/actions/settings";

interface BookingsViewProps {
  initialLeads: BookingLeadItem[];
  initialStats: BookingsStats;
  currentUserId: string;
  currentUserRole: string;
  currentUserName: string;
}

export function BookingsView({
  initialLeads,
  initialStats,
  currentUserId,
  currentUserRole,
  currentUserName,
}: BookingsViewProps) {
  const [leads, setLeads] = useState<BookingLeadItem[]>(initialLeads);
  const [stats, setStats] = useState<BookingsStats>(initialStats);
  const [activeTab, setActiveTab] = useState<"unassigned" | "my_leads" | "converted" | "cancelled">(
    initialStats.unassignedNew > 0 ? "unassigned" : "my_leads"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  // Selected lead for detail/notes modal
  const [selectedLead, setSelectedLead] = useState<BookingLeadItem | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<BookingLeadItem | null>(null);
  const [convertingLead, setConvertingLead] = useState<BookingLeadItem | null>(null);
  const [convertVisaNumber, setConvertVisaNumber] = useState("");
  const [convertMusanedNumber, setConvertMusanedNumber] = useState("");
  const [convertArrivalCity, setConvertArrivalCity] = useState("عنيزة");
  const [newInternalNote, setNewInternalNote] = useState("");
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Employee Acceptance Cooldown State
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  useEffect(() => {
    checkEmployeeCooldownAction(currentUserId).then((res) => {
      if (res.inCooldown && res.remainingSeconds > 0) {
        setCooldownSeconds(res.remainingSeconds);
      }
    });
  }, [currentUserId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (cooldownSeconds > 0) {
      interval = setInterval(() => {
        setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  // Refresh data
  const refreshData = () => {
    startTransition(async () => {
      const res = await getBookingsAction({ tab: activeTab, searchQuery });
      setLeads(res.leads);
      setStats(res.stats);
    });
  };

  const handleTabChange = (tab: "unassigned" | "my_leads" | "converted" | "cancelled") => {
    setActiveTab(tab);
    startTransition(async () => {
      const res = await getBookingsAction({ tab, searchQuery });
      setLeads(res.leads);
      setStats(res.stats);
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refreshData();
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    startTransition(async () => {
      const res = await getBookingsAction({ tab: activeTab, searchQuery: "" });
      setLeads(res.leads);
      setStats(res.stats);
    });
  };

  // Copy phone helper
  const handleCopyPhone = (phone: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  // Copy tracking code helper
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Claim Lead
  const handleClaim = (lead: BookingLeadItem) => {
    startTransition(async () => {
      const res = await claimBookingAction(lead.id);
      if (res.success) {
        checkEmployeeCooldownAction(currentUserId).then((c) => {
          if (c.remainingSeconds > 0) setCooldownSeconds(c.remainingSeconds);
        });
        setActionFeedback({
          type: "success",
          text: `🎉 تم احتساب طلب العميل (${lead.client.fullName}) لك بنجاح! انتقل إلى تبويب "طلباتي قيد المتابعة".`,
        });
        setLeads((prev) => prev.filter((l) => l.id !== lead.id));
        setStats((prev) => ({
          ...prev,
          unassignedNew: Math.max(0, prev.unassignedNew - 1),
          myLeads: prev.myLeads + 1,
        }));
      } else {
        checkEmployeeCooldownAction(currentUserId).then((c) => {
          if (c.remainingSeconds > 0) setCooldownSeconds(c.remainingSeconds);
        });
        setActionFeedback({
          type: "error",
          text: res.error || "تعذر استلام الطلب",
        });
      }
      setTimeout(() => setActionFeedback(null), 8000);
    });
  };

  // Update Status
  const handleUpdateStatus = (
    leadId: string,
    newStatus: "claimed" | "contacted" | "converted_to_contract" | "cancelled",
    contractData?: {
      visaNumber?: string;
      musanedContractNumber?: string;
      arrivalCity?: string;
      intermediaryNumber?: string;
    }
  ) => {
    startTransition(async () => {
      const res = await updateBookingStatusAction(leadId, newStatus, newInternalNote || undefined, contractData);
      if (res.success) {
        setActionFeedback({
          type: "success",
          text: newStatus === "converted_to_contract"
            ? "تم تحويل الحجز إلى عقد مساند بنجاح ونقله تلقائياً إلى مسار العمليات التشغيلية ✓"
            : "تم تحديث حالة وملاحظات الطلب بنجاح",
        });
        setNewInternalNote("");
        setSelectedLead(null);
        setConvertingLead(null);
        refreshData();
      } else {
        setActionFeedback({
          type: "error",
          text: res.error || "فشل تحديث الحالة",
        });
      }
      setTimeout(() => setActionFeedback(null), 5000);
    });
  };

  // Delete Lead
  const handleDeleteLead = () => {
    if (!leadToDelete) return;
    startTransition(async () => {
      const res = await deleteBookingAction(leadToDelete.id);
      if (res.success) {
        setActionFeedback({
          type: "success",
          text: res.message || "تم حذف الطلب بنجاح وإعادة السيرة للعرض العام.",
        });
        setLeadToDelete(null);
        setSelectedLead(null);
        refreshData();
      } else {
        setActionFeedback({
          type: "error",
          text: res.error || "فشل حذف الطلب",
        });
      }
      setTimeout(() => setActionFeedback(null), 5000);
    });
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Feedback Toast Banner */}
      {actionFeedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-bold shadow-lg transition-all animate-in fade-in slide-in-from-top-2 border ${
            actionFeedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-800"
              : "bg-red-500/10 border-red-500/30 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {actionFeedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span className="leading-relaxed">{actionFeedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="w-7 h-7 rounded-lg hover:bg-black/5 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. Header Banner (Executive CRM Layout)                         */}
      {/* ============================================================== */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0a2c3d] text-white p-6 sm:p-8 shadow-xl border border-[#207281]/30">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#207281]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-[#c59b27]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#207281]/40 border border-[#207281]/60 text-emerald-300 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>نظام التوزيع الفوري (First-to-Claim)</span>
              </span>

              <span className="text-xs text-slate-300 font-mono flex items-center gap-1">
                <span>الموظف النشط:</span>
                <span className="font-bold text-white bg-white/10 px-2 py-0.5 rounded-md">
                  {currentUserName}
                </span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              صندوق وارد طلبات وحجوزات العملاء
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 font-medium leading-relaxed max-w-2xl">
              إدارة واستلام طلبات الحجز المباشرة من كتالوج الموقع العام. استلم الطلب أولاً ليُحسب لك ويبدأ التواصل عبر واتساب وتوثيق العقد عبر مساند.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={refreshData}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs font-bold transition-all border border-white/15 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`} />
              <span>تحديث الصندوق</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. Interactive KPI Stats Cards                                  */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Unassigned Leads */}
        <div 
          onClick={() => handleTabChange("unassigned")}
          className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group ${
            activeTab === "unassigned" 
              ? "bg-rose-50/90 border-rose-300 ring-2 ring-rose-400/40 shadow-md scale-[1.01]" 
              : "bg-white border-slate-200/90 hover:border-rose-200 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black text-slate-700">طلبات جديدة غير مستلمة</span>
            <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
            </span>
          </div>
          <div className="text-3xl font-black text-rose-600 font-mono tracking-tight">
            {stats.unassignedNew}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-medium">
            <span>في الصندوق المشترك</span>
            <span className="text-rose-600 font-bold group-hover:translate-x-0.5 transition-transform">استلم الآن ←</span>
          </div>
        </div>

        {/* My In-Progress Leads */}
        <div 
          onClick={() => handleTabChange("my_leads")}
          className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group ${
            activeTab === "my_leads" 
              ? "bg-[#f0f8f9] border-[#207281] ring-2 ring-[#207281]/40 shadow-md scale-[1.01]" 
              : "bg-white border-slate-200/90 hover:border-[#207281]/40 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black text-slate-700">طلباتي قيد المتابعة</span>
            <span className="w-8 h-8 rounded-xl bg-[#207281]/10 text-[#207281] flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-[#207281] font-mono tracking-tight">
            {stats.myLeads}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-medium">
            <span>محسوبة لك قيد التواصل</span>
            <span className="text-[#207281] font-bold group-hover:translate-x-0.5 transition-transform">عرض ←</span>
          </div>
        </div>

        {/* Converted to Contract */}
        <div 
          onClick={() => handleTabChange("converted")}
          className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group ${
            activeTab === "converted" 
              ? "bg-blue-50/90 border-blue-300 ring-2 ring-blue-400/40 shadow-md scale-[1.01]" 
              : "bg-white border-slate-200/90 hover:border-blue-200 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black text-slate-700">عقود مساند المعتمدة</span>
            <span className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <FileCheck2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-blue-600 font-mono tracking-tight">
            {stats.convertedToContract}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-medium">
            <span>تم توثيقها بنجاح</span>
            <span className="text-blue-600 font-bold group-hover:translate-x-0.5 transition-transform">عرض ←</span>
          </div>
        </div>

        {/* Cancelled Leads */}
        <div 
          onClick={() => handleTabChange("cancelled")}
          className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group ${
            activeTab === "cancelled" 
              ? "bg-slate-100 border-slate-400 ring-2 ring-slate-400/40 shadow-md scale-[1.01]" 
              : "bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black text-slate-700">طلبات ملغاة</span>
            <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-slate-600 font-mono tracking-tight">
            {stats.cancelled}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-medium">
            <span>أعيدت سيرها للكتالوج</span>
            <span className="text-slate-600 font-bold group-hover:translate-x-0.5 transition-transform">سجل ←</span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 3. Toolbar: Segmented Tabs & Live Filter Search                 */}
      {/* ============================================================== */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-2.5 sm:p-3 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        
        {/* Navigation Tabs Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          
          <button
            type="button"
            onClick={() => handleTabChange("unassigned")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "unassigned"
                ? "bg-rose-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>الصندوق المشترك (طلبات جديدة)</span>
            {stats.unassignedNew > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "unassigned" ? "bg-white text-rose-600" : "bg-rose-100 text-rose-600"
              }`}>
                {stats.unassignedNew}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("my_leads")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "my_leads"
                ? "bg-[#207281] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>طلباتي قيد المتابعة</span>
            {stats.myLeads > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "my_leads" ? "bg-white text-[#207281]" : "bg-[#207281]/15 text-[#207281]"
              }`}>
                {stats.myLeads}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("converted")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "converted"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>عقود مساند المعتمدة</span>
            {stats.convertedToContract > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "converted" ? "bg-white text-blue-600" : "bg-blue-100 text-blue-600"
              }`}>
                {stats.convertedToContract}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("cancelled")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "cancelled"
                ? "bg-slate-700 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>الملغاة</span>
          </button>

        </div>

        {/* Live Search Field */}
        <form onSubmit={handleSearch} className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم العميل، الجوال، الكود..."
            className="w-full pl-9 pr-10 py-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

      </div>

      {/* ============================================================== */}
      {/* 4. CRM Leads Stream (Cards Layout)                             */}
      {/* ============================================================== */}
      {leads.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4 border border-slate-200/60">
            <ClipboardList className="w-8 h-8" />
          </div>
          <h3 className="text-base font-black text-slate-800">
            {activeTab === "unassigned" && "لا توجد طلبات جديدة غير مستلمة حالياً"}
            {activeTab === "my_leads" && "ليس لديك طلبات قيد المتابعة حالياً"}
            {activeTab === "converted" && "لا توجد عقود مساند محولة في هذا التبويب"}
            {activeTab === "cancelled" && "لا توجد طلبات ملغاة"}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
            {activeTab === "unassigned" && "عند قيام أي عميل بحجز سيرة من الموقع العام، ستظهر فوراً في هذا الصندوق مع إشعار فوري لجميع الموظفين."}
            {activeTab === "my_leads" && "قم بزيارة تبويب «الصندوق المشترك» واستلم أي طلب جديد ليبدأ التواصل مع العميل ويُحسب باسمك."}
            {activeTab === "converted" && "الطلبات التي تم اعتماد عقدها في مساند بنجاح."}
            {activeTab === "cancelled" && "الطلبات التي تم فك حجزها وإرجاعها للكتالوج."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {cooldownSeconds > 0 && activeTab === "unassigned" && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-bold flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-amber-600 animate-spin shrink-0" />
                <span>
                  فترة سكون نشطة: يرجى الانتظار حتى انتهاء مدة السكون (المتبقي: {Math.floor(cooldownSeconds / 60)}:{(cooldownSeconds % 60).toString().padStart(2, "0")}) قبل قبول طلب جديد، وفق قواعد التوزيع العادل للنظام.
                </span>
              </div>
              <span className="px-3 py-1 rounded-xl bg-amber-200/60 dark:bg-amber-900/60 font-mono text-xs font-black shrink-0">
                {Math.floor(cooldownSeconds / 60)}:{(cooldownSeconds % 60).toString().padStart(2, "0")}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {leads.map((lead) => {
            const isUnassigned = lead.status === "unassigned_new";
            const isMyLead = lead.assignedEmployee?.id === currentUserId;
            
            // Clean phone for whatsapp
            const cleanPhone = lead.client.primaryPhone.replace(/\D/g, "");
            const whatsappMsg = `السلام عليكم أ. ${lead.client.fullName}، معك ${currentUserName} من مكتب كفاءة للإستقدام بخصوص طلب حجز العاملة (${lead.worker.fullNameAr || lead.worker.fullNameEn}) بالكود [${lead.worker.referenceCode}]. نسعد بخدمتك لإتمام العقد عبر مساند.`;
            const whatsappUrl = `https://api.whatsapp.com/send?phone=966${cleanPhone.replace(/^0/, "")}&text=${encodeURIComponent(whatsappMsg)}`;

            return (
              <div
                key={lead.id}
                className={`bg-white rounded-3xl border transition-all duration-300 shadow-sm hover:shadow-lg overflow-hidden ${
                  isUnassigned 
                    ? "border-rose-200 ring-1 ring-rose-300/40" 
                    : "border-slate-200/90 hover:border-[#207281]/40"
                }`}
              >
                
                {/* ---------------- Top Bar ---------------- */}
                <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  
                  {/* Tracking Code & Status Pill */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    
                    {/* Code pill */}
                    <button
                      type="button"
                      onClick={() => handleCopyCode(lead.trackingCode)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono font-black text-[#207281] hover:bg-[#f0f8f9] transition-colors cursor-pointer group/code"
                      title="انقر لنسخ رقم الطلب"
                    >
                      <Hash className="w-3.5 h-3.5 text-slate-400 group-hover/code:text-[#207281]" />
                      <span>{lead.trackingCode}</span>
                      {copiedCode === lead.trackingCode ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-300 group-hover/code:text-slate-600" />
                      )}
                    </button>

                    {/* Status Badge */}
                    {lead.status === "unassigned_new" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-black">
                        <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                        <span>طلب جديد بانتظار الاستلام</span>
                      </span>
                    )}
                    {lead.status === "claimed" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>مستلم وقيد التواصل</span>
                      </span>
                    )}
                    {lead.status === "contacted" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>تم التواصل وتأكيد الرغبة</span>
                      </span>
                    )}
                    {lead.status === "converted_to_contract" && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-black">
                          <FileCheck2 className="w-3.5 h-3.5 text-blue-600" />
                          <span>عقد مساند معتمد</span>
                        </span>
                        <Link
                          href={`/admin/operations?searchQuery=${encodeURIComponent(lead.client.fullName)}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#207281]/10 text-[#207281] hover:bg-[#207281] hover:text-white font-bold text-[11px] transition-all"
                          title="عرض المعاملة في مسار العمليات ومساند"
                        >
                          <span>عرض بالعمليات</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      </div>
                    )}
                    {lead.status === "cancelled" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-black">
                        <XCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span>طلب ملغي</span>
                      </span>
                    )}

                    {/* Date/Time */}
                    <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(lead.createdAt).toLocaleDateString("ar-SA", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </span>
                  </div>

                  {/* Responsible Staff Badge & Quick Delete */}
                  <div className="flex items-center gap-2">
                    {isUnassigned ? (
                      <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                        متاح لجميع الموظفين (أول مستلم)
                      </span>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                        <UserCheck className="w-3.5 h-3.5 text-[#207281]" />
                        <span>المسؤول: </span>
                        <span className="font-black text-slate-900">{lead.assignedEmployee?.name || "غير محدد"}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setLeadToDelete(lead)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer border border-transparent hover:border-red-200"
                      title="حذف هذا الطلب نهائياً"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>

                {/* ---------------- Main Body ---------------- */}
                <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  
                  {/* Left: Client Profile Panel (7 Cols) */}
                  <div className="lg:col-span-7 space-y-3">
                    
                    {/* Client Name + Avatar */}
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#207281] to-[#0a2c3d] text-white flex items-center justify-center font-black text-base shadow-sm shrink-0">
                        {lead.client.fullName.slice(0, 1)}
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-slate-400">العميل مقدم الطلب</div>
                        <h3 className="text-lg font-black text-slate-900 leading-tight">
                          {lead.client.fullName}
                        </h3>
                      </div>
                    </div>

                    {/* Contact Badges Row */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      
                      {/* Phone Pill with Copy */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200/80 font-mono font-bold text-slate-800">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        <span dir="ltr">{lead.client.primaryPhone}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyPhone(lead.client.primaryPhone)}
                          className="mr-1 text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                          title="نسخ رقم الجوال"
                        >
                          {copiedPhone === lead.client.primaryPhone ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* National ID & Hijri Birth Date */}
                      {lead.client.nationalId && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200/80 font-mono font-bold text-slate-700">
                          <span className="text-slate-400 font-sans">رقم الهوية:</span>
                          <span>{lead.client.nationalId}</span>
                          {lead.client.hijriBirthDate && (
                            <span className="text-[10px] text-slate-600 font-sans mr-1 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                              {lead.client.hijriBirthDate}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Visa Number */}
                      {lead.visaNumber && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#207281]/10 border border-[#207281]/20 font-mono font-bold text-[#207281]">
                          <span className="text-[#207281]/80 font-sans text-xs">رقم التأشيرة:</span>
                          <span>{lead.visaNumber}</span>
                        </div>
                      )}

                      {/* Secondary Phone */}
                      {lead.client.secondaryPhone && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200/80 font-mono text-slate-600">
                          <span className="text-slate-400 font-sans">جوال إضافي:</span>
                          <span dir="ltr">{lead.client.secondaryPhone}</span>
                        </div>
                      )}

                      {/* City */}
                      {lead.client.city && (
                        <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200/80 font-bold text-slate-700">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{lead.client.city}</span>
                        </div>
                      )}

                    </div>

                    {/* Client Note Bubble */}
                    {lead.notes && (
                      <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/60 text-amber-900 text-xs leading-relaxed">
                        <span className="font-bold ml-1">💬 ملاحظة العميل:</span>
                        <span>{lead.notes}</span>
                      </div>
                    )}

                    {/* Internal Notes History */}
                    {lead.internalNotes && (
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 text-xs leading-relaxed font-mono">
                        <div className="font-bold text-slate-900 font-sans mb-1 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#207281]" />
                          <span>سجل المتابعة والتواصل:</span>
                        </div>
                        <div className="whitespace-pre-line text-[11px] text-slate-600">
                          {lead.internalNotes}
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Right: Reserved Worker Preview Panel (5 Cols) */}
                  <div className="lg:col-span-5 bg-slate-50/90 rounded-2xl p-4 border border-slate-200/80 flex items-center gap-3.5">
                    
                    {/* Worker Photo */}
                    <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300/80 shadow-xs">
                      <Image
                        src={lead.worker.personalPhotoUrl}
                        alt={lead.worker.fullNameAr || lead.worker.fullNameEn}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-white text-center font-bold py-0.5 truncate px-1">
                        {lead.worker.nationalityAr}
                      </div>
                    </div>

                    {/* Worker Info */}
                    <div className="text-xs space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded-md border border-slate-200 font-black text-[#207281]">
                          [{lead.worker.referenceCode}]
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">العاملة المحجوزة</span>
                      </div>

                      <h4 className="font-black text-slate-900 text-sm truncate">
                        {lead.worker.fullNameAr || lead.worker.fullNameEn}
                      </h4>

                      <div className="text-slate-500 text-[11px]">
                        {lead.worker.professionAr} • {lead.worker.nationalityAr}
                      </div>

                      <div className="text-xs font-black text-[#207281] font-mono pt-0.5">
                        {lead.worker.recruitmentPrice} ر.س <span className="font-sans text-[10px] text-slate-400 font-normal">عبر مساند</span>
                      </div>

                      <Link
                        href={`/workers/${lead.worker.id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#207281] hover:underline pt-1"
                      >
                        <span>عرض السيرة الكاملة</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                  </div>

                </div>

                {/* ---------------- Actions Footer Bar ---------------- */}
                <div className="px-5 py-3.5 bg-slate-50/60 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  
                  {isUnassigned ? (
                    /* Big Claim Action & Delete for Unassigned Lead */
                    <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                      <button
                        type="button"
                        disabled={isPending || cooldownSeconds > 0}
                        onClick={() => handleClaim(lead)}
                        className={`px-6 py-3 rounded-xl font-black text-xs flex items-center justify-center gap-2.5 shadow-md transition-all ${
                          cooldownSeconds > 0
                            ? "bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 cursor-not-allowed shadow-none"
                            : "bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white shadow-rose-600/25 active:scale-98 cursor-pointer"
                        }`}
                        title={cooldownSeconds > 0 ? "يرجى الانتظار حتى انتهاء مدة السكون" : "احجز الطلب باسمك الآن"}
                      >
                        {cooldownSeconds > 0 ? (
                          <>
                            <Clock className="w-4 h-4 animate-spin text-amber-600 dark:text-amber-400" />
                            <span>
                              انتظر إلى انتهاء مدة السكون ({Math.floor(cooldownSeconds / 60)}:{(cooldownSeconds % 60).toString().padStart(2, "0")})
                            </span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-4 h-4" />
                            <span>⚡ استلام الطلب وبدء التواصل (احجز الطلب باسمك الآن)</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setLeadToDelete(lead)}
                        className="px-4 py-3 rounded-xl bg-white hover:bg-red-50 text-red-600 hover:text-red-700 border border-slate-200 hover:border-red-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-95"
                        title="حذف هذا الطلب نهائياً"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>حذف الطلب</span>
                      </button>
                    </div>
                  ) : (
                    /* Direct Contact & Status Manager for Claimed Leads */
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      
                      {/* Direct WhatsApp Button */}
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] active:scale-95 text-white text-xs font-black flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                        title="محادثة واتساب مباشرة مع العميل"
                      >
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>محادثة واتساب فورية</span>
                      </a>

                      {/* Direct Call Button */}
                      <a
                        href={`tel:${lead.client.primaryPhone}`}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
                        title="اتصال هاتفي بالعميل"
                      >
                        <Phone className="w-3.5 h-3.5 text-slate-600" />
                        <span>اتصال هاتفي</span>
                      </a>

                      {/* Update Status / Notes Modal Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLead(lead);
                          setNewInternalNote("");
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185864] active:scale-95 text-white text-xs font-black flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer mr-auto sm:mr-0"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>تحديث الحالة والملاحظات</span>
                      </button>

                      {/* Quick Delete */}
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setLeadToDelete(lead)}
                        className="p-2.5 rounded-xl bg-white hover:bg-red-50 text-slate-400 hover:text-red-600 border border-slate-200 hover:border-red-200 transition-colors cursor-pointer"
                        title="حذف الطلب نهائياً"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  )}

                  {/* Help notice */}
                  <span className="text-[11px] text-slate-400 font-medium">
                    {isUnassigned 
                      ? "⚠️ بمجرد استلامك للطلب يختفي عن باقي الموظفين فوراً" 
                      : `آخر تحديث: ${new Date(lead.updatedAt).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}`}
                  </span>

                </div>

              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. Update Status & Notes Modal                                 */}
      {/* ============================================================== */}
      {selectedLead && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn relative overflow-hidden">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/20">
                  إدارة متابعة الطلب
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  طلب العميل: {selectedLead.client.fullName}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  رقم الطلب: {selectedLead.trackingCode} • العاملة: [{selectedLead.worker.referenceCode}]
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              
              {/* Client Notes from Booking Submission */}
              {selectedLead.notes && (
                <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200/80 text-amber-950">
                  <div className="font-bold flex items-center gap-1.5 text-xs text-amber-900 mb-1">
                    <MessageCircle className="w-3.5 h-3.5 text-amber-700" />
                    <span>ملاحظة ومتطلبات العميل عند تسجيل الطلب:</span>
                  </div>
                  <div className="text-xs leading-relaxed text-amber-900 bg-white/70 p-2.5 rounded-xl border border-amber-200/60 font-medium">
                    {selectedLead.notes}
                  </div>
                </div>
              )}

              {/* Internal Notes History */}
              {selectedLead.internalNotes && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    سجل الملاحظات والاتصالات السابقة:
                  </label>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 max-h-32 overflow-y-auto whitespace-pre-line text-slate-700 font-mono text-[11px] leading-relaxed">
                    {selectedLead.internalNotes}
                  </div>
                </div>
              )}

              {/* Add New Note */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700">
                    إضافة ملاحظة اتصال ومتابعة:
                  </label>
                  {newInternalNote.trim().length > 0 && (
                    <span className="text-[10px] text-[#207281] font-bold">جاهز للحفظ</span>
                  )}
                </div>
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={newInternalNote}
                    onChange={(e) => setNewInternalNote(e.target.value)}
                    placeholder="مثال: تم التواصل هاتفياً، العميل يجهز التأشيرة في مساند وسيقوم بالدفع غداً صباحاً..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-xs leading-relaxed"
                  />

                  {/* Quick staff note presets */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {[
                      "تم الاتصال ولم يرد",
                      "تم إرسال العقد عبر مساند",
                      "بانتظار استخراج التأشيرة",
                      "يرغب بتغيير العاملة",
                      "تم تأكيد الحجز وجاري السداد",
                    ].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setNewInternalNote((prev) => (prev.trim() ? `${prev.trim()} - ${chip}` : chip));
                        }}
                        className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-[#eaf4f6] hover:text-[#207281] text-slate-600 text-[10px] font-medium transition-colors cursor-pointer border border-slate-200"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>

                  {newInternalNote.trim().length > 0 && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleUpdateStatus(selectedLead.id, selectedLead.status as any)}
                        className="px-4 py-2 rounded-xl bg-[#207281] hover:bg-[#185864] active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>حفظ الملاحظة في السجل فقط</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Stage Buttons */}
              <div>
                <label className="font-bold text-slate-700 block mb-2">
                  تحديث مرحلة الطلب:
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  
                  {/* Contacted */}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleUpdateStatus(selectedLead.id, "contacted")}
                    className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center gap-2.5 transition-colors cursor-pointer text-start"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-black">تم التواصل مع العميل</div>
                      <div className="text-[10px] font-normal text-emerald-700 mt-0.5">تأكيد الرغبة وتجهيز العقد</div>
                    </div>
                  </button>

                  {/* Converted */}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setConvertingLead(selectedLead);
                      setConvertVisaNumber(selectedLead.visaNumber || "");
                      setConvertArrivalCity(selectedLead.client.city || "عنيزة");
                      setConvertMusanedNumber("");
                    }}
                    className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold text-xs flex items-center gap-2.5 transition-colors cursor-pointer text-start"
                  >
                    <FileCheck2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <div className="font-black">تحويل لعقد مساند</div>
                      <div className="text-[10px] font-normal text-blue-700 mt-0.5">توثيق العقد ونقله للعمليات</div>
                    </div>
                  </button>

                  {/* Keep in Progress */}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleUpdateStatus(selectedLead.id, "claimed")}
                    className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs flex items-center gap-2.5 transition-colors cursor-pointer text-start"
                  >
                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="font-black">قيد المتابعة والتفاوض</div>
                      <div className="text-[10px] font-normal text-amber-700 mt-0.5">انتظار رد العميل أو التأشيرة</div>
                    </div>
                  </button>

                  {/* Cancel */}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleUpdateStatus(selectedLead.id, "cancelled")}
                    className="p-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 font-bold text-xs flex items-center gap-2.5 transition-colors cursor-pointer text-start"
                  >
                    <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <div>
                      <div className="font-black">إلغاء وفك حجز العاملة</div>
                      <div className="text-[10px] font-normal text-red-700 mt-0.5">إعادة السيرة متاحة بالموقع</div>
                    </div>
                  </button>

                  {/* Permanent Delete Option */}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setLeadToDelete(selectedLead)}
                    className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100/90 border border-rose-200 text-rose-900 font-bold text-xs flex items-center gap-2.5 transition-colors cursor-pointer text-start col-span-1 sm:col-span-2"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <div>
                      <div className="font-black text-rose-700">حذف الطلب نهائياً من النظام</div>
                      <div className="text-[10px] font-normal text-rose-600 mt-0.5">حذف السجل بالكامل وتحرير العاملة المحجوزة للموقع العام</div>
                    </div>
                  </button>

                </div>
              </div>

            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                إغلاق النافذة
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. Delete Confirmation Modal                                   */}
      {/* ============================================================== */}
      {leadToDelete && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn relative overflow-hidden">
            
            {/* Warning Icon */}
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 border border-rose-100 shadow-2xs">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-base font-black text-slate-900">
              تأكيد حذف طلب الاستقدام
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              هل أنت متأكد من رغبتك في حذف هذا الطلب نهائياً؟ سيتم حذف السجل وإعادة العاملة المحجوزة للموقع العام.
            </p>

            {/* Booking Details Box */}
            <div className="my-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">رقم الطلب:</span>
                <span className="font-mono font-bold text-[#207281]">{leadToDelete.trackingCode}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">العميل مقدم الطلب:</span>
                <span className="font-black text-slate-800">{leadToDelete.client.fullName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">العاملة المطلوبة:</span>
                <span className="font-bold text-slate-700">
                  {leadToDelete.worker.fullNameAr || leadToDelete.worker.fullNameEn} ({leadToDelete.worker.nationalityAr})
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed mb-5">
              💡 <strong>تنبيه:</strong> سيتم فك حجز العاملة فوراً لتصبح متاحة مجدداً في الكتالوج العام ليتمكن العملاء الآخرين من طلبها.
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setLeadToDelete(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                إلغاء التراجع
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={handleDeleteLead}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-rose-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {isPending ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>نعم، حذف الطلب نهائياً</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Convert to Musaned Contract Modal */}
      {convertingLead && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-[#207281] bg-[#f0f8f9] px-2 py-0.5 rounded-md border border-[#207281]/20">
                  ربط الحجز بمسار العمليات ومساند
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  اعتماد العقد للعميل: {convertingLead.client.fullName}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  العاملة: {convertingLead.worker.fullNameAr || convertingLead.worker.fullNameEn} [{convertingLead.worker.referenceCode}]
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConvertingLead(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateStatus(convertingLead.id, "converted_to_contract", {
                  visaNumber: convertVisaNumber,
                  musanedContractNumber: convertMusanedNumber,
                  arrivalCity: convertArrivalCity,
                });
              }}
              className="py-4 space-y-3.5 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  رقم التأشيرة (10 أرقام):
                </label>
                <input
                  type="text"
                  required
                  pattern="[0-9]{10}"
                  value={convertVisaNumber}
                  onChange={(e) => setConvertVisaNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="مثال: 1094827163"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-bold text-[#207281] focus:outline-hidden focus:border-[#207281] focus:bg-white"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  رقم التأشيرة المعتمد من منصة مساند
                </span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  رقم عقد مساند (اختياري إن توفر الآن):
                </label>
                <input
                  type="text"
                  value={convertMusanedNumber}
                  onChange={(e) => setConvertMusanedNumber(e.target.value)}
                  placeholder="مثال: 1094820"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-hidden focus:border-[#207281] focus:bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  وجهة / مدينة الوصول للعميل:
                </label>
                <input
                  type="text"
                  value={convertArrivalCity}
                  onChange={(e) => setConvertArrivalCity(e.target.value)}
                  placeholder="عنيزة، بريدة، الرياض..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-hidden focus:border-[#207281] focus:bg-white"
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px] leading-relaxed">
                💡 بمجرد التأكيد، سيتم إنشاء عقد استقدام تلقائياً في شاشة العمليات <strong>(/admin/operations)</strong>، وتحديث حالة العاملة إلى "تم التعاقد"، وبدء مسار المراحل الـ 5.
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConvertingLead(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPending || convertVisaNumber.length !== 10}
                  className="px-5 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileCheck2 className="w-3.5 h-3.5" />}
                  <span>تأكيد التحويل وإنشاء العقد</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
