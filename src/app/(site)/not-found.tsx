"use client";

import Link from "next/link";
import { Home, FileSearch, Compass } from "lucide-react";
import { useTranslation } from "@/i18n/context";

export default function NotFound() {
  const { locale, direction } = useTranslation();
  const isEn = locale === "en";

  return (
    <div
      dir={direction}
      className="min-h-screen bg-[#f8fafb] dark:bg-[#061822] flex flex-col items-center justify-center p-6 text-center select-none"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#0b2535] border border-slate-200 dark:border-[#144358] rounded-3xl p-8 sm:p-10 shadow-xl space-y-6">
        {/* Decorative Icon */}
        <div className="relative mx-auto w-24 h-24 rounded-full bg-teal-50 dark:bg-teal-950/50 border-2 border-[#207281]/20 flex items-center justify-center text-[#207281] dark:text-teal-300 shadow-inner">
          <Compass className="w-12 h-12" />
          <span
            dir="ltr"
            className="absolute -top-1 -end-1 px-2.5 py-0.5 rounded-full bg-[#0a2c3d] text-white text-xs font-mono font-black border-2 border-white dark:border-[#0b2535]"
          >
            404
          </span>
        </div>

        {/* Copy */}
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-[#0a2c3d] dark:text-white tracking-tight">
            {isEn ? "Sorry, this page was not found" : "عذراً، هذه الصفحة غير موجودة"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {isEn
              ? "The link may be outdated or this resume may have already been reserved by another client."
              : "قد يكون الرابط الذي اتبعته قديماً أو تم تغيير مسار السيرة الذاتية أو حجزها مسبقاً لعميل آخر."}
          </p>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] py-3 px-4 bg-[#207281] hover:bg-[#185a66] text-white rounded-xl text-xs font-black shadow-md shadow-[#207281]/20 transition-all"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>{isEn ? "Back to Home" : "العودة للرئيسية"}</span>
          </Link>

          <Link
            href="/workers"
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-[#071f2d] dark:hover:bg-[#144358] text-[#0a2c3d] dark:text-white border border-slate-200 dark:border-[#144358] rounded-xl text-xs font-black transition-all"
          >
            <FileSearch className="w-4 h-4 shrink-0 text-[#207281] dark:text-teal-300" />
            <span>{isEn ? "Browse Resumes" : "استعرض السير المتاحة"}</span>
          </Link>
        </div>
      </div>

      {/* Trust Badge */}
      <div className="mt-8 text-xs font-bold text-slate-600 dark:text-slate-300">
        {isEn
          ? "Kafaa Recruitment Company • Musaned License: 4027836"
          : "شركة كفاءة للاستقدام • ترخيص مساند: 4027836"}
      </div>
    </div>
  );
}
