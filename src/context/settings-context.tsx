"use client";

import React, { createContext, useContext, useMemo, useEffect } from "react";
import type { SystemSettingsData } from "@/lib/actions/settings";
import { resolveFontFamilyCss, getBrandFontById } from "@/lib/theme/fonts-config";

export interface SettingsContextValue {
  settings: Partial<SystemSettingsData>;
  whatsappNumber: string;
  whatsappDisplay: string;
  contactPhone: string;
  contactEmail: string;
  officeAddress: string;
  officeNameAr: string;
  officeNameEn: string;
  licenseNumber: string;
  brandPrimaryColor: string;
  brandHeadingColor: string;
  brandBackgroundColor: string;
  brandTextColor: string;
  brandFont: string;
  customFontUrl?: string | null;
  customFontName?: string | null;
  socialLinks: {
    twitter?: string | null;
    instagram?: string | null;
    snapchat?: string | null;
    tiktok?: string | null;
    facebook?: string | null;
    linkedin?: string | null;
    youtube?: string | null;
  };
  getWhatsAppUrl: (customMessage?: string) => string;
}

const DEFAULT_WHATSAPP_RAW = "966532986666";
const DEFAULT_PHONE = "0163637171";

export function normalizeWhatsApp(raw?: string | null): {
  normalized: string;
  display: string;
} {
  if (!raw) {
    return {
      normalized: DEFAULT_WHATSAPP_RAW,
      display: "0532986666",
    };
  }

  // Remove all non-digits
  let digits = raw.replace(/\D/g, "");

  if (!digits) {
    return {
      normalized: DEFAULT_WHATSAPP_RAW,
      display: "0532986666",
    };
  }

  // If starts with 00966, strip 00
  if (digits.startsWith("00966")) {
    digits = digits.slice(2);
  }

  // If Saudi number starting with 05
  if (digits.startsWith("05") && digits.length === 10) {
    return {
      normalized: `966${digits.slice(1)}`,
      display: digits,
    };
  }

  // If Saudi number starting with 5 (9 digits)
  if (digits.startsWith("5") && digits.length === 9) {
    return {
      normalized: `966${digits}`,
      display: `0${digits}`,
    };
  }

  // If already starts with 966
  if (digits.startsWith("966")) {
    const localPart = digits.slice(3);
    const display = localPart.startsWith("5") ? `0${localPart}` : digits;
    return {
      normalized: digits,
      display,
    };
  }

  // Fallback for international numbers
  return {
    normalized: digits,
    display: raw.startsWith("+") ? raw : `+${digits}`,
  };
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: {},
  whatsappNumber: DEFAULT_WHATSAPP_RAW,
  whatsappDisplay: "0532986666",
  contactPhone: DEFAULT_PHONE,
  contactEmail: "info@kafaa-recruitment.com",
  officeAddress: "طريق زامل السليم، عنيزة، منطقة القصيم، المملكة العربية السعودية",
  officeNameAr: "شركة كفاءة للإستقدام",
  officeNameEn: "Kafaa Recruitment Company",
  licenseNumber: "4027836",
  brandPrimaryColor: "#207281",
  brandHeadingColor: "#0a2c3d",
  brandBackgroundColor: "#ffffff",
  brandTextColor: "#212529",
  brandFont: "aktiv",
  customFontUrl: null,
  customFontName: null,
  socialLinks: {},
  getWhatsAppUrl: (message?: string) => {
    const base = `https://api.whatsapp.com/send?phone=${DEFAULT_WHATSAPP_RAW}`;
    return message ? `${base}&text=${encodeURIComponent(message)}` : base;
  },
});

