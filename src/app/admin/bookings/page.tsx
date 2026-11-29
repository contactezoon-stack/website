import { hasModuleCapability } from "@/lib/auth/roles";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getBookingsAction } from "@/lib/actions/bookings";
import { BookingsView } from "@/components/admin/bookings/bookings-view";

export const metadata: Metadata = {
  title: "صندوق وارد الطلبات والحجوزات | كفاءة للإستقدام",
  description: "إدارة طلبات وحجوزات العملاء، نظام الاستلام الحصري للموظف، والمتابعة حتى إصدار عقد مساند.",
};

export default async function BookingsAdminPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(session, "bookings", "canView")) redirect("/admin/unauthorized");

  if (session.role !== "admin" && session.role !== "employee") {
    redirect("/admin/unauthorized");
  }

  const { leads, stats, currentUserId, currentUserRole, currentUserName } =
    await getBookingsAction();

  return (
    <BookingsView
      initialLeads={leads}
      initialStats={stats}
      currentUserId={currentUserId}
      currentUserRole={currentUserRole}
      currentUserName={currentUserName}
    />
  );
}
