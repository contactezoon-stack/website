import { hasModuleCapability } from "@/lib/auth/roles";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getRecruitmentCountriesAction } from "@/lib/actions/countries";
import { CountriesDirectoryView } from "@/components/admin/countries/countries-directory-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دليل وإدارة دول ومسارات الاستقدام | كفاءة للإستقدام",
  description:
    "إدارة وتوسيع نطاق دول إرسال العمالة المعتمدة، ضبط متوسط الأسعار والرواتب المقترحة وربط المكاتب الخارجية ديناميكياً بكل دولة.",
};

export default async function AdminCountriesPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(session, "countries", "canView")) redirect("/admin/unauthorized");

  // Admin and Employee can access the countries directory
  if (session.role !== "admin" && session.role !== "employee") {
    redirect("/admin/unauthorized");
  }

  const { countries, stats, currentUserRole } = await getRecruitmentCountriesAction();

  return (
    <CountriesDirectoryView
      initialCountries={countries}
      initialStats={stats}
      currentUserRole={currentUserRole}
    />
  );
}
