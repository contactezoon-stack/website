import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getArchivedContractsAction } from "@/lib/actions/operations";
import { OperationsArchiveView } from "@/components/admin/operations/archive/operations-archive-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "أرشيف المعاملات والعمالة الواصلة | كفاءة للإستقدام",
  description: "سجل المعاملات والعقود المكتملة بعد تأكيد وصول العاملة واستكمال مراحل مساند.",
};

export default async function OperationsArchivePage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }

  if (session.role !== "admin" && session.role !== "employee") {
    redirect("/admin/unauthorized");
  }

  const { contracts, totalArchived, arrivedThisMonth } = await getArchivedContractsAction();

  return (
    <OperationsArchiveView
      initialContracts={contracts}
      totalArchived={totalArchived}
      arrivedThisMonth={arrivedThisMonth}
      currentUserId={session.id}
      currentUserRole={session.role}
    />
  );
}
