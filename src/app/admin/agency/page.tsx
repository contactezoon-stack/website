import { hasModuleCapability } from "@/lib/auth/roles";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { AgencyDashboardView } from "@/components/admin/agency/agency-dashboard-view";
import { getAgencyPortalDataAction } from "@/lib/actions/agency";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إحصائيات المكتب الخارجي | Agency Dashboard | كفاءة",
  description:
    "لوحة إحصائيات ومؤشرات الأداء الخاصة بالمكتب: السير الذاتية، عقود مساند، والفحوصات الطبية.",
};

interface AgencyDashboardPageProps {
  searchParams: Promise<{ agencyId?: string }>;
}

export default async function AgencyDashboardPage({
  searchParams,
}: AgencyDashboardPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(session, "agency_portal", "canView")) redirect("/admin/unauthorized");

  const { agencyId } = await searchParams;
  const portalData = await getAgencyPortalDataAction(agencyId);

  return (
    <AgencyDashboardView
      agencyInfo={portalData.agency}
      stats={portalData.stats}
      candidates={portalData.candidates}
      currentUserRole={portalData.currentUserRole}
    />
  );
}
