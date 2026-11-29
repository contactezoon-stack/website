"use client";

import React from "react";
import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { trackContactWhatsApp } from "@/lib/tracking/pixel-events";

export function FloatingContact() {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl, whatsappDisplay, contactPhone } = useSystemSettings();
  const isRtl = direction === "rtl";

  return (
    <aside
      aria-label={locale === "en" ? "Instant Contact Buttons" : "أزرار التواصل المباشر"}
      className={`fixed bottom-4 sm:bottom-6 ${isRtl ? "left-3 sm:left-6" : "right-3 sm:right-6"} z-40 flex flex-col gap-2.5 sm:gap-3`}
    >
      {/* WhatsApp Button */}
      <a
        href={getWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackContactWhatsApp("floating_contact")}
        aria-label={locale === "en" ? "Instant WhatsApp Chat" : "تواصل فوري عبر الواتساب"}
        className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#15803d] hover:bg-[#166534] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(21,128,61,0.4)] hover:scale-110 active:scale-95 transition-all duration-200 group relative cursor-pointer"
        title={locale === "en" ? `Instant WhatsApp Chat: ${whatsappDisplay}` : `محادثة واتساب فورية: ${whatsappDisplay}`}
      >
        <span className="relative flex h-full w-full items-center justify-center">
          <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
        </span>
        <span
          className={`hidden sm:block absolute ${
            isRtl ? "right-full mr-3" : "left-full ml-3"
          } px-3 py-1.5 bg-[#0a2c3d] text-white text-xs font-bold rounded-xl shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity`}
        >
          {locale === "en" ? `Instant WhatsApp: ${whatsappDisplay}` : `محادثة واتساب: ${whatsappDisplay}`}
        </span>
      </a>

      {/* Direct Phone Call Button */}
      <a
        href={`tel:${contactPhone.replace(/\s+/g, "")}`}
        aria-label={locale === "en" ? `Direct Call ${contactPhone}` : `اتصال هاتفي مباشر ${contactPhone}`}
        className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#207281] hover:bg-[#0a2c3d] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(32,114,129,0.35)] hover:scale-110 active:scale-95 transition-all duration-200 group relative cursor-pointer"
        title={locale === "en" ? `Direct Call: ${contactPhone}` : `اتصال مباشر: ${contactPhone}`}
      >
        <Phone className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
        <span
          className={`hidden sm:block absolute ${
            isRtl ? "right-full mr-3" : "left-full ml-3"
          } px-3 py-1.5 bg-[#0a2c3d] text-white text-xs font-bold rounded-xl shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity`}
        >
          {locale === "en" ? `Direct Call: ${contactPhone}` : `اتصال مباشر: ${contactPhone}`}
        </span>
      </a>
    </aside>
  );
}
