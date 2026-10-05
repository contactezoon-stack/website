"use client";

import React, { useState, useEffect } from "react";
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
  Users,
  FileText,
  HelpCircle,
  Sparkles,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleLocale = () => {
    setLocale(locale === "ar" ? "en" : "ar");
  };

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  const isServicesActive = pathname === "/workers" || pathname === "/track";
  const isJourneyActive =
    pathname.startsWith("/procedures") || pathname.startsWith("/requirements");

  return (
    <header
      className={`w-full sticky top-0 z-50 font-sans transition-all duration-300 ${
        isScrolled ? "shadow-[0_10px_35px_rgba(0,0,0,0.12)]" : "shadow-xs"
      }`}
    >
      {/* Top Utility Bar */}
      <div
        className={`w-full border-b text-[11px] py-1.5 px-4 sm:px-8 text-white transition-colors duration-300 ${
          isScrolled
            ? "bg-[#0b3140] border-[#185864]"
            : "bg-[#061f2b] border-white/10"
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 text-[10px] sm:text-[11px]">
          {/* Musaned & Ministry Accreditation */}
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-white px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold shadow-2xs backdrop-blur-xs whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffe082] shrink-0" />
              <span>
                {t.common.musanedLicense} {t.common.licenseNumber}
              </span>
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
              <a
                href="tel:0163637171"
                dir="ltr"
                className="font-bold hover:underline"
              >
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
              title={locale === "ar" ? "بوابة دخول الإدارة والموظفين والشركاء" : "Staff and Admin Portal Login"}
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

      {/* Main Navigation Bar (Dynamic Theme: Dark glass at top, Pristine white when scrolled) */}
      <div
        className={`w-full transition-all duration-300 border-b ${
          isScrolled
            ? "bg-white/95 backdrop-blur-xl border-slate-200/80 text-[#0a2c3d]"
            : "bg-[#061f2b]/90 backdrop-blur-xl border-white/10 text-white"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-4 lg:gap-6">
          {/* Brand Logo & Name */}
          <Link
            href="/"
            className="flex items-center gap-3 group shrink-0 select-none"
          >
            <div className="relative w-[180px] sm:w-[220px] lg:w-[240px] h-[48px] sm:h-[54px] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
              <Image
                src={isScrolled ? "/logo2-dark.png" : "/logo2.png"}
                alt={t.common.brandName}
                width={514}
                height={140}
                className="object-contain w-full h-full"
                priority
              />
            </div>
          </Link>

          {/* Desktop Navigation Links with Active Animated Indicator Line */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-xs xl:text-[13px] font-bold whitespace-nowrap">
            {/* 1. Home */}
            <Link
              href="/"
              className={`relative px-3 py-2 rounded-xl transition-all duration-200 group flex flex-col items-center ${
                isActive("/")
                  ? isScrolled
                    ? "text-[#207281] font-black"
                    : "text-white font-black"
                  : isScrolled
                    ? "text-slate-700 hover:text-[#207281]"
                    : "text-white/80 hover:text-white"
              }`}
            >
              <span>{t.nav.home}</span>
              {/* Active Indicator Line */}
              {isActive("/") ? (
                <span className="absolute -bottom-1 inset-x-2.5 h-[2.5px] rounded-full transition-all duration-300 bg-[#cca04c]" />
              ) : (
                <span
                  className={`absolute -bottom-1 inset-x-2.5 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                    isScrolled ? "bg-[#207281]/50" : "bg-white/50"
                  }`}
                />
              )}
            </Link>

            {/* 2. Services Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                className={`relative flex items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer group ${
                  isServicesActive
                    ? isScrolled
                      ? "text-[#207281] font-black"
                      : "text-white font-black"
                    : isScrolled
                      ? "text-slate-700 hover:text-[#207281]"
                      : "text-white/80 hover:text-white"
                }`}
              >
                <span>{t.nav.services}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    servicesOpen ? "rotate-180" : ""
                  } ${isScrolled ? "text-slate-400" : "text-white/60"}`}
                />
                {isServicesActive ? (
                  <span className="absolute -bottom-1 inset-x-2.5 h-[2.5px] rounded-full transition-all duration-300 bg-[#cca04c]" />
                ) : (
                  <span
                    className={`absolute -bottom-1 inset-x-2.5 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                      isScrolled ? "bg-[#207281]/50" : "bg-white/50"
                    }`}
                  />
                )}
              </button>

              {servicesOpen && (
                <div
                  className={`absolute top-full ${
                    locale === "ar" ? "right-0" : "left-0"
                  } w-56 bg-white text-[#212529] border border-slate-150 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.16)] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150`}
                >
                  <Link
                    href="/workers"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#207281] transition-all"
                  >
                    <Users className="w-4 h-4 text-[#207281]" />
                    <span>{t.nav.chooseWorker}</span>
                  </Link>
                  <Link
                    href="/track"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#207281] transition-all mt-1"
                  >
                    <Search className="w-4 h-4 text-[#207281]" />
                    <span>{t.nav.trackOrder}</span>
                  </Link>
                </div>
              )}
            </div>

            {/* 3. Journey Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setJourneyOpen(true)}
              onMouseLeave={() => setJourneyOpen(false)}
            >
              <button
                type="button"
                className={`relative flex items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer group ${
                  isJourneyActive
                    ? isScrolled
                      ? "text-[#207281] font-black"
                      : "text-white font-black"
                    : isScrolled
                      ? "text-slate-700 hover:text-[#207281]"
                      : "text-white/80 hover:text-white"
                }`}
              >
                <span>{t.nav.journey}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    journeyOpen ? "rotate-180" : ""
                  } ${isScrolled ? "text-slate-400" : "text-white/60"}`}
                />
                {isJourneyActive ? (
                  <span className="absolute -bottom-1 inset-x-2.5 h-[2.5px] rounded-full transition-all duration-300 bg-[#cca04c]" />
                ) : (
                  <span
                    className={`absolute -bottom-1 inset-x-2.5 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                      isScrolled ? "bg-[#207281]/50" : "bg-white/50"
                    }`}
                  />
                )}
              </button>

              {journeyOpen && (
                <div
                  className={`absolute top-full ${
                    locale === "ar" ? "right-0" : "left-0"
                  } w-52 bg-white text-[#212529] border border-slate-150 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.16)] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150`}
                >
                  <Link
                    href="/procedures"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#207281] transition-all"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#207281]" />
                    <span>{t.nav.officialSteps}</span>
                  </Link>
                  <Link
                    href="/requirements"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#207281] transition-all"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#207281]" />
                    <span>{t.nav.documents}</span>
                  </Link>
                  <Link
                    href="https://musaned.com.sa"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#207281] transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#cca04c]" />
                    <span>{t.nav.musanedInitiative}</span>
                  </Link>
                  <Link
                    href="/procedures#faq"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#0a2c3d] hover:bg-[#f0f8f9] hover:text-[#207281] transition-all border-t border-slate-100 mt-1 pt-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#207281]" />
                    <span>{t.nav.faq}</span>
                  </Link>
                </div>
              )}
            </div>

            {/* 4. Packages */}
            <Link
              href="/packages"
              className={`relative px-3 py-2 rounded-xl transition-all duration-200 group flex flex-col items-center ${
                isActive("/packages")
                  ? isScrolled
                    ? "text-[#207281] font-black"
                    : "text-white font-black"
                  : isScrolled
                    ? "text-slate-700 hover:text-[#207281]"
                    : "text-white/80 hover:text-white"
              }`}
            >
              <span>{t.nav.packages}</span>
              {isActive("/packages") ? (
                <span className="absolute -bottom-1 inset-x-2.5 h-[2.5px] rounded-full transition-all duration-300 bg-[#cca04c]" />
              ) : (
                <span
                  className={`absolute -bottom-1 inset-x-2.5 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                    isScrolled ? "bg-[#207281]/50" : "bg-white/50"
                  }`}
                />
              )}
            </Link>

            {/* 5. About */}
            <Link
              href="/about"
              className={`relative px-3 py-2 rounded-xl transition-all duration-200 group flex flex-col items-center ${
                isActive("/about")
                  ? isScrolled
                    ? "text-[#207281] font-black"
                    : "text-white font-black"
                  : isScrolled
                    ? "text-slate-700 hover:text-[#207281]"
                    : "text-white/80 hover:text-white"
              }`}
            >
              <span>{t.nav.about}</span>
              {isActive("/about") ? (
                <span className="absolute -bottom-1 inset-x-2.5 h-[2.5px] rounded-full transition-all duration-300 bg-[#cca04c]" />
              ) : (
                <span
                  className={`absolute -bottom-1 inset-x-2.5 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                    isScrolled ? "bg-[#207281]/50" : "bg-white/50"
                  }`}
                />
              )}
            </Link>

            {/* 6. Contact */}
            <Link
              href="/contact"
              className={`relative px-3 py-2 rounded-xl transition-all duration-200 group flex flex-col items-center ${
                isActive("/contact")
                  ? isScrolled
                    ? "text-[#207281] font-black"
                    : "text-white font-black"
                  : isScrolled
                    ? "text-slate-700 hover:text-[#207281]"
                    : "text-white/80 hover:text-white"
              }`}
            >
              <span>{t.nav.contact}</span>
              {isActive("/contact") ? (
                <span className="absolute -bottom-1 inset-x-2.5 h-[2.5px] rounded-full transition-all duration-300 bg-[#cca04c]" />
              ) : (
                <span
                  className={`absolute -bottom-1 inset-x-2.5 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                    isScrolled ? "bg-[#207281]/50" : "bg-white/50"
                  }`}
                />
              )}
            </Link>
          </nav>

          {/* Action Buttons (Adapted to Theme) */}
          <div className="hidden sm:flex items-center gap-2 xl:gap-3 shrink-0 whitespace-nowrap">
            {/* Staff / Admin Login */}
            <Link href="/admin/login">
              <LogIn
                className={`w-5 h-5 shrink-0 ${
                  isScrolled ? "text-[#207281]" : "text-[#ffe082]"
                }`}
              />
            </Link>

            {/* Track Order */}
            <Link
              href="/track"
              className={`px-3 xl:px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs whitespace-nowrap shrink-0 ${
                isScrolled
                  ? "bg-[#f0f8f9] hover:bg-[#e4f3f5] text-[#288596] border border-[#288596]/30"
                  : "bg-[#cca04c] hover:bg-[#cca04c]/30 text-white "
              }`}
            >
              <Search
                className={`w-3.5 h-3.5 shrink-0 ${
                  isScrolled ? "text-[#288596]" : "text-white"
                }`}
              />
              <span>{t.nav.track}</span>
            </Link>

            {/* Order Worker (Primary CTA) */}
            <Link
              href="/workers"
              className={`px-4 xl:px-5 py-2.5 rounded-xl text-xs font-bold shadow-md hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isScrolled
                  ? "bg-[#288596] hover:bg-[#207281] text-white"
                  : "bg-white text-[#cb9f4c] font-bold"
              }`}
            >
              <span>{t.nav.orderWorker}</span>
              <ArrowLeft
                className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                  locale === "en" ? "rotate-180" : ""
                } ${isScrolled ? "text-white" : "text-[#cb9f4c] font-bold"}`}
              />
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-2 rounded-xl transition-colors cursor-pointer ${
              isScrolled
                ? "text-slate-700 hover:bg-slate-100"
                : "text-white hover:bg-white/10"
            }`}
            aria-label={locale === "en" ? "Main Menu" : "القائمة الرئيسية"}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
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
                <span>
                  {locale === "ar"
                    ? "تسجيل دخول الموظفين والإدارة"
                    : "Staff & Agency Portal Login"}
                </span>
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
                <span>
                  {locale === "ar"
                    ? "Switch to English (LTR)"
                    : "التحويل إلى العربية (RTL)"}
                </span>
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
