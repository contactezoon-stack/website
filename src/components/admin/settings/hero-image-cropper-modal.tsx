"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Move,
  Sparkles,
  Info,
  Maximize2,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

interface HeroImageCropperModalProps {
  isOpen: boolean;
  file: File | null;
  onClose: () => void;
  onCropComplete: (croppedFile: File) => void;
  targetWidth?: number; // Default: 1920
  targetHeight?: number; // Default: 1080
}

export function HeroImageCropperModal({
  isOpen,
  file,
  onClose,
  onCropComplete,
  targetWidth = 1920,
  targetHeight = 1080,
}: HeroImageCropperModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [naturalDimensions, setNaturalDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  // Transform controls
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0); // Percentage offset (-50 to 50)
  const [panY, setPanY] = useState<number>(0); // Percentage offset (-50 to 50)
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Dragging state
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Load image when file changes
  useEffect(() => {
    if (!file) {
      setImageSrc(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);
    setZoom(1);
    setPanX(0);
    setPanY(0);

    const img = new Image();
    img.onload = () => {
      setNaturalDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = objectUrl;

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  // Mouse / Touch Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { x: panX, y: panY };
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDraggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const deltaX = ((e.clientX - dragStartRef.current.x) / rect.width) * 100;
      const deltaY = ((e.clientY - dragStartRef.current.y) / rect.height) * 100;

      // Restrict pan range based on zoom
      const maxPan = 50 * zoom;
      setPanX(Math.max(-maxPan, Math.min(maxPan, panStartRef.current.x + deltaX)));
      setPanY(Math.max(-maxPan, Math.min(maxPan, panStartRef.current.y + deltaY)));
    },
    [zoom, panX, panY]
  );

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  useEffect(() => {
    if (isOpen) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isOpen, handleMouseMove, handleMouseUp]);

  // Execute Crop and Export to 1920x1080 Canvas
  const handleExportCropped = async () => {
    if (!imageSrc || !file) return;

    try {
      setIsProcessing(true);

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageSrc;

      await new Promise<void>((resolve, reject) => {
        if (img.complete) resolve();
        else {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Failed to load image for cropping"));
        }
      });

      // Target canvas
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");

      if (!ctx) throw new Error("Could not initialize 2D canvas");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Calculate covering fit
      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;
      const targetAspect = targetWidth / targetHeight; // 16:9 = 1.77778
      const imgAspect = imgW / imgH;

      let sourceW: number;
      let sourceH: number;

      if (imgAspect > targetAspect) {
        // Image is wider than 16:9
        sourceH = imgH / zoom;
        sourceW = sourceH * targetAspect;
      } else {
        // Image is taller than 16:9
        sourceW = imgW / zoom;
        sourceH = sourceW / targetAspect;
      }

      // Calculate centered source coordinates + pan offsets
      const maxSourceXOffset = (imgW - sourceW) / 2;
      const maxSourceYOffset = (imgH - sourceH) / 2;

      // Pan offset scaled
      const offsetX = -(panX / 50) * maxSourceXOffset;
      const offsetY = -(panY / 50) * maxSourceYOffset;

      const sourceX = Math.max(0, Math.min(imgW - sourceW, (imgW - sourceW) / 2 + offsetX));
      const sourceY = Math.max(0, Math.min(imgH - sourceH, (imgH - sourceH) / 2 + offsetY));

      // Draw onto canvas
      ctx.drawImage(
        img,
        sourceX,
        sourceY,
        sourceW,
        sourceH,
        0,
        0,
        targetWidth,
        targetHeight
      );

      // Export as high quality JPEG Blob (1920x1080)
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92);
      });

      if (!blob) throw new Error("Failed to generate cropped image blob");

      const cleanName = file.name.replace(/\.[^.]+$/, "") + "-1920x1080.jpg";
      const croppedFile = new File([blob], cleanName, { type: "image/jpeg" });

      onCropComplete(croppedFile);
    } catch (err: any) {
      console.error("Cropping error:", err);
      alert(isAr ? "تعذر قص الصورة، يرجى المحاولة مرة أخرى" : "Failed to crop image");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen || !file) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      dir={direction}
    >
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#207281]/10 text-[#207281] flex items-center justify-center">
              <Maximize2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{isAr ? "تحديد كادر وقص الصورة للهيرو (16:9)" : "Crop & Position Hero Banner (16:9)"}</span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[#207281]/15 text-[#207281] font-bold">
                  {targetWidth} × {targetHeight} px
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAr
                  ? "اسحب الصورة وحرك شريط التكبير لضبط الكادر المثالي الذي سيظهر في واجهة الموقع."
                  : "Drag the image and adjust zoom to frame the perfect banner for the website."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Interactive Cropper Viewport */}
        <div className="p-6 overflow-y-auto space-y-4">
          {naturalDimensions.height > naturalDimensions.width && naturalDimensions.width > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
              <Info className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                {isAr
                  ? `💡 تم رصد صورة عمودية (${naturalDimensions.width}×${naturalDimensions.height} بكسل): قمنا بتجهيز كادر أفقي 16:9 تلقائياً لك، اسحب الصورة للأعلى أو للأسفل أو كبّرها لتحديد موضع الوجه في المكان الأجمل.`
                  : `💡 Vertical image detected (${naturalDimensions.width}x${naturalDimensions.height}px): We framed a standard 16:9 crop for you. Drag up/down or zoom to center the face/subject.`}
              </span>
            </div>
          )}

          {/* 16:9 Viewport Container */}
          <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-slate-950 border-2 border-[#207281]/50 shadow-inner select-none cursor-grab active:cursor-grabbing">
            <div
              ref={containerRef}
              onMouseDown={handleMouseDown}
              onTouchStart={(e) => {
                if (e.touches.length === 1) {
                  isDraggingRef.current = true;
                  dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                  panStartRef.current = { x: panX, y: panY };
                }
              }}
              onTouchMove={(e) => {
                if (!isDraggingRef.current || !containerRef.current || e.touches.length !== 1) return;
                const rect = containerRef.current.getBoundingClientRect();
                const deltaX = ((e.touches[0].clientX - dragStartRef.current.x) / rect.width) * 100;
                const deltaY = ((e.touches[0].clientY - dragStartRef.current.y) / rect.height) * 100;
                const maxPan = 50 * zoom;
                setPanX(Math.max(-maxPan, Math.min(maxPan, panStartRef.current.x + deltaX)));
                setPanY(Math.max(-maxPan, Math.min(maxPan, panStartRef.current.y + deltaY)));
              }}
              onTouchEnd={() => {
                isDraggingRef.current = false;
              }}
              className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden"
            >
              {imageSrc && (
                <img
                  ref={imgRef}
                  src={imageSrc}
                  alt="Crop preview"
                  draggable={false}
                  className="max-w-none transition-transform duration-75 ease-out pointer-events-none"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`,
                  }}
                />
              )}
            </div>

            {/* Subtle Rule-of-Thirds Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-white/20">
              <div className="border-e border-b border-white/15" />
              <div className="border-e border-b border-white/15" />
              <div className="border-b border-white/15" />
              <div className="border-e border-b border-white/15" />
              <div className="border-e border-b border-white/15" />
              <div className="border-b border-white/15" />
              <div className="border-e border-white/15" />
              <div className="border-e border-white/15" />
              <div />
            </div>

            {/* Dark Aesthetic Hero Vignette Veil */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#061f2b]/60 via-transparent to-[#061f2b]/80 pointer-events-none" />

            {/* Live Text Overlay Guide (Shows company name and buttons so admin sees exact result) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none">
              <span className="text-xs font-bold text-amber-300 drop-shadow mb-1">
                {isAr ? "معاينة موقع النصوص:" : "Text position guide:"}
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                {isAr ? (
                  <>
                    شركة <span className="text-[#207281]">كفاءة</span> للاستقدام
                  </>
                ) : (
                  <>
                    Kafaa <span className="text-[#207281]">Recruitment</span> Company
                  </>
                )}
              </h4>
              <div className="flex items-center gap-2 mt-2 opacity-90 scale-90">
                <span className="px-2.5 py-1 rounded-lg bg-white text-[#0b3140] text-[10px] font-black">
                  {isAr ? "طلب استقدام" : "Browse CVs"}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#cb9f4c] text-black text-[10px] font-bold">
                  {isAr ? "تتبع الطلب" : "Track Order"}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#061f2b]/80 border border-white/30 text-white text-[10px] font-bold">
                  {isAr ? "استشارة فورية" : "Consultation"}
                </span>
              </div>
            </div>

            {/* Drag Hint Pill */}
            <div className="absolute bottom-3 start-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1.5 pointer-events-none">
              <Move className="w-3.5 h-3.5 text-[#ffe082]" />
              <span>{isAr ? "انقر واسحب لتحريك الصورة" : "Click & drag to reposition"}</span>
            </div>

            {/* Natural Resolution Tag */}
            {naturalDimensions.width > 0 && (
              <div className="absolute top-3 end-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white/80 font-mono text-[10px]">
                {naturalDimensions.width} × {naturalDimensions.height} px
              </div>
            )}
          </div>

          {/* Interactive Controls Bar */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Zoom Slider */}
              <div className="flex items-center gap-3 flex-1">
                <button
                  type="button"
                  onClick={() => setZoom((prev) => Math.max(1, +(prev - 0.1).toFixed(2)))}
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                  title={isAr ? "تصغير" : "Zoom out"}
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <ZoomIn className="w-3.5 h-3.5 text-[#207281]" />
                      <span>{isAr ? "نسبة التكبير (Zoom)" : "Zoom Level"}</span>
                    </span>
                    <span className="font-mono text-[#207281]">{zoom.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="2.5"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-[#207281] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setZoom((prev) => Math.min(2.5, +(prev + 0.1).toFixed(2)))}
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                  title={isAr ? "تكبير" : "Zoom in"}
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Alignment Presets */}
              <div className="flex items-center gap-2 pt-1 sm:pt-0">
                <span className="text-xs font-bold text-slate-400 hidden sm:inline">
                  {isAr ? "محاذاة سريعة:" : "Align:"}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setPanY(25);
                    setPanX(0);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "أعلى" : "Top"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPanY(0);
                    setPanX(0);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "توسيط" : "Center"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPanY(-25);
                    setPanX(0);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "أسفل" : "Bottom"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPanX(0);
                    setPanY(0);
                  }}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                  title={isAr ? "إعادة تعيين" : "Reset"}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
          <div className="text-xs text-slate-500 font-medium hidden sm:block">
            {isAr
              ? `سيتم حفظ وتصدير الصورة تلقائياً بمقاس ${targetWidth} × ${targetHeight} بكسل بجودة فائقة.`
              : `Image will automatically be exported in ${targetWidth} × ${targetHeight} px.`}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>

            <button
              type="button"
              onClick={() => onCropComplete(file)}
              disabled={isProcessing}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
              title={isAr ? "رفع الصورة الأصلية بدون قص الكادر" : "Upload original without cropping"}
            >
              {isAr ? "رفع الأصلية بدون قص" : "Upload Original"}
            </button>

            <button
              type="button"
              onClick={handleExportCropped}
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] hover:from-[#082230] hover:to-[#17545f] text-white text-xs font-black shadow-md shadow-[#207281]/25 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isAr ? "جاري القص والتصدير..." : "Processing..."}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>{isAr ? "اعتماد وقص الصورة (1920×1080)" : "Crop & Apply (1920×1080)"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

