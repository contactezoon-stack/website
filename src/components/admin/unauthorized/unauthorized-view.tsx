"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowRight, ArrowLeft } from "lucide-react";
import { useTranslation } from "@/i18n/context";

interface UnauthorizedViewProps {
  userRole: string;
  deniedPath?: string;
  defaultRedirect: string;
}

export function UnauthorizedView({
  userRole,
  deniedPath,
  defaultRedirect,
}: UnauthorizedViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4" dir={direction}>
      <div className="max-w-md w-full bg-slate-800/90 border border-red-500/30 rounded-2xl p-8 text-center shadow-2xl backdrop-blur-md">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-black text-white mb-2">
          {isAr ? "عذراً، لا تملك صلاحية الوصول!" : "Access Restricted!"}
        </h1>
        <p className="text-slate-400 text-sm mb-6 leading-relaxed">
          {isAr ? (
            <>
              حسابك الحالي بدور (
              <span className="font-bold text-amber-400 font-mono">{userRole}</span>
              ) غير مصرح له بالدخول إلى المسار{" "}
              {deniedPath && (
                <code className="bg-slate-900 px-2 py-0.5 rounded text-red-300 text-xs font-mono">
                  {deniedPath}
                </code>
              )}
              . تم تطبيق هذا القيد لحماية أمان وخصوصية البيانات.
            </>
          ) : (
            <>
              Your current account role (
              <span className="font-bold text-amber-400 font-mono">{userRole}</span>
              ) does not have permission to access{" "}
              {deniedPath && (
                <code className="bg-slate-900 px-2 py-0.5 rounded text-red-300 text-xs font-mono">
                  {deniedPath}
                </code>
              )}
              . This restriction is enforced for security and data confidentiality.
            </>
          )}
        </p>

        <div className="space-y-3">
          <Link
            href={defaultRedirect}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#207281] to-[#2ba0b5] text-white font-bold hover:shadow-lg hover:shadow-[#207281]/20 transition-all text-sm"
          >
            <span>{isAr ? "العودة إلى لوحة تحكمك المخصصة" : "Back to your dedicated dashboard"}</span>
            {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </Link>

          <Link
            href="/admin/login"
            className="block text-xs text-slate-400 hover:text-white transition-colors py-2"
          >
            {isAr ? "تسجيل الدخول بحساب مختلف؟" : "Sign in with a different account?"}
          </Link>
        </div>
      </div>
    </div>
  );
}
