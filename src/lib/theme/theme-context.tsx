"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type ColorMode = "light" | "dark" | "system";
export type BrandTheme = "teal" | "navy" | "emerald" | "burgundy" | "custom";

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
    nameAr: "كفاءة البترولي المعتمد",
    nameEn: "Official Petroleum Teal",
    descriptionAr: "الهوية الرسمية المعتمدة لكفاءة: بترولي عميق موحد وأنيق.",
    descriptionEn: "Official Kafaa brand: unified deep petroleum teal.",
    primaryColor: "#207281",
    accentColor: "#207281",
    darkSurface: "#061f2b",
  },
  {
    id: "navy",
    nameAr: "الملكي الكحلي الفاخر",
    nameEn: "Royal Sapphire Navy",
    descriptionAr: "كحلي ملكي عميق يرمز للهيبة والاحترافية.",
    descriptionEn: "Deep sapphire royal navy symbolizing prestige & trust.",
    primaryColor: "#1e3a5f",
    accentColor: "#38bdf8",
    darkSurface: "#081524",
  },
  {
    id: "emerald",
    nameAr: "الزمردي السعودي العريق",
    nameEn: "Saudi Emerald",
    descriptionAr: "مستوحى من هوية المملكة: أخضر زمردي فاخر ومريح للعين.",
    descriptionEn: "Inspired by Saudi heritage: prestigious emerald green.",
    primaryColor: "#14532d",
    accentColor: "#10b981",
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
    const timer = window.setTimeout(() => {
      setMounted(true);
      try {
        const savedMode = localStorage.getItem("kafaa-theme-mode") as ColorMode | null;
        if (savedMode && ["light", "dark", "system"].includes(savedMode)) {
          setModeState(savedMode);
        }
        const savedTheme = localStorage.getItem("kafaa-brand-theme") as BrandTheme | null;
        if (savedTheme && ["teal", "navy", "emerald", "burgundy", "custom"].includes(savedTheme)) {
          setBrandThemeState(savedTheme);
        }
      } catch {
        // Ignore localStorage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Compute effective mode (light vs dark)
  const getSystemDark = () => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  };

  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSystemDark(getSystemDark());
    }, 0);
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => {
      window.clearTimeout(timer);
      mediaQuery.removeEventListener("change", handler);
    };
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
      root.style.removeProperty("--navy");
      root.style.removeProperty("--color-navy");
      root.style.removeProperty("--background");
      root.style.removeProperty("--color-background");
      root.style.removeProperty("--foreground");
      root.style.removeProperty("--color-foreground");
    } else {
      root.classList.remove("dark");
      try {
        const h = localStorage.getItem('kafaa-brand-heading');
        const b = localStorage.getItem('kafaa-brand-bg');
        const t = localStorage.getItem('kafaa-brand-text');
        if (h) {
          root.style.setProperty("--navy", h);
          root.style.setProperty("--color-navy", h);
        }
        if (b) {
          root.style.setProperty("--background", b);
          root.style.setProperty("--color-background", b);
        }
        if (t) {
          root.style.setProperty("--foreground", t);
          root.style.setProperty("--color-foreground", t);
        }
      } catch {}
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

