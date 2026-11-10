"use client";

import React from "react";
import { Phone, MessageCircle } from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { trackContactWhatsApp } from "@/lib/tracking/pixel-events";

export function FloatingContact() {
  const { locale, direction } = useTranslation();
  const isRtl = direction === "rtl";

  return (
    <aside
      aria-label={locale === "en" ? "Instant Contact Buttons" : "أزرار التواصل المباشر"}
      className={`fixed bottom-4 sm:bottom-6 ${isRtl ? "left-3 sm:left-6" : "right-3 sm:right-6"} z-40 flex flex-col gap-2 sm:gap-2.5`}
    >
      {/* WhatsApp Button */}
      <a
        href="https://api.whatsapp.com/send?phone=966532986666"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackContactWhatsApp("floating_contact")}
        aria-label={locale === "en" ? "Instant WhatsApp Chat" : "تواصل فوري عبر الواتساب"}
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 group relative"
        title={locale === "en" ? "Instant WhatsApp Chat" : "محادثة واتساب فورية"}
      >
        <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
        <span
          className={`absolute ${
            isRtl ? "right-full mr-3" : "left-full ml-3"
          } px-3 py-1 bg-[#0a2c3d] text-white text-xs rounded-lg shadow-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity`}
        >
          {locale === "en" ? "Instant WhatsApp Chat" : "محادثة واتساب فورية"}
        </span>
      </a>

      {/* Direct Phone Call Button */}
      <a
        href="tel:0163637171"
        aria-label={locale === "en" ? "Direct Call 0163637171" : "اتصال هاتفي مباشر"}
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#288596] hover:bg-[#1e6b7a] text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 group relative"
        title={locale === "en" ? "Call: 0163637171" : "اتصال هاتفي: 0163637171"}
      >
        <Phone className="w-4.5 h-4.5 sm:w-5 sm:h-5 fill-current" />
        <span
          className={`absolute ${
            isRtl ? "right-full mr-3" : "left-full ml-3"
          } px-3 py-1 bg-[#0a2c3d] text-white text-xs rounded-lg shadow-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity`}
        >
          {locale === "en" ? "Direct Call 0163637171" : "اتصال مباشر 0163637171"}
        </span>
      </a>
    </aside>
  );
}
