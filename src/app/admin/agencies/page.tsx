import { hasModuleCapability } from "@/lib/auth/roles";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getAdminAgenciesAction } from "@/lib/actions/agencies-admin";
import { getActiveCountriesDropdownAction } from "@/lib/actions/countries";
import { AgenciesDirectoryView } from "@/components/admin/agencies/agencies-directory-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دليل وإدارة المكاتب والوكالات الخارجية | كفاءة للإستقدام",
  description:
    "إدارة مكاتب الإرسال المعتمدة دولياً، ضبط مسارات التدريب والتأهيل الخاصة بكل دولة، ومتابعة مؤشرات كفاءة وسرعة وصول العمالة.",
};

export default async function AdminAgenciesPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(session, "agencies", "canView")) redirect("/admin/unauthorized");

  // Admin and Employee can access the agencies directory
  if (session.role !== "admin" && session.role !== "employee") {
    redirect("/admin/unauthorized");
  }

  const { agencies, stats, currentUserRole } = await getAdminAgenciesAction();
  const countries = await getActiveCountriesDropdownAction();

  return (
    <AgenciesDirectoryView
      initialAgencies={agencies}
      initialStats={stats}
      currentUserRole={currentUserRole}
      countries={countries}
    />
  );
}
