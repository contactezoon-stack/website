import { hasModuleCapability } from "@/lib/auth/roles";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getWorkersAction } from "@/lib/actions/workers";
import { WorkersTableView } from "@/components/admin/workers/workers-table-view";

export const metadata: Metadata = {
  title: "إدارة السير الذاتية والكوادر | كفاءة للإستقدام",
  description: "لوحة التحكم في سير العاملات، مراجعة واعتماد طلبات المكاتب الخارجية، وإدارة العرض والطلب",
};

export default async function WorkersAdminPage() {
  const user = await getCurrentSession();

  if (!user) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(user, "workers", "canView")) redirect("/admin/unauthorized");

  // Agency users can access if permitted, or Admin/Employee
  if (user.role !== "admin" && user.role !== "employee" && user.role !== "external_agency") {
    redirect("/admin/unauthorized");
  }

  // Fetch initial workers data from DB
  const { workers, stats } = await getWorkersAction();

  return (
    <div className="space-y-6">
      <WorkersTableView
        initialWorkers={workers}
        stats={stats}
        userRole={user.role}
      />
    </div>
  );
}
