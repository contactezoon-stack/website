import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { OverviewView } from "@/components/admin/overview/overview-view";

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

  return <OverviewView user={session} />;
}
