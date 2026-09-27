import Link from "next/link";
import { ShieldAlert, ArrowRight, ArrowLeft } from "lucide-react";
import { getCurrentSession } from "@/lib/auth/session";
import { ROLE_ROUTE_PERMISSIONS } from "@/lib/auth/roles";

interface UnauthorizedPageProps {
  searchParams: Promise<{
    role?: string;
    deniedPath?: string;
  }>;
}

export default async function UnauthorizedPage({ searchParams }: UnauthorizedPageProps) {
  const { role, deniedPath } = await searchParams;
  const session = await getCurrentSession();

  const userRole = session?.role || role || "user";
  const defaultRedirect =
    ROLE_ROUTE_PERMISSIONS[userRole as keyof typeof ROLE_ROUTE_PERMISSIONS]?.defaultRedirect ||
    "/admin";

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full bg-slate-800/90 border border-red-500/30 rounded-2xl p-8 text-center shadow-2xl backdrop-blur-md">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-black text-white mb-2">
          عذراً، لا تملك صلاحية الوصول!
        </h1>
        <p className="text-slate-400 text-sm mb-6 leading-relaxed">
          حسابك الحالي بدور (
          <span className="font-bold text-amber-400 font-mono">{userRole}</span>
          ) غير مصرح له بالدخول إلى المسار{" "}
          {deniedPath && <code className="bg-slate-900 px-2 py-0.5 rounded text-red-300 text-xs font-mono">{deniedPath}</code>}
          . تم تطبيق هذا القيد لحماية أمان وخصوصية البيانات.
        </p>

        <div className="space-y-3">
          <Link
            href={defaultRedirect}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#207281] to-[#2ba0b5] text-white font-bold hover:shadow-lg hover:shadow-[#207281]/20 transition-all text-sm"
          >
            <span>العودة إلى لوحة تحكمك المخصصة</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <Link
            href="/admin/login"
            className="block text-xs text-slate-400 hover:text-white transition-colors py-2"
          >
            تسجيل الدخول بحساب مختلف؟
          </Link>
        </div>
      </div>
    </div>
  );
}
