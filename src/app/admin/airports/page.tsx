import { hasModuleCapability } from "@/lib/auth/roles";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getAirportsAction } from "@/lib/actions/airports";
import { AirportsDirectoryView } from "@/components/admin/airports/airports-directory-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دليل وإدارة مطارات الاستقبال | كفاءة للإستقدام",
  description:
    "إدارة وتخصيص مطارات وصول واستقبال العمالة المنزلية بالمملكة وتحديثها ديناميكياً في مسار عمليات مساند وتتبع الرحلات.",
};

export default async function AdminAirportsPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(session, "airports", "canView")) redirect("/admin/unauthorized");

  // Admin and Employee can access the airports directory
  if (session.role !== "admin" && session.role !== "employee") {
    redirect("/admin/unauthorized");
  }

  const { airports, stats, currentUserRole } = await getAirportsAction();

  return (
    <AirportsDirectoryView
      initialAirports={airports}
      initialStats={stats}
      currentUserRole={currentUserRole}
    />
  );
}
