"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  RotateCcw,
  Home,
  AlertCircle,
  Headphones,
  ShieldCheck,
} from "lucide-react";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error for observability
    console.error("Global client application error:", error);
  }, [error]);

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6 bg-gradient-to-br from-[#f8fafb] via-white to-[#edf7f9] text-slate-800 relative overflow-hidden select-none"
      dir="rtl"
    >
      {/* Background Soft Ambient Orbs */}
      <div className="absolute top-1/4 -right-32 w-96 h-96 bg-rose-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-[#207281]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Error Card */}
      <div className="relative z-10 w-full max-w-lg bg-white/90 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-2xl shadow-slate-900/5 text-center">
        {/* Top Logo Watermark */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#207281]/10 border border-[#207281]/20 p-2.5 mb-6 group hover:scale-105 transition-transform">
          <Image
            src="/logo-emblem.svg"
            alt="شعار كفاءة للإستقدام"
            width={40}
            height={40}
            className="w-full h-full object-contain filter drop-shadow-2xs"
          />
        </div>

        {/* Warning Icon Badge */}
        <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 border-8 border-rose-100/60 flex items-center justify-center text-rose-600 mb-5 animate-in zoom-in duration-300">
          <AlertCircle className="w-8 h-8" />
        </div>

        {/* Main Headings */}
        <h1 className="text-xl sm:text-2xl font-black text-[#0a2c3d] tracking-tight">
          عذراً، حدث خطأ غير متوقع
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2 font-medium leading-relaxed max-w-sm mx-auto">
          واجهت المنصة صعوبة مؤقتة في تحميل هذه الصفحة. لم تتأثر أي من طلباتك أو بياناتك، ويمكنك إعادة المحاولة الآن.
        </p>

        {/* Error Digest (if available) */}
        {error.digest && (
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-[11px] font-mono text-slate-500 border border-slate-200/70">
            <span>رمز الخطأ:</span>
            <span className="font-bold text-slate-700">{error.digest}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] hover:from-[#082230] hover:to-[#17545f] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#207281]/20 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer group"
          >
            <RotateCcw className="w-4 h-4 transition-transform group-hover:-rotate-90" />
            <span>إعادة المحاولة الآن</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs sm:text-sm border border-slate-200/80 transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4 text-slate-500" />
            <span>الرئيسية</span>
          </Link>
        </div>

        {/* Support Section */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 font-bold text-[#207281] hover:underline"
          >
            <Headphones className="w-4 h-4" />
            <span>تواصل مع خدمة العملاء</span>
          </Link>

          <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-[#207281]" />
            <span>ترخيص مساند 4027836</span>
          </div>
        </div>
      </div>
    </div>
  );
}
