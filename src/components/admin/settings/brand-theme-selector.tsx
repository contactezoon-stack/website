"use client";

import React from "react";
import { Check, Sparkles, Palette, ShieldCheck } from "lucide-react";
import { BRAND_THEMES, BrandTheme, useTheme } from "@/lib/theme/theme-context";
import { useTranslation } from "@/i18n/context";

interface BrandThemeSelectorProps {
  currentTheme: BrandTheme;
  onChange: (theme: BrandTheme) => void;
}

export function BrandThemeSelector({
  currentTheme,
  onChange,
}: BrandThemeSelectorProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const { setBrandTheme } = useTheme();

  const handleSelect = (themeId: BrandTheme) => {
    setBrandTheme(themeId);
    onChange(themeId);
  };

  return (
    <div className="space-y-4" dir={direction}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#207281]" />
            <span>{isAr ? "ثيمات وهوية ألوان المنصة" : "Brand Identity Color Themes"}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAr
              ? "اختر لوحة الألوان الرسمية للموقع. ستنعكس الألوان فوراً على الأزرار والشارات والقوائم في كافة الصفحات."
              : "Select the primary color scheme. Changes apply instantly across all buttons, badges, and accents."}
          </p>
        </div>
        <span className="text-xs font-bold text-[#cca04c] bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-1 rounded-full flex items-center gap-1.5 w-fit">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isAr ? "4 ثيمات فاخرة معتمدة" : "4 Curated Luxury Palettes"}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {BRAND_THEMES.map((theme) => {
          const isSelected = currentTheme === theme.id;

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => handleSelect(theme.id)}
              className={`relative p-5 rounded-2xl border-2 text-start transition-all cursor-pointer group flex flex-col justify-between gap-4 ${
                isSelected
                  ? "border-[#207281] bg-teal-50/40 dark:bg-slate-800 shadow-md ring-3 ring-[#207281]/15"
                  : "border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-850 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/50"
              }`}
            >
              <div className="space-y-2.5 w-full">
                {/* Header Strip with Color Swatches */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {/* Primary Color Circle */}
                    <div
                      className="w-7 h-7 rounded-xl shadow-xs border border-white/40 flex items-center justify-center text-white text-[10px]"
                      style={{ backgroundColor: theme.primaryColor }}
                      title="اللون الأساسي (Primary)"
                    >
                      ★
                    </div>
                    {/* Accent Gold Circle */}
                    <div
                      className="w-7 h-7 rounded-xl shadow-xs border border-white/40"
                      style={{ backgroundColor: theme.accentColor }}
                      title="اللون الذهبي الثانوي (Accent)"
                    />
                    {/* Dark Surface Circle */}
                    <div
                      className="w-7 h-7 rounded-xl shadow-xs border border-white/20"
                      style={{ backgroundColor: theme.darkSurface }}
                      title="الخلفية الداكنة (Dark Surface)"
                    />
                  </div>

                  {isSelected ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-[#207281] text-white shadow-xs">
                      <Check className="w-3 h-3" />
                      <span>{isAr ? "نشط حالياً" : "Active"}</span>
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                      {isAr ? "انقر للتطبيق" : "Click to apply"}
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-[#207281] transition-colors">
                    {isAr ? theme.nameAr : theme.nameEn}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {isAr ? theme.descriptionAr : theme.descriptionEn}
                  </p>
                </div>
              </div>

              {/* Mini Preview Component Strip */}
              <div
                className="w-full p-2.5 rounded-xl border flex items-center justify-between text-xs"
                style={{
                  backgroundColor: isSelected ? "rgba(255,255,255,0.7)" : "#f8fafc",
                  borderColor: isSelected ? theme.primaryColor + "30" : "#e2e8f0",
                }}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                  <span style={{ color: theme.primaryColor }}>
                    {isAr ? "معاينة الزر الرئيسي" : "Primary Action"}
                  </span>
                </div>
                <span
                  className="px-2 py-0.5 rounded-md text-[10px] font-black"
                  style={{
                    backgroundColor: theme.accentColor,
                    color: "#000",
                  }}
                >
                  {isAr ? "ذهبي معتمد" : "Gold Accent"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

