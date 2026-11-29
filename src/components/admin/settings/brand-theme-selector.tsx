"use client";

import React, { useState, useEffect } from "react";
import {
  Check,
  Sparkles,
  Palette,
  RotateCcw,
  Sliders,
  Eye,
  Type,
  Layout,
  Layers,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

export interface BrandThemeColors {
  brandTheme: string;
  brandPrimaryColor: string;
  brandHeadingColor: string;
  brandBackgroundColor: string;
  brandTextColor: string;
}

interface BrandThemeSelectorProps {
  currentTheme?: string;
  primaryColor?: string;
  headingColor?: string;
  backgroundColor?: string;
  textColor?: string;
  onThemeChange?: (theme: string) => void;
  onColorChange?: (colors: Partial<BrandThemeColors>) => void;
}

// 4 Harmonious Curated Presets
export const THEME_PRESETS = [
  {
    id: "teal",
    nameAr: "كفاءة البترولي المعتمد (الافتراضي)",
    nameEn: "Official Petroleum Teal (Default)",
    descriptionAr: "الهوية الرسمية المعتمدة لكفاءة: بترولي عميق موحد وأنيق.",
    descriptionEn: "Official Kafaa brand: unified deep petroleum teal.",
    primary: "#207281",
    heading: "#0a2c3d",
    background: "#ffffff",
    text: "#212529",
  },
  {
    id: "navy",
    nameAr: "الملكي الكحلي الفاخر",
    nameEn: "Royal Sapphire Navy",
    descriptionAr: "كحلي ملكي عميق يرمز للهيبة والثقة المطلقة.",
    descriptionEn: "Deep sapphire royal navy symbolizing prestige & trust.",
    primary: "#1e3a5f",
    heading: "#081524",
    background: "#ffffff",
    text: "#1e293b",
  },
  {
    id: "emerald",
    nameAr: "الزمردي السعودي العريق",
    nameEn: "Saudi Heritage Emerald",
    descriptionAr: "مستوحى من هوية المملكة: أخضر زمردي فاخر ومريح للعين.",
    descriptionEn: "Inspired by Saudi heritage: prestigious emerald green.",
    primary: "#14532d",
    heading: "#052615",
    background: "#ffffff",
    text: "#1c1917",
  },
  {
    id: "burgundy",
    nameAr: "العنابي الإمبراطوري",
    nameEn: "Imperial Burgundy",
    descriptionAr: "عنابي ملكي فخم وجريء يعكس التميز والفخامة الاستثنائية.",
    descriptionEn: "Luxurious imperial burgundy reflecting exclusivity.",
    primary: "#701a28",
    heading: "#2e080f",
    background: "#ffffff",
    text: "#18181b",
  },
];

const DEFAULT_PRIMARY = "#207281";
const DEFAULT_HEADING = "#0a2c3d";
const DEFAULT_BACKGROUND = "#ffffff";
const DEFAULT_TEXT = "#212529";

// Quick swatch recommendations
const PRIMARY_SWATCHES = ["#207281", "#1e3a5f", "#14532d", "#701a28", "#0284c7", "#2563eb", "#0d9488", "#b91c1c"];
const HEADING_SWATCHES = ["#0a2c3d", "#081524", "#052615", "#2e080f", "#0f172a", "#18181b", "#1e293b", "#172554"];
const BG_SWATCHES = ["#ffffff", "#f8fafb", "#f1f5f9", "#faf8f5", "#f0f8f9", "#eff6ff", "#f5f3ff", "#fefce8"];
const TEXT_SWATCHES = ["#212529", "#1e293b", "#334155", "#0f172a", "#18181b", "#475569", "#27272a", "#374151"];

export function BrandThemeSelector({
  currentTheme = "teal",
  primaryColor = DEFAULT_PRIMARY,
  headingColor = DEFAULT_HEADING,
  backgroundColor = DEFAULT_BACKGROUND,
  textColor = DEFAULT_TEXT,
  onThemeChange,
  onColorChange,
}: BrandThemeSelectorProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [primary, setPrimary] = useState(primaryColor);
  const [heading, setHeading] = useState(headingColor);
  const [background, setBackground] = useState(backgroundColor);
  const [text, setText] = useState(textColor);

  // Sync incoming props
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (primaryColor) setPrimary(primaryColor);
      if (headingColor) setHeading(headingColor);
      if (backgroundColor) setBackground(backgroundColor);
      if (textColor) setText(textColor);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [primaryColor, headingColor, backgroundColor, textColor]);

  // Apply colors live to the document root for instant real-time feedback
  const applyLiveColors = (
    p: string,
    h: string,
    b: string,
    t: string,
  ) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--primary", p);
    root.style.setProperty("--color-primary", p);
    root.style.setProperty("--navy", h);
    root.style.setProperty("--color-navy", h);
    root.style.setProperty("--background", b);
    root.style.setProperty("--color-background", b);
    root.style.setProperty("--foreground", t);
    root.style.setProperty("--color-foreground", t);

    try {
      localStorage.setItem("kafaa-brand-primary", p);
      localStorage.setItem("kafaa-brand-heading", h);
      localStorage.setItem("kafaa-brand-bg", b);
      localStorage.setItem("kafaa-brand-text", t);
      localStorage.setItem("kafaa-brand-theme", "custom");
      document.cookie = `KAFAA_BRAND_THEME=custom; path=/; max-age=31536000; SameSite=Lax`;
    } catch {}
  };

  const handleUpdatePrimary = (val: string) => {
    setPrimary(val);
    applyLiveColors(val, heading, background, text);
    onColorChange?.({ brandPrimaryColor: val, brandTheme: "custom" });
  };

  const handleUpdateHeading = (val: string) => {
    setHeading(val);
    applyLiveColors(primary, val, background, text);
    onColorChange?.({ brandHeadingColor: val, brandTheme: "custom" });
  };

  const handleUpdateBackground = (val: string) => {
    setBackground(val);
    applyLiveColors(primary, heading, val, text);
    onColorChange?.({ brandBackgroundColor: val, brandTheme: "custom" });
  };

  const handleUpdateText = (val: string) => {
    setText(val);
    applyLiveColors(primary, heading, background, val);
    onColorChange?.({ brandTextColor: val, brandTheme: "custom" });
  };

  const handleApplyPreset = (preset: typeof THEME_PRESETS[0]) => {
    setPrimary(preset.primary);
    setHeading(preset.heading);
    setBackground(preset.background);
    setText(preset.text);
    applyLiveColors(preset.primary, preset.heading, preset.background, preset.text);
    onThemeChange?.(preset.id);
    onColorChange?.({
      brandTheme: preset.id,
      brandPrimaryColor: preset.primary,
      brandHeadingColor: preset.heading,
      brandBackgroundColor: preset.background,
      brandTextColor: preset.text,
    });
  };

  const handleResetDefaults = () => {
    handleApplyPreset(THEME_PRESETS[0]);
  };

  return (
    <div className="space-y-8 select-none" dir={direction}>
      {/* 1. Header Information Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[#207281]/15 text-[#207281] flex items-center justify-center">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? "محرر ألوان وهوية المنصة الشامل" : "Comprehensive Platform Color Studio"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAr
                  ? "تحكم مباشر في ألوان الموقع الأساسية، العناوين، الخلفيات، والخطوط مع تطبيق وتعديل فوري على كامل الموقع."
                  : "Directly customize primary brand, headings, site background, and text colors with instant site-wide preview."}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer self-start sm:self-auto"
          title={isAr ? "استعادة الألوان الافتراضية الرسمية" : "Reset to default colors"}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isAr ? "استعادة الألوان الافتراضية" : "Reset Defaults"}</span>
        </button>
      </div>

      {/* 2. Four Core Interactive Color Pickers */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-[#207281]" />
            <span>{isAr ? "ألوان الواجهة الرئيسية الأربعة" : "Core 4 Interface Colors"}</span>
          </h4>
          <span className="text-[11px] font-bold text-slate-400">
            {isAr ? "انقر على المربع لاختيار اللون مباشرة" : "Click box to pick any custom color"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Picker 1: Primary Brand Color */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs hover:border-[#207281] transition-all">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: primary }} />
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {isAr ? "1. اللون الأساسي للأزرار والتمييز" : "1. Primary Brand & Buttons"}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                {primary}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
              {isAr
                ? "يتحكم في: الأزرار الرئيسية، البادجات النشطة، شريط التمرير، وأيقونات التمييز."
                : "Applies to: Primary CTA buttons, active pills, badges, highlights & scrollbar."}
            </p>

            <div className="flex items-center gap-3">
              <label
                htmlFor="picker-primary"
                className="relative w-12 h-10 rounded-xl cursor-pointer border-2 border-white dark:border-slate-700 shadow-sm overflow-hidden shrink-0 flex items-center justify-center transition-transform hover:scale-105"
                style={{ backgroundColor: primary }}
                title={isAr ? "فتح منتقي الألوان" : "Open Color Picker"}
              >
                <input
                  id="picker-primary"
                  type="color"
                  value={primary}
                  onChange={(e) => handleUpdatePrimary(e.target.value)}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
              </label>
              <input
                type="text"
                value={primary}
                onChange={(e) => handleUpdatePrimary(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#207281]"
                placeholder="#207281"
              />
            </div>

            {/* Quick Swatches */}
            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">
              <span className="text-[10px] text-slate-400 me-1">{isAr ? "مقترحات:" : "Quick:"}</span>
              {PRIMARY_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => handleUpdatePrimary(swatch)}
                  className={`w-5 h-5 rounded-md transition-transform hover:scale-125 cursor-pointer border border-white/60 shadow-2xs ${
                    primary.toLowerCase() === swatch.toLowerCase() ? "ring-2 ring-[#207281] scale-110" : ""
                  }`}
                  style={{ backgroundColor: swatch }}
                  title={swatch}
                />
              ))}
            </div>
          </div>

          {/* Picker 2: Heading & Navy Surface Color */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs hover:border-[#207281] transition-all">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: heading }} />
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {isAr ? "2. لون العناوين والسطوح الداكنة" : "2. Headings & Dark Surfaces"}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                {heading}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
              {isAr
                ? "يتحكم في: خلفية الهيرو الرئيسية، الفوتر، وعناوين الأقسام والبطاقات الداكنة."
                : "Applies to: Grand Hero banner background, footer, section headings & dark surfaces."}
            </p>

            <div className="flex items-center gap-3">
              <label
                htmlFor="picker-heading"
                className="relative w-12 h-10 rounded-xl cursor-pointer border-2 border-white dark:border-slate-700 shadow-sm overflow-hidden shrink-0 flex items-center justify-center transition-transform hover:scale-105"
                style={{ backgroundColor: heading }}
                title={isAr ? "فتح منتقي الألوان" : "Open Color Picker"}
              >
                <input
                  id="picker-heading"
                  type="color"
                  value={heading}
                  onChange={(e) => handleUpdateHeading(e.target.value)}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
              </label>
              <input
                type="text"
                value={heading}
                onChange={(e) => handleUpdateHeading(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#207281]"
                placeholder="#0a2c3d"
              />
            </div>

            {/* Quick Swatches */}
            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">
              <span className="text-[10px] text-slate-400 me-1">{isAr ? "مقترحات:" : "Quick:"}</span>
              {HEADING_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => handleUpdateHeading(swatch)}
                  className={`w-5 h-5 rounded-md transition-transform hover:scale-125 cursor-pointer border border-white/60 shadow-2xs ${
                    heading.toLowerCase() === swatch.toLowerCase() ? "ring-2 ring-[#207281] scale-110" : ""
                  }`}
                  style={{ backgroundColor: swatch }}
                  title={swatch}
                />
              ))}
            </div>
          </div>

          {/* Picker 3: Background Color */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs hover:border-[#207281] transition-all">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: background }} />
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {isAr ? "3. لون أرضية وخلفية الموقع" : "3. Site Background Color"}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                {background}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
              {isAr
                ? "يتحكم في: لون الصفحة العام (أبيض ناصع، رمادي خفيف هادئ، أو عاجي مريح)."
                : "Applies to: Main page canvas & section background color (Pure white, off-white, light gray)."}
            </p>

            <div className="flex items-center gap-3">
              <label
                htmlFor="picker-bg"
                className="relative w-12 h-10 rounded-xl cursor-pointer border-2 border-slate-300 dark:border-slate-700 shadow-sm overflow-hidden shrink-0 flex items-center justify-center transition-transform hover:scale-105"
                style={{ backgroundColor: background }}
                title={isAr ? "فتح منتقي الألوان" : "Open Color Picker"}
              >
                <input
                  id="picker-bg"
                  type="color"
                  value={background}
                  onChange={(e) => handleUpdateBackground(e.target.value)}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
              </label>
              <input
                type="text"
                value={background}
                onChange={(e) => handleUpdateBackground(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#207281]"
                placeholder="#ffffff"
              />
            </div>

            {/* Quick Swatches */}
            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">
              <span className="text-[10px] text-slate-400 me-1">{isAr ? "مقترحات:" : "Quick:"}</span>
              {BG_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => handleUpdateBackground(swatch)}
                  className={`w-5 h-5 rounded-md transition-transform hover:scale-125 cursor-pointer border border-slate-300 shadow-2xs ${
                    background.toLowerCase() === swatch.toLowerCase() ? "ring-2 ring-[#207281] scale-110" : ""
                  }`}
                  style={{ backgroundColor: swatch }}
                  title={swatch}
                />
              ))}
            </div>
          </div>

          {/* Picker 4: Body Text Color */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs hover:border-[#207281] transition-all">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: text }} />
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {isAr ? "4. لون خط ونصوص الفقرات" : "4. Body Text & Typography"}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                {text}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
              {isAr
                ? "يتحكم في: وضوح وقراءة نصوص الفقرات والمحتوى والشروحات في كافة الصفحات."
                : "Applies to: Paragraphs, descriptions, details & general typography contrast."}
            </p>

            <div className="flex items-center gap-3">
              <label
                htmlFor="picker-text"
                className="relative w-12 h-10 rounded-xl cursor-pointer border-2 border-white dark:border-slate-700 shadow-sm overflow-hidden shrink-0 flex items-center justify-center transition-transform hover:scale-105"
                style={{ backgroundColor: text }}
                title={isAr ? "فتح منتقي الألوان" : "Open Color Picker"}
              >
                <input
                  id="picker-text"
                  type="color"
                  value={text}
                  onChange={(e) => handleUpdateText(e.target.value)}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
              </label>
              <input
                type="text"
                value={text}
                onChange={(e) => handleUpdateText(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#207281]"
                placeholder="#212529"
              />
            </div>

            {/* Quick Swatches */}
            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">
              <span className="text-[10px] text-slate-400 me-1">{isAr ? "مقترحات:" : "Quick:"}</span>
              {TEXT_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => handleUpdateText(swatch)}
                  className={`w-5 h-5 rounded-md transition-transform hover:scale-125 cursor-pointer border border-white/60 shadow-2xs ${
                    text.toLowerCase() === swatch.toLowerCase() ? "ring-2 ring-[#207281] scale-110" : ""
                  }`}
                  style={{ backgroundColor: swatch }}
                  title={swatch}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live Mockup Preview Box */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[#207281]" />
            <span>{isAr ? "معاينة حية للمظهر بالألوان المختارة" : "Live Real-Time Interactive Mockup"}</span>
          </h4>
          <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
            {isAr ? "تحديث حي مباشر" : "Live Updated"}
          </span>
        </div>

        {/* Mockup Canvas */}
        <div
          className="rounded-3xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6 transition-all duration-300"
          style={{ backgroundColor: background }}
        >
          {/* Mockup Header Strip */}
          <div
            className="p-4 rounded-2xl flex items-center justify-between gap-3 text-white shadow-xs"
            style={{ backgroundColor: heading }}
          >
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: primary }} />
              <span className="font-black text-sm">
                {isAr ? "شركة كفاءة للاستقدام" : "Kafaa Recruitment"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-xl text-xs font-bold text-white transition-transform hover:scale-105"
                style={{ backgroundColor: primary }}
              >
                {isAr ? "تصفح السير" : "Browse CVs"}
              </span>
            </div>
          </div>

          {/* Mockup Body Content */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border"
                style={{
                  backgroundColor: `${primary}15`,
                  color: primary,
                  borderColor: `${primary}30`,
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAr ? "ضمان 90 يوماً معتمد عبر مساند" : "90-Day Official Warranty"}</span>
              </div>

              <h2
                className="text-2xl sm:text-3xl font-black tracking-tight leading-tight"
                style={{ color: heading }}
              >
                {isAr
                  ? "استقدام كوادر منزلية مؤهلة وفحص طبي معتمد"
                  : "Verified Domestic Staff Recruitment & Wafid Medicals"}
              </h2>

              <p
                className="text-xs sm:text-sm leading-relaxed"
                style={{ color: text }}
              >
                {isAr
                  ? "هذا نموذج مصغر يوضح كيف ستظهر العناوين بلونك المختار، والفقرات بلون خطك، والأزرار بلون هويتك الرئيسي على أرضية الموقع."
                  : "This live mockup demonstrates how your chosen heading color, text typography, and primary button blend seamlessly on the canvas."}
              </p>

              {/* Action Buttons in Mockup */}
              <div className="flex items-center gap-3 pt-2 flex-wrap">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-xl text-xs font-black text-white shadow-md flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer"
                  style={{ backgroundColor: primary }}
                >
                  <span>{isAr ? "طلب استقدام فوري" : "Book Worker Now"}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer"
                  style={{
                    borderColor: `${heading}40`,
                    color: heading,
                  }}
                >
                  <span>{isAr ? "تتبع الطلب" : "Track Status"}</span>
                </button>
              </div>
            </div>

            {/* Mockup Card Feature */}
            <div
              className="md:col-span-4 p-5 rounded-2xl border shadow-xs text-center space-y-3"
              style={{
                backgroundColor: `${primary}08`,
                borderColor: `${primary}25`,
              }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto text-white shadow-sm"
                style={{ backgroundColor: primary }}
              >
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h5 className="font-black text-sm" style={{ color: heading }}>
                {isAr ? "عقود مساند الرسمية" : "Official Musaned"}
              </h5>
              <p className="text-[11px] leading-relaxed" style={{ color: text }}>
                {isAr ? "100% توثيق إلكتروني فوري لكافة الحقوق" : "Instant 100% digital electronic verification"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Quick Preset Palettes (Inspiration & 1-Click Fill) */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#207281]" />
            <span>{isAr ? "قوالب ألوان جاهزة بنقرة واحدة (Presets)" : "1-Click Curated Presets"}</span>
          </h4>
          <span className="text-[11px] text-slate-500">
            {isAr ? "يمكنك اختيار أي قالب والتعديل على تفاصيله لاحقاً" : "Choose a preset and tweak it"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {THEME_PRESETS.map((preset) => {
            const isPresetActive =
              primary.toLowerCase() === preset.primary.toLowerCase() &&
              heading.toLowerCase() === preset.heading.toLowerCase();

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`p-4 rounded-2xl border-2 text-start transition-all cursor-pointer group flex flex-col justify-between gap-3 ${
                  isPresetActive
                    ? "border-[#207281] bg-teal-50/40 dark:bg-slate-800 ring-2 ring-[#207281]/20 shadow-xs"
                    : "border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-850 hover:border-slate-300 hover:bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-4 h-4 rounded-md shadow-2xs border border-white"
                      style={{ backgroundColor: preset.primary }}
                      title="اللون الأساسي"
                    />
                    <span
                      className="w-4 h-4 rounded-md shadow-2xs border border-white"
                      style={{ backgroundColor: preset.heading }}
                      title="لون العناوين"
                    />
                    <span
                      className="w-4 h-4 rounded-md shadow-2xs border border-slate-300"
                      style={{ backgroundColor: preset.background }}
                      title="خلفية الموقع"
                    />
                  </div>

                  {isPresetActive && (
                    <span className="w-5 h-5 rounded-full bg-[#207281] text-white flex items-center justify-center text-[10px]">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div>
                  <h5 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-[#207281] transition-colors">
                    {isAr ? preset.nameAr : preset.nameEn}
                  </h5>
                  <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                    {isAr ? preset.descriptionAr : preset.descriptionEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
