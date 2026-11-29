"use client";

import React, { useState, useRef } from "react";
import { 
  Sparkles, 
  FileUp, 
  ClipboardPaste, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  X, 
  FileText, 
  User, 
  CreditCard, 
  Calendar, 
  MapPin, 
  Phone, 
  Mail, 
  HeartHandshake, 
  Briefcase, 
  Globe2, 
  ShieldCheck,
  Check,
  RotateCcw
} from "lucide-react";
import { ParsedMusanedCv } from "@/lib/parsers/musaned";
import { extractPdfTextWithLocalPdfJs } from "@/lib/pdf/client-extractor";
import { uploadMediaDirect } from "@/lib/media-upload";
import { DIRECT_UPLOAD_PROXY_THRESHOLD_BYTES } from "@/lib/security/media-policy";
import { useTranslation } from "@/context/translation-context";

// Sample test data matching real Musaned CVs provided by the user
const SAMPLE_MUSANED_CV_1 = `السيرة ةيتاذلا
البيانات ةيصخشلا
EQ2607850 :ةيوهلا مقر EDRIS MUNIRA KEDIR :مسالا
خيرات الميلاد: 28/04/2002 سنجلا: ىثنأ
ةلاحلا ةيعامتجالا: متزوج ةنايدلا: الاسلام
ةنهملا: ةلماع ةيلزنم مقر الجوال: 251983115020+
المهارات: ليسغ يكو سبالملا, ةسلاجم الأطفال المستوى يميلعتلا: ثانوي
ديربلا ينورتكلإلا: com.gmail@Welkessaemptagency اللغات: ال قبطني
عدد الاطفال: 1
بيانات الجواز
مقر الجواز: 2607850EQ خيرات الانتهاء: 30/10/2030
خيرات الإصدار: 31/10/2025 مكان الإصدار: ABABA ADISS
بيانات العنوان
ةلودلا: اــــيبويثإ
WEST SHEWA :ةنيدملا
BAKO TIBE, SHOA, OROMIA :العنوان
بيانات لصاوتلا يف ةلاح الطوارئ
FATHER :ةبارقلا ةلص KEDIR EDRIS :مسالا
BAKO TIBE, SHOA, OROMIA :العنوان 0984788440 :فتاهلا مقر`;

const SAMPLE_MUSANED_CV_2 = `السيرة ةيتاذلا
البيانات ةيصخشلا
مسالا: رمع ىلع هللادبع ىلع مقر ةيوهلا: 2932759436
خيرات الميلاد: 12/08/1995 سنجلا: ركذ
ةلاحلا ةيعامتجالا: متزوج ةنايدلا: الاسلام
ةنهملا: لماع يلزنم مقر الجوال: 249969238450+
المهارات: يتحدث ةيبرعلا, الغبار فيظنتلاو, لماع دجم المستوى يميلعتلا: ثانوي
ديربلا ينورتكلإلا: com.gmail@494sgoood اللغات: يبرع
عدد الاطفال: 3
بيانات الجواز
مقر الجواز: 15735179P خيرات الانتهاء: 29/08/2036
خيرات الإصدار: 30/08/2026 مكان الإصدار: الخرطوم
بيانات العنوان
ةلودلا: السودان
ةنيدملا: جبرة خيشلا
العنوان: جبرة خيشلا
بيانات لصاوتلا يف ةلاح الطوارئ
مسالا: ABDALLA ALI ةلص ةبارقلا: اب
مقر فتاهلا: 0119315661 العنوان: جبرة خيشلا`;

interface MusanedCvUploadModalProps {
  onClose: () => void;
  onApply: (data: ParsedMusanedCv) => void;
}

