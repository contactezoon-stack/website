"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Move,
  Info,
  Maximize2,
  Eye,
  EyeOff,
  Grid,
  RefreshCw,
  Monitor,
  Tv,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";

export interface HeroImageCropperModalProps {
  isOpen: boolean;
  file?: File | null;
  imageUrl?: string | null;
  isEditingExisting?: boolean;
  onClose: () => void;
  onCropComplete: (croppedFile: File) => void;
  targetWidth?: number; // Default: 1920
  targetHeight?: number; // Default: 820 for 21:9 or 1080 for 16:9
}

export function HeroImageCropperModal({
  isOpen,
  file = null,
  imageUrl = null,
  isEditingExisting = false,
  onClose,
  onCropComplete,
  targetWidth = 1920,
}: HeroImageCropperModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  // Aspect ratio mode: "16:9" matches the standard 16:9 hero section perfectly
  const [aspectRatioMode, setAspectRatioMode] = useState<"16:9" | "21:9">(
    "16:9",
  );
  const currentTargetHeight = aspectRatioMode === "16:9" ? 1080 : 820;

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [naturalDimensions, setNaturalDimensions] = useState<{
    width: number;
    height: number;
  }>({
    width: 0,
    height: 0,
  });
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Transform controls
  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270 degrees
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0); // In container pixels
  const [panY, setPanY] = useState<number>(0); // In container pixels

  // Viewport guides
  const [showTextOverlay, setShowTextOverlay] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);

  // Element and container references
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const activeBlobUrlRef = useRef<string | null>(null);

  const [containerSize, setContainerSize] = useState<{
    width: number;
    height: number;
  }>({
    width: 800,
    height: 450,
  });

  // Dragging state
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });
  const initialPinchDistRef = useRef<number | null>(null);
  const initialZoomRef = useRef<number>(1);

  // Update container size on mount / resize / aspect ratio change
  useEffect(() => {
    if (!isOpen) return;

    const updateContainerSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setContainerSize({ width: rect.width, height: rect.height });
        }
      }
    };

    updateContainerSize();
    const timer = setTimeout(updateContainerSize, 100);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      ro = new ResizeObserver(updateContainerSize);
      ro.observe(containerRef.current);
    }

    window.addEventListener("resize", updateContainerSize);
    return () => {
      clearTimeout(timer);
      if (ro) ro.disconnect();
      window.removeEventListener("resize", updateContainerSize);
    };
  }, [isOpen, aspectRatioMode]);

  // Load image safely (proxied to same-origin blob to eliminate CORS & canvas taint)
  useEffect(() => {
    if (!isOpen || (!file && !imageUrl)) {
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
      const timer = window.setTimeout(() => {
        setImageSrc(null);
        setNaturalDimensions({ width: 0, height: 0 });
      }, 0);
      return () => window.clearTimeout(timer);
    }

    let isCurrent = true;

    // Reset transform states and start image load asynchronously to avoid cascading renders
    const loadTimer = window.setTimeout(() => {
      if (!isCurrent) return;
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setIsLoadingImage(true);

      if (file) {
        if (activeBlobUrlRef.current) {
          URL.revokeObjectURL(activeBlobUrlRef.current);
        }
        const url = URL.createObjectURL(file);
        activeBlobUrlRef.current = url;
        setImageSrc(url);

        const probe = new Image();
        probe.onload = () => {
          if (isCurrent) {
            setNaturalDimensions({
              width: probe.naturalWidth,
              height: probe.naturalHeight,
            });
            setIsLoadingImage(false);
          }
        };
        probe.onerror = () => {
          if (isCurrent) setIsLoadingImage(false);
        };
        probe.src = url;
      } else if (imageUrl) {
        (async () => {
          try {
            const fetchTarget =
              imageUrl.startsWith("blob:") || imageUrl.startsWith("data:")
                ? imageUrl
                : `/api/proxy-image?url=${encodeURIComponent(imageUrl)}`;

            const res = await fetch(fetchTarget);
            if (!res.ok)
              throw new Error(`Proxy image fetch status: ${res.status}`);

            const blob = await res.blob();
            if (!isCurrent) return;

            if (activeBlobUrlRef.current) {
              URL.revokeObjectURL(activeBlobUrlRef.current);
            }
            const blobUrl = URL.createObjectURL(blob);
            activeBlobUrlRef.current = blobUrl;
            setImageSrc(blobUrl);

            const probe = new Image();
            probe.onload = () => {
              if (isCurrent) {
                setNaturalDimensions({
                  width: probe.naturalWidth,
                  height: probe.naturalHeight,
                });
                setIsLoadingImage(false);
              }
            };
            probe.onerror = () => {
              if (isCurrent) setIsLoadingImage(false);
            };
            probe.src = blobUrl;
          } catch (err) {
            console.warn("Proxy load fallback:", err);
            if (!isCurrent) return;
            setImageSrc(imageUrl);
            const probe = new Image();
            probe.onload = () => {
              if (isCurrent) {
                setNaturalDimensions({
                  width: probe.naturalWidth,
                  height: probe.naturalHeight,
                });
                setIsLoadingImage(false);
              }
            };
            probe.onerror = () => {
              if (isCurrent) setIsLoadingImage(false);
            };
            probe.src = imageUrl;
          }
        })();
      }
    }, 0);

    return () => {
      isCurrent = false;
      window.clearTimeout(loadTimer);
    };
  }, [isOpen, file, imageUrl]);

  // Cleanup blob URL on modal close
  useEffect(() => {
    return () => {
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
    };
  }, []);

  // Mouse Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { x: panX, y: panY };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;
    setPanX(panStartRef.current.x + deltaX);
    setPanY(panStartRef.current.y + deltaY);
  }, []);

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

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    setZoom((prev) => Math.max(0.8, Math.min(3.0, +(prev + delta).toFixed(2))));
  };

  // Touch handlers for mobile pan & pinch zoom
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
      panStartRef.current = { x: panX, y: panY };
      initialPinchDistRef.current = null;
    } else if (e.touches.length === 2) {
      isDraggingRef.current = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      initialPinchDistRef.current = Math.hypot(dx, dy);
      initialZoomRef.current = zoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDraggingRef.current) {
      const deltaX = e.touches[0].clientX - dragStartRef.current.x;
      const deltaY = e.touches[0].clientY - dragStartRef.current.y;
      setPanX(panStartRef.current.x + deltaX);
      setPanY(panStartRef.current.y + deltaY);
    } else if (e.touches.length === 2 && initialPinchDistRef.current !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const currentDist = Math.hypot(dx, dy);
      const scaleMultiplier = currentDist / initialPinchDistRef.current;
      const newZoom = Math.max(
        0.8,
        Math.min(3.0, +(initialZoomRef.current * scaleMultiplier).toFixed(2)),
      );
      setZoom(newZoom);
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
    initialPinchDistRef.current = null;
  };

  // Dimensions & Scale Math
  const cW = containerSize.width || 800;
  const cH =
    containerSize.height || cW / (aspectRatioMode === "16:9" ? 16 / 9 : 21 / 9);
  const natW = naturalDimensions.width || 1920;
  const natH = naturalDimensions.height || 1080;

  const isRotatedQuarter = rotation === 90 || rotation === 270;
  const effectiveW = isRotatedQuarter ? natH : natW;
  const effectiveH = isRotatedQuarter ? natW : natH;

  // Base scale to cover container without black bars
  const baseScale = Math.max(cW / effectiveW, cH / effectiveH);
  const displayedW = natW * baseScale;
  const displayedH = natH * baseScale;

  // Rotation helpers
  const handleRotateCw = () => setRotation((prev) => (prev + 90) % 360);
  const handleRotateCcw = () => setRotation((prev) => (prev - 90 + 360) % 360);
  const handleToggleFlipH = () => setFlipH((prev) => !prev);
  const handleToggleFlipV = () => setFlipV((prev) => !prev);

  // Reset transforms
  const handleResetAll = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  // Quick alignment
  const handleAlign = (
    type: "center" | "top" | "bottom" | "left" | "right",
  ) => {
    if (type === "center") {
      setPanX(0);
      setPanY(0);
    } else if (type === "top") {
      setPanY(cH * 0.25);
    } else if (type === "bottom") {
      setPanY(-cH * 0.25);
    } else if (type === "left") {
      setPanX(cW * 0.25);
    } else if (type === "right") {
      setPanX(-cW * 0.25);
    }
  };

  // Execute Canvas Export
  const handleExportCropped = async () => {
    if (!imageSrc) return;

    let tempExportBlobUrl: string | null = null;

    try {
      setIsProcessing(true);

      // GUARANTEE: The image drawn to canvas MUST be from a local same-origin blob: URL
      let safeSrc = imageSrc;
      if (!safeSrc.startsWith("blob:") && !safeSrc.startsWith("data:")) {
        const proxyRes = await fetch(
          `/api/proxy-image?url=${encodeURIComponent(safeSrc)}`,
        );
        if (proxyRes.ok) {
          const blob = await proxyRes.blob();
          tempExportBlobUrl = URL.createObjectURL(blob);
          safeSrc = tempExportBlobUrl;
        }
      }

      // Load clean untainted image element
      const cleanImg = new Image();
      cleanImg.src = safeSrc;

      await new Promise<void>((resolve, reject) => {
        if (cleanImg.complete && cleanImg.naturalWidth > 0) resolve();
        else {
          cleanImg.onload = () => resolve();
          cleanImg.onerror = () =>
            reject(new Error("Failed to load image for cropping"));
        }
      });

      const ratio = targetWidth / cW;
      const finalCanvasHeight = currentTargetHeight;

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = finalCanvasHeight;
      const ctx = canvas.getContext("2d");

      if (!ctx) throw new Error("Could not initialize 2D canvas");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Dark background fill prevents white edge artifacts
      ctx.fillStyle = "#061f2b";
      ctx.fillRect(0, 0, targetWidth, finalCanvasHeight);

      // Canvas transform sequence matching CSS exactly:
      // 1. Move to canvas center
      ctx.translate(targetWidth / 2, finalCanvasHeight / 2);

      // 2. Apply scaled pan offset (screen space)
      ctx.translate(panX * ratio, panY * ratio);

      // 3. Apply rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // 4. Apply zoom
      ctx.scale(zoom, zoom);

      // 5. Apply flips
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

      // 6. Draw clean untainted image centered
      const targetW = displayedW * ratio;
      const targetH = displayedH * ratio;

      ctx.drawImage(cleanImg, -targetW / 2, -targetH / 2, targetW, targetH);

      // Export as high quality JPEG Blob
      const blob = await new Promise<Blob | null>((resolve, reject) => {
        try {
          canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92);
        } catch (e) {
          reject(e);
        }
      });

      if (!blob) throw new Error("Failed to generate cropped image blob");

      const rawName = file?.name || imageUrl?.split("/").pop() || "hero-banner";
      const baseName = rawName
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_");
      const cleanName = `${baseName}-${Date.now()}-${targetWidth}x${finalCanvasHeight}.jpg`;
      const croppedFile = new File([blob], cleanName, { type: "image/jpeg" });

      onCropComplete(croppedFile);
    } catch (err: unknown) {
      console.error("Cropping error:", err);
      alert(
        isAr
          ? "تعذر تعديل وحفظ الصورة، يرجى المحاولة مرة أخرى"
          : "Failed to crop image",
      );
    } finally {
      if (tempExportBlobUrl) {
        URL.revokeObjectURL(tempExportBlobUrl);
      }
      setIsProcessing(false);
    }
  };

  if (!isOpen || (!file && !imageUrl)) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 select-none"
      dir={direction}
    >
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between px-5 sm:px-7 py-3 sm:py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#207281]/10 text-[#207281] flex items-center justify-center shrink-0">
              <Maximize2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>
                  {isEditingExisting
                    ? isAr
                      ? "تعديل اتجاه وزوم كادر الهيرو"
                      : "Edit Hero Banner Orientation & Zoom"
                    : isAr
                      ? "تحديد كادر وقص الصورة للهيرو"
                      : "Crop & Position Hero Banner"}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[#207281]/15 text-[#207281] font-bold">
                  {targetWidth} × {currentTargetHeight} px
                </span>
                {rotation !== 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    {rotation}°
                  </span>
                )}
                {(flipH || flipV) && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-400">
                    {isAr ? "معكوسة" : "Flipped"}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">
                {isAr
                  ? "ما تراه داخل هذا الكادر سيظهر تماماً وبالمليمتر على واجهة الموقع الرئيسية."
                  : "What you frame inside this box is exactly what visitors will see on the homepage."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Aspect Ratio Switcher */}
            <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setAspectRatioMode("16:9")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  aspectRatioMode === "16:9"
                    ? "bg-[#207281] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
                title={
                  isAr ? "كادر الهيرو القياسي (16:9)" : "Standard 16:9 Hero"
                }
              >
                <Tv className="w-3.5 h-3.5" />
                <span>{isAr ? "كادر الهيرو (16:9)" : "Hero (16:9)"}</span>
              </button>

              <button
                type="button"
                onClick={() => setAspectRatioMode("21:9")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  aspectRatioMode === "21:9"
                    ? "bg-[#207281] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
                title={isAr ? "بانورامي عريض إضافي (21:9)" : "Ultrawide (21:9)"}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>{isAr ? "بانورامي (21:9)" : "Panoramic (21:9)"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Interactive Cropper Viewport & Controls */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* Vertical orientation notice */}
          {naturalDimensions.height > naturalDimensions.width &&
            naturalDimensions.width > 0 &&
            rotation === 0 && (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center justify-between gap-3 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>
                    {isAr
                      ? `💡 تم رصد صورة طولية (${naturalDimensions.width}×${naturalDimensions.height}): يمكنك تدويرها 90° إذا كانت أفقية بالمقلوب، أو سحبها لتوسيط الوجه.`
                      : `💡 Portrait image detected (${naturalDimensions.width}x${naturalDimensions.height}): Rotate 90° or drag to reposition.`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRotateCw}
                  className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{isAr ? "تدوير 90°" : "Rotate 90°"}</span>
                </button>
              </div>
            )}

          {/* Interactive Viewport Container matching exactly the chosen aspect ratio */}
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onWheel={handleWheel}
            className={`relative w-full ${
              aspectRatioMode === "21:9" ? "aspect-[21/9]" : "aspect-[16/9]"
            } rounded-2xl overflow-hidden bg-slate-950 border-2 border-[#207281]/50 shadow-inner select-none cursor-grab active:cursor-grabbing transition-all duration-300`}
          >
            {/* The Image Element transformed in real-time */}
            {imageSrc && !isLoadingImage && (
              <img
                ref={imgRef}
                src={imageSrc}
                alt="Hero banner crop preview"
                draggable={false}
                className="transition-transform duration-75 ease-out"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: `${displayedW}px`,
                  height: `${displayedH}px`,
                  maxWidth: "none",
                  maxHeight: "none",
                  transform: `translate(-50%, -50%) translate(${panX}px, ${panY}px) rotate(${rotation}deg) scale(${zoom}) scaleX(${
                    flipH ? -1 : 1
                  }) scaleY(${flipV ? -1 : 1})`,
                  transformOrigin: "center center",
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              />
            )}

            {isLoadingImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 text-white gap-2">
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-xs font-bold">
                  {isAr ? "جاري تحميل وتجهيز الصورة..." : "Loading image..."}
                </span>
              </div>
            )}

            {/* Rule-of-Thirds Grid Overlay */}
            {showGrid && (
              <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-white/20">
                <div className="border-e border-b border-white/15" />
                <div className="border-e border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-e border-b border-white/15" />
                <div className="border-e border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-e border-b border-white/15" />
                <div className="border-e border-b border-white/15" />
                <div />
              </div>
            )}

            {/* Dark Aesthetic Hero Vignette Veil */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#061f2b]/60 via-transparent to-[#061f2b]/80 pointer-events-none" />

            {/* Live Text Overlay Guide (Shows header zone, company title, and action buttons) */}
            {showTextOverlay && (
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none transition-opacity duration-200 p-4">
                {/* Top Navbar Area Guide */}
                <div className="w-full flex items-center justify-center py-1.5 border-b border-amber-300/30 bg-black/35 backdrop-blur-xs rounded-lg">
                  <span className="text-[10px] text-amber-300 font-bold">
                    {isAr
                      ? "▲ منطقة شريط التنقل العلوي (النافبار) ▲"
                      : "▲ Top Navbar Header Area ▲"}
                  </span>
                </div>

                {/* Center Hero Content Guide */}
                <div className="flex flex-col items-center justify-center text-center my-auto">
                  <span className="text-xs font-bold text-amber-300 drop-shadow mb-1">
                    {isAr
                      ? "معاينة النصوص والأزرار في واجهة الموقع:"
                      : "Live text & buttons placement:"}
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                    {isAr ? (
                      <>
                        شركة <span className="text-[#207281]">كفاءة</span>{" "}
                        للاستقدام
                      </>
                    ) : (
                      <>
                        Kafaa{" "}
                        <span className="text-[#207281]">Recruitment</span>{" "}
                        Company
                      </>
                    )}
                  </h4>
                  <div className="flex items-center gap-2 mt-2 opacity-90 scale-90">
                    <span className="px-2.5 py-1 rounded-lg bg-white text-[#0b3140] text-[10px] font-black">
                      {isAr ? "طلب استقدام" : "Browse CVs"}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#207281] text-white text-[10px] font-bold">
                      {isAr ? "تتبع الطلب" : "Track Order"}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#061f2b]/80 border border-white/30 text-white text-[10px] font-bold">
                      {isAr ? "استشارة فورية" : "Consultation"}
                    </span>
                  </div>
                </div>

                <div className="h-6" />
              </div>
            )}

            {/* Drag Hint Pill */}
            <div className="absolute bottom-3 start-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1.5 pointer-events-none">
              <Move className="w-3.5 h-3.5 text-teal-300" />
              <span>
                {isAr
                  ? "انقر واسحب بالماوس لتحريك موضع الصورة"
                  : "Click & drag to reposition"}
              </span>
            </div>

            {/* Viewport Overlay Controls (Toggle Text & Grid) */}
            <div className="absolute top-12 start-3 flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => setShowTextOverlay((prev) => !prev)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md transition-colors cursor-pointer flex items-center gap-1 ${
                  showTextOverlay
                    ? "bg-[#207281] text-white"
                    : "bg-black/60 text-white/70 hover:bg-black/80 hover:text-white"
                }`}
                title={
                  isAr
                    ? "إظهار / إخفاء معاينة نصوص الهيرو"
                    : "Toggle text preview"
                }
              >
                {showTextOverlay ? (
                  <Eye className="w-3 h-3" />
                ) : (
                  <EyeOff className="w-3 h-3" />
                )}
                <span>{isAr ? "نصوص الهيرو" : "Text"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGrid((prev) => !prev)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md transition-colors cursor-pointer flex items-center gap-1 ${
                  showGrid
                    ? "bg-[#207281] text-white"
                    : "bg-black/60 text-white/70 hover:bg-black/80 hover:text-white"
                }`}
                title={isAr ? "إظهار / إخفاء شبكة التوسيط" : "Toggle grid"}
              >
                <Grid className="w-3 h-3" />
                <span>{isAr ? "الشبكة" : "Grid"}</span>
              </button>
            </div>

            {/* Natural Resolution Tag */}
            {naturalDimensions.width > 0 && (
              <div className="absolute top-12 end-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white/80 font-mono text-[10px]">
                {naturalDimensions.width} × {naturalDimensions.height} px
              </div>
            )}
          </div>

          {/* Comprehensive Interactive Controls Toolbar */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-3.5">
            {/* ROW 1: Orientation & Rotation & Flip Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
              {/* Orientation Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 me-1">
                  {isAr ? "اتجاه الصورة:" : "Orientation:"}
                </span>

                {/* Rotate CW 90° */}
                <button
                  type="button"
                  onClick={handleRotateCw}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-[#207281] hover:text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  title={
                    isAr
                      ? "تدوير 90 درجة مع عقارب الساعة"
                      : "Rotate 90° Clockwise"
                  }
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#207281] group-hover:text-white" />
                  <span>{isAr ? "تدوير 90° لليمين" : "Rotate 90° CW"}</span>
                </button>

                {/* Rotate CCW 90° */}
                <button
                  type="button"
                  onClick={handleRotateCcw}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-[#207281] hover:text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  title={
                    isAr
                      ? "تدوير 90 درجة عكس عقارب الساعة"
                      : "Rotate 90° Counter-Clockwise"
                  }
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? "تدوير 90° لليسار" : "Rotate 90° CCW"}</span>
                </button>

                {/* Flip Horizontal */}
                <button
                  type="button"
                  onClick={handleToggleFlipH}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                    flipH
                      ? "bg-[#207281] text-white border-[#207281]"
                      : "bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600"
                  }`}
                  title={isAr ? "عكس أفقي (مرآة)" : "Flip Horizontal"}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span>{isAr ? "انعكاس أفقي" : "Flip H"}</span>
                </button>

                {/* Flip Vertical */}
                <button
                  type="button"
                  onClick={handleToggleFlipV}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                    flipV
                      ? "bg-[#207281] text-white border-[#207281]"
                      : "bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600"
                  }`}
                  title={isAr ? "عكس رأسي" : "Flip Vertical"}
                >
                  <FlipVertical className="w-3.5 h-3.5" />
                  <span>{isAr ? "انعكاس رأسي" : "Flip V"}</span>
                </button>
              </div>

              {/* Reset All */}
              <button
                type="button"
                onClick={handleResetAll}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs ms-auto"
                title={
                  isAr
                    ? "إعادة تعيين كافة الأبعاد والدوران والزوم"
                    : "Reset all transforms"
                }
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isAr ? "إعادة ضبط شاملة" : "Reset All"}</span>
              </button>
            </div>

            {/* ROW 2: Zoom Slider & Presets & Quick Alignment */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Zoom Controls */}
              <div className="flex items-center gap-3 flex-1">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((prev) => Math.max(0.8, +(prev - 0.1).toFixed(2)))
                  }
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer shrink-0"
                  title={isAr ? "تصغير" : "Zoom out"}
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <ZoomIn className="w-3.5 h-3.5 text-[#207281]" />
                      <span>
                        {isAr ? "نسبة التكبير والزوم (Zoom)" : "Zoom Level"}
                      </span>
                    </span>
                    <span className="font-mono text-[#207281] font-black">
                      {zoom.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="3.0"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-[#207281] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setZoom((prev) => Math.min(3.0, +(prev + 0.1).toFixed(2)))
                  }
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer shrink-0"
                  title={isAr ? "تكبير" : "Zoom in"}
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                {/* Quick Zoom Presets */}
                <div className="hidden sm:flex items-center gap-1 ms-1">
                  {[1.0, 1.25, 1.5, 2.0].map((zVal) => (
                    <button
                      key={zVal}
                      type="button"
                      onClick={() => setZoom(zVal)}
                      className={`px-2 py-1 rounded-md text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                        zoom === zVal
                          ? "bg-[#207281] text-white"
                          : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {zVal}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Alignment Presets */}
              <div className="flex items-center gap-1.5 pt-1 lg:pt-0 shrink-0">
                <span className="text-xs font-bold text-slate-400 hidden sm:inline">
                  {isAr ? "محاذاة سريعة:" : "Align:"}
                </span>

                <button
                  type="button"
                  onClick={() => handleAlign("top")}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "أعلى" : "Top"}
                </button>

                <button
                  type="button"
                  onClick={() => handleAlign("center")}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "توسيط" : "Center"}
                </button>

                <button
                  type="button"
                  onClick={() => handleAlign("bottom")}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "أسفل" : "Bottom"}
                </button>

                <button
                  type="button"
                  onClick={() => handleAlign("left")}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "أقصى اليمين" : "Right"}
                </button>

                <button
                  type="button"
                  onClick={() => handleAlign("right")}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "أقصى اليسار" : "Left"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-3.5 sm:py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
          <div className="text-xs text-slate-500 font-medium hidden sm:block">
            {isAr
              ? `سيتم تصدير الصورة بدقة ${targetWidth} × ${currentTargetHeight} بكسل متطابقة تماماً مع كادر الهيرو بالموقع.`
              : `Image will be exported in ${targetWidth} × ${currentTargetHeight} px matching the website hero.`}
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

            {file && !isEditingExisting && (
              <button
                type="button"
                onClick={() => onCropComplete(file)}
                disabled={isProcessing}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 hidden sm:inline-block"
                title={
                  isAr
                    ? "رفع الصورة الأصلية بدون قص الكادر"
                    : "Upload original without cropping"
                }
              >
                {isAr ? "رفع الأصلية بدون قص" : "Upload Original"}
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCropped}
              disabled={isProcessing || isLoadingImage}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] hover:from-[#082230] hover:to-[#17545f] text-white text-xs font-black shadow-md shadow-[#207281]/25 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>
                    {isAr ? "جاري معالجة وتصدير الكادر..." : "Processing..."}
                  </span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isEditingExisting
                      ? isAr
                        ? `حفظ وتطبيق تعديل الاتجاه والقص (${targetWidth}×${currentTargetHeight})`
                        : `Apply & Save Frame (${targetWidth}×${currentTargetHeight})`
                      : isAr
                        ? `اعتماد وقص الصورة (${targetWidth}×${currentTargetHeight})`
                        : `Crop & Apply (${targetWidth}×${currentTargetHeight})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
