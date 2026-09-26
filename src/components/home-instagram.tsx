"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  ExternalLink, 
  Heart, 
  Sparkles, 
  ArrowLeft, 
  CheckCircle2 
} from "lucide-react";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const INSTAGRAM_POSTS = [
  {
    id: 1,
    image: "/imgs/campaign-hd-1.jpeg",
    title: "زاويتك المفضلة جاهزة لروقان اليوم",
    tag: "روقان وراحة",
    likes: "1,240",
  },
  {
    id: 2,
    image: "/imgs/campaign-hd-2.jpeg",
    title: "مع كفاءة خففي زحمة يومك وقوائم المهام",
    tag: "تسهيل المهام",
    likes: "980",
  },
  {
    id: 3,
    image: "/imgs/campaign-hd-3.jpeg",
    title: "وأنتِ بمكانك... تجربة بيت فندقي 5 نجوم",
    tag: "فندقية ورفاهية",
    likes: "1,520",
  },
  {
    id: 5,
    image: "/imgs/campaign-hd-5.jpeg",
    title: "التفاصيل تفرق! كفاءة تهتم بكل صغيرة وكبيرة",
    tag: "دقة وجودة",
    likes: "890",
  },
  {
    id: 6,
    image: "/imgs/campaign-hd-6.jpeg",
    title: "عزيمة فجأة؟ بيتك دايم جاهز ويواجه الضيوف",
    tag: "ضيافة وترحيب",
    likes: "1,110",
  },
  {
    id: 10,
    image: "/imgs/campaign-hd-10.jpeg",
    title: "ليست عاملة فقط... شريكة حياتك اليومية",
    tag: "استقرار الأسرة",
    likes: "1,340",
  },
];

export function HomeInstagram() {
  return (
    <section className="py-20 bg-white border-b border-[#e8edf0] relative overflow-hidden" id="instagram-feed">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header with Instagram Branding */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#833ab4]/10 via-[#fd1d1d]/10 to-[#fcb045]/10 text-[#d62976] text-xs font-mono font-bold mb-2 border border-[#d62976]/20">
              <InstagramIcon className="w-3.5 h-3.5 text-[#d62976]" />
              <span>حسابنا الرسمي على إنستغرام</span>
            </div>
            
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
              كفاءة في <span className="bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] bg-clip-text text-transparent">يومياتكم</span> عبر إنستغرام
            </h2>
            
            <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl leading-relaxed">
              تابعونا على <strong className="text-[#0a2c3d]">@with.kafaa</strong> للاطلاع على أحدث عروض السير، نصائح تنظيم المنزل، وتغطيات وصول العمالة وتجارب عملائنا.
            </p>
          </div>

          {/* Follow Button */}
          <a
            href="https://www.instagram.com/with.kafaa/"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white text-xs font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
          >
            <InstagramIcon className="w-4 h-4 text-white" />
            <span>متابعة @with.kafaa</span>
            <ExternalLink className="w-3.5 h-3.5 text-white/80" />
          </a>
        </div>

        {/* Gallery Grid of 6 Real Instagram Campaign Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {INSTAGRAM_POSTS.map((post) => (
            <a
              key={post.id}
              href="https://www.instagram.com/with.kafaa/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 block"
            >
              {/* Image Container (Aspect 4:5 Portrait) */}
              <div className="relative aspect-4/5 w-full overflow-hidden bg-slate-100">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Top Instagram Badge */}
                <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-white text-[10px] font-bold border border-white/20 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]"></span>
                    <span>{post.tag}</span>
                  </span>
                </div>

                <div className="absolute top-3.5 left-3.5">
                  <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/25 group-hover:bg-[#d62976] transition-colors">
                    <InstagramIcon className="w-4 h-4" />
                  </div>
                </div>

                {/* Bottom Content */}
                <div className="absolute bottom-0 inset-x-0 p-5 space-y-2 text-white">
                  <h3 className="font-extrabold text-sm sm:text-base leading-snug line-clamp-2 drop-shadow-sm group-hover:text-[#ffe082] transition-colors">
                    {post.title}
                  </h3>

                  <div className="flex items-center justify-between text-xs text-white/80 pt-1 border-t border-white/20">
                    <span className="flex items-center gap-1 text-[11px] font-mono">
                      <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                      <span>{post.likes} تفاعل</span>
                    </span>
                    <span className="text-[11px] font-bold text-white/90 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      <span>مشاهدة البوست</span>
                      <ArrowLeft className="w-3 h-3 text-white" />
                    </span>
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Footer Instagram Banner */}
        <div className="mt-12 bg-gradient-to-r from-[#f0f8f9] via-white to-[#fbfcfc] rounded-2xl p-6 border border-[#288596]/20 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3.5 text-right">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#833ab4] via-[#fd1d1d] to-[#fcb045] flex items-center justify-center text-white shadow-md shrink-0">
              <InstagramIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base text-[#0a2c3d]">
                انضم إلى أكثر من 15,000 متابع على إنستغرام كفاءة
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                تغطيات حية لوصول العمالة من مطارات المملكة، إرشادات قانونية، وجديد المهن المتاحة.
              </div>
            </div>
          </div>

          <a
            href="https://www.instagram.com/with.kafaa/"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-6 py-3 rounded-xl bg-[#0a2c3d] hover:bg-[#288596] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2"
          >
            <span>زيارة الحساب @with.kafaa</span>
            <ExternalLink className="w-3.5 h-3.5 text-white/80" />
          </a>
        </div>

      </div>
    </section>
  );
}
