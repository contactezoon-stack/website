import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";
import { LoginForm } from "@/components/admin/login/login-form";

export const metadata: Metadata = {
  title: "تسجيل الدخول إلى لوحة التحكم والعمليات | كفاءة للإستقدام",
  description:
    "بوابة الإدارة والعمليات المركزية لمكتب كفاءة للإستقدام | ترخيص منصة مساند رقم 4027836.",
};

export default async function AdminLoginPage() {
  const session = await getCurrentSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <main
      className="min-h-screen w-full bg-slate-50 dark:bg-slate-950"
      dir="rtl"
    >
      <LoginForm />
    </main>
  );
}
