"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, 
  ShieldCheck, 
  ArrowLeft, 
  Clock
} from "lucide-react";

export function HomeTracker() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setError("يرجى إدخال رقم الهوية الوطنية أو رقم الطلب");
      return;
    }
    setError("");
    router.push(`/track?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <section className="py-20 bg-gradient-to-b from-[#f0f7f8] via-[#f8fafb] to-white border-b border-[#e8edf0] relative overflow-hidden">
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-4 mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white text-[#288596] text-xs font-mono font-bold border border-[#288596]/20 shadow-2xs">
            <Clock className="w-4 h-4 text-[#288596]" />
            <span>نظام التتبع المباشر للطلبات (Live Tracker)</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
            تتبع مسار استقدام خادمتك لحظة بلحظة
          </h2>

          <p className="text-xs sm:text-sm text-[#5c727d] max-w-xl mx-auto leading-relaxed">
            أدخل رقم الهوية الوطنية لصاحب العمل أو رقم عقد مساند / كود الطلب لمشاهدة التحديثات المباشرة ومراحل الاستقدام.
          </p>
        </div>

        {/* Search Box Card */}
        <div className="bg-white rounded-2xl p-5 sm:p-7 shadow-[0_12px_40px_rgba(40,133,150,0.08)] border border-[#e8edf0] text-[#212529] max-w-2xl mx-auto">
          <form onSubmit={handleTrack} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="رقم الهوية الوطنية (10 أرقام) أو رمز الطلب (KFR-ORD...)"
                  className="w-full bg-[#fbfcfc] border border-[#e8edf0] rounded-xl py-3.5 px-4 pr-11 text-xs sm:text-sm text-[#0a2c3d] font-bold placeholder:text-[#868e96] focus:outline-hidden focus:border-[#288596] focus:ring-2 focus:ring-[#288596]/15 transition-all font-mono"
                  dir="rtl"
                />
                <Search className="w-4 h-4 text-[#288596] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <button
                type="submit"
                className="bg-[#288596] hover:bg-[#1e6b7a] text-white py-3.5 px-7 rounded-xl text-xs font-bold transition-all shadow-[0_4px_14px_rgba(40,133,150,0.25)] hover:shadow-[0_6px_20px_rgba(40,133,150,0.35)] flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <span>استعلام الآن</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <p className="text-xs text-[#dc2626] font-bold pt-1">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 text-[11px] text-[#5c727d] border-t border-[#f0f4f5]">
              <span>مثال: 1084592011 أو KFR-2026-8821</span>
              <span className="flex items-center gap-1.5 text-[#288596] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                استعلام آمن ومحمي 100%
              </span>
            </div>
          </form>
        </div>

        {/* 5-Stages Visual Stepper Preview */}
        <div className="mt-12 pt-10 border-t border-[#e8edf0]">
          <div className="text-center text-xs text-[#5c727d] mb-8 font-mono font-bold tracking-wider">
            المراحل الخمس لرحلة الاستقدام عبر منصة مساند
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 text-center">
            <div className="bg-white border border-[#e8edf0] p-4 rounded-xl shadow-2xs hover:border-[#288596]/40 transition-all">
              <span className="text-[10px] font-mono font-bold text-[#288596] block mb-1">المرحلة 1</span>
              <div className="text-xs font-bold text-[#0a2c3d]">عقد مساند</div>
              <div className="text-[10px] text-[#5c727d] mt-1">توثيق الرسوم</div>
            </div>

            <div className="bg-white border border-[#e8edf0] p-4 rounded-xl shadow-2xs hover:border-[#288596]/40 transition-all">
              <span className="text-[10px] font-mono font-bold text-[#288596] block mb-1">المرحلة 2</span>
              <div className="text-xs font-bold text-[#0a2c3d]">إصدار التأشيرة</div>
              <div className="text-[10px] text-[#5c727d] mt-1">تفويض السفارة</div>
            </div>

            <div className="bg-white border border-[#e8edf0] p-4 rounded-xl shadow-2xs hover:border-[#288596]/40 transition-all">
              <span className="text-[10px] font-mono font-bold text-[#288596] block mb-1">المرحلة 3</span>
              <div className="text-xs font-bold text-[#0a2c3d]">الفحص الطبي</div>
              <div className="text-[10px] text-[#5c727d] mt-1">اعتماد Wafid</div>
            </div>

            <div className="bg-white border border-[#e8edf0] p-4 rounded-xl shadow-2xs hover:border-[#288596]/40 transition-all">
              <span className="text-[10px] font-mono font-bold text-[#288596] block mb-1">المرحلة 4</span>
              <div className="text-xs font-bold text-[#0a2c3d]">تذكرة الطيران</div>
              <div className="text-[10px] text-[#5c727d] mt-1">تحديد الوصول</div>
            </div>

            <div className="bg-white border border-[#e8edf0] p-4 rounded-xl col-span-2 sm:col-span-1 shadow-2xs hover:border-[#288596]/40 transition-all">
              <span className="text-[10px] font-mono font-bold text-[#288596] block mb-1">المرحلة 5</span>
              <div className="text-xs font-bold text-[#0a2c3d]">التسليم للعميل</div>
              <div className="text-[10px] text-[#5c727d] mt-1">بدء الضمان 90 يوماً</div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
