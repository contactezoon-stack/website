"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Star,
  ExternalLink,
  Navigation,
  CheckCircle2,
  MessageSquarePlus,
  ChevronRight,
  ChevronLeft,
  MapPin,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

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
  isConfigured: boolean;
  rating: number | null;
  totalReviews: number | null;
  googleMapsUrl: string;
  reviews: GoogleReviewItem[];
}

const DEFAULT_MAPS_URL = "https://maps.google.com/?cid=7474591436681583481";

function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
  const [data, setData] = useState<GoogleReviewsData>({
    source: "loading",
    isConfigured: false,
    rating: null,
    totalReviews: null,
    googleMapsUrl: DEFAULT_MAPS_URL,
    reviews: [],
  });
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/google-reviews")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: GoogleReviewsData | null) => {
        if (!isMounted || !json) return;
        const live = Boolean(json.isConfigured && Array.isArray(json.reviews) && json.reviews.length > 0);
        setData({
          source: json.source || "unconfigured",
          isConfigured: live,
          rating: typeof json.rating === "number" ? json.rating : null,
          totalReviews: typeof json.totalReviews === "number" ? json.totalReviews : null,
          googleMapsUrl: json.googleMapsUrl || DEFAULT_MAPS_URL,
          reviews: live ? json.reviews : [],
        });
        if (live && typeof window !== "undefined" && window.innerWidth >= 1024 && json.reviews.length > 1) {
          setActiveIndex(1);
        } else {
          setActiveIndex(0);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setData((prev) => ({
          ...prev,
          source: "error",
          isConfigured: false,
          reviews: [],
        }));
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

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

  const scroll = (scrollDir: "next" | "prev") => {
    if (data.reviews.length === 0) return;
    if (scrollDir === "next") {
      goToIndex(activeIndex < data.reviews.length - 1 ? activeIndex + 1 : 0);
    } else {
      goToIndex(activeIndex > 0 ? activeIndex - 1 : data.reviews.length - 1);
    }
  };

  const hasLiveReviews = data.isConfigured && data.reviews.length > 0;

  return (
    <section
      className="py-12 sm:py-16 bg-white dark:bg-[#061822] border-b border-[#e8edf0] dark:border-[#144358] overflow-hidden"
      id="about"
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-4 border-b border-[#edf2f4] dark:border-[#144358]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-teal-950/40 text-[#207281] dark:text-teal-300 text-xs font-mono font-bold mb-2 border border-[#207281]/20 dark:border-teal-700/40">
              <GoogleIcon className="w-4 h-4 shrink-0" />
              <span>{t.home.reviews.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
              {t.home.reviews.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={data.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 min-h-[44px] bg-[#fbfcfc] dark:bg-[#071f2d] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535] px-4 py-2 rounded-xl border border-[#e8edf0] dark:border-[#144358] hover:border-[#207281]/40 dark:hover:border-teal-500/50 shadow-2xs shrink-0 transition-all text-[#0a2c3d] dark:text-white"
              title={locale === "en" ? "Open reviews on Google Maps" : "فتح صفحة التقييمات في خرائط جوجل"}
            >
              <GoogleIcon className="w-4 h-4 shrink-0" />
              {hasLiveReviews && data.rating !== null ? (
                <>
                  <div className="flex text-[#207281]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#207281]" />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs">
                    <span className="font-extrabold text-[#0a2c3d] dark:text-white">
                      {data.rating} / 5
                    </span>
                    {data.totalReviews !== null && (
                      <span className="text-slate-600 dark:text-slate-300 font-medium hidden sm:inline">
                        (+{data.totalReviews} {locale === "en" ? "reviews" : "تقييم"})
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <span className="text-xs font-bold text-[#0a2c3d] dark:text-white">
                  {locale === "en" ? "View Our Google Maps Profile" : "تقييماتنا على خرائط جوجل"}
                </span>
              )}
              <ExternalLink className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 group-hover:text-[#207281] transition-colors" />
            </a>

            {hasLiveReviews && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scroll("prev")}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-[#071f2d] hover:bg-[#f0f8f9] dark:hover:bg-[#0b2535] border border-[#e8edf0] dark:border-[#144358] hover:border-[#207281]/30 text-[#0a2c3d] dark:text-white hover:text-[#207281] flex items-center justify-center transition-all shadow-2xs active:scale-95 cursor-pointer"
                  title={locale === "en" ? "Previous reviews" : "التقييمات السابقة"}
                  aria-label={locale === "en" ? "Previous reviews" : "التقييمات السابقة"}
                >
                  {direction === "rtl" ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                </button>

                <button
                  type="button"
                  onClick={() => scroll("next")}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#207281] hover:bg-[#185a66] text-white flex items-center justify-center transition-all shadow-xs active:scale-95 cursor-pointer"
                  title={locale === "en" ? "Next reviews" : "التقييمات التالية"}
                  aria-label={locale === "en" ? "Next reviews" : "التقييمات التالية"}
                >
                  {direction === "rtl" ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4">
            {[0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="h-44 rounded-2xl border border-slate-200 dark:border-[#144358] bg-slate-50 dark:bg-[#071f2d] animate-pulse p-5"
              />
            ))}
          </div>
        ) : hasLiveReviews ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div className="text-xs font-bold text-[#207281] dark:text-teal-300 uppercase tracking-wider font-mono">
                {t.home.reviews.latestReviews}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#207281] dark:text-teal-300 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#207281] dark:text-teal-300 shrink-0" />
                <span>{t.home.reviews.verifiedGoogle}</span>
              </div>
            </div>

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
                          ? "w-[85vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] bg-gradient-to-b from-[#f2f9fa] via-white to-white dark:from-[#0d2a3a] dark:via-[#0b2535] dark:to-[#0b2535] border-2 border-[#207281] dark:border-[#2ba0b5] shadow-[0_16px_36px_rgba(32,114,129,0.16)] ring-4 ring-[#207281]/10 dark:ring-[#2ba0b5]/20 lg:scale-[1.03] -translate-y-1 z-10"
                          : "w-[85vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-[#144358] hover:border-[#207281]/40 dark:hover:border-teal-500/40 shadow-xs lg:scale-95 opacity-85 hover:opacity-100 hover:scale-[0.98]"
                      }
                      p-5 sm:p-5.5 space-y-3
                    `}
                  >
                    {isCenter && (
                      <div
                        className={`absolute -top-3 ${
                          direction === "rtl" ? "right-6" : "left-6"
                        } bg-[#207281] text-white text-xs font-bold px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1`}
                      >
                        <Star className="w-3 h-3 fill-white text-white" />
                        <span>{locale === "en" ? "Featured Review" : "تقييم مميز"}</span>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex text-[#207281]">
                          {[...Array(Math.max(1, Math.min(5, r.rating || 5)))].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#207281]" />
                          ))}
                        </div>
                        {r.relativeTimeDescription && (
                          <span className="text-xs text-slate-600 dark:text-slate-300 font-mono">
                            {r.relativeTimeDescription}
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-[#212529] dark:text-slate-100 leading-relaxed font-medium min-h-[58px]">
                        &ldquo;{r.text}&rdquo;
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
                                ? "bg-[#207281] text-white border-[#207281]"
                                : "bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 border-[#207281]/15 dark:border-[#144358]"
                            }`}
                          >
                            {r.authorName.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0a2c3d] dark:text-white truncate">
                            {r.authorName}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                            <GoogleIcon className="w-3 h-3 shrink-0" />
                            <span>{locale === "en" ? "Google Maps Review" : "تقييم خرائط Google"}</span>
                          </div>
                        </div>
                      </div>

                      {r.badge && (
                        <span
                          className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 transition-colors ${
                            isCenter
                              ? "bg-[#e8f6f8] dark:bg-teal-950/60 text-[#185a66] dark:text-teal-300 border-[#207281]/30 dark:border-teal-700/50 font-semibold"
                              : "bg-[#f8fafb] dark:bg-[#071f2d] text-slate-600 dark:text-slate-300 border-[#e8edf0] dark:border-[#144358]"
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

            <div className="mt-6 pt-5 border-t border-[#edf2f4] dark:border-[#144358] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 order-2 sm:order-1 bg-[#f8fafb] dark:bg-[#071f2d] px-3.5 py-1.5 rounded-full border border-[#e8edf0] dark:border-[#144358] shadow-2xs">
                <div className="flex items-center gap-1 text-xs font-mono font-bold text-[#0a2c3d] dark:text-white">
                  <span className="text-[#207281] dark:text-teal-300">{activeIndex + 1}</span>
                  <span className="text-slate-600 dark:text-slate-300 font-normal">/</span>
                  <span className="text-slate-600 dark:text-slate-300 font-normal">{data.reviews.length}</span>
                </div>

                <div className="h-3 w-px bg-[#e8edf0] dark:bg-[#144358]" />

                <div className="flex items-center gap-0.5">
                  {data.reviews.map((_, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => goToIndex(i)}
                      className="min-w-[28px] min-h-[36px] flex items-center justify-center cursor-pointer"
                      title={`${locale === "en" ? "Go to review" : "الانتقال للتقييم"} ${i + 1}`}
                      aria-label={`${locale === "en" ? "Go to review" : "الانتقال للتقييم"} ${i + 1}`}
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          i === activeIndex
                            ? "w-5 bg-[#207281]"
                            : "w-2 bg-slate-300 hover:bg-[#207281]/60"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 order-1 sm:order-2 w-full sm:w-auto">
                <a
                  href={data.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-bold bg-[#f0f8f9] hover:bg-[#e4f3f5] text-[#185a66] dark:bg-[#071f2d] dark:text-teal-300 border border-[#207281]/25 px-4 py-2.5 rounded-xl transition-all shadow-2xs text-center"
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span>{t.home.reviews.viewGoogleMaps}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>

                <a
                  href={data.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-bold bg-[#207281] hover:bg-[#185a66] text-white px-4 py-2.5 rounded-xl shadow-xs transition-all text-center"
                >
                  <MessageSquarePlus className="w-4 h-4 shrink-0" />
                  <span>{t.home.reviews.addReview}</span>
                </a>
              </div>
            </div>
          </>
        ) : (
          /* Honest fallback when Google Places / Featurable live integration is not configured */
          <div className="rounded-3xl border border-slate-200 dark:border-[#144358] bg-[#f8fafb] dark:bg-[#071f2d] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#0b2535] border border-slate-200 dark:border-[#144358] flex items-center justify-center shrink-0 shadow-2xs">
                <MapPin className="w-6 h-6 text-[#207281] dark:text-teal-300" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-extrabold text-[#0a2c3d] dark:text-white">
                  {locale === "en"
                    ? "Read Verified Customer Reviews on Google Maps"
                    : "اطلع على تقييمات عملائنا مباشرة عبر خرائط جوجل"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === "en"
                    ? "Live Google reviews synchronization is currently not active on this environment. You can browse all authentic client ratings and leave your feedback directly on our official Google Maps listing."
                    : "خدمة المزامنة التلقائية لتقييمات Google غير مفعلة حالياً في هذه البيئة. للاطلاع على آراء وتقييمات العملاء الحقيقية أو إضافة تقييمك، يمكنك زيارة صفحتنا الرسمية مباشرة على خرائط جوجل."}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto shrink-0">
              <a
                href={data.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] text-xs font-bold bg-[#f0f8f9] hover:bg-[#e4f3f5] text-[#185a66] dark:bg-[#0b2535] dark:text-teal-300 border border-[#207281]/30 px-4 py-2.5 rounded-xl transition-all shadow-2xs"
              >
                <Navigation className="w-4 h-4 shrink-0" />
                <span>{t.home.reviews.viewGoogleMaps}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>

              <a
                href={data.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] text-xs font-bold bg-[#207281] hover:bg-[#185a66] text-white px-4 py-2.5 rounded-xl shadow-xs transition-all"
              >
                <MessageSquarePlus className="w-4 h-4 shrink-0" />
                <span>{t.home.reviews.addReview}</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
