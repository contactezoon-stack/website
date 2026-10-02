import React from "react";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#f8fafb] via-white to-[#edf7f9] text-slate-800 select-none p-6"
      dir="rtl"
    >
      {/* Background Soft Ambient Glows */}
      <div className="absolute top-1/3 -right-24 w-80 h-80 bg-[#207281]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 -left-24 w-80 h-80 bg-teal-300/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Loader Content */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Animated Emblem + Spinning Ring Container */}
        <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
          {/* Outer Rotating Glowing Ring */}
          <div className="absolute inset-0 rounded-full border-3 border-transparent border-t-[#207281] border-r-[#207281]/40 border-b-teal-400/20 animate-spin [animation-duration:1.2s]" />
          
          {/* Inner Counter-Rotating Soft Ring */}
          <div className="absolute inset-1.5 rounded-full border-2 border-transparent border-b-[#0a2c3d]/60 border-l-[#207281]/30 animate-spin [animation-duration:2s] [animation-direction:reverse]" />

          {/* Center Emblem with Breathing Glow */}
          <div className="relative w-14 h-14 rounded-2xl bg-white shadow-lg shadow-[#207281]/15 border border-[#207281]/20 flex items-center justify-center p-2.5 transition-transform">
            <Image
              src="/logo-emblem.svg"
              alt="شعار كفاءة"
              width={38}
              height={38}
              priority
              className="w-full h-full object-contain filter drop-shadow-2xs animate-pulse"
            />
          </div>
        </div>

        {/* Brand Heading & Text */}
        <h2 className="text-xl sm:text-2xl font-black text-[#0a2c3d] tracking-tight">
          كفاءة للإستقدام
        </h2>
        <div className="flex items-center gap-1.5 mt-2 text-xs sm:text-sm font-semibold text-slate-500">
          <span>جاري تحميل الصفحة</span>
          <span className="inline-flex gap-0.5 font-bold">
            <span className="animate-bounce [animation-delay:0ms]">.</span>
            <span className="animate-bounce [animation-delay:150ms]">.</span>
            <span className="animate-bounce [animation-delay:300ms]">.</span>
          </span>
        </div>

        {/* Trust & License pill at bottom */}
        <div className="mt-8 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-2xs text-[11px] font-bold text-slate-600">
          <ShieldCheck className="w-3.5 h-3.5 text-[#207281]" />
          <span>منصة معتمدة | ترخيص مساند رقم: 4027836</span>
        </div>
      </div>
    </div>
  );
}
