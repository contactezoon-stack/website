"use client";

import React from "react";
import Link from "next/link";
import { Phone, ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";

export function HomeCta() {
  const { t, locale, direction } = useTranslation();
  const { getWhatsAppUrl, contactPhone } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section className="py-16 bg-gradient-to-r from-[#1c6470] via-[#288596] to-[#1c6470] text-white border-b border-[#1c6470] relative overflow-hidden" dir={direction}>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-start">
          
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-mono font-bold shadow-xs">
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>
                {locale === "en"
                  ? "Certified Recruitment • Musaned License 4027836"
                  : "استقدام معتمد • ترخيص مساند 4027836"}
              </span>
            </div>
            
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {t.home.cta.title}
            </h2>
            
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-xl">
              {t.home.cta.subtitle}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 shrink-0">
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white px-6 py-3.5 rounded-xl text-xs font-bold transition-all shadow-lg hover:scale-105 cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 fill-white" />
              <span>{locale === "en" ? "Instant WhatsApp" : "محادثة واتساب فورية"}</span>
            </a>

            <a
              href={`tel:${contactPhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 bg-white text-[#0a2c3d] hover:bg-[#f0f8f9] px-6 py-3.5 rounded-xl text-xs font-bold transition-all shadow-md"
            >
              <Phone className="w-4 h-4 text-[#288596]" />
              <span dir="ltr">{contactPhone}</span>
            </a>

            <Link
              href="/workers"
              className="inline-flex items-center gap-1.5 bg-[#0a2c3d] hover:bg-[#071d28] text-white px-6 py-3.5 rounded-xl text-xs font-bold transition-all shadow-md"
            >
              <span>{t.home.cta.btnCatalog}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