export function MusanedCvUploadModal({
  onClose,
  onApply,
}: MusanedCvUploadModalProps) {
  const { locale } = useTranslation();
  const isAr = locale === "ar";

  const [activeTab, setActiveTab] = useState<"file" | "paste">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pasteText, setPasteText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<ParsedMusanedCv | null>(null);
  const [originalPortraitUrl, setOriginalPortraitUrl] = useState<string>("");
  const [isPortraitUploading, setIsPortraitUploading] = useState<boolean>(false);
  const [hasConfirmedReview, setHasConfirmedReview] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);
  const pasteTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Browser-based PDF Text Extraction using local bundled PDF.js (no CDN, eval disabled)
  const extractPdfTextClient = async (file: File): Promise<string> => {
    try {
      setLoadingStatus(isAr ? "جاري قراءة نصوص ملف PDF..." : "Reading PDF text streams...");
      return await extractPdfTextWithLocalPdfJs(file);
    } catch (err) {
      console.warn("Client PDF.js reader failed, falling back to server parser:", err);
      return "";
    }
  };

  // Browser-based OCR Extraction for Images using Tesseract.js
  const extractImageOcrClient = async (file: File): Promise<string> => {
    try {
      setLoadingStatus(isAr ? "جاري تشغيل محرك التعرف الضوئي OCR على الصورة..." : "Initializing OCR Engine...");
      const win = window as unknown as {
        Tesseract?: {
          recognize: (
            file: File,
            lang: string,
            opts?: { logger?: (m: { status?: string; progress?: number }) => void }
          ) => Promise<{ data?: { text?: string } }>;
        };
      };

      if (!win.Tesseract) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("OCR engine unavailable"));
          document.head.appendChild(script);
        });
      }

      setLoadingStatus(isAr ? "جاري قراءة نصوص وبيانات صورة مساند..." : "Scanning Musaned CV image...");
      const res = await win.Tesseract?.recognize(file, "ara+eng", {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setLoadingStatus(
              isAr
                ? `جاري قراءة نصوص الصورة (${Math.round(m.progress * 100)}%)...`
                : `Scanning image text (${Math.round(m.progress * 100)}%)...`
            );
          }
        },
      });

      return res?.data?.text || "";
    } catch (err) {
      console.warn("Client OCR failed, falling back:", err);
      return "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setErrorMessage(null);
      processFileUpload(file);
    }
  };

  const processFileUpload = async (file: File) => {
    setIsLoading(true);
    setErrorMessage(null);
    setLoadingStatus(isAr ? "جاري فحص المستند واستخراج الحقول..." : "Analyzing document...");

    try {
      let clientExtractedText = "";
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      const isImage = file.type.startsWith("image/") || /\.(png|jpe?g|webp)$/i.test(file.name);

      if (isPdf) {
        clientExtractedText = await extractPdfTextClient(file);
      } else if (isImage) {
        clientExtractedText = await extractImageOcrClient(file);
      }

      setLoadingStatus(isAr ? "جاري رفع الملف ومطابقة بيانات مساند..." : "Uploading & matching data...");
      let res: Response;
      if (file.size > DIRECT_UPLOAD_PROXY_THRESHOLD_BYTES) {
        const uploaded = await uploadMediaDirect({
          file,
          folder: "contract-docs",
          onProgress: (pct) => {
            setLoadingStatus(
              isAr ? `جاري رفع السيرة (${pct}%)...` : `Uploading CV (${pct}%)...`
            );
          },
        });
        res = await fetch("/api/workers/parse-musaned", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: clientExtractedText,
            pdfUrl: uploaded.publicUrl,
          }),
        });
      } else {
        const formData = new FormData();
        formData.append("file", file);
        if (clientExtractedText && clientExtractedText.trim().length > 15) {
          formData.append("text", clientExtractedText);
        }

        res = await fetch("/api/workers/parse-musaned", {
          method: "POST",
          body: formData,
        });
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        // If file extraction failed, guide user directly to paste mode
        setActiveTab("paste");
        setTimeout(() => pasteTextareaRef.current?.focus(), 300);
        throw new Error(
          json.error ||
            (isAr
              ? "تعذر استخراج النصوص تلقائياً من هذا الملف (قد يكون صورة ممسوحة بجودة غير مدعومة). يرجى نسخ نص السيرة من مساند ولصقه في التبويب أدناه."
              : "Could not auto-extract text from this file. Please paste Musaned CV text directly.")
        );
      }

      const data: ParsedMusanedCv = json.data;
      const hasMeaningful = Boolean(
        data.fullNameAr ||
        data.fullNameEn ||
        data.passportNumber ||
        data.workerNationalId
      );

      if (!hasMeaningful) {
        setActiveTab("paste");
        setTimeout(() => pasteTextareaRef.current?.focus(), 300);
        throw new Error(
          isAr
            ? "لم يتم العثور على حقول واضحة داخل هذا الملف. يرجى لصق نص السيرة مباشرة في المربع أدناه."
            : "No recognized fields found in this file. Please paste Musaned CV text below."
        );
      }

      setOriginalPortraitUrl(data.personalPhotoUrl || "");
      setHasConfirmedReview(false);
      setParsedData(data);
    } catch (err: unknown) {
      console.error("Musaned parsing error:", err);
      const errMsg = err instanceof Error ? err.message : undefined;
      setParsedData(null);
      setErrorMessage(
        errMsg ||
          (isAr
            ? "تعذر قراءة نصوص السيرة تلقائياً. يمكنك نسخ ولصق نص السيرة مباشرة في الأسفل لتعبئة الـ 20 حقلاً فورياً."
            : "Could not read CV text. Please paste text directly below.")
      );
    } finally {
      setIsLoading(false);
      setLoadingStatus("");
    }
  };

  const processPasteText = async (textToParse?: string) => {
    const text = textToParse || pasteText;
    if (!text.trim()) {
      setErrorMessage(isAr ? "يرجى لصق نص سيرة مساند أولاً" : "Please paste Musaned CV text first");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/workers/parse-musaned", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "فشل معالجة نص سيرة مساند");
      }

      setOriginalPortraitUrl(json.data?.personalPhotoUrl || "");
      setHasConfirmedReview(false);
      setParsedData(json.data);
    } catch (err: unknown) {
      console.error("Musaned text parsing error:", err);
      const errMsg = err instanceof Error ? err.message : undefined;
      setErrorMessage(errMsg || "حدث خطأ أثناء تحليل النص");
    } finally {
      setIsLoading(false);
    }
  };

  const loadSample = (sampleText: string) => {
    setPasteText(sampleText);
    setActiveTab("paste");
    processPasteText(sampleText);
  };

  const handleConfirmApply = () => {
    if (!parsedData || !hasConfirmedReview) return;
    const syncedNotes = [
      `[بيانات سيرة مساند الرسمية]`,
      `• رقم الهوية/الحدود: ${parsedData.workerNationalId || "غير محدد"}`,
      parsedData.mobileNumber ? `• رقم الجوال: ${parsedData.mobileNumber}` : null,
      parsedData.email ? `• البريد الإلكتروني: ${parsedData.email}` : null,
      `• الجواز: ${parsedData.passportNumber || "-"} | إصدار: ${parsedData.passportIssueDate || "-"} | انتهاء: ${parsedData.passportExpiryDate || "-"} | مكان الإصدار: ${parsedData.passportPlaceOfIssue || "-"}`,
      `• العنوان الأصلي: ${[parsedData.country, parsedData.city, parsedData.address].filter(Boolean).join(" - ") || "غير محدد"}`,
      (parsedData.emergencyName || parsedData.emergencyPhone || parsedData.emergencyAddress)
        ? `• جهة الطوارئ: ${parsedData.emergencyName || "-"} (${parsedData.emergencyRelation || "-"}) | هاتف: ${parsedData.emergencyPhone || "-"}${parsedData.emergencyAddress ? ` | عنوان: ${parsedData.emergencyAddress}` : ""}`
        : null,
      parsedData.rawSkillsText ? `• نص المهارات من مساند: ${parsedData.rawSkillsText}` : null,
    ].filter(Boolean).join("\n");

    onApply({
      ...parsedData,
      adminNotesFormatted: syncedNotes,
    });
    onClose();
  };

  const handleReset = () => {
    setParsedData(null);
    setOriginalPortraitUrl("");
    setHasConfirmedReview(false);
    setSelectedFile(null);
    setPasteText("");
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleManualPortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !parsedData) return;
    setIsPortraitUploading(true);
    setErrorMessage(null);
    try {
      const uploaded = await uploadMediaDirect({
        file,
        folder: "personal-photos",
      });
      setParsedData({ ...parsedData, personalPhotoUrl: uploaded.publicUrl });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : undefined;
      setErrorMessage(msg || (isAr ? "تعذر رفع صورة الوجه البديلة" : "Portrait upload failed"));
    } finally {
      setIsPortraitUploading(false);
      if (portraitInputRef.current) portraitInputRef.current.value = "";
    }
  };

  const updateField = <K extends keyof ParsedMusanedCv>(key: K, value: ParsedMusanedCv[K]) => {
    setParsedData((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden text-slate-800"
        dir={isAr ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
              <Sparkles className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black">
                  {isAr ? "استيراد سيرة ذاتية من مساند" : "Import Musaned Official CV"}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[11px] font-bold border border-emerald-400/30">
                  {isAr ? "منصة مساند الرسمية" : "Musaned Certified"}
                </span>
              </div>
              <p className="text-xs text-slate-200 mt-0.5">
                {isAr 
                  ? "رفع ملف PDF أو صورة سيرة مساند واستخراج كافة البيانات الشخصية والجواز والمهارات تلقائياً." 
                  : "Upload official Musaned CV PDF or image to auto-extract all worker data, passport, and skills."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Tabs Selector (File vs Paste) */}
          {!parsedData && (
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setActiveTab("file")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    activeTab === "file"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <FileUp className="w-4 h-4 text-[#207281]" />
                  <span>{isAr ? "رفع ملف (PDF / صورة)" : "Upload File (PDF / Image)"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("paste")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    activeTab === "paste"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <ClipboardPaste className="w-4 h-4 text-[#207281]" />
                  <span>{isAr ? "لصق نص مساند المنسوخ" : "Paste Musaned Text"}</span>
                </button>
              </div>

              {/* Quick 1-Click Samples to test immediately */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400">
                  {isAr ? "نماذج حية للتجربة:" : "Live Samples:"}
                </span>
                <button
                  type="button"
                  onClick={() => loadSample(SAMPLE_MUSANED_CV_1)}
                  className="px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-bold border border-teal-200 transition cursor-pointer flex items-center gap-1"
                >
                  <span>🇪🇹</span>
                  <span>{isAr ? "سيرة إدريس منيرة (إثيوبيا)" : "Edris Munira (ET)"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => loadSample(SAMPLE_MUSANED_CV_2)}
                  className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 text-[11px] font-bold border border-blue-200 transition cursor-pointer flex items-center gap-1"
                >
                  <span>🇸🇩</span>
                  <span>{isAr ? "سيرة عمر علي (السودان)" : "Omar Ali (SD)"}</span>
                </button>
              </div>
            </div>
          )}

          {/* Error / Fallback Guidance Box */}
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/90 text-amber-950 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-xs text-amber-900">
                    {isAr ? "لم نتمكن من قراءة نصوص واضحة داخل هذا الملف تلقائياً" : "Notice: File has no readable digital text"}
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    {errorMessage}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-amber-800">
                  {isAr ? "أو جرّب مباشرة أحد النماذج المعتمدة:" : "Or test live sample directly:"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadSample(SAMPLE_MUSANED_CV_1)}
                    className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>🇪🇹</span>
                    <span>{isAr ? "تجربة نموذج إثيوبيا (إدريس منيرة)" : "Sample Ethiopia (Edris)"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSample(SAMPLE_MUSANED_CV_2)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>🇸🇩</span>
                    <span>{isAr ? "تجربة نموذج السودان (عمر علي)" : "Sample Sudan (Omar)"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mode 1: File Upload */}
          {!parsedData && activeTab === "file" && (
            <div className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-4 ${
                  isLoading
                    ? "border-teal-300 bg-teal-50/50 pointer-events-none"
                    : "border-slate-300 hover:border-[#207281] hover:bg-slate-50/70"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf,image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {isLoading ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-12 h-12 text-[#207281] animate-spin" />
                    <div className="text-base font-bold text-slate-800">
                      {loadingStatus || (isAr ? "جاري قراءة واستخراج بيانات السيرة من مساند..." : "Parsing Musaned CV Data...")}
                    </div>
                    <p className="text-xs text-slate-500 max-w-sm">
                      {isAr
                        ? "يتم رفع الملف سحابياً وتحليل النصوص والجداول ومطابقتها مع الحقول المعتمدة."
                        : "Uploading document and extracting personal, passport, and skills data."}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-3xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#207281] shadow-inner">
                      <FileUp className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-800">
                        {isAr ? "اضغط لاختيار ملف السيرة الذاتية (PDF أو صورة)" : "Click to select Musaned CV (PDF or Image)"}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {isAr
                          ? "يدعم ملفات PDF الصادرة من منصة مساند الرسمية أو صور المستند (حتى 15 ميجابايت)"
                          : "Supports official Musaned PDF downloads or scanned images (up to 15MB)"}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="mt-2 px-6 py-2.5 rounded-xl bg-[#207281] hover:bg-[#185b67] text-white font-bold text-xs shadow-md transition"
                    >
                      {isAr ? "استعراض الملفات من جهازك" : "Browse Files"}
                    </button>
                  </>
                )}
              </div>

              {selectedFile && !isLoading && (
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-[#207281] shrink-0" />
                    <span className="font-bold text-slate-700 truncate">{selectedFile.name}</span>
                    <span className="text-slate-400 font-mono">
                      ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => processFileUpload(selectedFile)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition cursor-pointer"
                  >
                    {isAr ? "إعادة التحليل" : "Re-parse"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mode 2: Paste Text */}
          {!parsedData && activeTab === "paste" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>{isAr ? "نص السيرة الذاتية المنسوخ من مساند:" : "Musaned CV Copied Text:"}</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {isAr ? "انسخ كامل نص السيرة والصقه هنا" : "Paste full CV text here"}
                  </span>
                </label>
                <textarea
                  ref={pasteTextareaRef}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={
                    isAr
                      ? "الصق النص هنا، مثال:\nمسالا: EDRIS MUNIRA KEDIR مقر ةيوهلا: EQ2607850\nخيرات الميلاد: 28/04/2002 سنجلا: ىثنأ..."
                      : "Paste Musaned CV text here..."
                  }
                  rows={9}
                  className="w-full p-4 rounded-2xl border border-slate-200 focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 font-mono text-xs bg-slate-50/50 resize-y"
                  dir="ltr"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadSample(SAMPLE_MUSANED_CV_1)}
                    className="text-xs text-teal-700 hover:underline font-bold"
                  >
                    {isAr ? "تجربة نموذج إثيوبيا" : "Sample Ethiopia"}
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => loadSample(SAMPLE_MUSANED_CV_2)}
                    className="text-xs text-blue-700 hover:underline font-bold"
                  >
                    {isAr ? "تجربة نموذج السودان" : "Sample Sudan"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => processPasteText()}
                  disabled={isLoading || !pasteText.trim()}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isAr ? "جاري الاستخراج..." : "Extracting..."}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>{isAr ? "تحليل واستخراج البيانات" : "Parse & Extract"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Mode 3: Parsed Results Preview */}
          {parsedData && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Success Notification Bar */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-emerald-900">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black">
                      {isAr ? "تم استخراج بيانات سيرة مساند بنجاح!" : "Musaned CV Extracted Successfully!"}
                    </h3>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      {isAr
                        ? "راجع البيانات والصور المستخرجة وقارنها بالملف قبل اعتمادها."
                        : "Compare the extracted details and images with the file before confirming."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-xl bg-white text-slate-700 hover:bg-slate-100 text-xs font-bold border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isAr ? "رفع سيرة أخرى" : "Reset / New Upload"}</span>
                </button>
              </div>

              {/* Review Warning Banner for Missing / Important Fields */}
              {(!parsedData.personalPhotoUrl || !parsedData.passportNumber || !parsedData.country || !parsedData.city) && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-bold">
                      {isAr ? "تنبيه مراجعة الحقول الناقصة قبل الحفظ:" : "Missing / Unverified Fields Notice:"}
                    </div>
                    <p className="text-[11px] text-amber-800">
                      {[
                        !parsedData.personalPhotoUrl && (isAr ? "صورة الوجه الشخصية غير موجودة أو مستبعدة (يمكنك رفعها هنا أو في الخطوة 4)" : "Portrait photo missing"),
                        !parsedData.passportNumber && (isAr ? "رقم الجواز لم يُستخرج تلقائياً" : "Passport number missing"),
                        !parsedData.country && (isAr ? "الدولة/الجنسية غير محددة في النص" : "Country missing"),
                        !parsedData.city && (isAr ? "المدينة غير مذكورة" : "City missing"),
                      ].filter(Boolean).join(" • ")}
                    </p>
                  </div>
                </div>
              )}

              {/* Grid of Editable Reviewed Data */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Card 1: Personal & Profession Info */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2 font-bold text-xs text-[#207281]">
                      <User className="w-4 h-4" />
                      <span>{isAr ? "البيانات الشخصية والمهنية (قابلة للتعديل)" : "Personal & Profession (Editable)"}</span>
                    </div>
                    {parsedData.personalPhotoUrl ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        {isAr ? "صورة الوجه جاهزة" : "Portrait Ready"}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                        {isAr ? "بدون صورة وجه" : "No Portrait"}
                      </span>
                    )}
                  </div>

                  {/* Portrait Photo Review / Exclude / Upload Control */}
                  <div className="flex items-center justify-between gap-3 p-2.5 bg-white rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3 min-w-0">
                      {parsedData.personalPhotoUrl ? (
                        <img
                          src={parsedData.personalPhotoUrl}
                          alt={isAr ? "صورة الوجه المستخرجة" : "Extracted portrait"}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-xs shrink-0 bg-slate-50"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                          <User className="w-6 h-6" />
                        </div>
                      )}
                      <div className="text-xs min-w-0">
                        <div className="font-bold text-slate-800">
                          {isAr ? "صورة الوجه الشخصية للعاملة" : "Candidate Portrait Photo"}
                        </div>
                        <div className={`text-[11px] font-medium ${parsedData.personalPhotoUrl ? "text-emerald-700" : "text-amber-700"}`}>
                          {parsedData.personalPhotoUrl
                            ? (isAr ? "راجِع الصورة وتأكد من مطابقتها لصاحبة السيرة." : "Verify portrait matches candidate before applying.")
                            : (isAr ? "لم يتم إرفاق صورة وجه — يمكنك رفعها الآن أو لاحقاً." : "No portrait attached — upload now or in Step 4.")}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                          <input
                            ref={portraitInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleManualPortraitUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={isPortraitUploading}
                            onClick={() => portraitInputRef.current?.click()}
                            className="text-[11px] font-bold text-[#207281] hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {isPortraitUploading
                              ? (isAr ? "جاري الرفع..." : "Uploading...")
                              : parsedData.personalPhotoUrl
                                ? (isAr ? "تغيير الصورة" : "Replace")
                                : (isAr ? "رفع صورة وجه" : "Upload Portrait")}
                          </button>

                          {parsedData.personalPhotoUrl && (
                            <button
                              type="button"
                              onClick={() => setParsedData({ ...parsedData, personalPhotoUrl: "" })}
                              className="text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
                            >
                              {isAr ? "استبعاد الصورة" : "Exclude"}
                            </button>
                          )}

                          {!parsedData.personalPhotoUrl && originalPortraitUrl && (
                            <button
                              type="button"
                              onClick={() => setParsedData({ ...parsedData, personalPhotoUrl: originalPortraitUrl })}
                              className="text-[11px] font-medium text-emerald-700 hover:underline cursor-pointer"
                            >
                              {isAr ? "إرجاع الصورة المستخرجة" : "Restore extracted photo"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "الاسم بالعربية:" : "Name (Ar):"}</span>
                      <input
                        type="text"
                        value={parsedData.fullNameAr || ""}
                        onChange={(e) => updateField("fullNameAr", e.target.value)}
                        className="w-48 sm:w-56 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-900 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "الاسم بالإنجليزية:" : "Name (En):"}</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={parsedData.fullNameEn || ""}
                        onChange={(e) => updateField("fullNameEn", e.target.value)}
                        className="w-48 sm:w-56 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-900 font-mono text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "رقم الهوية / الحدود:" : "ID / Border No:"}</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={parsedData.workerNationalId || ""}
                        onChange={(e) => updateField("workerNationalId", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-bold text-emerald-800 font-mono text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "المهنة المعتمدة:" : "Profession:"}</span>
                      <input
                        type="text"
                        value={parsedData.profession || ""}
                        onChange={(e) => updateField("profession", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "تاريخ الميلاد:" : "Date of Birth:"}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          dir="ltr"
                          placeholder="YYYY-MM-DD"
                          value={parsedData.dateOfBirth || ""}
                          onChange={(e) => updateField("dateOfBirth", e.target.value)}
                          className="w-32 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 font-mono text-end focus:border-[#207281] focus:outline-none"
                        />
                        {parsedData.age > 0 && (
                          <span className="text-[11px] font-bold text-slate-500">
                            ({parsedData.age} {isAr ? "س" : "y"})
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">{isAr ? "الجنس / الديانة:" : "Gender / Religion:"}</span>
                      <span className="font-bold text-slate-800">
                        {parsedData.gender === "female" ? (isAr ? "أنثى" : "Female") : (isAr ? "ذكر" : "Male")} •{" "}
                        {parsedData.religion === "muslim" ? (isAr ? "مسلم" : "Muslim") : (isAr ? "غير مسلم" : "Non-Muslim")}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">{isAr ? "الحالة الاجتماعية / الأطفال:" : "Marital / Kids:"}</span>
                      <span className="font-bold text-slate-800">
                        {parsedData.maritalStatus === "married" 
                          ? (parsedData.gender === "female" ? (isAr ? "متزوجة" : "Married") : (isAr ? "متزوج" : "Married"))
                          : parsedData.maritalStatus === "single"
                          ? (parsedData.gender === "female" ? (isAr ? "عزباء" : "Single") : (isAr ? "أعزب" : "Single"))
                          : parsedData.maritalStatus === "divorced"
                          ? (parsedData.gender === "female" ? (isAr ? "مطلقة" : "Divorced") : (isAr ? "مطلق" : "Divorced"))
                          : (isAr ? "أرملة" : "Widowed")} • {parsedData.numberOfKids} {isAr ? "أطفال" : "kids"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1">
                      <span className="text-slate-500 shrink-0">{isAr ? "رقم الجوال:" : "Mobile:"}</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={parsedData.mobileNumber || ""}
                        onChange={(e) => updateField("mobileNumber", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold font-mono text-slate-900 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Card 2: Passport & Origin Address */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2 font-bold text-xs text-[#207281]">
                      <CreditCard className="w-4 h-4" />
                      <span>{isAr ? "بيانات الجواز والعنوان الأصلي" : "Passport & Address"}</span>
                    </div>
                    {parsedData.passportPhotoUrl && (
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        {isAr ? "جواز السفر مستخرج" : "Passport Extracted"}
                      </span>
                    )}
                  </div>

                  {parsedData.passportPhotoUrl && (
                    <div className="flex items-center gap-3 p-2.5 bg-white rounded-xl border border-slate-200">
                      <img
                        src={parsedData.passportPhotoUrl}
                        alt="Passport Scan"
                        className="h-12 w-20 rounded-lg object-cover border border-slate-200 shadow-xs shrink-0"
                      />
                      <div className="text-xs">
                        <div className="font-bold text-slate-800">
                          {isAr ? "صورة جواز السفر (محفوظة بالخزينة الخاصة)" : "Official Passport Scan (Private Storage)"}
                        </div>
                        <div className="text-[11px] text-blue-700 font-medium">
                          {isAr ? "مستخرجة وجاهزة للخطوة 4 ولن تُعرض للزوار" : "Extracted for Step 4 — hidden from public visitors"}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "رقم الجواز:" : "Passport No:"}</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={parsedData.passportNumber || ""}
                        onChange={(e) => updateField("passportNumber", e.target.value.toUpperCase())}
                        className="w-44 px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 font-bold text-blue-800 font-mono text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "تاريخ الإصدار:" : "Issue Date:"}</span>
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="YYYY-MM-DD"
                        value={parsedData.passportIssueDate || ""}
                        onChange={(e) => updateField("passportIssueDate", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 font-mono text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "تاريخ الانتهاء:" : "Expiry Date:"}</span>
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="YYYY-MM-DD"
                        value={parsedData.passportExpiryDate || ""}
                        onChange={(e) => updateField("passportExpiryDate", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 font-mono text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "مكان الإصدار:" : "Place of Issue:"}</span>
                      <input
                        type="text"
                        value={parsedData.passportPlaceOfIssue || ""}
                        onChange={(e) => updateField("passportPlaceOfIssue", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "الدولة / الجنسية:" : "Country:"}</span>
                      <input
                        type="text"
                        value={parsedData.country || ""}
                        onChange={(e) => updateField("country", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-emerald-800 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "المدينة:" : "City:"}</span>
                      <input
                        type="text"
                        value={parsedData.city || ""}
                        onChange={(e) => updateField("city", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1">
                      <span className="text-slate-500 shrink-0">{isAr ? "العنوان بالتفصيل:" : "Address:"}</span>
                      <input
                        type="text"
                        value={parsedData.address || ""}
                        onChange={(e) => updateField("address", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Card 3: Skills & Languages */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-xs text-[#207281] border-b border-slate-200 pb-2">
                    <HeartHandshake className="w-4 h-4" />
                    <span>{isAr ? "المهارات واللغات المكتشفة" : "Detected Skills & Languages"}</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="text-slate-500 mb-1.5">{isAr ? "مصفوفة المهارات:" : "Skills:"}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {parsedData.skills.skillWashingIroning && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            {isAr ? "غسيل وكي" : "Washing & Ironing"}
                          </span>
                        )}
                        {parsedData.skills.skillCleaning && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            {isAr ? "تنظيف المنزل" : "Cleaning"}
                          </span>
                        )}
                        {parsedData.skills.skillChildCare && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            {isAr ? "رعاية الأطفال" : "Childcare"}
                          </span>
                        )}
                        {parsedData.skills.skillCooking && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            {isAr ? "الطبخ والطهي" : "Cooking"}
                          </span>
                        )}
                        {parsedData.skills.skillElderlyCare && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            {isAr ? "رعاية كبار السن" : "Elderly Care"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between items-center py-1 border-t border-slate-200/60 pt-2">
                      <span className="text-slate-500">{isAr ? "مستوى اللغة العربية:" : "Arabic:"}</span>
                      <span className="font-bold text-slate-800">
                        {parsedData.arabicLevel === "fluent"
                          ? (isAr ? "ممتاز / متحدث" : "Fluent")
                          : parsedData.arabicLevel === "good"
                            ? (isAr ? "جيد" : "Good")
                            : parsedData.arabicLevel === "none"
                              ? (isAr ? "لا يتحدث" : "None")
                              : (isAr ? "مبتدئ / أساسي" : "Basic")}
                      </span>
                    </div>

                    {parsedData.rawSkillsText && (
                      <div className="text-[11px] text-slate-700 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200/60 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-500">{isAr ? "نص المهارات في مساند: " : "Musaned Skills: "}</span>
                          <span className="font-bold text-slate-800">{parsedData.rawSkillsText}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card 4: Emergency Contact */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-xs text-[#207281] border-b border-slate-200 pb-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isAr ? "بيانات التواصل في حالات الطوارئ" : "Emergency Contact"}</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "اسم جهة الطوارئ:" : "Contact Name:"}</span>
                      <input
                        type="text"
                        value={parsedData.emergencyName || ""}
                        onChange={(e) => updateField("emergencyName", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-900 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "صلة القرابة:" : "Relation:"}</span>
                      <input
                        type="text"
                        value={parsedData.emergencyRelation || ""}
                        onChange={(e) => updateField("emergencyRelation", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1 border-b border-slate-200/60">
                      <span className="text-slate-500 shrink-0">{isAr ? "رقم الهاتف للطوارئ:" : "Emergency Phone:"}</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={parsedData.emergencyPhone || ""}
                        onChange={(e) => updateField("emergencyPhone", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold font-mono text-slate-900 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-between items-center gap-2 py-1">
                      <span className="text-slate-500 shrink-0">{isAr ? "عنوان الطوارئ:" : "Emergency Address:"}</span>
                      <input
                        type="text"
                        value={parsedData.emergencyAddress || ""}
                        onChange={(e) => updateField("emergencyAddress", e.target.value)}
                        className="w-44 px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 text-end focus:border-[#207281] focus:outline-none"
                      />
                    </div>

                    {parsedData.uploadedCvPdfUrl && (
                      <div className="mt-2 p-2 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-teal-800">
                          {isAr ? "ملف السيرة الرسمي (تخزين خاص)" : "Official CV File (Private Storage)"}
                        </span>
                        <a
                          href={parsedData.uploadedCvPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-teal-700 underline font-mono"
                        >
                          {isAr ? "عرض الملف" : "View"}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mandatory Confirmation Checkbox before applying extracted data */}
              <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#f0f8f9] border border-[#207281]/30 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasConfirmedReview}
                  onChange={(e) => setHasConfirmedReview(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#207281] rounded cursor-pointer shrink-0"
                />
                <span className="text-xs font-bold text-[#0a2c3d] leading-relaxed">
                  {isAr
                    ? "أؤكد أنني راجعت جميع البيانات المستخرجة وصورة الوجه المرفوعة وقارنتها بمستند مساند الأصلي قبل تعبئة المعالج."
                    : "I confirm that I have reviewed all extracted details and the portrait photo against the original Musaned file before applying."}
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 font-medium text-center sm:text-start">
            {isAr
              ? "سيتم تعبئة حقول المعالج، اختيار المكتب تلقائياً، وإرفاق بيانات الطوارئ والمستند."
              : "Wizard fields will be populated, agency matched, and documents attached."}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-300 transition cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>

            {parsedData && (
              <button
                type="button"
                disabled={!hasConfirmedReview}
                onClick={handleConfirmApply}
                className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs shadow-lg shadow-emerald-900/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>
                  {isAr ? "تأكيد المراجعة وتعبئة المعالج" : "Confirm Review & Apply"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

