"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/i18n/context";
import {
  Phone,
  ShieldCheck,
  Globe,
  Search,
  Menu,
  X,
  MessageCircle,
  ChevronDown,
  ArrowLeft,
  LogIn,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);

  const toggleLocale = () => {
    setLocale(locale === "ar" ? "en" : "ar");
  };

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="w-full sticky top-0 z-50 transition-all font-sans shadow-xs bg-white">
      {/* Top Utility Bar in #207281 */}
      <div className="w-full bg-[#207281] border-b border-[#185864] text-[11px] py-1.5 px-4 sm:px-8 text-white">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 text-[10px] sm:text-[11px]">
          {/* Musaned & Ministry Accreditation */}
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-white px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold shadow-2xs backdrop-blur-xs whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffe082] shrink-0" />
              <span>{t.common.musanedLicense} {t.common.licenseNumber}</span>
            </span>
            <span className="hidden xl:inline text-white/35">|</span>
            <span className="hidden xl:inline text-[11px] text-white/95 font-medium whitespace-nowrap">
              {t.common.ministrySupervision}
            </span>
          </div>

          {/* Quick Contacts & Language */}
          <div className="flex items-center gap-2 sm:gap-4 font-mono text-[10px] sm:text-xs shrink-0 whitespace-nowrap">
            <div className="hidden sm:flex items-center gap-1.5 text-white hover:text-[#ffe082] transition-colors whitespace-nowrap">
              <Phone className="w-3 h-3 text-[#ffe082] shrink-0" />
              <a href="tel:0163637171" dir="ltr" className="font-bold hover:underline">
                0163637171
              </a>
            </div>

            <span className="hidden sm:inline text-white/35">|</span>

            <div className="flex items-center gap-1 text-white whitespace-nowrap">
              <MessageCircle className="w-3 h-3 text-[#25D366] shrink-0" />
              <a
                href="https://api.whatsapp.com/send?phone=966532986666"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#25D366] transition-colors font-bold hover:underline text-[10px] sm:text-xs"
                dir="ltr"
              >
                0532986666
              </a>
            </div>

            <Link
              href="/admin/login"
              className="flex items-center gap-1.5 text-white/95 hover:text-white hover:bg-white/20 transition-colors cursor-pointer px-2.5 py-0.5 bg-white/10 border border-white/20 rounded-full text-[10px] sm:text-[11px] font-sans font-bold shadow-2xs backdrop-blur-xs whitespace-nowrap shrink-0"
              title="بوابة دخول الإدارة والموظفين والشركاء"
            >
              <LogIn className="w-3 h-3 text-[#ffe082] shrink-0" />
              <span>{locale === "ar" ? "دخول الموظفين" : "Staff Login"}</span>
            </Link>

            <button
              onClick={toggleLocale}
              className="flex items-center gap-1.5 text-white hover:bg-white/25 transition-colors cursor-pointer px-2.5 py-0.5 bg-white/15 border border-white/25 rounded-full text-[10px] sm:text-[11px] font-sans font-bold shadow-2xs backdrop-blur-xs whitespace-nowrap shrink-0"
            >
              <Globe className="w-3 h-3 text-white shrink-0" />
              <span>{locale === "ar" ? "English" : "العربية"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar in Pristine White */}
      <div className="w-full bg-white text-slate-800 border-b border-[#e2e8f0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-4 lg:gap-6">
          {/* Brand Logo & Name */}
          <Link href="/" className="flex items-center gap-3 group shrink-0 select-none">
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Image
                src="/logo.png"
                alt={t.common.brandName}
                width={44}
                height={44}
                className="object-contain w-auto h-10"
                priority
              />
            </div>
            <div className="shrink-0">
              <div className="font-extrabold text-base sm:text-lg text-[#0a2c3d] tracking-tight leading-tight group-hover:text-[#288596] transition-colors whitespace-nowrap">
                {t.common.brandName}
              </div>
              <div className="text-[10px] font-mono uppercase text-[#288596] tracking-wider font-bold mt-0.5 whitespace-nowrap">
                {t.common.brandSubtitle}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs xl:text-[13px] font-bold whitespace-nowrap">
            <Link
              href="/"
              className={`whitespace-nowrap px-2.5 xl:px-3 py-2 rounded-lg transition-all ${
                isActive("/")
                  ? "bg-[#f0f8f9] text-[#288596] shadow-2xs"
                  : "text-slate-700 hover:text-[#288596] hover:bg-[#f0f8f9]"
              }`}
            >
              {t.nav.home}
            </Link>

            {/* Services Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1 whitespace-nowrap px-2.5 xl:px-3 py-2 rounded-lg text-slate-700 hover:text-[#288596] hover:bg-[#f0f8f9] transition-all cursor-pointer"
              >
                <span>{t.nav.services}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>

              {servicesOpen && (
                <div className={`absolute top-full ${locale === "ar" ? "right-0" : "left-0"} w-52 bg-white text-[#212529] border border-[#e8edf0] rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150`}>
                  <Link
                    href="/workers"
                    className="block px-4 py-2 text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#288596] transition-colors"
                  >
                    {t.nav.chooseWorker}
                  </Link>
                  <Link
                    href="/track"
                    className="block px-4 py-2 text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#288596] transition-colors border-t border-slate-100"
                  >
                    {t.nav.trackOrder}
                  </Link>
                </div>
              )}
            </div>

            {/* Journey Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setJourneyOpen(true)}
              onMouseLeave={() => setJourneyOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1 whitespace-nowrap px-2.5 xl:px-3 py-2 rounded-lg text-slate-700 hover:text-[#288596] hover:bg-[#f0f8f9] transition-all cursor-pointer"
              >
                <span>{t.nav.journey}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>

              {journeyOpen && (
                <div className={`absolute top-full ${locale === "ar" ? "right-0" : "left-0"} w-48 bg-white text-[#212529] border border-[#e8edf0] rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150`}>
                  <Link
                    href="/procedures"
                    className="block px-4 py-2 text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#288596] transition-colors"
                  >
                    {t.nav.officialSteps}
                  </Link>
                  <Link
                    href="/requirements"
                    className="block px-4 py-2 text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#288596] transition-colors"
                  >
                    {t.nav.documents}
                  </Link>
                  <Link
                    href="https://musaned.com.sa"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block px-4 py-2 text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#288596] transition-colors"
                  >
                    {t.nav.musanedInitiative}
                  </Link>
                  <Link
                    href="/procedures#faq"
                    className="block px-4 py-2 text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#288596] transition-colors border-t border-slate-100"
                  >
                    {t.nav.faq}
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/packages"
              className={`whitespace-nowrap px-2.5 xl:px-3 py-2 rounded-lg transition-all ${
                isActive("/packages")
                  ? "bg-[#f0f8f9] text-[#288596] shadow-2xs font-bold"
                  : "text-slate-700 hover:text-[#288596] hover:bg-[#f0f8f9]"
              }`}
            >
              {t.nav.packages}
            </Link>

            <Link
              href="/about"
              className={`whitespace-nowrap px-2.5 xl:px-3 py-2 rounded-lg transition-all ${
                isActive("/about")
                  ? "bg-[#f0f8f9] text-[#288596] shadow-2xs font-bold"
                  : "text-slate-700 hover:text-[#288596] hover:bg-[#f0f8f9]"
              }`}
            >
              {t.nav.about}
            </Link>

            <Link
              href="/contact"
              className={`whitespace-nowrap px-2.5 xl:px-3 py-2 rounded-lg transition-all ${
                isActive("/contact")
                  ? "bg-[#f0f8f9] text-[#288596] shadow-2xs font-bold"
                  : "text-slate-700 hover:text-[#288596] hover:bg-[#f0f8f9]"
              }`}
            >
              {t.nav.contact}
            </Link>
          </nav>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center gap-2 xl:gap-2.5 shrink-0 whitespace-nowrap">
            <Link
              href="/admin/login"
              className="px-3 xl:px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-[#207281] bg-slate-50 hover:bg-[#f0f8f9] border border-slate-200 hover:border-[#207281]/40 transition-all flex items-center gap-1.5 shadow-2xs whitespace-nowrap shrink-0"
              title="تسجيل دخول الموظفين والإدارة"
            >
              <LogIn className="w-3.5 h-3.5 text-[#207281] shrink-0" />
              <span>{locale === "ar" ? "تسجيل الدخول" : "Login"}</span>
            </Link>

            <Link
              href="/track"
              className="px-3 xl:px-3.5 py-2 rounded-xl text-xs font-bold text-[#288596] bg-[#f0f8f9] hover:bg-[#e4f3f5] border border-[#288596]/30 transition-all flex items-center gap-1.5 shadow-2xs whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-[#288596] shrink-0" />
              <span>{t.nav.track}</span>
            </Link>

            <Link
              href="/workers"
              className="px-3.5 xl:px-4 py-2 rounded-xl bg-[#288596] hover:bg-[#207281] text-white text-xs font-black shadow-sm hover:shadow-md hover:scale-[1.02] transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>{t.nav.orderWorker}</span>
              <ArrowLeft className={`w-3.5 h-3.5 text-white shrink-0 ${locale === "en" ? "rotate-180" : ""}`} />
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label="القائمة الرئيسية"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-slate-700" />
            ) : (
              <Menu className="w-6 h-6 text-slate-700" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown on White Theme */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-2 text-slate-800 shadow-xl">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-lg text-xs font-bold hover:bg-[#f0f8f9] hover:text-[#288596]"
            >
              {t.nav.home}
            </Link>
            <Link
              href="/packages"
              onClick={() => setMobileMenuOpen(false)}
              className={`block p-2.5 rounded-lg text-xs font-bold ${
                isActive("/packages")
                  ? "bg-[#f0f8f9] text-[#288596]"
                  : "hover:bg-[#f0f8f9] hover:text-[#288596]"
              }`}
            >
              {t.nav.packages}
            </Link>
            <Link
              href="/workers"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-lg text-xs font-bold hover:bg-[#f0f8f9] hover:text-[#288596]"
            >
              {t.nav.orderWorker}
            </Link>
            <Link
              href="/procedures"
              onClick={() => setMobileMenuOpen(false)}
              className={`block p-2.5 rounded-lg text-xs font-bold ${
                isActive("/procedures")
                  ? "bg-[#f0f8f9] text-[#288596]"
                  : "hover:bg-[#f0f8f9] hover:text-[#288596]"
              }`}
            >
              {t.nav.officialSteps}
            </Link>
            <Link
              href="/requirements"
              onClick={() => setMobileMenuOpen(false)}
              className={`block p-2.5 rounded-lg text-xs font-bold ${
                isActive("/requirements")
                  ? "bg-[#f0f8f9] text-[#288596]"
                  : "hover:bg-[#f0f8f9] hover:text-[#288596]"
              }`}
            >
              {t.nav.documents}
            </Link>
            <Link
              href="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-lg text-xs font-bold hover:bg-[#f0f8f9] hover:text-[#288596]"
            >
              {t.nav.track}
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className={`block p-2.5 rounded-lg text-xs font-bold ${
                isActive("/about")
                  ? "bg-[#f0f8f9] text-[#288596]"
                  : "hover:bg-[#f0f8f9] hover:text-[#288596]"
              }`}
            >
              {t.nav.about}
            </Link>
            <Link
              href="/procedures#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-lg text-xs font-bold hover:bg-[#f0f8f9] hover:text-[#288596]"
            >
              {t.nav.faq}
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={`block p-2.5 rounded-lg text-xs font-bold ${
                isActive("/contact")
                  ? "bg-[#f0f8f9] text-[#288596]"
                  : "hover:bg-[#f0f8f9] hover:text-[#288596]"
              }`}
            >
              {t.nav.contact}
            </Link>

            <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
              <Link
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs transition-colors border border-slate-200"
              >
                <LogIn className="w-4 h-4 text-[#207281]" />
                <span>{locale === "ar" ? "تسجيل دخول الموظفين والإدارة" : "Staff & Agency Portal Login"}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setLocale(locale === "ar" ? "en" : "ar");
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4 text-[#288596]" />
                <span>{locale === "ar" ? "Switch to English (LTR)" : "التحويل إلى العربية (RTL)"}</span>
              </button>
              <Link
                href="/workers"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-3 bg-[#288596] hover:bg-[#207281] text-white rounded-xl font-bold text-xs shadow-md"
              >
                {t.nav.orderWorker}
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
