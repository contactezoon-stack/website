"use client";

import React, { useState, useTransition, useMemo, useEffect } from "react";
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
  updateContractClientAction,
  deleteContractAction,
  getContractsAction,
} from "@/lib/actions/operations";
import { FilterOption, StatusItemConfig } from "./custom-dropdowns";
import {
  getContractDuration,
  exportOperationsToCsv,
} from "./operations-utils";
import { OperationsBanner } from "./operations-banner";
import { OperationsStatsCards } from "./operations-stats-cards";
import { OperationsFiltersBar, OperationsTabType } from "./operations-filters-bar";
import { useTranslation } from "@/lib/i18n";
import { OperationsTableView } from "./table-view";
import { OperationsCardsView } from "./cards-view";
import { OperationsSplitView } from "./split-view";
import { EditContractModal } from "./edit-contract-modal";
import { DeleteContractModal } from "./delete-contract-modal";
import { EditWorkerModal } from "./edit-worker-modal";
import { ReassignWorkerModal } from "./reassign-worker-modal";
import { ConfirmArrivalModal } from "./confirm-arrival-modal";
import { archiveContractAction } from "@/lib/actions/operations";

import { AvailableWorkerItem, getAvailableWorkersForContractAction } from "@/lib/actions/operations";

import { getOperationsExportAction } from "@/lib/actions/operations";

interface OperationsViewProps {
  canExport: boolean;
  initialContracts: RecruitmentContractItem[];
  initialStats: OperationsStats;
  currentUserId: string;
  currentUserRole: string;
  currentUserName: string;
  airportOptions?: StatusItemConfig[];
  initialAvailableWorkers?: AvailableWorkerItem[];
  initialArchivedCount?: number;
  initialStaffEmployees?: { id: string; name: string; email: string }[];
}

