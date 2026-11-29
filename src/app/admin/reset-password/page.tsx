import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/admin/login/reset-password-form";

export const metadata: Metadata = {
  title: "إعادة تعيين كلمة المرور | كفاءة للإستقدام",
};

export default async function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  return <ResetPasswordForm initialToken={params?.token || ""} />;
}
