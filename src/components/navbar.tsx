"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/i18n/context";
import {
  Globe,
  Menu,
  X,
  MessageCircle,
  LogIn,
  Sun,
  Moon,
  ShieldCheck,
} from "lucide-react";
import { ThemeToggleButton } from "@/components/ui/theme-toggle-button";
import { useTheme } from "@/lib/theme/theme-context";
import { BrandLogo } from "@/components/brand-logo";
import { trackContactWhatsApp } from "@/lib/tracking/pixel-events";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useTranslation();
  const { effectiveMode, toggleMode } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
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

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/packages", label: t.nav.packages },
    { href: "/workers", label: locale === "en" ? "Worker CVs" : "السير الذاتية" },
    { href: "/procedures", label: t.nav.officialSteps },
    { href: "/procedures#faq", label: t.nav.faq },
    { href: "/contact", label: t.nav.contact },
  ];

  const isDark = effectiveMode === "dark";

  return (
    <header
      className={`w-full fixed top-0 inset-x-0 z-50 font-sans transition-all duration-300 select-none ${
        isScrolled
          ? isDark
            ? "bg-[#061f2b]/98 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.45)] text-white"
            : "bg-white/98 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.07)] text-slate-800"
          : "bg-[#061f2b]/92 sm:bg-[#061f2b]/85 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.35)] text-white"
      }`}
    >
      {/* TIER 1: Brand Logo & Executive Actions (هيدر الشعار والأيقونات) */}
      <div
        className={`w-full transition-colors border-b ${
          isScrolled && !isDark
            ? "border-slate-200/70"
            : "border-white/10 dark:border-slate-800/80"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 h-14 sm:h-16">
          {/* Right (RTL): Brand Logo with Official BigVesta Font Typography */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 select-none group min-w-0"
          >
            <BrandLogo isScrolled={isScrolled} isDark={isDark} />
          </Link>

          {/* Left (RTL): Actions & Icons (Desktop Full Suite, Mobile Clean Touch) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Desktop WhatsApp Live Customer Care */}
            <a
              href="https://api.whatsapp.com/send?phone=966532986666"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactWhatsApp("navbar_desktop")}
              title="محادثة مباشرة مع خدمة العملاء"
              className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-300 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 dark:text-emerald-300 backdrop-blur-md shadow-xs hover:scale-105 active:scale-95 group"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
              </span>
              <MessageCircle className="w-3.5 h-3.5 fill-current text-emerald-400 dark:text-emerald-300 group-hover:rotate-12 transition-transform" />
              <span dir="ltr" className="font-mono text-xs font-bold">
                0532986666
              </span>
            </a>

            {/* Desktop Portal Login Button */}
            <Link
              href="/admin/login"
              className={`hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 shadow-xs hover:scale-105 active:scale-95 ${
                isScrolled && !isDark
                  ? "bg-[#207281]/10 text-[#207281] hover:bg-[#207281]/20"
                  : "bg-white/12 text-white hover:bg-white/20 backdrop-blur-md"
              }`}
              title={locale === "ar" ? "تسجيل الدخول إلى البوابة" : "Sign In to Portal"}
            >
              <LogIn className="w-4 h-4 text-[#cca04c]" />
              <span>{locale === "ar" ? "تسجيل الدخول" : "Sign In"}</span>
            </Link>

            {/* Desktop Language (EN) + Theme Capsule */}
            <div
              className={`hidden lg:flex items-center p-1 rounded-xl transition-all duration-300 ${
                isScrolled && !isDark
                  ? "bg-slate-100 text-slate-700"
                  : "bg-white/10 text-white backdrop-blur-md"
              }`}
            >
              <button
                type="button"
                onClick={toggleLocale}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  isScrolled && !isDark
                    ? "hover:bg-white text-slate-700 hover:shadow-xs"
                    : "hover:bg-white/20 text-white"
                }`}
              >
                {locale === "ar" ? "EN" : "عربي"}
              </button>
              <span
                className={`w-[1px] h-3 mx-0.5 ${
                  isScrolled && !isDark ? "bg-slate-300" : "bg-white/20"
                }`}
              />
              <button
                type="button"
                onClick={toggleMode}
                title={isDark ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي"}
                aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                  isScrolled && !isDark
                    ? "hover:bg-white text-slate-700 hover:shadow-xs"
                    : "hover:bg-white/20 text-white"
                }`}
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-[#ffe082] animate-in spin-in-180 duration-300" />
                ) : (
                  <Moon className="w-4 h-4 animate-in spin-in-180 duration-300" />
                )}
              </button>
            </div>

            {/* Mobile Only: WhatsApp Touch Button */}
            <a
              href="https://api.whatsapp.com/send?phone=966532986666"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactWhatsApp("navbar_mobile")}
              title="محادثة مباشرة مع خدمة العملاء"
              className="lg:hidden inline-flex items-center justify-center w-8.5 h-8.5 rounded-xl text-xs font-bold transition-all duration-300 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 dark:text-emerald-300 backdrop-blur-md active:scale-95"
            >
              <span className="relative flex h-2 w-2 mr-0.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              <MessageCircle className="w-4 h-4 fill-current" />
            </a>

            {/* Mobile Only: Quick Language Switcher */}
            <button
              type="button"
              onClick={toggleLocale}
              className={`lg:hidden px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                isScrolled && !isDark
                  ? "bg-slate-100 text-slate-800 hover:bg-slate-200"
                  : "bg-white/12 text-white hover:bg-white/20 backdrop-blur-md"
              }`}
            >
              {locale === "ar" ? "EN" : "عربي"}
            </button>

            {/* Mobile Only: Hamburger Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2 rounded-xl transition-all cursor-pointer ${
                isScrolled && !isDark
                  ? "bg-slate-100 text-slate-800 hover:bg-slate-200"
                  : "bg-white/12 text-white hover:bg-white/20 backdrop-blur-md"
              }`}
              aria-label={locale === "en" ? "Main Menu" : "القائمة الرئيسية"}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#cca04c]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* TIER 2: Navigation Links / Pagination Bar (لأجهزة اللابتوب والشاشات الكبيرة فقط) */}
      <div
        className={`hidden lg:block w-full transition-colors ${
          isScrolled && !isDark
            ? "bg-slate-100/90 text-slate-800 border-b border-slate-200/70"
            : "bg-[#061822]/85 backdrop-blur-md text-white border-b border-white/5 dark:border-slate-800/60"
        }`}
      >
        {/* Desktop View: Centered Navigation Bar */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center h-10.5 sm:h-11 gap-7 xl:gap-9 text-[14px] xl:text-[15px] font-bold whitespace-nowrap">
          {navLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1.5 transition-all duration-200 group flex items-center gap-1.5 ${
                  active
                    ? isScrolled && !isDark
                      ? "text-[#207281] font-black"
                      : "text-[#cca04c] font-black"
                    : isScrolled && !isDark
                    ? "text-slate-600 hover:text-[#207281]"
                    : "text-white/80 hover:text-[#cca04c]"
                }`}
              >
                <span>{item.label}</span>
                {active ? (
                  <span className="absolute -bottom-1 inset-x-0 h-[2.5px] rounded-full transition-all duration-300 bg-[#cca04c] shadow-[0_0_10px_rgba(204,160,76,0.9)]" />
                ) : (
                  <span
                    className={`absolute -bottom-1 inset-x-0 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                      isScrolled && !isDark ? "bg-[#207281]" : "bg-[#cca04c]"
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Luxury Mobile Menu Drawer (Holds Everything in Style) */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-t px-5 py-5 space-y-3 transition-colors ${
            isDark
              ? "bg-[#07161d]/98 backdrop-blur-2xl border-slate-800 text-white"
              : "bg-white/98 backdrop-blur-2xl border-slate-200 text-slate-800 shadow-2xl"
          }`}
        >
          {/* Quick Preferences Bar (Language + Theme) */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {locale === "ar" ? "تفضيلات العرض" : "Display Preferences"}
            </span>
            <div className="flex items-center gap-2">
              {/* Language Switch */}
              <button
                type="button"
                onClick={() => {
                  toggleLocale();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Globe className="w-3.5 h-3.5 text-[#cca04c]" />
                <span>{locale === "ar" ? "English" : "العربية"}</span>
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleMode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#ffe082]" />
                    <span>نهاري</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-slate-700" />
                    <span>ليلي</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  isActive(item.href)
                    ? isDark
                      ? "bg-white/10 text-[#cca04c]"
                      : "bg-[#207281]/10 text-[#207281]"
                    : isDark
                    ? "hover:bg-white/5 text-slate-300 hover:text-white"
                    : "hover:bg-slate-100 text-slate-700 hover:text-[#207281]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* High-Impact Actions Inside Drawer */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
            {/* Login Button (Royal Gold Accent) */}
            <Link
              href="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#cca04c] to-[#e5a93c] text-slate-950 rounded-xl font-bold text-xs shadow-md active:scale-95 transition-all"
            >
              <LogIn className="w-4 h-4 stroke-[2.5]" />
              <span>{locale === "ar" ? "تسجيل الدخول إلى البوابة" : "Sign In to Portal"}</span>
            </Link>

            {/* Direct WhatsApp Action */}
            <a
              href="https://api.whatsapp.com/send?phone=966532986666"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackContactWhatsApp("navbar_drawer");
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 rounded-xl font-bold text-xs transition-all active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>{locale === "ar" ? "محادثة فورية واتساب (0532986666)" : "Chat on WhatsApp"}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
