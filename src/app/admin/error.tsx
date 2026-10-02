"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  RotateCcw,
  LayoutDashboard,
  ShieldAlert,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  LogIn,
  Terminal,
} from "lucide-react";

export default function AdminErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  useEffect(() => {
    console.error("Admin dashboard operational error:", error);
  }, [error]);

  const handleCopyError = () => {
    const textToCopy = `Error: ${error.message}\nDigest: ${error.digest || "N/A"}\nTimestamp: ${new Date().toISOString()}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="min-h-[80vh] w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 select-none"
      dir="rtl"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-900/5 relative overflow-hidden">
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500" />

        {/* Header with Icon and Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                تعذر تحميل بيانات هذه الوحدة
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                بوابة الإدارة والعمليات | كفاءة للإستقدام
              </p>
            </div>
          </div>

          {error.digest && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300 self-start sm:self-auto">
              <span>Digest:</span>
              <span className="font-bold text-slate-900 dark:text-white">{error.digest}</span>
            </div>
          )}
        </div>

        {/* Friendly explanation */}
        <div className="mt-6 p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 text-xs sm:text-sm leading-relaxed">
          <p className="font-bold mb-1">تنبيه تشغيلي:</p>
          <p>
            واجهت لوحة التحكم تعذراً في قراءة أو مزامنة بيانات هذه الصفحة. قد يكون ذلك بسبب انقطاع مؤقت في الاتصال، أو عدم اكتمال تحميل معاملات مساند أو الصلاحيات.
          </p>
        </div>

        {/* Technical Diagnostics Accordion */}
        <div className="mt-4 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/60 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={() => setShowTechnicalDetails((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-500" />
              <span>تفاصيل الخطأ الفني (Technical Details)</span>
            </span>
            {showTechnicalDetails ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showTechnicalDetails && (
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 text-xs font-mono direction-ltr text-left space-y-2 animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-[11px] text-slate-400">
                <span>Stack message:</span>
                <button
                  onClick={handleCopyError}
                  className="inline-flex items-center gap-1 text-teal-400 hover:text-teal-300 transition-colors cursor-pointer"
                  title="نسخ التفاصيل"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-rose-400 break-all select-all font-semibold">
                {error.message || "Unknown client execution exception"}
              </p>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {/* Retry Button */}
          <button
            onClick={() => reset()}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] hover:from-[#082230] hover:to-[#17545f] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#207281]/20 hover:shadow-lg transition-all duration-200 flex items-center gap-2 cursor-pointer group"
          >
            <RotateCcw className="w-4 h-4 transition-transform group-hover:-rotate-90" />
            <span>إعادة محاولة التحميل</span>
          </button>

          {/* Go to Dashboard */}
          <Link
            href="/admin"
            className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-2"
          >
            <LayoutDashboard className="w-4 h-4 text-slate-500" />
            <span>لوحة المؤشرات الرئيسية</span>
          </Link>

          {/* Relogin */}
          <Link
            href="/admin/login"
            className="px-4 py-3 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-xs sm:text-sm transition-colors flex items-center gap-1.5 ms-auto"
          >
            <LogIn className="w-4 h-4" />
            <span>صفحة الدخول</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
