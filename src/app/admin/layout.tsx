import React from "react";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/layout/admin-shell";

export const metadata: Metadata = {
  title: "لوحة التحكم المركزية | مكتب كفاءة للإستقدام",
  description: "نظام إدارة السير والطلبات وعمليات مساند الموحد لمكتب كفاءة.",
};

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  // إذا لم يكن هناك جلسة، الـ Middleware يتولى التوجيه لصفحة الدخول.
  // وفي حال عرض صفحة الدخول أو صفحة غير مصرح، لا نعرض الـ Shell المحيط
  if (!session) {
    return <>{children}</>;
  }

  return (
    <AdminShell user={session}>
      {children}
    </AdminShell>
  );
}
