import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { AgencyPortalView } from "@/components/admin/agency/agency-portal-view";
import { getAgencyPortalDataAction } from "@/lib/actions/agency";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "بوابة المكاتب الخارجية | Overseas Agency Portal | كفاءة",
  description:
    "Candidate upload, medical tracking, and flight departures management.",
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

  const { agencyId } = await searchParams;
  const portalData = await getAgencyPortalDataAction(agencyId);

  return (
    <AgencyPortalView
      initialCandidates={portalData.candidates}
      agencyInfo={portalData.agency}
      initialStats={portalData.stats}
      availableAgencies={portalData.availableAgencies}
      currentUserRole={portalData.currentUserRole}
      airportOptions={portalData.airportOptions}
    />
  );
}
