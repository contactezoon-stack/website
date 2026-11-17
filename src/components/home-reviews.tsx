"use client";

import React, { useEffect, useState, useRef } from "react";
import { 
  Star, 
  ExternalLink, 
  ShieldCheck, 
  Navigation,
  CheckCircle2,
  MessageSquarePlus,
  ChevronRight,
  ChevronLeft
} from "lucide-react";

interface GoogleReviewItem {
  id: string;
  authorName: string;
  authorPhotoUrl: string | null;
  rating: number;
  relativeTimeDescription: string;
  text: string;
  badge?: string;
  isGoogleVerified?: boolean;
}

interface GoogleReviewsData {
  source: string;
  rating: number;
  totalReviews: number;
  googleMapsUrl: string;
  reviews: GoogleReviewItem[];
}

const DEFAULT_DATA: GoogleReviewsData = {
  source: "verified_cache",
  rating: 4.4,
  totalReviews: 1554,
  googleMapsUrl: "https://maps.google.com/?cid=7474591436681583481",
  reviews: [
    {
      id: "review-1",
      authorName: "حسام العيسى",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل أسبوعين",
      text: "من أفضل المكاتب اللي اتعامل معها، وأخص بالذكر الأخ شايع البدراني تابع معي وكان وسيع صدر يرد على جميع الاتصالات. والأهم من ذلك يجيبوا لك العمالة على الوقت بالضبط، اتفاقي معهم 45 يوم وجات على الموعد، بالإضافة إلى حسن اختيار العمالة.",
      badge: "استقدام عمالة منزلية",
      isGoogleVerified: true,
    },
    {
      id: "review-2",
      authorName: "منيرة اللاحم",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل 3 أسابيع",
      text: "المكتب جدير بالثقة وجت العاملة خلال المدة المحددة 👌🏼 والأخت سحر كانت متعاونة جداً وما قصرت أبد الله يسعدها.. خدمة متميزة وسرعة فائقة في الرد على الاستفسارات والمتابعة أولاً بأول 🌸",
      badge: "استقدام من الفلبين",
      isGoogleVerified: true,
    },
    {
      id: "review-3",
      authorName: "خالد الديري",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل شهر",
      text: "مكتب كفاءة مكتب مميز يستحق الإشادة، لأول مرة تعاملت معهم فوجدت رقي تام في التعامل ومصداقية عالية في المواعيد وهذا جانب مهم يبحث عنه كل عميل. شكراً لجهودكم وتفانيكم وفقكم الله لكل خير 🌹",
      badge: "توثيق مساند",
      isGoogleVerified: true,
    },
    {
      id: "review-4",
      authorName: "أبو عادل الحربي",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل شهر",
      text: "صراحة مكتب صادق في مواعيده وتعامله، وقمة في اللباقة والصدق وحسن المتابعة من لحظة التعاقد وحتى وصول العاملة للمطار واستلامها. هنيئاً للمكتب بهكذا كوادر، أنصح بشدة بالتعامل معهم.",
      badge: "استقدام عمالة منزلية",
      isGoogleVerified: true,
    },
    {
      id: "review-5",
      authorName: "سلطان الحربي",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل شهر ونصف",
      text: "تعاملت مع مكاتب كثيرة في السابق... ولكن مع كفاءة للأمانة التجربة ممتازة واحترافية، استقدمت عاملة وجت بشهرين وأربعة أيام فقط مع فحص طبي سليم، وتجاوب المكتب سريع في كل وقت.",
      badge: "استقدام من كينيا",
      isGoogleVerified: true,
    },
    {
      id: "review-6",
      authorName: "عبدالله بن فهد التميمي",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل شهرين",
      text: "أشكر القائمين على مكتب كفاءة بعنيزة على المصداقية والوضوح من البداية. العاملة وصلت مدربة ومتقنة لشغل البيت ومطابقة للفيديو والسيرة الذاتية بنسبة 100%.",
      badge: "استقدام من إندونيسيا",
      isGoogleVerified: true,
    },
    {
      id: "review-7",
      authorName: "أم عبدالعزيز الشمري",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل شهرين",
      text: "تجربتي الأولى معهم ولن تكون الأخيرة بإذن الله، تعامل راقي ومتابعة مستمرة عبر الواتساب حتى بعد وصول العاملة للاطمئنان على سير العمل والتأقلم داخل المنزل.",
      badge: "رعاية كبار السن",
      isGoogleVerified: true,
    },
    {
      id: "review-8",
      authorName: "فهد ناصر السبيعي",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل 3 أشهر",
      text: "سرعة إنجاز غير متوقعة عبر منصة مساند، والإجراءات كانت سلسة جداً وبدون أي تعقيد. العاملة ممتازة ومتقنة لأعمال المنزل والطبخ. بارك الله في جهودكم وفريق عملكم المتميز.",
      badge: "طباخة وعاملة منزلية",
      isGoogleVerified: true,
    },
    {
      id: "review-9",
      authorName: "سارة العتيبي",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل 3 أشهر",
      text: "من أصدق مكاتب الاستقدام بالقصيم. دقة بالوقت وأمانة بالتعامل والموظفين قمة في الاحترام وتسهيل الإجراءات واختيار الكفاءات المؤهلة. شكراً كفاءة.",
      badge: "استقدام من الفلبين",
      isGoogleVerified: true,
    },
    {
      id: "review-10",
      authorName: "د. محمد الصالحي",
      authorPhotoUrl: null,
      rating: 5,
      relativeTimeDescription: "قبل 4 أشهر",
      text: "ما يميز كفاءة هو خدمة ما بعد الوصول، اهتمام بمتابعة العاملة والتأكد من ملاءمتها لاحتياجات الأسرة وتسهيل إصدار الإقامة والفحص في وقت قياسي. خدمة متكاملة واحترافية تستحق التقدير.",
      badge: "استقدام من سريلانكا",
      isGoogleVerified: true,
    },
  ],
};

