import React from "react";
import SiteDocument from "../site-document";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/layout/admin-shell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "لوحة التحكم المركزية | مكتب كفاءة للإستقدام",
  description: "نظام إدارة السير والطلبات وعمليات مساند الموحد لمكتب كفاءة.",
};

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  return <SiteDocument>{session ? <AdminShell user={session}>{children}</AdminShell> : children}</SiteDocument>;
}
