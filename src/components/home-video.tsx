"use client";

import React from "react";
import Link from "next/link";
import { 
  Video, 
  ShieldCheck, 
  ArrowLeft, 
  Clock, 
  Award 
} from "lucide-react";

interface VideoItem {
  id: string;
  title: string;
  desc: string;
  src: string;
  poster: string;
}

const VIDEOS: VideoItem[] = [
  {
    id: "video-1",
    title: "خطوات الاستقدام الرقمية الميسرة",
    desc: "شاهد بدقة وسرعة كيفية تصفح واختيار السيرة الذاتية المناسبة لأسرتك وتوثيق العقد إلكترونياً بخطوات ميسرة.",
    src: "/imgs/WhatsApp%20Video%202026-09-23%20at%201.50.57%20PM.mp4",
    poster: "/imgs/campaign-hd-1.jpeg",
  },
  {
    id: "video-2",
    title: "معايير الجودة والضمان في كفاءة",
    desc: "تعرف على آليات الفحص الطبي الشامل، التدريب الميداني قبل السفر، والضمان الذهبي لحماية حقوق أسرتك بالكامل.",
    src: "/imgs/WhatsApp%20Video%202026-09-23%20at%201.51.10%20PM.mp4",
    poster: "/imgs/campaign-hd-5.jpeg",
  },
];

export function HomeVideo() {
  return (
    <section className="py-20 bg-[#f8fafc] border-b border-[#e8edf0]" id="video-guide">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-xs font-bold border border-[#288596]/20">
            <Video className="w-4 h-4 text-[#288596]" />
            <span>الدليل المرئي التوضيحي</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
            شاهد كيف تبدأ رحلة استقدامك <span className="text-[#288596]">مع كفاءة</span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto">
            مقاطع فيديو توضيحية لنرافقك خطوة بخطوة في رحلة اختيار واستقدام العمالة المنزلية عبر منصة مساند الرسمية.
          </p>
        </div>

        {/* 9:16 Aspect Ratio Videos Side-by-Side (Clean & High Quality) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 max-w-3xl mx-auto mb-14">
          {VIDEOS.map((vid) => (
            <div key={vid.id} className="flex flex-col items-center w-full max-w-[340px] mx-auto">
              
              {/* Clean 9:16 Vertical Video Container without any device frames */}
              <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden bg-black shadow-xl border border-slate-200">
                <video
                  src={vid.src}
                  poster={vid.poster}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                >
                  متصفحك لا يدعم تشغيل الفيديو.
                </video>
              </div>

              {/* Video Title & Info */}
              <div className="mt-4 text-center space-y-1.5 px-2">
                <h3 className="font-extrabold text-base text-[#0a2c3d]">
                  {vid.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {vid.desc}
                </p>
              </div>

            </div>
          ))}
        </div>

        {/* CTA & Trust Strip */}
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <Link
            href="/workers"
            className="inline-flex items-center gap-3 px-8 py-3.5 rounded-xl bg-[#288596] hover:bg-[#1e6b7a] text-white text-xs sm:text-sm font-bold shadow-md hover:scale-105 transition-all"
          >
            <span>ابدأ استعراض السير الذاتية الآن</span>
            <ArrowLeft className="w-4 h-4 text-white" />
          </Link>

          {/* 3 Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex items-center gap-3 text-right">
              <div className="w-10 h-10 rounded-xl bg-[#288596]/10 flex items-center justify-center text-[#288596] shrink-0">
                <Clock className="w-5 h-5 text-[#288596]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#0a2c3d]">سرعة في الإنجاز</h4>
                <p className="text-[11px] text-slate-500">توثيق فوري ومباشر عبر مساند</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex items-center gap-3 text-right">
              <div className="w-10 h-10 rounded-xl bg-[#c5a059]/10 flex items-center justify-center text-[#c5a059] shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#c5a059]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#0a2c3d]">ضمان استبدال رسمي</h4>
                <p className="text-[11px] text-slate-500">حماية كاملة لمدة 90 يوماً معتمدة</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex items-center gap-3 text-right">
              <div className="w-10 h-10 rounded-xl bg-[#288596]/10 flex items-center justify-center text-[#288596] shrink-0">
                <Award className="w-5 h-5 text-[#288596]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#0a2c3d]">فحص طبي معتمد</h4>
                <p className="text-[11px] text-slate-500">مراكز Wafid الصحية المعتمدة دولياً</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
