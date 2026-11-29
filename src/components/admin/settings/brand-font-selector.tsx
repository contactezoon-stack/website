"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Type,
  CheckCircle2,
  UploadCloud,
  Sparkles,
  Eye,
  FileText,
  AlertCircle,
  Loader2,
  Check,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";
import {
  BRAND_FONTS_LIST,
  getBrandFontById,
  resolveFontFamilyCss,
  type BrandFontOption,
} from "@/lib/theme/fonts-config";
import { uploadMediaDirect } from "@/lib/media-upload";

interface BrandFontSelectorProps {
  currentFont: string;
  customFontUrl?: string | null;
  customFontName?: string | null;
  onFontChange: (fontId: string) => void;
  onCustomFontChange: (url: string, name: string) => void;
}

export function BrandFontSelector({
  currentFont = "aktiv",
  customFontUrl = null,
  customFontName = null,
  onFontChange,
  onCustomFontChange,
}: BrandFontSelectorProps) {
  const { locale } = useTranslation();
  const isAr = locale === "ar";

  const [selectedFont, setSelectedFont] = useState<string>(currentFont);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSelectedFont(currentFont || "aktiv");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [currentFont]);

  // Load Google Font preview stylesheets dynamically
  useEffect(() => {
    BRAND_FONTS_LIST.forEach((font) => {
      if (font.googleFontUrl) {
        const id = `font-preview-${font.id}`;
        if (!document.getElementById(id)) {
          const link = document.createElement("link");
          link.id = id;
          link.rel = "stylesheet";
          link.href = font.googleFontUrl;
          document.head.appendChild(link);
        }
      }
    });
  }, []);

  const handleSelectFont = (fontId: string) => {
    setSelectedFont(fontId);
    onFontChange(fontId);

    // Apply live preview to root
    const resolved = resolveFontFamilyCss(fontId, customFontUrl);
    if (typeof document !== "undefined") {
      document.documentElement.style.setProperty("--font-brand", resolved);
      document.documentElement.style.setProperty("--font-sans", resolved);
      document.documentElement.style.setProperty("--font-heading", resolved);
      try {
        localStorage.setItem("kafaa-brand-font", resolved);
      } catch {}
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    // Check extension
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["ttf", "otf", "woff", "woff2"].includes(ext)) {
      setUploadError(
        isAr
          ? "صيغة غير مدعومة. يرجى اختيار ملف خط بصيغة TTF, OTF, WOFF, أو WOFF2."
          : "Unsupported format. Please select a TTF, OTF, WOFF, or WOFF2 font file."
      );
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setUploadError(
        isAr
          ? "حجم ملف الخط يتجاوز 8 ميجابايت."
          : "Font file size exceeds 8MB."
      );
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    try {
      const result = await uploadMediaDirect({
        file,
        folder: "brand-fonts",
        onProgress: (p) => setUploadProgress(Math.max(10, p)),
      });

      const fontCleanName = file.name.replace(/\.[^/.]+$/, "");
      onCustomFontChange(result.publicUrl, fontCleanName);
      handleSelectFont("custom");

      // Register font-face dynamically for live preview
      if (typeof document !== "undefined") {
        const newFontFace = new FontFace("KafaaCustomFont", `url(${result.publicUrl})`);
        await newFontFace.load();
        document.fonts.add(newFontFace);
        const resolved = "'KafaaCustomFont', 'Aktiv Grotesk', sans-serif";
        document.documentElement.style.setProperty("--font-brand", resolved);
      }
    } catch (err: unknown) {
      console.error("Font upload failed:", err);
      setUploadError(err instanceof Error && err.message ? err.message : (isAr ? "تعذر رفع ملف الخط" : "Failed to upload font"));
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const activeFontObj = getBrandFontById(selectedFont);
  const activeFontFamilyCss = resolveFontFamilyCss(selectedFont, customFontUrl);

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#207281]/15 dark:bg-[#207281]/25 flex items-center justify-center text-[#207281] shrink-0">
            <Type className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>{isAr ? "خط الموقع والطباعة العربية (Typography)" : "Official Web Typography"}</span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#207281]/15 text-[#207281]">
                {isAr ? "مباشر وتفاعلي" : "Live & Dynamic"}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? "اختر الخط العربي المعتمد لعناوين ونصوص الموقع، أو ارفع خطاً مخصصاً لشركتك."
                : "Select the official Arabic web font for the site or upload your custom company font."}
            </p>
          </div>
        </div>

        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3.5 py-1.5 rounded-xl self-start sm:self-auto flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#207281]" />
          <span>
            {isAr ? "الخط النشط حالياً: " : "Active Font: "}
            <strong className="text-[#207281] font-black">
              {selectedFont === "custom"
                ? customFontName || (isAr ? "خط مخصص مرفوع" : "Custom Font")
                : activeFontObj.nameAr}
            </strong>
          </span>
        </div>
      </div>

      {/* 2. Grid of Curated Fonts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {BRAND_FONTS_LIST.map((font) => {
          const isSelected = selectedFont === font.id;
          return (
            <button
              key={font.id}
              type="button"
              onClick={() => handleSelectFont(font.id)}
              className={`text-right p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer relative group flex flex-col justify-between min-h-[140px] ${
                isSelected
                  ? "border-[#207281] bg-[#207281]/5 dark:bg-[#207281]/10 shadow-md ring-2 ring-[#207281]/30"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60 hover:shadow-xs"
              }`}
            >
              {/* Top Row: Badge + Radio Check */}
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${
                    isSelected
                      ? "bg-[#207281] text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {font.badge}
                </span>

                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                    isSelected
                      ? "bg-[#207281] border-[#207281] text-white"
                      : "border-slate-300 dark:border-slate-700 bg-transparent group-hover:border-slate-400"
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </div>

              {/* Middle: Font Name in its own style */}
              <div className="my-2.5">
                <div
                  className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight"
                  style={{ fontFamily: font.fontFamily }}
                >
                  شركة كفاءة للاستقدام
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-sans">
                  {font.nameEn}
                </div>
              </div>

              {/* Bottom: Description */}
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {font.descriptionAr}
              </p>
            </button>
          );
        })}

        {/* 3. Custom Font Card */}
        <div
          className={`p-4 sm:p-5 rounded-2xl border-2 transition-all relative flex flex-col justify-between min-h-[140px] ${
            selectedFont === "custom"
              ? "border-[#207281] bg-[#207281]/5 dark:bg-[#207281]/10 shadow-md ring-2 ring-[#207281]/30"
              : "border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30 hover:border-slate-400"
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${
                selectedFont === "custom"
                  ? "bg-[#207281] text-white"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              {isAr ? "خط خاص مخصص" : "Custom Font"}
            </span>

            {selectedFont === "custom" && (
              <div className="w-5 h-5 rounded-full bg-[#207281] text-white flex items-center justify-center">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
            )}
          </div>

          <div className="my-2">
            {customFontUrl ? (
              <div
                className="text-lg font-bold text-slate-900 dark:text-white"
                style={{ fontFamily: "'KafaaCustomFont', sans-serif" }}
              >
                {customFontName || (isAr ? "الخط المرفوع نشط" : "Uploaded Font")}
              </div>
            ) : (
              <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {isAr ? "رفع خط خاص بك" : "Upload your own font"}
              </div>
            )}
            <p className="text-[11px] text-slate-500 mt-1">
              {isAr ? "ملفات OTF, TTF, WOFF, WOFF2 حتى 8MB" : "Supported: OTF, TTF, WOFF, WOFF2"}
            </p>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              className="hidden"
              onChange={handleFileUpload}
              disabled={uploading}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full py-2 px-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-[#207281] hover:text-white text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>
                    {isAr ? "جاري الرفع..." : "Uploading..."} ({uploadProgress}%)
                  </span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>
                    {customFontUrl
                      ? isAr
                        ? "استبدال ملف الخط"
                        : "Replace font file"
                      : isAr
                      ? "اختر ملف الخط وارفعه"
                      : "Upload font file"}
                  </span>
                </>
              )}
            </button>

            {uploadError && (
              <p className="text-[10px] text-red-500 font-bold mt-1.5">{uploadError}</p>
            )}
          </div>
        </div>
      </div>

      {/* 4. Live Interactive Preview Canvas */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#207281]" />
            <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
              {isAr ? "معاينة حية لشكل الخط المختار:" : "Live Font Preview:"}
            </h4>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            font-family: {activeFontFamilyCss.split(",")[0]}
          </span>
        </div>

        <div
          className="space-y-3 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 transition-all shadow-xs"
          style={{ fontFamily: activeFontFamilyCss }}
        >
          {/* Big Header */}
          <div className="text-2xl sm:text-3xl font-black text-[#0a2c3d] dark:text-white leading-tight">
            شركة كفاءة للاستقدام — استقدام موثوق ومعتمد
          </div>

          {/* Subtitle / Paragraph */}
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            المنصة الرسمية المعتمدة لتقديم خدمات استقدام العمالة المنزلية والمهنية المؤهلة وفق معايير وزارة الموارد البشرية ومنصة مساند الرسمية. اختيار سريع وآمن بضمان معتمد.
          </p>

          {/* Key Numerals & Prices */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm font-bold text-[#207281]">
            <span className="px-3 py-1 rounded-lg bg-[#207281]/10">
              ترخيص مساند: 4027836
            </span>
            <span className="px-3 py-1 rounded-lg bg-[#207281]/10">
              باقة الفلبين: 14,490 ر.س (شامل الضريبة)
            </span>
            <span className="px-3 py-1 rounded-lg bg-[#207281]/10">
              خدمة العملاء: 0532986666
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              الأرقام: 0 1 2 3 4 5 6 7 8 9
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
