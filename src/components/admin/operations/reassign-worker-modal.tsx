"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  Search,
  RefreshCw,
  AlertCircle,
  UserCheck,
  Check,
  Building2,
  FileText,
  Filter,
  Trash2,
  AlertTriangle,
  UserMinus,
  ShieldAlert,
  Loader2,
  ArrowRightLeft,
} from "lucide-react";
import Image from "next/image";
import {
  RecruitmentContractItem,
  AvailableWorkerItem,
  getAvailableWorkersForContractAction,
  reassignContractWorkerAction,
  removeContractWorkerAction,
} from "@/lib/actions/operations";
import { confirmAlert, showAlert } from "@/components/ui/sweet-alert";

interface ReassignWorkerModalProps {
  isOpen: boolean;
  contract: RecruitmentContractItem | null;
  preloadedWorkers?: AvailableWorkerItem[];
  onClose: () => void;
  onSuccess: (customMessage?: string) => void;
}

export function ReassignWorkerModal({
  isOpen,
  contract,
  preloadedWorkers,
  onClose,
  onSuccess,
}: ReassignWorkerModalProps) {
  const [activeTab, setActiveTab] = useState<"replace" | "delete">("replace");
  const [workers, setWorkers] = useState<AvailableWorkerItem[]>(preloadedWorkers || []);
  const [isLoadingWorkers, setIsLoadingWorkers] = useState(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNationality, setSelectedNationality] = useState("all");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load available workers on modal open (instant if preloaded)
  useEffect(() => {
    if (isOpen && contract) {
      setActiveTab("replace");
      setSelectedWorkerId(null);
      setReason("");
      setSearchQuery("");
      setSelectedNationality("all");
      setError(null);

      if (preloadedWorkers && preloadedWorkers.length > 0) {
        setWorkers(preloadedWorkers);
        setIsLoadingWorkers(false);
      } else {
        setIsLoadingWorkers(true);
      }

      // Quick background fetch to ensure fresh list
      getAvailableWorkersForContractAction()
        .then((res) => {
          if (res.success) {
            setWorkers(res.workers);
          } else if (!preloadedWorkers || preloadedWorkers.length === 0) {
            setError(res.error || "فشل جلب قائمة العاملات المتاحة");
          }
        })
        .catch((err) => {
          if (!preloadedWorkers || preloadedWorkers.length === 0) {
            setError(err?.message || "حدث خطأ أثناء تحميل السير المتاحة");
          }
        })
        .finally(() => {
          setIsLoadingWorkers(false);
        });
    }
  }, [isOpen, contract, preloadedWorkers]);

  // Extract nationalities for filter
  const nationalities = useMemo(() => {
    const set = new Set<string>();
    workers.forEach((w) => {
      const nat = w.nationalityAr || w.nationality;
      if (nat) set.add(nat);
    });
    return Array.from(set);
  }, [workers]);

  // Filter available workers
  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      // Exclude the current contract worker from selection
      if (contract && w.id === contract.worker.id) return false;

      // Filter by nationality
      if (selectedNationality !== "all") {
        const nat = w.nationalityAr || w.nationality;
        if (nat !== selectedNationality) return false;
      }

      // Filter by search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNameEn = w.fullNameEn?.toLowerCase().includes(q);
        const matchNameAr = w.fullNameAr?.toLowerCase().includes(q);
        const matchPassport = w.passportNumber?.toLowerCase().includes(q);
        const matchCode = w.referenceCode?.toLowerCase().includes(q);
        const matchAgency = w.agencyName?.toLowerCase().includes(q);
        if (!matchNameEn && !matchNameAr && !matchPassport && !matchCode && !matchAgency) {
          return false;
        }
      }

      return true;
    });
  }, [workers, contract, selectedNationality, searchQuery]);

  if (!isOpen || !contract) return null;

  // Handler: Confirm replacing with another worker
  const handleConfirmReplace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkerId) {
      setError("يرجى اختيار العاملة البديلة من القائمة");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await reassignContractWorkerAction(
        contract.id,
        selectedWorkerId,
        reason.trim() || undefined
      );

      if (res.success) {
        onSuccess("تم استبدال وتعيين العاملة الجديدة للعقد بنجاح ✓");
        onClose();
      } else {
        setError(res.error || "فشل تغيير العاملة");
      }
    } catch (err: any) {
      setError(err?.message || "حدث خطأ أثناء استبدال العاملة");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler 1: Release worker and delete contract from operations
  const handleReleaseWorker = async () => {
    const workerName = contract.worker.fullNameEn || contract.worker.fullNameAr || "العاملة";
    const confirmed = await confirmAlert({
      title: "تحرير العاملة وإلغاء المعاملة",
      text: `هل أنت متأكد من حذف العقد #${contract.serialNumber} وإلغاء ارتباط العاملة (${workerName}) لتعود متاحة للعرض والطلب في الموقع؟`,
      icon: "warning",
      confirmText: "نعم، تحرير العاملة وإلغاء المعاملة",
      cancelText: "تراجع",
      confirmVariant: "amber",
    });

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      setError(null);
      const res = await removeContractWorkerAction(contract.id, {
        deleteWorkerPermanently: false,
      });

      if (res.success) {
        await showAlert({
          title: "تم تحرير العاملة بنجاح ✓",
          text: `تم إلغاء العقد وتحرير العاملة (${workerName}) لتصبح متاحة للحجز مرة أخرى في الموقع.`,
          icon: "success",
          confirmText: "حسناً",
          confirmVariant: "emerald",
        });
        onSuccess("تم حذف المعاملة وتحرير العاملة لتصبح متاحة للحجز بنجاح ✓");
        onClose();
      } else {
        setError(res.error || "فشل تحرير العاملة");
      }
    } catch (err: any) {
      setError(err?.message || "حدث خطأ غير متوقع");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handler 2: Permanently delete worker CV and contract
  const handleDeletePermanently = async () => {
    const workerName = contract.worker.fullNameEn || contract.worker.fullNameAr || "العاملة";
    const confirmed = await confirmAlert({
      title: "حذف السيرة الذاتية نهائياً ⚠️",
      text: `تحذير: سيتم حذف السيرة الذاتية للعاملة (${workerName}) وحذف المعاملة المرتبطة بها نهائياً من قاعدة البيانات. لن تتمكن من استرجاع بياناتها. هل ترغب في المتابعة؟`,
      icon: "danger",
      confirmText: "نعم، حذف نهائي من النظام",
      cancelText: "تراجع",
      confirmVariant: "danger",
    });

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      setError(null);
      const res = await removeContractWorkerAction(contract.id, {
        deleteWorkerPermanently: true,
      });

      if (res.success) {
        await showAlert({
          title: "تم الحذف النهائي بنجاح",
          text: `تم حذف السيرة الذاتية للعاملة (${workerName}) والمعاملة نهائياً من النظام.`,
          icon: "success",
          confirmText: "حسناً",
          confirmVariant: "emerald",
        });
        onSuccess("تم حذف السيرة الذاتية والمعاملة نهائياً من النظام ✓");
        onClose();
      } else {
        setError(res.error || "فشل حذف العاملة");
      }
    } catch (err: any) {
      setError(err?.message || "حدث خطأ غير متوقع");
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedWorker = workers.find((w) => w.id === selectedWorkerId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">
                تغيير واستبدال العاملة بالعقد #{contract.serialNumber}
              </h3>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                العميل: <strong>{contract.client.fullName}</strong> • تأشيرة:{" "}
                <span className="font-mono font-bold text-slate-700">
                  {contract.visaNumber}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs (تغيير العاملة / حذف العاملة) */}
        <div className="flex items-center border-b border-slate-200 bg-slate-50/80 px-6 pt-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("replace")}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
              activeTab === "replace"
                ? "bg-white text-slate-900 border-[#207281] shadow-2xs"
                : "text-slate-500 hover:text-slate-800 border-transparent"
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-[#207281]" />
            <span>تغيير واستبدال بعاملة أخرى</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("delete")}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
              activeTab === "delete"
                ? "bg-white text-rose-700 border-rose-600 shadow-2xs"
                : "text-slate-500 hover:text-rose-600 border-transparent"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>حذف أو تحرير العاملة من العقد</span>
          </button>
        </div>

        {/* Modal Body */}
        {activeTab === "replace" ? (
          <form onSubmit={handleConfirmReplace} className="p-6 space-y-4 overflow-y-auto flex-1">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-bold">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Current Worker Summary */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-12 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
                  <Image
                    src={contract.worker.personalPhotoUrl}
                    alt={contract.worker.fullNameEn}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block mb-0.5">
                    العاملة الحالية المرتبطة بالعقد:
                  </span>
                  <div className="font-black text-slate-900 text-xs">
                    {contract.worker.fullNameEn}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono font-bold mt-0.5">
                    جواز: {contract.worker.passportNumber}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-bold px-2.5 py-1 bg-amber-100 text-amber-900 rounded-lg">
                  سيتم تحريرها لمتاح
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("delete")}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 underline cursor-pointer"
                >
                  أو حذفها
                </button>
              </div>
            </div>

            {/* Search & Filters for Available Workers */}
            <div className="space-y-2">
              <label className="font-bold text-slate-700 text-xs block">
                اختر العاملة البديلة الجديدة:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="بحث باسم العاملة، رقم الجواز، الكود..."
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-[#207281] focus:bg-white"
                  />
                </div>
                <select
                  value={selectedNationality}
                  onChange={(e) => setSelectedNationality(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-hidden focus:border-[#207281] cursor-pointer"
                >
                  <option value="all">كافة الجنسيات</option>
                  {nationalities.map((nat) => (
                    <option key={nat} value={nat}>
                      {nat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* List of Available Workers */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-100 bg-slate-50/50">
              {isLoadingWorkers ? (
                <div className="py-12 text-center text-slate-400 flex flex-col items-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#207281]" />
                  <span className="text-xs font-bold">جاري تحميل العاملات المتاحة...</span>
                </div>
              ) : filteredWorkers.length === 0 ? (
                <div className="py-10 text-center text-slate-400">
                  <p className="text-xs font-bold">لا توجد عاملات متاحة مطابقة للبحث</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    تأكد من وجود سير ذاتية نشطة وغير متعاقدة
                  </p>
                </div>
              ) : (
                filteredWorkers.map((w) => {
                  const isSelected = selectedWorkerId === w.id;
                  return (
                    <div
                      key={w.id}
                      onClick={() => setSelectedWorkerId(w.id)}
                      className={`p-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#207281]/10 border-r-4 border-r-[#207281]"
                          : "hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-10 h-12 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
                          <Image
                            src={w.personalPhotoUrl}
                            alt={w.fullNameEn}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-xs truncate">
                              {w.fullNameEn}
                            </span>
                            {w.status === "published" && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                متاحة للحجز
                              </span>
                            )}
                            {w.status === "reserved" && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                                محجوزة
                              </span>
                            )}
                            {w.status === "approved_ready" && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                                جاهزة
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-600 font-mono mt-0.5 flex items-center gap-2">
                            <span className="text-[#207281] font-bold">[{w.referenceCode}]</span>
                            <span>•</span>
                            <span className="font-bold">جواز: {w.passportNumber}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {w.nationalityAr || w.nationality} • {w.agencyName || "وكالة معتمدة"}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0">
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected
                              ? "bg-[#207281] border-[#207281] text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Reason for reassign */}
            <div>
              <label className="font-bold text-slate-700 text-xs block mb-1.5">
                سبب الاستبدال (اختياري، يظهر في سجل تتبع العقد):
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="مثال: طلب العميل استبدال العاملة بعاملة أخرى"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-[#207281] focus:bg-white"
              />
            </div>

            {/* Selected Worker Confirmation Banner */}
            {selectedWorker && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center justify-between font-bold">
                <span>العاملة المختارة كبديلة: {selectedWorker.fullNameEn}</span>
                <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-emerald-300">
                  {selectedWorker.passportNumber}
                </span>
              </div>
            )}

            {/* Footer Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab("delete")}
                className="text-xs font-bold text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-3 py-2 rounded-xl border border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف العاملة من العقد</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={!selectedWorkerId || isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5" />
                  )}
                  <span>{isSubmitting ? "جاري الاستبدال..." : "تأكيد استبدال العاملة 🔁"}</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Delete Worker Tab Content */
          <div className="p-6 space-y-5 overflow-y-auto flex-1">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-bold">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Target Worker Details */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="relative w-12 h-14 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200 shadow-2xs">
                  <Image
                    src={contract.worker.personalPhotoUrl}
                    alt={contract.worker.fullNameEn}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block mb-0.5">
                    العاملة المراد حذفها أو تحريرها:
                  </span>
                  <div className="font-black text-slate-900 text-sm">
                    {contract.worker.fullNameEn}
                  </div>
                  <div className="text-xs text-slate-600 font-mono font-bold mt-0.5 flex items-center gap-2">
                    <span>جواز: {contract.worker.passportNumber}</span>
                    <span>•</span>
                    <span className="text-[#207281]">عقد #{contract.serialNumber}</span>
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-rose-100 text-rose-900 rounded-xl">
                إجراء حذف
              </span>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>اختر الإجراء المناسب للعاملة:</span>
              </h4>

              {/* Option 1: Release worker and delete contract (Recommended) */}
              <div className="p-4 rounded-2xl border-2 border-amber-300 bg-amber-50/50 hover:bg-amber-50 transition space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-black text-amber-950 text-xs">
                      <UserMinus className="w-4 h-4 text-amber-600" />
                      <span>الخيار 1: تحرير العاملة وإلغاء المعاملة (موصى به)</span>
                    </div>
                    <p className="mt-1 text-xs text-amber-800 leading-relaxed">
                      سيتم حذف هذا العقد من مسار مساند، وإلغاء ارتباط العاملة{" "}
                      <strong>({contract.worker.fullNameEn})</strong> وتحويل حالتها فوراً إلى{" "}
                      <span className="underline font-bold">متاحة للحجز</span> لتتمكن من استقدامها أو حجزها لأي عميل آخر دون أي مشاكل.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleReleaseWorker}
                  disabled={isDeleting}
                  className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserMinus className="w-4 h-4" />
                  )}
                  <span>تحرير العاملة لمتاحة وإلغاء المعاملة</span>
                </button>
              </div>

              {/* Option 2: Delete Worker permanently */}
              <div className="p-4 rounded-2xl border-2 border-rose-200 bg-rose-50/40 hover:bg-rose-50 transition space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-black text-rose-950 text-xs">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>الخيار 2: حذف السيرة الذاتية للعاملة نهائياً من النظام</span>
                    </div>
                    <p className="mt-1 text-xs text-rose-800 leading-relaxed">
                      سيتم حذف المعاملة وحذف السيرة الذاتية للعاملة{" "}
                      <strong>({contract.worker.fullNameEn})</strong> نهائياً من قاعدة البيانات وملفات الموقع. هذا الإجراء نهائي ولا يمكن التراجع عنه.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDeletePermanently}
                  disabled={isDeleting}
                  className="w-full px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  <span>حذف السيرة الذاتية نهائياً من النظام ⚠️</span>
                </button>
              </div>
            </div>

            {/* Back button */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveTab("replace")}
                className="text-xs font-bold text-[#207281] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>← العودة لتبويب استبدال العاملة</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
