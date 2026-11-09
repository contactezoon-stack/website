"use client";

import React, { useRef } from "react";
import { ChevronLeft, ChevronRight, Headphones, Phone } from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { REPS, type CustomerRep } from "@/data/customer-reps";

export { REPS, type CustomerRep };

// Modern Luxury Customer Support Emblem with bright, elegant brand aesthetic
export function CustomerCareIcon({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <div
      className={`relative ${className} shrink-0 mx-auto select-none group-hover:scale-105 transition-transform duration-300`}
    >
      {/* Outer ambient glow */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#207281]/15 to-[#cca04c]/20 blur-md scale-95 pointer-events-none group-hover:scale-110 transition-transform" />

      {/* Luxury Gradient Ring */}
      <div className="relative w-full h-full rounded-full p-[2.5px] bg-gradient-to-tr from-[#207281] via-[#2ba0b5] to-[#cca04c] shadow-[0_6px_20px_rgba(32,114,129,0.12)]">
        {/* Inner Badge Container with pristine, elegant background */}
        <div className="w-full h-full rounded-full bg-gradient-to-br from-[#f4fafb] via-white to-[#e8f5f7] flex items-center justify-center relative overflow-hidden border border-white">
          {/* Subtle background radial tint */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(32,114,129,0.06),transparent_70%)] pointer-events-none" />

          {/* Clean, Modern Customer Service Headset with Speech Bubble */}
          <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-11 h-11 drop-shadow-xs"
          >
            {/* Headset Arc in Deep Brand Teal */}
            <path
              d="M12 24 C12 16.8 17.4 11 24 11 C30.6 11 36 16.8 36 24"
              stroke="#207281"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Ear Cushions in Warm Gold */}
            <rect
              x="9.5"
              y="21"
              width="5"
              height="9.5"
              rx="2.2"
              fill="#cca04c"
            />
            <rect
              x="33.5"
              y="21"
              width="5"
              height="9.5"
              rx="2.2"
              fill="#cca04c"
            />

            {/* Microphone Boom */}
            <path
              d="M12 28 C12 34.5 16.5 37 22 37"
              stroke="#207281"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="24" cy="37" r="2.2" fill="#cca04c" />

            {/* Central Support Chat Bubble */}
            <g filter="drop-shadow(0 1px 3px rgba(32,114,129,0.12))">
              <path
                d="M19 17 H29 C31.2 17 33 18.8 33 21 V23 C33 25.2 31.2 27 29 27 H26 L22 30 V27 H19 C16.8 27 15 25.2 15 23 V21 C15 18.8 16.8 17 19 17 Z"
                fill="#207281"
              />
              {/* Inner soundwave lines in white & gold */}
              <rect
                x="18"
                y="20.5"
                width="8"
                height="1.8"
                rx="0.9"
                fill="#ffffff"
              />
              <rect
                x="18"
                y="23.5"
                width="5.5"
                height="1.8"
                rx="0.9"
                fill="#cca04c"
              />
            </g>
          </svg>

          {/* Micro Live Online Dot */}
          <div className="absolute bottom-1 right-2 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-2xs" />
        </div>
      </div>
    </div>
  );
}

interface HomeCustomerServiceProps {
  staffList?: CustomerRep[];
}

