import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { getSystemSettingsAction } from "@/lib/actions/settings";
import { SettingsView } from "@/components/admin/settings/settings-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الإعدادات العامة للنظام | مكتب كفاءة للإستقدام",
  description:
    "إعدادات سكون الموظفين وتوزيع الطلبات، روابط السوشيال ميديا، وبيانات وهوية مكتب كفاءة المعتمدة.",
};

export default async function AdminSettingsPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }

  // فقط المشرف (Admin) أو من يملك صلاحية الإعدادات يمكنه الوصول
  if (session.role !== "admin") {
    redirect("/admin");
  }

  const { settings } = await getSystemSettingsAction();

  return <SettingsView initialSettings={settings} currentUser={session} />;
}
