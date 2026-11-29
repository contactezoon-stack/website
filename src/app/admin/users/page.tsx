import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getAdminUsersAction } from "@/lib/actions/users-admin";
import { UsersDirectoryView } from "@/components/admin/users/users-directory-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة فريق العمل والصلاحيات | كفاءة للإستقدام",
  description:
    "إدارة حسابات مستخدمي المنظومة، توزيع الأدوار والصلاحيات لموظفي كفاءة والوكالات الخارجية، ومتابعة مصفوفة الوصول والأمان.",
};

export default async function AdminUsersPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }

  // Strictly restricted to Admin
  if (session.role !== "admin") {
    redirect("/admin/unauthorized");
  }

  const { users, stats, agenciesList, currentUserId, currentUserRole } =
    await getAdminUsersAction();

  return (
    <UsersDirectoryView
      initialUsers={users}
      initialStats={stats}
      agenciesList={agenciesList}
      currentUserId={currentUserId}
      currentUserRole={currentUserRole}
    />
  );
}