export function HomeCustomerService({ staffList }: HomeCustomerServiceProps = {}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { t, locale, direction } = useTranslation();
  const reps = staffList && staffList.length > 0 ? staffList : [];

  if (reps.length === 0) {
    return null;
  }

  const handleScroll = (scrollDir: "left" | "right") => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const cardWidth = container.firstElementChild?.clientWidth || 280;
    const scrollAmount = cardWidth + 24;

    if (scrollDir === "left") {
      container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const isRtl = direction === "rtl";

  return (
    <section
      id="customer-service"
      className="py-20 bg-gradient-to-b from-[#f8fafb] via-white to-[#f8fafb] dark:from-[#061822] dark:via-[#081d29] dark:to-[#061822] border-b border-[#e8edf0] dark:border-slate-800/80 relative overflow-hidden transition-colors duration-300"
      dir={direction}
    >
      {/* Subtle brand ambient accents in background */}
      <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-[#207281]/4 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-40 w-96 h-96 rounded-full bg-[#cca04c]/4 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-1">
        {/* Section Header with Kafaa Brand Identity */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f0f8f9] dark:bg-teal-950/40 text-[#288596] dark:text-teal-300 text-xs font-mono font-bold mb-3 border border-[#288596]/20 dark:border-teal-700/40 shadow-2xs mx-auto">
            <Headphones className="w-3.5 h-3.5 text-[#288596] dark:text-teal-300" />
            <span>{t.home.customerService.badge}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
            {t.home.customerService.title}
          </h2>

          <p className="text-xs sm:text-sm text-[#5c727d] dark:text-slate-300 mt-2.5 max-w-xl mx-auto leading-relaxed">
            {t.home.customerService.subtitle}
          </p>
        </div>

        {/* Cards Grid / Carousel */}
        <div
          ref={scrollRef}
          className={`flex ${
            reps.length === 1
              ? "justify-center max-w-sm mx-auto"
              : reps.length === 2
              ? "justify-center max-w-2xl mx-auto sm:grid sm:grid-cols-2 gap-6"
              : reps.length === 3
              ? "justify-center max-w-5xl mx-auto lg:grid lg:grid-cols-3 gap-6"
              : "lg:grid lg:grid-cols-4 gap-6"
          } overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 px-1 -mx-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden items-stretch`}
        >
          {reps.map((rep) => {
            const getLocalizedRepName = () => {
              if (locale === "ar") return rep.name;
              if (rep.nameEn && !/[\u0600-\u06FF]/.test(rep.nameEn)) {
                return rep.nameEn;
              }
              const knownNames: Record<string, string> = {
                "أحمد علي": "Ahmed Ali",
                "أ. محمد": "Mr. Mohammed",
                "أ. علا": "Ms. Ola",
                "أ. خديجة": "Ms. Khadijah",
                "أ. خالد": "Mr. Khaled",
                "أ. عويض": "Mr. Owaid",
                "أ. عبدالله": "Mr. Abdullah",
                "محمد": "Mohammed",
                "علي": "Ali",
                "خالد": "Khaled",
                "سارة": "Sarah",
              };
              return knownNames[rep.name.trim()] || (rep.nameEn || rep.name);
            };

            const displayName = getLocalizedRepName();
            const greetingMsg = (t.home.customerService.greeting || "").replace("{name}", displayName);
            const roleTitle =
              locale === "en"
                ? !rep.role ||
                  rep.role === "خدمة العملاء والمبيعات" ||
                  rep.role === "خدمة العملاء" ||
                  /[\u0600-\u06FF]/.test(rep.role)
                  ? t.home.customerService.role
                  : rep.role
                : rep.role || t.home.customerService.role;
            const displayPhone = rep.displayPhone || rep.phone;

            return (
              <div
                key={rep.id}
                className="snap-center shrink-0 w-[82vw] sm:w-[calc(50%-12px)] lg:w-auto bg-white dark:bg-[#0b2535] rounded-3xl p-6 sm:p-7 flex flex-col items-center text-center border border-[#e8edf0] dark:border-slate-700/60 hover:border-[#207281]/40 dark:hover:border-teal-500/50 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group relative"
              >
                {/* Online Status Badge */}
                <div className="mb-4 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-700/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>{t.home.customerService.onlineStatus}</span>
                </div>

                {/* Modern Luxury Customer Care Emblem */}
                <CustomerCareIcon className="w-20 h-20 sm:w-22 sm:h-22" />

                {/* Representative Name */}
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0a2c3d] dark:text-white mt-4 mb-1.5 tracking-tight group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors">
                  {displayName}
                </h3>

                {/* Role Title */}
                <span className="text-xs font-semibold text-[#288596] dark:text-teal-300 bg-[#f0f8f9] dark:bg-teal-950/60 px-3 py-1 rounded-full border border-[#288596]/15 dark:border-teal-700/40 mb-3 inline-block">
                  {roleTitle}
                </span>

                {/* Direct Phone Number display */}
                <div
                  className="font-mono text-xs text-[#5c727d] dark:text-slate-300 font-bold tracking-wider mb-6"
                  dir="ltr"
                >
                  {displayPhone}
                </div>

                {/* Action Buttons: WhatsApp & Direct Call */}
                <div className="flex items-center justify-center gap-3.5 mt-auto pt-2 border-t border-[#f1f5f7] dark:border-slate-800 w-full">
                  {/* Official WhatsApp Button */}
                  <a
                    href={`https://api.whatsapp.com/send?phone=${rep.whatsapp}&text=${encodeURIComponent(greetingMsg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-11 h-11 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center transition-all duration-200 shadow-sm hover:shadow-[0_6px_18px_rgba(37,211,102,0.35)] hover:scale-110 active:scale-95 group/btn relative"
                    title={`${t.home.customerService.whatsappTooltip}: ${displayName}`}
                    aria-label={`${t.home.customerService.whatsappTooltip}: ${displayName}`}
                  >
                    <svg
                      className="w-5.5 h-5.5 fill-current"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                  </a>

                  {/* Direct Phone Call Button */}
                  <a
                    href={`tel:${rep.phone}`}
                    className="w-11 h-11 rounded-full bg-[#0a2c3d] dark:bg-slate-800 dark:hover:bg-[#207281] hover:bg-[#207281] text-white flex items-center justify-center transition-all duration-200 shadow-sm hover:shadow-[0_6px_18px_rgba(32,114,129,0.35)] hover:scale-110 active:scale-95 group/btn relative"
                    title={`${t.home.customerService.callTooltip}: ${displayName}`}
                    aria-label={`${t.home.customerService.callTooltip}: ${displayName}`}
                  >
                    <svg
                      className="w-5 h-5 fill-none stroke-current stroke-2"
                      viewBox="0 0 24 24"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      <path d="M19 3v4" />
                      <path d="M21 5h-4" />
                    </svg>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Carousel Navigation Buttons at Bottom */}
        <div className="flex items-center gap-2.5 mt-8 justify-start">
          <button
            onClick={() => handleScroll("left")}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-[#207281] hover:bg-[#f0f8f9] dark:hover:bg-slate-800 text-[#0a2c3d] dark:text-white hover:text-[#207281] dark:hover:text-teal-300 flex items-center justify-center transition-all shadow-xs active:scale-95 cursor-pointer"
            aria-label={isRtl ? "السابق" : "Previous"}
            title={isRtl ? "السابق" : "Previous"}
          >
            <ChevronLeft className="w-4.5 h-4.5" />
          </button>

          <button
            onClick={() => handleScroll("right")}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-[#207281] hover:bg-[#f0f8f9] dark:hover:bg-slate-800 text-[#0a2c3d] dark:text-white hover:text-[#207281] dark:hover:text-teal-300 flex items-center justify-center transition-all shadow-xs active:scale-95 cursor-pointer"
            aria-label={isRtl ? "التالي" : "Next"}
            title={isRtl ? "التالي" : "Next"}
          >
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
