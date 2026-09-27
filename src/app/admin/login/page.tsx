import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login/login-form";

export const metadata: Metadata = {
  title: "تسجيل الدخول إلى لوحة التحكم | مكتب كفاءة للإستقدام",
  description: "بوابة الإدارة والعمليات المركزية لمكتب كفاءة للإستقدام ترخيص مساند 4027836.",
};

export default function AdminLoginPage() {
  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-slate-900 via-[#0a2c3d] to-slate-900 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden" 
      dir="rtl"
    >
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#207281]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#837c50]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full">
        <LoginForm />
      </div>
    </div>
  );
}
