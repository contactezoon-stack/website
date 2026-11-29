"use client";

import React, { useState, useRef } from "react";
import { uploadMediaDirect } from "@/lib/media-upload";
import { 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Play, 
  FileText, 
  Eye,
  Loader2 
} from "lucide-react";
import { useTranslation } from "@/context/translation-context";

interface MediaUploaderCardProps {
  title: string;
  description: string;
  folder: "personal-photos" | "standing-photos" | "passport-scans" | "worker-videos";
  accept: string;
  isVideo?: boolean;
  value?: string;
  onChange: (url: string) => void;
  required?: boolean;
}

export function MediaUploaderCard({
  title,
  description,
  folder,
  accept,
  isVideo = false,
  value,
  onChange,
  required = false,
}: MediaUploaderCardProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setError(null);
      setProgress(10);

      const result = await uploadMediaDirect({
        file,
        folder,
        onProgress: (pct) => setProgress(pct),
      });

      onChange(result.publicUrl);
    } catch (err: unknown) {
      console.error("Upload error:", err);
      setError(err instanceof Error && err.message ? err.message : (isAr ? "فشل رفع الملف. يرجى المحاولة مجدداً." : "Upload failed. Please try again."));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  return (
    <div dir={direction} className={`p-4 rounded-2xl border transition ${
      value 
        ? "bg-white border-emerald-300 ring-2 ring-emerald-500/10 shadow-xs" 
        : error
        ? "bg-rose-50/50 border-rose-300"
        : "bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs"
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
            <span>{title}</span>
            {required ? (
              <span className="text-[10px] text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                {isAr ? "إلزامي *" : "Required *"}
              </span>
            ) : (
              <span className="text-[10px] text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                {isAr ? "اختياري" : "Optional"}
              </span>
            )}
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5 font-medium">{description}</p>
        </div>
        {value && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-2xs">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            {isAr ? "تم الرفع" : "Uploaded"}
          </span>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Content Area */}
      {value ? (
        /* Uploaded Preview State */
        <div className="relative rounded-xl overflow-hidden bg-slate-50 border border-slate-200 group">
          {isVideo ? (
            <div className="relative h-44 w-full bg-black flex items-center justify-center">
              <video
                src={value}
                controls
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="relative h-44 w-full flex items-center justify-center bg-slate-100/50">
              <img
                src={value}
                alt={title}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}

          {/* Action Overlay */}
          <div className="p-2.5 bg-white border-t border-slate-200 flex items-center justify-between">
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-slate-600 hover:text-[#207281] flex items-center gap-1 transition font-bold"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isAr ? "معاينة الرابط" : "Preview Link"}</span>
            </a>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                {isAr ? "تغيير" : "Change"}
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                title={isAr ? "حذف" : "Delete"}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : isUploading ? (
        /* Progress State */
        <div className="h-40 rounded-xl border border-dashed border-[#207281]/40 bg-[#207281]/5 flex flex-col items-center justify-center p-4">
          <Loader2 className="w-8 h-8 text-[#207281] animate-spin mb-3" />
          <p className="text-xs text-slate-800 font-bold mb-2">
            {isAr ? "جاري رفع الملف إلى Cloudflare R2..." : "Uploading file to Cloudflare R2..."}
          </p>
          <div className="w-full max-w-xs bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#207281] h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[11px] text-[#207281] mt-1 font-mono font-bold">{progress}%</span>
        </div>
      ) : (
        /* Dropzone / Select State */
        <div
          onClick={() => fileInputRef.current?.click()}
          className="h-40 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#207281] bg-slate-50/70 hover:bg-slate-100/60 flex flex-col items-center justify-center p-4 cursor-pointer transition text-center group"
        >
          <div className="w-10 h-10 rounded-xl bg-white group-hover:bg-[#207281]/10 group-hover:text-[#207281] flex items-center justify-center text-slate-500 shadow-2xs border border-slate-200 transition mb-2">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-slate-800 group-hover:text-[#207281] transition">
            {isAr ? "اضغط لاختيار الملف من جهازك" : "Click to select file from device"}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            {isVideo
              ? isAr ? "صيغ MP4, WebM (حد أقصى 50MB)" : "Formats MP4, WebM (Max 50MB)"
              : isAr ? "صيغ JPG, PNG, WebP (حد أقصى 5MB)" : "Formats JPG, PNG, WebP (Max 5MB)"}
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-2.5 p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-1.5 font-bold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