export function SettingsProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings?: Partial<SystemSettingsData> | null;
}) {
  const value = useMemo<SettingsContextValue>(() => {
    const s = initialSettings || {};
    const { normalized, display } = normalizeWhatsApp(s.socialWhatsapp);

    const contactPhone = s.contactPhone?.trim() || DEFAULT_PHONE;
    const contactEmail = s.contactEmail?.trim() || "info@kafaa-recruitment.com";
    const officeAddress =
      s.officeAddress?.trim() ||
      "طريق زامل السليم، عنيزة، منطقة القصيم، المملكة العربية السعودية";
    const officeNameAr = s.officeNameAr?.trim() || "شركة كفاءة للإستقدام";
    const officeNameEn = s.officeNameEn?.trim() || "Kafaa Recruitment Company";
    const licenseNumber = s.musanedLicenseNumber?.trim() || "4027836";

    const brandPrimaryColor = s.brandPrimaryColor?.trim() || "#207281";
    const brandHeadingColor = s.brandHeadingColor?.trim() || "#0a2c3d";
    const brandBackgroundColor = s.brandBackgroundColor?.trim() || "#ffffff";
    const brandTextColor = s.brandTextColor?.trim() || "#212529";
    const brandFont = s.brandFont?.trim() || "aktiv";
    const customFontUrl = s.customFontUrl || null;
    const customFontName = s.customFontName || null;

    return {
      settings: s,
      whatsappNumber: normalized,
      whatsappDisplay: display,
      contactPhone,
      contactEmail,
      officeAddress,
      officeNameAr,
      officeNameEn,
      licenseNumber,
      brandPrimaryColor,
      brandHeadingColor,
      brandBackgroundColor,
      brandTextColor,
      brandFont,
      customFontUrl,
      customFontName,
      socialLinks: {
        twitter: s.socialTwitter || "https://x.com/rec_kafaa",
        instagram: s.socialInstagram || "https://www.instagram.com/with.kafaa/",
        snapchat: s.socialSnapchat || "https://snapchat.com/add/kafaa_rec",
        tiktok: s.socialTiktok || "https://tiktok.com/@kafaa_rec",
        facebook: s.socialFacebook || "https://facebook.com/kafaarec",
        linkedin: s.socialLinkedin || "https://linkedin.com/company/kafaa-recruitment",
        youtube: s.socialYoutube || "https://youtube.com/@kafaa_rec",
      },
      getWhatsAppUrl: (customMessage?: string) => {
        const base = `https://api.whatsapp.com/send?phone=${normalized}`;
        return customMessage ? `${base}&text=${encodeURIComponent(customMessage)}` : base;
      },
    };
  }, [initialSettings]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");

    if (value.brandPrimaryColor) {
      root.style.setProperty("--primary", value.brandPrimaryColor);
      root.style.setProperty("--color-primary", value.brandPrimaryColor);
    }

    if (!isDark) {
      if (value.brandHeadingColor) {
        root.style.setProperty("--navy", value.brandHeadingColor);
        root.style.setProperty("--color-navy", value.brandHeadingColor);
      }
      if (value.brandBackgroundColor) {
        root.style.setProperty("--background", value.brandBackgroundColor);
        root.style.setProperty("--color-background", value.brandBackgroundColor);
      }
      if (value.brandTextColor) {
        root.style.setProperty("--foreground", value.brandTextColor);
        root.style.setProperty("--color-foreground", value.brandTextColor);
      }
    } else {
      root.style.removeProperty("--navy");
      root.style.removeProperty("--color-navy");
      root.style.removeProperty("--background");
      root.style.removeProperty("--color-background");
      root.style.removeProperty("--foreground");
      root.style.removeProperty("--color-foreground");
    }

    // Apply Dynamic Brand Font live
    const resolvedFont = resolveFontFamilyCss(value.brandFont, value.customFontUrl);
    root.style.setProperty("--font-brand", resolvedFont);
    root.style.setProperty("--font-sans", resolvedFont);
    root.style.setProperty("--font-heading", resolvedFont);

    // Dynamically inject Google Font link if needed
    const fontObj = getBrandFontById(value.brandFont);
    if (fontObj?.googleFontUrl) {
      const linkId = "dynamic-google-font";
      let existingLink = document.getElementById(linkId) as HTMLLinkElement | null;
      if (!existingLink) {
        existingLink = document.createElement("link");
        existingLink.id = linkId;
        existingLink.rel = "stylesheet";
        document.head.appendChild(existingLink);
      }
      if (existingLink.href !== fontObj.googleFontUrl) {
        existingLink.href = fontObj.googleFontUrl;
      }
    }
  }, [
    value.brandPrimaryColor,
    value.brandHeadingColor,
    value.brandBackgroundColor,
    value.brandTextColor,
    value.brandFont,
    value.customFontUrl,
  ]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSystemSettings() {
  const ctx = useContext(SettingsContext);
  return ctx;
}

