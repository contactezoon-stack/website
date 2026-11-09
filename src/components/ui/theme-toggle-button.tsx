"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/lib/theme/theme-context";

interface ThemeToggleButtonProps {
  className?: string;
  variant?: "navbar" | "admin" | "minimal";
  isScrolled?: boolean;
}

export function ThemeToggleButton({
  className = "",
  variant = "navbar",
  isScrolled = false,
}: ThemeToggleButtonProps) {
  const { effectiveMode, toggleMode } = useTheme();
  const isDark = effectiveMode === "dark";

  if (variant === "navbar") {
    return (
      <button
        type="button"
        onClick={toggleMode}
        title={isDark ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي"}
        aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 cursor-pointer backdrop-blur-md shadow-2xs hover:scale-105 active:scale-95 border ${
          isDark
            ? "bg-slate-800/80 text-[#cca04c] border-slate-700 hover:bg-slate-700"
            : isScrolled
            ? "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
            : "bg-white/15 text-white border-white/25 hover:bg-white/25"
        } ${className}`}
      >
        {isDark ? (
          <Sun className="w-4 h-4 text-[#ffe082] animate-in spin-in-180 duration-300" />
        ) : (
          <Moon className="w-4 h-4 animate-in spin-in-180 duration-300" />
        )}
      </button>
    );
  }

  if (variant === "admin") {
    return (
      <button
        type="button"
        onClick={toggleMode}
        title={isDark ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"}
        aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={`relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-200/80 dark:border-slate-700/80 cursor-pointer hover:scale-105 active:scale-95 ${className}`}
      >
        {isDark ? (
          <Sun className="w-4 h-4 text-[#cca04c] animate-in spin-in-180 duration-300" />
        ) : (
          <Moon className="w-4 h-4 text-slate-700 dark:text-slate-300 animate-in spin-in-180 duration-300" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleMode}
      className={`p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer ${className}`}
    >
      {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