import { useTranslation } from "@/i18n/context";

// Google "G" Icon Component
function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function HomeReviews() {
  const { t, locale, direction } = useTranslation();
  const [data, setData] = useState<GoogleReviewsData>(DEFAULT_DATA);
  const [activeIndex, setActiveIndex] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/google-reviews")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (isMounted && json && json.reviews?.length > 0) {
          setData(json);
        }
      })
      .catch((err) => console.log("Google reviews fetch error:", err));

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 1024) {
        setActiveIndex(1);
      } else {
        setActiveIndex(0);
      }
    }
  }, []);

  // Update active index naturally on scroll by finding the card closest to center
  const handleScroll = () => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;

    let closestIdx = 0;
    let minDiff = Infinity;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardRect = card.getBoundingClientRect();
      const cardCenter = cardRect.left + cardRect.width / 2;
      const diff = Math.abs(containerCenter - cardCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });

    setActiveIndex(closestIdx);
  };

  // Scroll directly to center a specific review index
  const goToIndex = (newIndex: number) => {
    if (!scrollRef.current || data.reviews.length === 0) return;
    const boundedIndex = Math.max(0, Math.min(newIndex, data.reviews.length - 1));
    setActiveIndex(boundedIndex);

    const targetCard = cardRefs.current[boundedIndex];
    if (targetCard) {
      targetCard.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  };

  // Scroll arrow handler
  const scroll = (scrollDir: "next" | "prev") => {
    if (data.reviews.length === 0) return;
    if (scrollDir === "next") {
      goToIndex(activeIndex < data.reviews.length - 1 ? activeIndex + 1 : 0);
    } else {
      goToIndex(activeIndex > 0 ? activeIndex - 1 : data.reviews.length - 1);
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-white dark:bg-[#061822] border-b border-[#e8edf0] dark:border-[#144358] overflow-hidden" id="about" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-4 border-b border-[#edf2f4] dark:border-[#144358]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-teal-950/40 text-[#288596] dark:text-teal-300 text-xs font-mono font-bold mb-2 border border-[#288596]/20 dark:border-teal-700/40">
              <GoogleIcon className="w-4 h-4 shrink-0" />
              <span>{t.home.reviews.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
              {t.home.reviews.title}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={data.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 bg-[#fbfcfc] dark:bg-[#071f2d] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535] px-4 py-2 rounded-xl border border-[#e8edf0] dark:border-[#144358] hover:border-[#288596]/30 dark:hover:border-teal-500/50 shadow-2xs shrink-0 transition-all text-[#0a2c3d] dark:text-white"
              title={locale === "en" ? "Open reviews on Google Maps" : "فتح صفحة التقييمات في خرائط جوجل"}
            >
              <GoogleIcon className="w-4 h-4 shrink-0" />
              <div className="flex text-[#288596]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#288596]" />
                ))}
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <span className="font-extrabold text-[#0a2c3d] dark:text-white">
                  {data.rating} / 5
                </span>
                <span className="text-[#5c727d] dark:text-slate-300 font-medium hidden sm:inline">
                  (+{data.totalReviews} {locale === "en" ? "verified reviews" : "تقييم موثق"})
                </span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-[#5c727d] dark:text-slate-300 group-hover:text-[#288596] transition-colors" />
            </a>

            {/* Slider Navigation Arrows */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => scroll("prev")}
                className="w-10 h-10 rounded-xl bg-white dark:bg-[#071f2d] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535] border border-[#e8edf0] dark:border-[#144358] hover:border-[#288596]/30 text-[#0a2c3d] dark:text-white hover:text-[#288596] flex items-center justify-center transition-all shadow-2xs active:scale-95 cursor-pointer"
                title={locale === "en" ? "Previous reviews" : "التقييمات السابقة"}
                aria-label={locale === "en" ? "Previous reviews" : "التقييمات السابقة"}
              >
                {direction === "rtl" ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </button>

              <button
                onClick={() => scroll("next")}
                className="w-10 h-10 rounded-xl bg-[#288596] hover:bg-[#1e6b7a] text-white flex items-center justify-center transition-all shadow-xs active:scale-95 cursor-pointer"
                title={locale === "en" ? "Next reviews" : "التقييمات التالية"}
                aria-label={locale === "en" ? "Next reviews" : "التقييمات التالية"}
              >
                {direction === "rtl" ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Header Sub-bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div className="text-xs font-bold text-[#288596] uppercase tracking-wider font-mono">
            {t.home.reviews.latestReviews}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#288596] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#288596] shrink-0" />
            <span>{t.home.reviews.verifiedGoogle}</span>
          </div>
        </div>

        {/* Reviews Slider Container with Centered Spotlight */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-6 pt-5 px-2 -mx-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden items-center"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {data.reviews.map((r, idx) => {
            const isCenter = idx === activeIndex;

            return (
              <div
                key={r.id || idx}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => goToIndex(idx)}
                className={`snap-center shrink-0 transition-all duration-300 rounded-2xl flex flex-col justify-between select-none relative cursor-pointer
                  ${
                    isCenter
                      ? "w-[85vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] bg-gradient-to-b from-[#f2f9fa] via-white to-white dark:from-[#0d2a3a] dark:via-[#0b2535] dark:to-[#0b2535] border-2 border-[#288596] dark:border-[#2ba0b5] shadow-[0_16px_36px_rgba(40,133,150,0.16)] ring-4 ring-[#288596]/10 dark:ring-[#2ba0b5]/20 lg:scale-[1.04] -translate-y-1.5 z-10"
                      : "w-[85vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-[#144358] hover:border-[#288596]/40 dark:hover:border-teal-500/40 shadow-xs lg:scale-95 opacity-70 hover:opacity-100 hover:scale-[0.98]"
                  }
                  p-5 sm:p-5.5 space-y-3
                `}
              >
                {/* Top Badge for Prominent Center Card */}
                {isCenter && (
                  <div className={`absolute -top-3 ${direction === "rtl" ? "right-6" : "left-6"} bg-[#288596] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1`}>
                    <Star className="w-3 h-3 fill-white text-white" />
                    <span>{locale === "en" ? "Featured Experience" : "تجربة مميزة"}</span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex text-[#288596]">
                      {[...Array(r.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#288596]" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#868e96] dark:text-slate-400 font-mono">
                      {r.relativeTimeDescription}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#212529] dark:text-slate-100 leading-relaxed font-medium min-h-[58px]">
                    "{r.text}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#f0f4f5] dark:border-[#144358] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {r.authorPhotoUrl ? (
                      <img
                        src={r.authorPhotoUrl}
                        alt={r.authorName}
                        className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#e8edf0] dark:border-[#144358]"
                      />
                    ) : (
                      <div
                        className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 border transition-colors ${
                          isCenter
                            ? "bg-[#288596] text-white border-[#288596]"
                            : "bg-[#f0f8f9] dark:bg-[#071f2d] text-[#288596] dark:text-teal-300 border-[#288596]/15 dark:border-[#144358]"
                        }`}
                      >
                        {r.authorName.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0a2c3d] dark:text-white truncate">
                        {r.authorName}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-[#868e96] dark:text-slate-400">
                        <GoogleIcon className="w-2.5 h-2.5 shrink-0" />
                        <span>{locale === "en" ? "Verified Google Client" : "عميل معتمد على Google"}</span>
                      </div>
                    </div>
                  </div>

                  {r.badge && (
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 transition-colors ${
                        isCenter
                          ? "bg-[#e8f6f8] dark:bg-teal-950/60 text-[#1e6b7a] dark:text-teal-300 border-[#288596]/30 dark:border-teal-700/50 font-semibold"
                          : "bg-[#f8fafb] dark:bg-[#071f2d] text-[#5c727d] dark:text-slate-300 border-[#e8edf0] dark:border-[#144358]"
                      }`}
                    >
                      {r.badge}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Slider Bottom Controls: Compact & Proportionate */}
        <div className="mt-6 pt-5 border-t border-[#edf2f4] dark:border-[#144358] flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Compact & Elegant Pagination Pill */}
          <div className="flex items-center gap-3 order-2 sm:order-1 bg-[#f8fafb] dark:bg-[#071f2d] px-3.5 py-1.5 rounded-full border border-[#e8edf0] dark:border-[#144358] shadow-2xs">
            <div className="flex items-center gap-1 text-xs font-mono font-bold text-[#0a2c3d] dark:text-white">
              <span className="text-[#288596] dark:text-teal-300">{activeIndex + 1}</span>
              <span className="text-[#868e96] dark:text-slate-400 font-normal">/</span>
              <span className="text-[#868e96] dark:text-slate-400 font-normal">{data.reviews.length}</span>
            </div>

            <div className="h-3 w-px bg-[#e8edf0] dark:bg-[#144358]" />

            {/* Compact Mini Dots */}
            <div className="flex items-center gap-1">
              {data.reviews.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goToIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    i === activeIndex
                      ? "w-4 bg-[#288596]"
                      : "w-1.5 bg-[#d1d9dd] hover:bg-[#288596]/50"
                  }`}
                  title={`${locale === "en" ? "Go to review" : "الانتقال للتقييم"} ${i + 1}`}
                  aria-label={`${locale === "en" ? "Go to review" : "انتقال للتقييم"} ${i + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Quick Action Links */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 order-1 sm:order-2 w-full sm:w-auto">
            <a
              href={data.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-[#f0f8f9] hover:bg-[#e4f3f5] text-[#288596] border border-[#288596]/20 px-4 py-2.5 rounded-xl transition-all shadow-2xs text-center"
            >
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span>{t.home.reviews.viewGoogleMaps}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>

            <a
              href={data.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-[#288596] hover:bg-[#1e6b7a] text-white px-4 py-2.5 rounded-xl shadow-xs transition-all text-center"
            >
              <MessageSquarePlus className="w-3.5 h-3.5 shrink-0" />
              <span>{t.home.reviews.addReview}</span>
            </a>
          </div>

        </div>

      </div>
    </section>
  );
}
