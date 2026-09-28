"use client";

import React, { useState, useTransition, useMemo } from "react";
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  LayoutGrid,
  Table2,
  Columns3,
} from "lucide-react";
import {
  RecruitmentContractItem,
  OperationsStats,
  updateContractStatusAction,
  deleteContractAction,
  getContractsAction,
} from "@/lib/actions/operations";
import { FilterOption } from "./custom-dropdowns";
import {
  getContractDuration,
  exportOperationsToCsv,
} from "./operations-utils";
import { OperationsBanner } from "./operations-banner";
import { OperationsStatsCards } from "./operations-stats-cards";
import { OperationsFiltersBar, OperationsTabType } from "./operations-filters-bar";
import { OperationsTableView } from "./table-view";
import { OperationsCardsView } from "./cards-view";
import { OperationsSplitView } from "./split-view";
import { EditContractModal } from "./edit-contract-modal";
import { DeleteContractModal } from "./delete-contract-modal";

interface OperationsViewProps {
  initialContracts: RecruitmentContractItem[];
  initialStats: OperationsStats;
  currentUserId: string;
  currentUserRole: string;
  currentUserName: string;
}

export function OperationsView({
  initialContracts,
  initialStats,
  currentUserRole,
}: OperationsViewProps) {
  const [contracts, setContracts] =
    useState<RecruitmentContractItem[]>(initialContracts);
  const [stats, setStats] = useState<OperationsStats>(initialStats);
  const [activeTab, setActiveTab] = useState<OperationsTabType>("all");
  const [viewMode, setViewMode] = useState<"table" | "cards" | "split">("cards");
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(
    initialContracts[0]?.id || null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  // Filters & Sorting state
  const [selectedAgency, setSelectedAgency] = useState<string>("all");
  const [selectedNationality, setSelectedNationality] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "date_desc" | "date_asc" | "agency" | "nationality" | "musaned_urgency" | "client_name"
  >("date_desc");

  // Modal selection states
  const [selectedContract, setSelectedContract] =
    useState<RecruitmentContractItem | null>(null);
  const [contractToDelete, setContractToDelete] =
    useState<RecruitmentContractItem | null>(null);

  // Feedback notifications & inline saving state
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [inlineSavingId, setInlineSavingId] = useState<string | null>(null);

  // Extract unique foreign agencies with contract count
  const availableAgencies = useMemo(() => {
    const map = new Map<string, { id: string; name: string; country: string; count: number }>();
    contracts.forEach((c) => {
      const name = c.agency?.nameAr || c.agency?.nameEn || "وكالة غير محددة";
      const existing = map.get(name);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(name, {
          id: c.agency?.id || name,
          name,
          country: c.agency?.country || c.worker?.nationalityAr || "",
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [contracts]);

  // Extract unique worker nationalities with flags and count
  const availableNationalities = useMemo(() => {
    const map = new Map<string, { name: string; flag: string; count: number }>();
    contracts.forEach((c) => {
      const name = c.worker?.nationalityAr || c.worker?.nationality || "أخرى";
      const flag =
        c.agency?.countryCode ||
        (c.agency?.country && c.agency.country.match(/[\uD83C|\uD83D|\uD83E][\uDC00-\uDFFF]/)?.[0]) ||
        "🌍";
      const existing = map.get(name);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(name, { name, flag, count: 1 });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [contracts]);

  // Formatted dropdown filter options
  const agencyFilterOptions: FilterOption[] = useMemo(
    () => [
      {
        value: "all",
        label: "كافة المكاتب والوكالات",
        count: contracts.length,
      },
      ...availableAgencies.map((agency) => ({
        value: agency.name,
        label: agency.name,
        count: agency.count,
      })),
    ],
    [availableAgencies, contracts.length]
  );

  const nationalityFilterOptions: FilterOption[] = useMemo(
    () => [
      {
        value: "all",
        label: "كافة الجنسيات والدول",
        count: contracts.length,
      },
      ...availableNationalities.map((nat) => ({
        value: nat.name,
        label: nat.name,
        flag: nat.flag,
        count: nat.count,
      })),
    ],
    [availableNationalities, contracts.length]
  );

  const sortFilterOptions: FilterOption[] = useMemo(
    () => [
      { value: "date_desc", label: "⏱️ الأحدث تعاقداً (افتراضي)" },
      { value: "date_asc", label: "⏱️ الأقدم تعاقداً" },
      { value: "agency", label: "🏢 فرز باسم المكتب الخارجي (أ - ي)" },
      { value: "nationality", label: "🌍 فرز حسب الجنسية (أ - ي)" },
      { value: "musaned_urgency", label: "⚠️ مهلة مساند 90 يوم (الأكثر إلحاحاً)" },
      { value: "client_name", label: "👤 فرز باسم العميل (أ - ي)" },
    ],
    []
  );

  // Filtered & Sorted contracts based on Agency, Nationality, and Sort order
  const displayedContracts = useMemo(() => {
    let list = [...contracts];

    // Filter by Agency
    if (selectedAgency !== "all") {
      list = list.filter(
        (c) => (c.agency?.nameAr || c.agency?.nameEn || "وكالة غير محددة") === selectedAgency
      );
    }

    // Filter by Nationality
    if (selectedNationality !== "all") {
      list = list.filter(
        (c) => (c.worker?.nationalityAr || c.worker?.nationality || "أخرى") === selectedNationality
      );
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === "agency") {
        const nameA = a.agency?.nameAr || a.agency?.nameEn || "";
        const nameB = b.agency?.nameAr || b.agency?.nameEn || "";
        return nameA.localeCompare(nameB, "ar");
      }
      if (sortBy === "nationality") {
        const natA = a.worker?.nationalityAr || a.worker?.nationality || "";
        const natB = b.worker?.nationalityAr || b.worker?.nationality || "";
        return natA.localeCompare(natB, "ar");
      }
      if (sortBy === "musaned_urgency") {
        const durA = getContractDuration(a.contractDate).remaining;
        const durB = getContractDuration(b.contractDate).remaining;
        return durA - durB;
      }
      if (sortBy === "client_name") {
        return (a.client.fullName || "").localeCompare(b.client.fullName || "", "ar");
      }
      if (sortBy === "date_asc") {
        return new Date(a.contractDate).getTime() - new Date(b.contractDate).getTime();
      }
      return new Date(b.contractDate).getTime() - new Date(a.contractDate).getTime();
    });

    return list;
  }, [contracts, selectedAgency, selectedNationality, sortBy]);

  // Refresh data from server
  const refreshData = () => {
    startTransition(async () => {
      const res = await getContractsAction({ tab: activeTab, searchQuery });
      setContracts(res.contracts);
      setStats(res.stats);
    });
  };

  const handleTabChange = (tab: OperationsTabType) => {
    setActiveTab(tab);
    startTransition(async () => {
      const res = await getContractsAction({ tab, searchQuery });
      setContracts(res.contracts);
      setStats(res.stats);
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refreshData();
  };

  // Quick inline update directly from cell / card
  const handleInlineUpdate = async (
    contractId: string,
    partial: Parameters<typeof updateContractStatusAction>[1]
  ) => {
    // Optimistic UI state update
    setContracts((prev) =>
      prev.map((item) =>
        item.id === contractId ? { ...item, ...partial } : item
      )
    );
    setInlineSavingId(contractId);

    try {
      const res = await updateContractStatusAction(contractId, partial);
      if (res.success) {
        setFeedback({
          type: "success",
          text: "تم حفظ التعديل المباشر فورياً بنجاح ✓",
        });
        const refreshed = await getContractsAction({
          tab: activeTab,
          searchQuery,
        });
        setStats(refreshed.stats);
      } else {
        setFeedback({ type: "error", text: res.error || "فشل حفظ التعديل" });
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "حدث خطأ أثناء الحفظ",
      });
    } finally {
      setTimeout(() => setInlineSavingId(null), 1200);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  // Submit Detailed Update from Modal
  const handleSaveModalUpdate = (
    contractId: string,
    data: Parameters<typeof updateContractStatusAction>[1]
  ) => {
    startTransition(async () => {
      const res = await updateContractStatusAction(contractId, data);
      if (res.success) {
        setFeedback({
          type: "success",
          text: "تم تحديث بيانات العقد ومسار المعاملة بنجاح",
        });
        setSelectedContract(null);
        refreshData();
      } else {
        setFeedback({ type: "error", text: res.error || "فشل التحديث" });
      }
      setTimeout(() => setFeedback(null), 5000);
    });
  };

  // Delete Contract
  const handleDeleteContract = () => {
    if (!contractToDelete) return;

    startTransition(async () => {
      const res = await deleteContractAction(contractToDelete.id);
      if (res.success) {
        setFeedback({
          type: "success",
          text: "تم حذف العقد وتحرير العاملة بنجاح",
        });
        setContractToDelete(null);
        refreshData();
      } else {
        setFeedback({ type: "error", text: res.error || "فشل حذف العقد" });
      }
      setTimeout(() => setFeedback(null), 5000);
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-bold shadow-lg transition-all animate-in fade-in slide-in-from-top-2 border ${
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

      {/* 1. Executive Banner */}
      <OperationsBanner
        onRefresh={refreshData}
        onExportCsv={() => exportOperationsToCsv(contracts)}
        isPending={isPending}
      />

      {/* 2. Interactive KPI Stats */}
      <OperationsStatsCards stats={stats} />

      {/* 3. Filter Tabs & Search Bar */}
      <OperationsFiltersBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        stats={stats}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchSubmit={handleSearch}
        selectedAgency={selectedAgency}
        onAgencyChange={setSelectedAgency}
        agencyOptions={agencyFilterOptions}
        selectedNationality={selectedNationality}
        onNationalityChange={setSelectedNationality}
        nationalityOptions={nationalityFilterOptions}
        sortBy={sortBy}
        onSortByChange={(val) => setSortBy(val as any)}
        sortOptions={sortFilterOptions}
        onResetFilters={() => {
          setSelectedAgency("all");
          setSelectedNationality("all");
          setSortBy("date_desc");
        }}
        displayedCount={displayedContracts.length}
        totalCount={contracts.length}
      />

      {/* 4. Operations Workspace (Table / Cards / Split) */}
      <div className="bg-white border border-slate-200/80 rounded-3xl shadow-2xs overflow-hidden">
        {/* Workspace Header & View Mode Switcher */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">
                سجل عمليات وعقود مساند الموحد
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                إدارة العمليات الشاملة
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              متابعة وإدارة العمليات مع إمكانية التعديل المباشر داخل الصفحة دون الحاجة لفتح نوافذ منبثقة
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Mode Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-white text-[#207281] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="عرض بطاقات المعاملات المتكاملة والمريحة بصرياً"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#207281]" />
                <span>بطاقات المعاملات</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-[#207281] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="جدول تنفيذي عصري مدمج يجمع الأعمدة بذكاء بدون سكرول أفقي"
              >
                <Table2 className="w-3.5 h-3.5 text-[#207281]" />
                <span>جدول عصري مدمج</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "split"
                    ? "bg-white text-[#207281] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="لوحة تحكم تفاعلية ثنائية: قائمة المعاملات وتفاصيل المعاملة كاملة للتعديل"
              >
                <Columns3 className="w-3.5 h-3.5 text-[#207281]" />
                <span>لوحة تفاعلية ثنائية</span>
              </button>
            </div>

            <span className="text-xs font-bold text-slate-500 font-mono bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
              {displayedContracts.length} معاملة
            </span>
          </div>
        </div>

        {/* Dynamic Views */}
        {displayedContracts.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300" />
            <div className="text-sm font-bold text-slate-700">
              {contracts.length === 0
                ? "لا توجد عقود مطابقة في هذا القسم"
                : "لا توجد معاملات مطابقة لخيارات الفرز المحددة"}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {contracts.length === 0
                ? "جرب تغيير فلتر التبويب أو إزالة كلمات البحث."
                : "جرب تغيير المكتب المختار أو الجنسية أو الضغط على زر إعادة ضبط الفرز."}
            </p>
            {contracts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedAgency("all");
                  setSelectedNationality("all");
                  setSortBy("date_desc");
                }}
                className="mt-3 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                إعادة ضبط خيارات الفرز
              </button>
            )}
          </div>
        ) : viewMode === "table" ? (
          <OperationsTableView
            contracts={displayedContracts}
            inlineSavingId={inlineSavingId}
            onInlineUpdate={handleInlineUpdate}
            onOpenEdit={setSelectedContract}
            onDeleteContract={setContractToDelete}
            currentUserRole={currentUserRole}
          />
        ) : viewMode === "cards" ? (
          <OperationsCardsView
            contracts={displayedContracts}
            inlineSavingId={inlineSavingId}
            onInlineUpdate={handleInlineUpdate}
            onOpenEdit={setSelectedContract}
            onDeleteContract={setContractToDelete}
            currentUserRole={currentUserRole}
          />
        ) : (
          <OperationsSplitView
            contracts={displayedContracts}
            selectedDetailId={selectedDetailId}
            onSelectDetailId={setSelectedDetailId}
            inlineSavingId={inlineSavingId}
            onInlineUpdate={handleInlineUpdate}
            onOpenEdit={setSelectedContract}
            onDeleteContract={setContractToDelete}
            currentUserRole={currentUserRole}
          />
        )}
      </div>

      {/* 5. Update Contract Status & Logistics Modal */}
      <EditContractModal
        contract={selectedContract}
        isOpen={Boolean(selectedContract)}
        onClose={() => setSelectedContract(null)}
        onSave={handleSaveModalUpdate}
        isPending={isPending}
      />

      {/* 6. Delete Contract Confirmation Modal */}
      <DeleteContractModal
        contract={contractToDelete}
        isOpen={Boolean(contractToDelete)}
        onClose={() => setContractToDelete(null)}
        onConfirmDelete={handleDeleteContract}
        isPending={isPending}
      />
    </div>
  );
}
