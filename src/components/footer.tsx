"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { useSanedLinked } from "@/context/site-extras";
import {
  XTwitterIcon,
  InstagramIcon,
  TikTokIcon,
  SnapchatIcon,
  WhatsAppIcon,
} from "@/components/ui/social-icons";
import {
  ShieldCheck,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  Mail,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";

export function Footer() {
  const { t, locale, direction } = useTranslation();
  const linked = useSanedLinked();
  const {
    getWhatsAppUrl,
    whatsappDisplay,
    contactPhone,
    contactEmail,
    socialLinks: settingsSocial,
  } = useSystemSettings();
  const ChevronIcon = direction === "rtl" ? ChevronLeft : ChevronRight;

  const socialLinks = {
    twitter: settingsSocial.twitter || "https://x.com/rec_kafaa",
    instagram: settingsSocial.instagram || "https://www.instagram.com/with.kafaa/",
    tiktok: settingsSocial.tiktok || "https://www.tiktok.com/@rec_kafaa",
    snapchat: settingsSocial.snapchat || "https://www.snapchat.com/add/rec_kafaa",
    whatsapp: whatsappDisplay,
  };

  return (
    <footer
      className="w-full mt-auto border-t border-[#e8edf0] dark:border-slate-800/80 bg-[#f8fafb] dark:bg-[#05131b] text-[#212529] dark:text-slate-200 transition-colors duration-300"
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
        {/* Top Header with Brand and Social */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-10 border-b border-[#e8edf0] dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="relative w-12 h-12 flex items-center justify-center shrink-0 p-1 bg-white dark:bg-[#0b2535] rounded-xl border border-[#e8edf0] dark:border-slate-700 shadow-2xs">
              <Image
                src="/logo.svg"
                alt={t.common.brandName}
                width={44}
                height={44}
                className="object-contain"
              />
            </div>
            <div>
              <div className="font-extrabold text-xl text-[#0a2c3d] dark:text-white">
                {t.common.brandName}
              </div>
              <div className="text-xs font-mono text-[#207281] dark:text-teal-300 uppercase tracking-wider font-bold">
                {t.common.brandSubtitle}
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-2">
            {/* X / Twitter */}
            <a
              href={socialLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter)"
              className="w-9 h-9 rounded-full bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-500 hover:bg-slate-900 hover:text-white flex items-center justify-center text-[#0a2c3d] dark:text-slate-200 shadow-2xs hover:scale-110 active:scale-95 transition-all duration-200"
              title={locale === "en" ? "X (Twitter)" : "منصة إكس"}
            >
              <XTwitterIcon className="w-3.5 h-3.5" />
            </a>

            {/* Instagram */}
            <a
              href={socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-pink-500 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-purple-600 hover:text-white flex items-center justify-center text-[#0a2c3d] dark:text-slate-200 shadow-2xs hover:scale-110 active:scale-95 transition-all duration-200"
              title={locale === "en" ? "Instagram" : "إنستغرام"}
            >
              <InstagramIcon className="w-4 h-4" />
            </a>

            {/* TikTok */}
            <a
              href={socialLinks.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="w-9 h-9 rounded-full bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-black hover:bg-black hover:text-cyan-400 flex items-center justify-center text-[#0a2c3d] dark:text-slate-200 shadow-2xs hover:scale-110 active:scale-95 transition-all duration-200"
              title={locale === "en" ? "TikTok" : "تيك توك"}
            >
              <TikTokIcon className="w-3.5 h-3.5" />
            </a>

            {/* Snapchat */}
            <a
              href={socialLinks.snapchat}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Snapchat"
              className="w-9 h-9 rounded-full bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-amber-400 hover:bg-[#FFFC00] hover:text-slate-900 flex items-center justify-center text-[#0a2c3d] dark:text-slate-200 shadow-2xs hover:scale-110 active:scale-95 transition-all duration-200"
              title={locale === "en" ? "Snapchat" : "سناب شات"}
            >
              <SnapchatIcon className="w-4 h-4" />
            </a>

            {/* WhatsApp */}
            {socialLinks.whatsapp && (
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-500 hover:text-white flex items-center justify-center text-[#0a2c3d] dark:text-slate-200 shadow-2xs hover:scale-110 active:scale-95 transition-all duration-200"
                title={locale === "en" ? "Kafaa WhatsApp" : "واتساب كفاءة"}
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* 4 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pt-10">
          {/* Col 1: About & Licensing */}
          <div className="space-y-4">
            <p className="text-xs text-[#5c727d] dark:text-slate-300 leading-relaxed">
              {t.common.aboutText}
            </p>

            <ul className="space-y-2 text-xs text-[#5c727d] dark:text-slate-300">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#288596] dark:text-teal-400 shrink-0" />
                <span>
                  {t.common.musanedLicense}:{" "}
                  <strong className="text-[#0a2c3d] dark:text-white">{t.common.licenseNumber}</strong>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#207281] dark:text-teal-400 shrink-0" />
                <span>{t.common.ministrySupervision}</span>
              </li>
            </ul>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://musaned.com.sa"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700 hover:border-[#288596] text-[11px] font-bold text-[#288596] dark:text-teal-300 shadow-2xs transition-colors"
              >
                <span>{t.nav.musanedInitiative}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Col 2: Policy & Legal Notice */}
          <div className="space-y-3.5 text-xs">
            <h4 className="font-extrabold text-[#0a2c3d] dark:text-white uppercase tracking-wider font-mono text-sm border-b border-[#e8edf0] dark:border-slate-800 pb-2">
              {locale === "en" ? "Service Guarantees" : "سياسات وضمانات الخدمة"}
            </h4>
            <ul className="space-y-2.5 text-[#5c727d] dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400 shrink-0 mt-0.5" />
                <span>
                  {locale === "en"
                    ? "Domestic recruitment under official work visas only"
                    : "استقدام عمالة منزلية بتأشيرة عمل رسمية فقط"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400 shrink-0 mt-0.5" />
                <span>
                  {locale === "en"
                    ? "100% certified Musaned electronic contracts"
                    : "عقود موثقة عبر منصة مساند الحكومية المعتمدة"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400 shrink-0 mt-0.5" />
                <span>
                  {locale === "en"
                    ? "Comprehensive certified GCC Wafid medical clearances"
                    : "فحص طبي معتمد Wafid وخلو تام من الأمراض"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400 shrink-0 mt-0.5" />
                <span>
                  {locale === "en"
                    ? "Official 90-day warranty according to Ministry regulations"
                    : "ضمان استبدال نظامي لمدة 90 يوماً"}
                </span>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Links */}
          <div className="space-y-3.5 text-xs">
            <h4 className="font-extrabold text-[#0a2c3d] dark:text-white uppercase tracking-wider font-mono text-sm border-b border-[#e8edf0] dark:border-slate-800 pb-2">
              {locale === "en" ? "Quick Navigation" : "الوصول السريع"}
            </h4>
            <ul className="space-y-2.5 text-[#5c727d] dark:text-slate-300">
              <li>
                <Link
                  href="/workers"
                  className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                  <span>{t.nav.chooseWorker}</span>
                </Link>
              </li>
              {linked && (
                <li>
                  <Link
                    href="/rental"
                    className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                  >
                    <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                    <span>{locale === "en" ? "Workers for rent" : "عاملات التأجير"}</span>
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href="/track"
                  className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                  <span>{t.nav.trackOrder}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/requirements"
                  className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                  <span>{t.nav.documents}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/procedures"
                  className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                  <span>{t.nav.officialSteps}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/procedures#faq"
                  className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                  <span>{t.nav.faq}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                  <span>{t.nav.about}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <ChevronIcon className="w-3.5 h-3.5 text-[#288596] dark:text-teal-400" />
                  <span>{t.nav.contact}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Office */}
          <div className="space-y-3.5 text-xs">
            <h4 className="font-extrabold text-[#0a2c3d] dark:text-white uppercase tracking-wider font-mono text-sm border-b border-[#e8edf0] dark:border-slate-800 pb-2">
              {locale === "en" ? "Contact & HQ" : "التواصل والمقر"}
            </h4>
            <div className="space-y-3 text-[#5c727d] dark:text-slate-300">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#288596] dark:text-teal-400 shrink-0" />
                <div className="font-mono text-[#0a2c3d] dark:text-white text-xs font-bold">
                  <a
                    href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                    className="hover:text-[#288596] dark:hover:text-teal-300"
                    dir="ltr"
                  >
                    {contactPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                <div className="font-mono text-[#0a2c3d] dark:text-white text-xs font-bold">
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#288596] dark:hover:text-teal-300"
                    dir="ltr"
                  >
                    {whatsappDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <Mail className="w-4 h-4 text-[#288596] dark:text-teal-400 shrink-0" />
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-[#0a2c3d] dark:text-white hover:text-[#288596] dark:hover:text-teal-300 font-mono font-medium transition-colors"
                >
                  {contactEmail}
                </a>
              </div>

              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#288596] dark:text-teal-400 shrink-0 mt-0.5" />
                <a
                  href="https://maps.google.com/?cid=7474591436681583481"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-snug hover:text-[#288596] dark:hover:text-teal-300 transition-colors"
                >
                  {t.home.contact.address}
                </a>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-[#e8edf0] dark:border-slate-800">
                <Clock className="w-4 h-4 text-[#207281] dark:text-teal-400 shrink-0" />
                <span>{t.home.contact.hours}</span>
              </div>

              <div className="pt-1">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center w-full py-2 px-3 rounded-xl bg-[#288596]/10 dark:bg-teal-950/40 hover:bg-[#288596] text-[#288596] dark:text-teal-300 hover:text-white border border-[#288596]/20 dark:border-teal-700/40 font-bold transition-all text-xs"
                >
                  {locale === "en"
                    ? "Visit Contact Page & Map"
                    : "صفحة التواصل المباشر والخريطة"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[#f0f4f6] dark:bg-[#040e14] text-slate-700 dark:text-slate-300 pt-4 pb-24 sm:py-4 px-4 sm:px-8 border-t border-[#e8edf0] dark:border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div>
            {locale === "en"
              ? `All rights reserved © ${new Date().getFullYear()} ${t.common.brandName} • Musaned License No. ${t.common.licenseNumber}`
              : `جميع الحقوق محفوظة © ${new Date().getFullYear()} ${t.common.brandName} • ترخيص مساند رقم ${t.common.licenseNumber}`}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div>{t.common.ministrySupervision}</div>

            <span className="text-slate-400 dark:text-slate-600">|</span>
            <Link
              href="/privacy"
              className="text-slate-700 hover:text-[#207281] dark:text-slate-300 dark:hover:text-teal-300 font-semibold transition-colors py-1"
            >
              <span>{locale === "en" ? "Privacy Policy" : "سياسة الخصوصية"}</span>
            </Link>

            <span className="text-slate-400 dark:text-slate-600">|</span>
            <Link
              href="/terms"
              className="text-slate-700 hover:text-[#207281] dark:text-slate-300 dark:hover:text-teal-300 font-semibold transition-colors py-1"
            >
              <span>{locale === "en" ? "Terms of Service" : "الشروط والأحكام"}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