export function OperationsView({
  canExport,
  initialContracts,
  initialStats,
  currentUserId,
  currentUserRole,
  currentUserName,
  airportOptions,
  initialAvailableWorkers = [],
  initialArchivedCount = 0,
  initialStaffEmployees = [],
}: OperationsViewProps) {
  const { language, direction } = useTranslation();
  const isAr = language === "ar";

  const [contracts, setContracts] =
    useState<RecruitmentContractItem[]>(initialContracts);
  const [stats, setStats] = useState<OperationsStats>(initialStats);
  const [availableWorkers, setAvailableWorkers] = useState<AvailableWorkerItem[]>(
    initialAvailableWorkers
  );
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
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all");
  const [selectedActionStage, setSelectedActionStage] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "date_desc" | "date_asc" | "agency" | "nationality" | "musaned_urgency" | "client_name" | "employee"
  >("date_desc");

  // Unread / Real-time activity indicator state (Chat-like system)
  // Initially, the most recently updated contract is marked unread (Red 🔴) so the user can immediately see it and click it to turn Green 🟢
  const [unreadContractIds, setUnreadContractIds] = useState<Set<string>>(() => {
    const unread = new Set<string>();
    if (initialContracts && initialContracts.length > 0) {
      const latest = [...initialContracts].sort((a, b) => {
        const timeA = new Date(a.updatedAt || a.contractDate).getTime();
        const timeB = new Date(b.updatedAt || b.contractDate).getTime();
        return timeB - timeA;
      })[0];
      if (latest) {
        unread.add(latest.id);
      }
    }
    return unread;
  });

  const handleMarkAsRead = (contractId: string) => {
    setUnreadContractIds((prev) => {
      if (!prev.has(contractId)) return prev;
      const next = new Set(prev);
      next.delete(contractId);
      return next;
    });
  };

  // Modal selection states
  const [selectedContract, setSelectedContract] =
    useState<RecruitmentContractItem | null>(null);
  const [contractToDelete, setContractToDelete] =
    useState<RecruitmentContractItem | null>(null);

  // Worker edit & reassign modal states
  const [workerToEdit, setWorkerToEdit] = useState<{
    id: string;
    fullNameEn: string;
    fullNameAr?: string | null;
    passportNumber: string;
    personalPhotoUrl: string;
  } | null>(null);

  const [contractToReassign, setContractToReassign] =
    useState<RecruitmentContractItem | null>(null);

  // Archive & Arrival Confirmation State
  const [contractToArchive, setContractToArchive] =
    useState<RecruitmentContractItem | null>(null);
  const [archivedCount, setArchivedCount] = useState<number>(initialArchivedCount);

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
      const name = isAr
        ? c.agency?.nameAr || c.agency?.nameEn || "وكالة غير محددة"
        : c.agency?.nameEn || c.agency?.nameAr || "Unspecified Agency";
      const existing = map.get(name);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(name, {
          id: c.agency?.id || name,
          name,
          country: c.agency?.country || (isAr ? c.worker?.nationalityAr : c.worker?.nationality) || "",
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [contracts, isAr]);

  // Extract unique worker nationalities with flags and count
  const availableNationalities = useMemo(() => {
    const map = new Map<string, { name: string; flag: string; count: number }>();
    contracts.forEach((c) => {
      const name = isAr
        ? c.worker?.nationalityAr || c.worker?.nationality || "أخرى"
        : c.worker?.nationality || c.worker?.nationalityAr || "Other";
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
  }, [contracts, isAr]);

  // Formatted dropdown filter options
  const agencyFilterOptions: FilterOption[] = useMemo(
    () => [
      {
        value: "all",
        label: isAr ? "كافة المكاتب والوكالات" : "All Foreign Agencies",
        count: contracts.length,
      },
      ...availableAgencies.map((agency) => ({
        value: agency.name,
        label: agency.name,
        count: agency.count,
      })),
    ],
    [availableAgencies, contracts.length, isAr]
  );

  const nationalityFilterOptions: FilterOption[] = useMemo(
    () => [
      {
        value: "all",
        label: isAr ? "كافة الجنسيات والدول" : "All Nationalities & Countries",
        count: contracts.length,
      },
      ...availableNationalities.map((nat) => ({
        value: nat.name,
        label: nat.name,
        flag: nat.flag,
        count: nat.count,
      })),
    ],
    [availableNationalities, contracts.length, isAr]
  );

  // Count of requests assigned to the current employee
  const myRequestsCount = useMemo(() => {
    return contracts.filter(
      (c) =>
        (currentUserId && c.assignedEmployee?.id === currentUserId) ||
        (currentUserName && c.assignedEmployee?.name?.includes(currentUserName))
    ).length;
  }, [contracts, currentUserId, currentUserName]);

  // Formatted employee filter options
  const employeeFilterOptions: FilterOption[] = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();

    // Seed from all available staff members
    initialStaffEmployees?.forEach((emp) => {
      map.set(emp.id, {
        id: emp.id,
        name: emp.name,
        count: 0,
      });
    });

    contracts.forEach((c) => {
      if (c.assignedEmployee && c.assignedEmployee.name) {
        const key = c.assignedEmployee.id || c.assignedEmployee.name;
        const existing = map.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(key, {
            id: key,
            name: c.assignedEmployee.name,
            count: 1,
          });
        }
      }
    });

    const opts: FilterOption[] = [
      {
        value: "all",
        label: isAr ? "كافة الموظفين (طلبات الجميع)" : "All Employees (Everyone)",
        count: contracts.length,
      },
      {
        value: "mine",
        label: isAr
          ? `⭐ طلباتي فقط (${currentUserName || "حسابي"})`
          : `⭐ My Requests Only (${currentUserName || "My Account"})`,
        count: myRequestsCount,
      },
    ];

    map.forEach((emp) => {
      const isMe =
        (currentUserId && emp.id === currentUserId) ||
        (currentUserName && emp.name.includes(currentUserName));
      if (!isMe) {
        opts.push({
          value: emp.id,
          label: emp.name,
          count: emp.count,
        });
      }
    });

    return opts;
  }, [contracts, currentUserId, currentUserName, myRequestsCount, initialStaffEmployees, isAr]);

  // Operational action stage filter options
  const actionStageOptions: FilterOption[] = useMemo(() => [
    { value: "all", label: isAr ? "كافة مراحل الإجراءات" : "All Action Stages", count: contracts.length },
    { value: "wekala_done", label: isAr ? "📋 تمت الوكالة (بانتظار ختم التأشيرة)" : "📋 Wekala Done (Awaiting Visa)", count: contracts.filter((c) => c.wekalaStatus === "wekala_done" && c.visaStampingStatus !== "visa_stamped").length },
    { value: "visa_stamped", label: isAr ? "🛂 تم ختم التأشيرة (بانتظار التذاكر)" : "🛂 Visa Stamped (Awaiting Flight)", count: contracts.filter((c) => c.visaStampingStatus === "visa_stamped" && !c.arrivalDate).length },
    { value: "need_wekala", label: isAr ? "⏳ مطلوب إصدار وكالة" : "⏳ Wekala Required", count: contracts.filter((c) => c.wekalaStatus === "need_wekala").length },
    { value: "medical", label: isAr ? "🩺 فحص طبي قيد المتابعة" : "🩺 Medical Check in Progress", count: contracts.filter((c) => ["no_gcc", "need_payment", "new", "under_view"].includes(c.medicalStatus)).length },
    { value: "flights", label: isAr ? "✈️ تم حجز الرحلة وموعد الوصول" : "✈️ Flight Booked & Arrival Set", count: contracts.filter((c) => c.arrivalDate !== null || c.travelDate !== null).length },
  ], [contracts, isAr]);

  const sortFilterOptions: FilterOption[] = useMemo(
    () => [
      { value: "date_desc", label: isAr ? "💬 الأحدث نشاطاً وتحديثاً (نظام الشات)" : "💬 Most Recently Updated" },
      { value: "date_asc", label: isAr ? "⏱️ الأقدم تعاقداً" : "⏱️ Oldest Contract Date" },
      { value: "employee", label: isAr ? "👨‍💼 فرز باسم الموظف المسؤول" : "👨‍💼 Sort by Assigned Employee" },
      { value: "agency", label: isAr ? "🏢 فرز باسم المكتب الخارجي (أ - ي)" : "🏢 Sort by Agency (A-Z)" },
      { value: "nationality", label: isAr ? "🌍 فرز حسب الجنسية (أ - ي)" : "🌍 Sort by Nationality (A-Z)" },
      { value: "musaned_urgency", label: isAr ? "⚠️ مهلة مساند 90 يوم (الأكثر إلحاحاً)" : "⚠️ Musaned 90-day SLA (Most Urgent)" },
      { value: "client_name", label: isAr ? "👤 فرز باسم العميل (أ - ي)" : "👤 Sort by Client Name (A-Z)" },
    ],
    [isAr]
  );

  // Filtered & Sorted contracts based on Employee, Action Stage, Agency, Nationality, and Sort order
  const displayedContracts = useMemo(() => {
    let list = [...contracts];

    // Filter by Employee (Everyone vs My Requests vs Specific Employee)
    if (selectedEmployee === "mine") {
      list = list.filter(
        (c) =>
          (currentUserId && c.assignedEmployee?.id === currentUserId) ||
          (currentUserName && c.assignedEmployee?.name?.includes(currentUserName))
      );
    } else if (selectedEmployee !== "all") {
      list = list.filter(
        (c) =>
          c.assignedEmployee?.id === selectedEmployee ||
          c.assignedEmployee?.name === selectedEmployee
      );
    }

    // Filter by Action Stage
    if (selectedActionStage === "wekala_done") {
      list = list.filter((c) => c.wekalaStatus === "wekala_done" && c.visaStampingStatus !== "visa_stamped");
    } else if (selectedActionStage === "visa_stamped") {
      list = list.filter((c) => c.visaStampingStatus === "visa_stamped" && !c.arrivalDate);
    } else if (selectedActionStage === "need_wekala") {
      list = list.filter((c) => c.wekalaStatus === "need_wekala");
    } else if (selectedActionStage === "medical") {
      list = list.filter((c) => ["no_gcc", "need_payment", "new", "under_view"].includes(c.medicalStatus));
    } else if (selectedActionStage === "flights") {
      list = list.filter((c) => c.arrivalDate !== null || c.travelDate !== null);
    }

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
      if (sortBy === "employee") {
        const empA = a.assignedEmployee?.name || "";
        const empB = b.assignedEmployee?.name || "";
        return empA.localeCompare(empB, "ar");
      }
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
        const timeA = new Date(a.contractDate).getTime();
        const timeB = new Date(b.contractDate).getTime();
        return timeA - timeB;
      }
      // Default: date_desc (Most recently updated/active first, like a WhatsApp chat conversation list)
      const timeA = new Date(a.updatedAt || a.contractDate).getTime();
      const timeB = new Date(b.updatedAt || b.contractDate).getTime();
      return timeB - timeA;
    });

    return list;
  }, [contracts, selectedEmployee, selectedActionStage, selectedAgency, selectedNationality, sortBy, currentUserId, currentUserName]);

  // Refresh data from server
  const refreshData = () => {
    startTransition(async () => {
      const res = await getContractsAction({ tab: activeTab, searchQuery });
      setContracts(res.contracts);
      setStats(res.stats);
      if (typeof res.archivedCount === "number") {
        setArchivedCount(res.archivedCount);
      }
    });
  };

  // Real-time polling to sync updates made by other users/agents (Chat-like live feed)
  useEffect(() => {
    const interval = setInterval(async () => {
      // Skip background sync if user is actively submitting an inline update
      if (inlineSavingId) return;

      try {
        const res = await getContractsAction({ tab: activeTab, searchQuery });
        if (res && res.contracts) {
          setContracts((prev) => {
            const prevMap = new Map(prev.map((c) => [c.id, c]));
            const newlyUpdatedIds: string[] = [];

            res.contracts.forEach((remoteC) => {
              const localC = prevMap.get(remoteC.id);
              if (localC) {
                const localTime = new Date(localC.updatedAt || localC.contractDate).getTime();
                const remoteTime = new Date(remoteC.updatedAt || remoteC.contractDate).getTime();
                if (remoteTime > localTime) {
                  newlyUpdatedIds.push(remoteC.id);
                }
              }
            });

            if (newlyUpdatedIds.length > 0) {
              setUnreadContractIds((prevUnread) => {
                const updated = new Set(prevUnread);
                newlyUpdatedIds.forEach((id) => updated.add(id));
                return updated;
              });
            }

            const hasAnyChange =
              res.contracts.some((rc) => {
                const lc = prevMap.get(rc.id);
                return !lc || lc.updatedAt !== rc.updatedAt;
              }) || res.contracts.length !== prev.length;

            if (hasAnyChange) {
              return res.contracts;
            }
            return prev;
          });
          setStats(res.stats);
        }
      } catch (err) {
        // Silently ignore background polling network errors
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [activeTab, searchQuery, inlineSavingId]);

  const handleTabChange = (tab: OperationsTabType) => {
    setActiveTab(tab);
    startTransition(async () => {
      const res = await getContractsAction({ tab, searchQuery });
      setContracts(res.contracts);
      setStats(res.stats);
      if (typeof res.archivedCount === "number") {
        setArchivedCount(res.archivedCount);
      }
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
    const nowIso = new Date().toISOString();
    // Optimistic UI state update: touch updatedAt and set unread dot
    setContracts((prev) =>
      prev.map((item) =>
        item.id === contractId ? { ...item, ...partial, updatedAt: nowIso } : item
      )
    );
    setUnreadContractIds((prev) => new Set(prev).add(contractId));
    setInlineSavingId(contractId);

    try {
      const res = await updateContractStatusAction(contractId, partial);
      if (res.success) {
        setFeedback({
          type: "success",
          text: isAr
            ? "تم حفظ التعديل المباشر فورياً بنجاح ✓"
            : "Direct update saved successfully ✓",
        });
        const refreshed = await getContractsAction({
          tab: activeTab,
          searchQuery,
        });
        setStats(refreshed.stats);
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "فشل حفظ التعديل" : "Failed to save update"),
        });
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error && err.message ? err.message : (isAr ? "حدث خطأ أثناء الحفظ" : "An error occurred while saving"),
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
    const nowIso = new Date().toISOString();
    setContracts((prev) =>
      prev.map((item) =>
        item.id === contractId ? { ...item, ...data, updatedAt: nowIso } : item
      )
    );
    setUnreadContractIds((prev) => new Set(prev).add(contractId));
    startTransition(async () => {
      const res = await updateContractStatusAction(contractId, data);
      if (res.success) {
        setFeedback({
          type: "success",
          text: isAr
            ? "تم تحديث بيانات العقد ومسار المعاملة بنجاح"
            : "Contract and stages updated successfully",
        });
        setSelectedContract(null);
        refreshData();
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "فشل التحديث" : "Update failed"),
        });
      }
      setTimeout(() => setFeedback(null), 5000);
    });
  };

  // Submit Inline Update for all Client Details
  const handleUpdateClientDetails = async (
    contractId: string,
    clientId: string,
    data: {
      fullName: string;
      nationalId: string;
      primaryPhone: string;
      secondaryPhone?: string | null;
      hijriBirthDate?: string | null;
      visaNumber: string;
      arrivalCity?: string | null;
    }
  ) => {
    const nowIso = new Date().toISOString();
    // Optimistic UI state update
    setContracts((prev) =>
      prev.map((item) => {
        if (item.id !== contractId) return item;
        return {
          ...item,
          visaNumber: data.visaNumber,
          arrivalCity: data.arrivalCity || item.arrivalCity,
          updatedAt: nowIso,
          client: {
            ...item.client,
            fullName: data.fullName,
            nationalId: data.nationalId,
            primaryPhone: data.primaryPhone,
            secondaryPhone: data.secondaryPhone,
            hijriBirthDate: data.hijriBirthDate,
          },
        };
      })
    );
    setUnreadContractIds((prev) => new Set(prev).add(contractId));

    try {
      const res = await updateContractClientAction(contractId, clientId, data);
      if (res.success) {
        setFeedback({
          type: "success",
          text: isAr
            ? "تم حفظ وتحديث بيانات العميل والتأشيرة بنجاح ✓"
            : "Client and visa details updated successfully ✓",
        });
        refreshData();
        setTimeout(() => setFeedback(null), 3500);
        return { success: true };
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "فشل تحديث بيانات العميل" : "Failed to update client details"),
        });
        refreshData();
        setTimeout(() => setFeedback(null), 4000);
        return { success: false, error: res.error };
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : undefined;
      setFeedback({
        type: "error",
        text: msg || (isAr ? "حدث خطأ أثناء تحديث بيانات العميل" : "An error occurred while updating client details"),
      });
      refreshData();
      setTimeout(() => setFeedback(null), 4000);
      return { success: false, error: msg };
    }
  };

  // Confirm Worker Arrival and Archive Contract
  const handleArchiveContract = async (contractId: string) => {
    startTransition(async () => {
      const res = await archiveContractAction(contractId);
      if (res.success) {
        setContracts((prev) => prev.filter((c) => c.id !== contractId));
        setArchivedCount((prev) => prev + 1);
        setFeedback({
          type: "success",
          text: isAr
            ? "تم تأكيد وصول العاملة وأرشفة المعاملة بنجاح ✓ تم نقلها إلى صفحة المؤرشفين"
            : "Worker arrival confirmed and contract moved to archive ✓",
        });
        setContractToArchive(null);
        refreshData();
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "فشلت عملية أرشفة المعاملة" : "Failed to archive contract"),
        });
      }
      setTimeout(() => setFeedback(null), 4500);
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
          text: isAr
            ? "تم حذف العقد وتحرير العاملة بنجاح"
            : "Contract deleted and worker released successfully",
        });
        setContractToDelete(null);
        refreshData();
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "فشل حذف العقد" : "Failed to delete contract"),
        });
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
        onExportCsv={canExport ? async () => {
          const permitted = await getOperationsExportAction(contracts.map((contract) => contract.id));
          if (permitted?.length) exportOperationsToCsv(permitted);
        } : undefined}
        isPending={isPending}
        archivedCount={archivedCount}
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
        selectedEmployee={selectedEmployee}
        onEmployeeChange={setSelectedEmployee}
        employeeOptions={employeeFilterOptions}
        myRequestsCount={myRequestsCount}
        selectedActionStage={selectedActionStage}
        onActionStageChange={setSelectedActionStage}
        actionStageOptions={actionStageOptions}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        sortOptions={sortFilterOptions}
        onResetFilters={() => {
          setSelectedAgency("all");
          setSelectedNationality("all");
          setSelectedEmployee("all");
          setSelectedActionStage("all");
          setSortBy("date_desc");
        }}
        displayedCount={displayedContracts.length}
        totalCount={contracts.length}
        currentUserRole={currentUserRole}
      />

      {/* 4. Operations Workspace (Table / Cards / Split) */}
      <div className="bg-white border border-slate-200/80 rounded-3xl shadow-2xs overflow-hidden">
        {/* Workspace Header & View Mode Switcher */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">
                {isAr
                  ? "سجل عمليات وعقود مساند الموحد"
                  : "Unified Musaned Operations & Contracts Registry"}
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                {isAr ? "إدارة العمليات الشاملة" : "Full Operations Hub"}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isAr
                ? "متابعة وإدارة العمليات مع إمكانية التعديل المباشر داخل الصفحة دون الحاجة لفتح نوافذ منبثقة"
                : "Manage and monitor contracts with instant inline editing without popups"}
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
                title={
                  isAr
                    ? "عرض بطاقات المعاملات المتكاملة والمريحة بصرياً"
                    : "Comfortable visual card view"
                }
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#207281]" />
                <span>{isAr ? "بطاقات المعاملات" : "Cards View"}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-[#207281] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title={
                  isAr
                    ? "جدول تنفيذي عصري مدمج يجمع الأعمدة بذكاء بدون سكرول أفقي"
                    : "Compact executive table without horizontal scroll"
                }
              >
                <Table2 className="w-3.5 h-3.5 text-[#207281]" />
                <span>{isAr ? "جدول عصري مدمج" : "Compact Table"}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "split"
                    ? "bg-white text-[#207281] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title={
                  isAr
                    ? "لوحة تحكم تفاعلية ثنائية: قائمة المعاملات وتفاصيل المعاملة كاملة للتعديل"
                    : "Interactive split view: list and details side-by-side"
                }
              >
                <Columns3 className="w-3.5 h-3.5 text-[#207281]" />
                <span>{isAr ? "لوحة تفاعلية ثنائية" : "Split View"}</span>
              </button>
            </div>

            <span className="text-xs font-bold text-slate-500 font-mono bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
              {displayedContracts.length} {isAr ? "معاملة" : "contracts"}
            </span>
          </div>
        </div>

        {/* Dynamic Views */}
        {displayedContracts.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300" />
            <div className="text-sm font-bold text-slate-700">
              {contracts.length === 0
                ? isAr
                  ? "لا توجد عقود مطابقة في هذا القسم"
                  : "No contracts matching in this section"
                : isAr
                  ? "لا توجد معاملات مطابقة لخيارات الفرز المحددة"
                  : "No contracts matching the selected filters"}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {contracts.length === 0
                ? isAr
                  ? "جرب تغيير فلتر التبويب أو إزالة كلمات البحث."
                  : "Try changing the tab filter or clearing search words."
                : isAr
                  ? "جرب تغيير المكتب المختار أو الجنسية أو الضغط على زر إعادة ضبط الفرز."
                  : "Try changing the selected agency or nationality, or click reset filters."}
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
                {isAr ? "إعادة ضبط خيارات الفرز" : "Reset Filter Options"}
              </button>
            )}
          </div>
        ) : viewMode === "table" ? (
          <OperationsTableView
            contracts={displayedContracts}
            inlineSavingId={inlineSavingId}
            onInlineUpdate={handleInlineUpdate}
            onUpdateClientDetails={handleUpdateClientDetails}
            onOpenEdit={setSelectedContract}
            onDeleteContract={setContractToDelete}
            currentUserRole={currentUserRole}
            airportOptions={airportOptions}
            onEditWorker={setWorkerToEdit}
            onReassignWorker={setContractToReassign}
            unreadContractIds={unreadContractIds}
            onMarkAsRead={handleMarkAsRead}
            onConfirmArrival={setContractToArchive}
          />
        ) : viewMode === "cards" ? (
          <OperationsCardsView
            contracts={displayedContracts}
            inlineSavingId={inlineSavingId}
            onInlineUpdate={handleInlineUpdate}
            onUpdateClientDetails={handleUpdateClientDetails}
            onOpenEdit={setSelectedContract}
            onDeleteContract={setContractToDelete}
            currentUserRole={currentUserRole}
            airportOptions={airportOptions}
            onEditWorker={setWorkerToEdit}
            onReassignWorker={setContractToReassign}
            unreadContractIds={unreadContractIds}
            onMarkAsRead={handleMarkAsRead}
            onConfirmArrival={setContractToArchive}
          />
        ) : (
          <OperationsSplitView
            contracts={displayedContracts}
            selectedDetailId={selectedDetailId}
            onSelectDetailId={setSelectedDetailId}
            inlineSavingId={inlineSavingId}
            onInlineUpdate={handleInlineUpdate}
            onUpdateClientDetails={handleUpdateClientDetails}
            onOpenEdit={setSelectedContract}
            onDeleteContract={setContractToDelete}
            currentUserRole={currentUserRole}
            airportOptions={airportOptions}
            onEditWorker={setWorkerToEdit}
            onReassignWorker={setContractToReassign}
            unreadContractIds={unreadContractIds}
            onMarkAsRead={handleMarkAsRead}
            onConfirmArrival={setContractToArchive}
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
        airportOptions={airportOptions}
      />

      {/* 6. Delete Contract Confirmation Modal */}
      <DeleteContractModal
        contract={contractToDelete}
        isOpen={Boolean(contractToDelete)}
        onClose={() => setContractToDelete(null)}
        onConfirmDelete={handleDeleteContract}
        isPending={isPending}
      />

      {/* 7. Edit Worker Details Modal (Name & Passport in worker_cvs) */}
      <EditWorkerModal
        isOpen={Boolean(workerToEdit)}
        worker={workerToEdit}
        onClose={() => setWorkerToEdit(null)}
        onSuccess={(updated) => {
          const nowIso = new Date().toISOString();
          let modifiedContractId: string | null = null;
          setContracts((prev) =>
            prev.map((c) => {
              if (c.worker.id === updated.id) {
                modifiedContractId = c.id;
                return {
                  ...c,
                  updatedAt: nowIso,
                  worker: {
                    ...c.worker,
                    fullNameEn: updated.fullNameEn,
                    passportNumber: updated.passportNumber,
                  },
                };
              }
              return c;
            })
          );
          if (modifiedContractId) {
            setUnreadContractIds((prev) => new Set(prev).add(modifiedContractId!));
          }
          setFeedback({
            type: "success",
            text: "تم تحديث بيانات العاملة في السيرة الذاتية وقاعدة البيانات بنجاح ✓",
          });
          refreshData();
          setTimeout(() => setFeedback(null), 4000);
        }}
      />

      {/* 8. Reassign Worker Modal (Change Worker on Contract) */}
      <ReassignWorkerModal
        isOpen={Boolean(contractToReassign)}
        contract={contractToReassign}
        preloadedWorkers={availableWorkers}
        onClose={() => setContractToReassign(null)}
        onSuccess={(customMsg?: string) => {
          if (contractToReassign) {
            setUnreadContractIds((prev) => new Set(prev).add(contractToReassign.id));
          }
          setFeedback({
            type: "success",
            text: customMsg || "تم استبدال وتعيين العاملة الجديدة للعقد بنجاح ✓",
          });
          refreshData();
          getAvailableWorkersForContractAction().then((res) => {
            if (res.success && res.workers) {
              setAvailableWorkers(res.workers);
            }
          });
          setTimeout(() => setFeedback(null), 4000);
        }}
      />

      {/* 9. Confirm Arrival & Archive Modal */}
      <ConfirmArrivalModal
        isOpen={Boolean(contractToArchive)}
        contract={contractToArchive}
        onClose={() => setContractToArchive(null)}
        onConfirm={handleArchiveContract}
        isPending={isPending}
      />
    </div>
  );
}
