"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type ColorMode = "light" | "dark" | "system";
export type BrandTheme = "teal" | "navy" | "emerald" | "burgundy";

export interface BrandThemeMeta {
  id: BrandTheme;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  primaryColor: string;
  accentColor: string;
  darkSurface: string;
}

export const BRAND_THEMES: BrandThemeMeta[] = [
  {
    id: "teal",
    nameAr: "كفاءة البترولي الكلاسيكي",
    nameEn: "Classic Petroleum Teal",
    descriptionAr: "الهوية الرسمية المعتمدة لكفاءة: بترولي عميق مع لمسات ذهبية راقية.",
    descriptionEn: "Official Kafaa brand: deep petroleum teal with refined gold accents.",
    primaryColor: "#207281",
    accentColor: "#cca04c",
    darkSurface: "#061f2b",
  },
  {
    id: "navy",
    nameAr: "الملكي الكحلي الفاخر",
    nameEn: "Royal Sapphire Navy",
    descriptionAr: "كحلي ملكي عميق يرمز للهيبة والاحترافية مع لمسات ذهب ملكية.",
    descriptionEn: "Deep sapphire royal navy symbolizing prestige & trust with royal gold.",
    primaryColor: "#1e3a5f",
    accentColor: "#e5a93c",
    darkSurface: "#081524",
  },
  {
    id: "emerald",
    nameAr: "الزمردي السعودي العريق",
    nameEn: "Saudi Emerald",
    descriptionAr: "مستوحى من هوية المملكة: أخضر زمردي فاخر ومريح للعين مع ذهبي أصيل.",
    descriptionEn: "Inspired by Saudi heritage: prestigious emerald green with authentic gold.",
    primaryColor: "#14532d",
    accentColor: "#cca04c",
    darkSurface: "#051a0e",
  },
  {
    id: "burgundy",
    nameAr: "العنابي الإمبراطوري",
    nameEn: "Imperial Burgundy",
    descriptionAr: "عنابي ملكي فخم وجريء يعكس التميز والفخامة مع درجات برونزية دافئة.",
    descriptionEn: "Luxurious imperial burgundy reflecting exclusivity with warm bronze.",
    primaryColor: "#701a28",
    accentColor: "#d4a373",
    darkSurface: "#1c080b",
  },
];

interface ThemeContextValue {
  mode: ColorMode;
  effectiveMode: "light" | "dark";
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
  brandTheme: BrandTheme;
  setBrandTheme: (theme: BrandTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  initialMode?: ColorMode;
  initialBrandTheme?: BrandTheme;
}

export function ThemeProvider({
  children,
  initialMode = "system",
  initialBrandTheme = "teal",
}: ThemeProviderProps) {
  const [mode, setModeState] = useState<ColorMode>(initialMode);
  const [brandTheme, setBrandThemeState] = useState<BrandTheme>(initialBrandTheme);
  const [mounted, setMounted] = useState(false);

  // Read saved preferences on client mount
  useEffect(() => {
    setMounted(true);
    try {
      const savedMode = localStorage.getItem("kafaa-theme-mode") as ColorMode | null;
      if (savedMode && ["light", "dark", "system"].includes(savedMode)) {
        setModeState(savedMode);
      }
      const savedTheme = localStorage.getItem("kafaa-brand-theme") as BrandTheme | null;
      if (savedTheme && ["teal", "navy", "emerald", "burgundy"].includes(savedTheme)) {
        setBrandThemeState(savedTheme);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  // Compute effective mode (light vs dark)
  const getSystemDark = () => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  };

  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    setSystemDark(getSystemDark());
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const effectiveMode: "light" | "dark" =
    mode === "system" ? (systemDark ? "dark" : "light") : mode;

  // Apply changes to document root & cookies
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;

    // 1. Dark/Light class
    if (effectiveMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // 2. Brand Theme Data Attribute
    root.setAttribute("data-brand-theme", brandTheme);

    // 3. Sync cookies for SSR
    document.cookie = `KAFAA_THEME_MODE=${mode}; path=/; max-age=31536000; SameSite=Lax`;
    document.cookie = `KAFAA_BRAND_THEME=${brandTheme}; path=/; max-age=31536000; SameSite=Lax`;
  }, [effectiveMode, mode, brandTheme]);

  const setMode = useCallback((newMode: ColorMode) => {
    setModeState(newMode);
    try {
      localStorage.setItem("kafaa-theme-mode", newMode);
    } catch {}
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((current) => {
      const next: ColorMode = current === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("kafaa-theme-mode", next);
      } catch {}
      return next;
    });
  }, []);

  const setBrandTheme = useCallback((newTheme: BrandTheme) => {
    setBrandThemeState(newTheme);
    try {
      localStorage.setItem("kafaa-brand-theme", newTheme);
    } catch {}
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        effectiveMode,
        setMode,
        toggleMode,
        brandTheme,
        setBrandTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

