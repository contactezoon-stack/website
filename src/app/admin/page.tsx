import { hasModuleCapability } from "@/lib/auth/roles";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { OverviewView } from "@/components/admin/overview/overview-view";
import { getDashboardOverviewData } from "@/lib/actions/overview";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة التحكم الرئيسية | مكتب كفاءة للإستقدام",
  description: "مؤشرات الأداء، السير الذاتية، ومتابعة مسار عمليات مساند الموحد.",
};

export default async function AdminDashboardPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }

  // إذا كان المستخدم مكتباً خارجياً، نوجهه لبوابته الخاصة
  if (session.role === "external_agency") {
    redirect("/admin/agency");
  }
  if (!hasModuleCapability(session, "dashboard", "canView")) redirect("/admin/unauthorized");

  const { 
    stats, 
    countryDistribution, 
    contractsDistribution, 
    urgentTasks, 
    recentActivity,
    workersStats,
    musanedPipeline,
    bookingsFunnel,
    agenciesStats,
    airportsStats
  } = await getDashboardOverviewData();

  return (
    <OverviewView 
      user={session}
      stats={stats}
      countryDistribution={countryDistribution}
      contractsDistribution={contractsDistribution}
      urgentTasks={urgentTasks}
      recentActivity={recentActivity}
      workersStats={workersStats}
      musanedPipeline={musanedPipeline}
      bookingsFunnel={bookingsFunnel}
      agenciesStats={agenciesStats}
      airportsStats={airportsStats}
    />
  );
}

