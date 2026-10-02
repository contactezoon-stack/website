import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Home, Search } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6 bg-gradient-to-br from-[#f8fafb] via-white to-[#edf7f9] text-slate-800 relative overflow-hidden select-none"
      dir="rtl"
    >
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 -right-32 w-96 h-96 bg-[#207281]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-teal-300/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg bg-white/90 backdrop-blur-xl rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-2xl shadow-slate-900/5 text-center">
        {/* Logo */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#207281]/10 border border-[#207281]/20 p-2.5 mb-6 group hover:scale-105 transition-transform">
          <Image
            src="/logo-emblem.svg"
            alt="شعار كفاءة للإستقدام"
            width={40}
            height={40}
            className="w-full h-full object-contain filter drop-shadow-2xs"
          />
        </div>

        {/* 404 Badge */}
        <div className="text-6xl sm:text-7xl font-black bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] bg-clip-text text-transparent tracking-tighter">
          404
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-3 tracking-tight">
          الصفحة المطلوبة غير موجودة
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2 font-medium leading-relaxed max-w-sm mx-auto">
          يبدو أن الرابط الذي تحاول الوصول إليه غير صحيح، أو تم نقله أو حذفه من المنصة.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] hover:from-[#082230] hover:to-[#17545f] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#207281]/20 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          <Link
            href="/workers"
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm border border-slate-200/80 transition-colors flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4 text-slate-500" />
            <span>تصفح السير الذاتية</span>
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 text-xs text-slate-400">
          <span>مكتب كفاءة للإستقدام | ترخيص مساند رقم 4027836</span>
        </div>
      </div>
    </div>
  );
}
