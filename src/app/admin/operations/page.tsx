import { hasModuleCapability } from "@/lib/auth/roles";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getContractsAction, getAvailableWorkersForContractAction } from "@/lib/actions/operations";
import { getDynamicAirportOptionsAction } from "@/lib/actions/airports";
import { OperationsView } from "@/components/admin/operations/operations-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مسار عمليات وعقود مساند | كفاءة للإستقدام",
  description: "متابعة مسار عقود مساند الموحد (الأعمدة من A إلى V): الفحص الطبي، الوكالة، ختم التأشيرة، وتذاكر الوصول لمطار القصيم والرياض.",
};

export default async function OperationsPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(session, "operations", "canView")) redirect("/admin/unauthorized");

  // Admin, Staff, and External Agency can access operations
  if (session.role !== "admin" && session.role !== "employee" && session.role !== "external_agency") {
    redirect("/admin/unauthorized");
  }

  const [
    { contracts, stats, currentUserId, currentUserRole, currentUserName, archivedCount, staffEmployees },
    airportOptions,
    availableWorkersRes,
  ] = await Promise.all([
    getContractsAction(),
    getDynamicAirportOptionsAction(),
    getAvailableWorkersForContractAction(),
  ]);

  return (
    <OperationsView
      initialContracts={contracts}
      canExport={session.role !== "external_agency" && hasModuleCapability(session, "operations", "canExport")}
      initialStats={stats}
      currentUserId={currentUserId}
      currentUserRole={currentUserRole}
      currentUserName={currentUserName}
      airportOptions={airportOptions}
      initialAvailableWorkers={availableWorkersRes.workers || []}
      initialArchivedCount={archivedCount}
      initialStaffEmployees={staffEmployees || []}
    />
  );
}
