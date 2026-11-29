"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import { isUnoptimizedImageSrc } from "@/lib/utils/image";
import {
  Clock,
  Share2,
  Building2,
  Bell,
  Save,
  ShieldCheck,
  Check,
  AlertCircle,
  ExternalLink,
  Loader2,
  Globe,
  Phone,
  Mail,
  MapPin,
  Sliders,
  Sparkles,
  Timer,
  Users,
  CheckCircle2,
  Info,
  RotateCcw,
  Crop,
  Image as ImageIcon,
  UploadCloud,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Plus,
  Palette,
  Moon,
  Sun,
  Target,
} from "lucide-react";
import { uploadMediaDirect } from "@/lib/media-upload";
import { HERO_POSTERS } from "@/components/home-hero-pro-slider";
import { HeroImageCropperModal } from "./hero-image-cropper-modal";
import { BrandThemeSelector } from "./brand-theme-selector";
import { BrandFontSelector } from "./brand-font-selector";
import { TrackingPixelsCard } from "./tracking-pixels-card";
import { BrandTheme, useTheme } from "@/lib/theme/theme-context";
import { buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import { SystemSettingsData, updateSystemSettingsAction } from "@/lib/actions/settings";
import { SessionUser } from "@/lib/auth/roles";
import { useTranslation } from "@/i18n/context";
import {
  XTwitterIcon,
  InstagramIcon,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
  FacebookIcon,
  LinkedInIcon,
  YouTubeIcon,
} from "@/components/ui/social-icons";

interface SettingsViewProps {
  initialSettings: SystemSettingsData;
  currentUser: SessionUser;
}

export function SettingsView({ initialSettings, currentUser }: SettingsViewProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [settings, setSettings] = useState<SystemSettingsData>(initialSettings);
  const [activeTab, setActiveTab] = useState<"cooldown" | "social" | "office" | "notifications" | "hero" | "themes" | "pixels">("cooldown");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const { mode: themeMode, setMode: setThemeMode, effectiveMode } = useTheme();

  // Hero Banners Management State
  const [uploadingHero, setUploadingHero] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dimensionWarning, setDimensionWarning] = useState<string | null>(null);
  const [previewSlideIdx, setPreviewSlideIdx] = useState<number>(0);
  const [isCropperOpen, setIsCropperOpen] = useState<boolean>(false);
  const [selectedCropFile, setSelectedCropFile] = useState<File | null>(null);
  const [selectedCropUrl, setSelectedCropUrl] = useState<string | null>(null);
  const [editingHeroIndex, setEditingHeroIndex] = useState<number | null>(null);
  const heroFileInputRef = React.useRef<HTMLInputElement | null>(null);

  const heroImages: string[] = Array.isArray(settings.heroBannerImages)
    ? settings.heroBannerImages.filter((img) => typeof img === "string" && img.trim().length > 0)
    : [];

  const handleHeroFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (heroImages.length >= 5) {
      setUploadError(
        isAr
          ? "تم بلوغ الحد الأقصى (5 صور). يرجى حذف صورة حالية لإضافة غيرها."
          : "Maximum 5 images allowed. Please delete an image first."
      );
      if (heroFileInputRef.current) heroFileInputRef.current.value = "";
      return;
    }

    setUploadError(null);
    setDimensionWarning(null);

    // Open Interactive Cropper Modal for new file
    setSelectedCropFile(file);
    setSelectedCropUrl(null);
    setEditingHeroIndex(null);
    setIsCropperOpen(true);
    if (heroFileInputRef.current) heroFileInputRef.current.value = "";
  };

  const handleEditExistingHeroImage = (imgUrl: string, idx: number) => {
    setUploadError(null);
    setDimensionWarning(null);
    setSelectedCropFile(null);
    setSelectedCropUrl(imgUrl);
    setEditingHeroIndex(idx);
    setIsCropperOpen(true);
  };

  const handleCropComplete = async (fileToUpload: File) => {
    setIsCropperOpen(false);
    setUploadingHero(true);
    setUploadProgress(0);

    try {
      const result = await uploadMediaDirect({
        file: fileToUpload,
        folder: "hero-banners",
        onProgress: (p) => setUploadProgress(p),
      });

      let updated: string[];
      if (editingHeroIndex !== null && editingHeroIndex >= 0 && editingHeroIndex < heroImages.length) {
        // Replace existing image in-place
        updated = [...heroImages];
        updated[editingHeroIndex] = result.publicUrl;
        setPreviewSlideIdx(editingHeroIndex);
        setFeedback({
          type: "success",
          text: isAr
            ? "تم تحديث وحفظ صورة الهيرو مباشرة على الموقع بنجاح!"
            : "Hero banner updated and saved live to website successfully!",
        });
      } else {
        // Append as new image
        updated = [...heroImages, result.publicUrl];
        setPreviewSlideIdx(updated.length - 1);
        setFeedback({
          type: "success",
          text: isAr ? "تم تجهيز ورفع وحفظ صورة الهيرو مباشرة على الموقع بنجاح!" : "Hero banner uploaded & saved live!",
        });
      }

      // Persist immediately to Database & trigger revalidation of the live website
      await persistHeroImages(updated);
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error && err.message
          ? err.message
          : (isAr
            ? "تعذر رفع صورة الهيرو، يرجى التأكد من الصيغة والحجم والمحاولة ثانية"
            : "Failed to upload hero image")
      );
    } finally {
      setUploadingHero(false);
      setUploadProgress(0);
      setEditingHeroIndex(null);
      setSelectedCropFile(null);
      setSelectedCropUrl(null);
    }
  };

  const persistHeroImages = async (updatedImages: string[]) => {
    setSettings((prev) => ({
      ...prev,
      heroBannerImages: updatedImages,
    }));

    try {
      const res = await updateSystemSettingsAction({
        ...settings,
        heroBannerImages: updatedImages,
      });
      if (res.success && res.settings) {
        setSettings(res.settings);
      }
    } catch (err) {
      console.error("Auto-save hero images error:", err);
    }
  };

  const handleDeleteHeroImage = async (deleteIndex: number) => {
    const updated = heroImages.filter((_, idx) => idx !== deleteIndex);
    if (previewSlideIdx >= updated.length) {
      setPreviewSlideIdx(Math.max(0, updated.length - 1));
    }
    await persistHeroImages(updated);
    setFeedback({
      type: "success",
      text: isAr ? "تم حذف الصورة وتحديث الموقع مباشرة!" : "Image deleted & updated live!",
    });
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleMoveHeroImage = async (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= heroImages.length) return;
    const updated = [...heroImages];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setPreviewSlideIdx(toIdx);
    await persistHeroImages(updated);
  };

  const handleResetHeroImages = async () => {
    setPreviewSlideIdx(0);
    await persistHeroImages([]);
    setFeedback({
      type: "success",
      text: isAr ? "تمت استعادة صور المكتب الافتراضية وحفظها على الموقع!" : "Reset to default posters live!",
    });
    setTimeout(() => setFeedback(null), 3000);
  };

  // Live simulation for cooldown demonstration
  const [demoRemainingSec, setDemoRemainingSec] = useState<number>(settings.orderCooldownMinutes * 60);
  const [isDemoRunning, setIsDemoRunning] = useState<boolean>(false);

  const handleStartDemo = () => {
    setIsDemoRunning(true);
    setDemoRemainingSec(settings.orderCooldownMinutes * 60);
  };

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isDemoRunning && demoRemainingSec > 0) {
      timer = setInterval(() => {
        setDemoRemainingSec((prev) => {
          if (prev <= 1) {
            setIsDemoRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isDemoRunning, demoRemainingSec]);

  const handleChange = <K extends keyof SystemSettingsData>(field: K, value: SystemSettingsData[K]) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSystemSettingsAction(settings);
      if (res.success && res.settings) {
        setSettings(res.settings);
        setFeedback({
          type: "success",
          text: res.message || (isAr ? "تم حفظ جميع الإعدادات بنجاح!" : "All settings saved successfully!"),
        });
      } else {
        setFeedback({
          type: "error",
          text: res.error || (isAr ? "تعذر حفظ الإعدادات، يرجى المحاولة لاحقاً" : "Failed to save settings, please try again later"),
        });
      }
      setTimeout(() => setFeedback(null), 5000);
    });
  };

  const formatDemoTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6 select-none" dir={direction}>
      {/* 1. Header Bar with Save Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#f0f8f9] to-[#e4f3f5] dark:from-slate-800 dark:to-slate-800/60 border border-[#207281]/25 flex items-center justify-center p-3 text-[#207281] shadow-2xs">
            <Sliders className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isAr ? "الإعدادات العامة للنظام" : "General System Settings"}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200/60 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-[11px] font-bold">
                {isAr ? "لوحة التحكم" : "Control Panel"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {isAr
                ? "التحكم في فترات سكون الموظفين وتوزيع الطلبات، روابط السوشيال ميديا، وبيانات المنصة."
                : "Manage employee cooldown intervals, lead distribution, social media links, and platform credentials."}
            </p>
          </div>
        </div>

        {/* Global Save Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] hover:from-[#082230] hover:to-[#17545f] text-white font-bold text-sm shadow-md shadow-[#207281]/20 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isAr ? "جاري الحفظ..." : "Saving..."}</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isAr ? "حفظ التغييرات" : "Save Changes"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feedback Toast Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-between gap-3 animate-in fade-in zoom-in-95 ${
            feedback.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
              : "bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs hover:opacity-70 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("cooldown")}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
            activeTab === "cooldown"
              ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <Timer className="w-4 h-4" />
          <span>{isAr ? "سكون الموظف والطلبات" : "Cooldown & Leads"}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20">
            {settings.orderCooldownMinutes} {isAr ? "د" : "m"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("social")}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
            activeTab === "social"
              ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>{isAr ? "روابط السوشيال ميديا" : "Social Media Links"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("office")}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
            activeTab === "office"
              ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{isAr ? "بيانات وهوية المكتب" : "Office & Identity"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("notifications")}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
            activeTab === "notifications"
              ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>{isAr ? "التنبيهات والإشعارات" : "Alerts & Notifications"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("hero")}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
            activeTab === "hero"
              ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25 ring-2 ring-[#207281]/40"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <ImageIcon className="w-4 h-4 text-teal-300" />
          <span>{isAr ? "بانر واجهة الهيرو (السلايدر)" : "Hero Banner Slider"}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20 font-mono">
            {heroImages.length > 0 ? `${heroImages.length}/5` : (isAr ? "افتراضي" : "Default")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("themes")}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
            activeTab === "themes"
              ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25 ring-2 ring-[#207281]/40"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <Palette className="w-4 h-4 text-teal-300" />
          <span>{isAr ? "ثيمات وهوية الألوان" : "Themes & Brand Colors"}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20 font-mono uppercase">
            {settings.brandTheme || "teal"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("pixels")}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
            activeTab === "pixels"
              ? "bg-[#207281] text-white shadow-md shadow-[#207281]/25 ring-2 ring-[#207281]/40"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <Target className="w-4 h-4 text-teal-300" />
          <span>{isAr ? "البكسلات والتتبع الإعلاني" : "Tracking Pixels & Ads"}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20 font-mono">
            {settings.isTrackingEnabled !== false ? (isAr ? "مفعل" : "Active") : (isAr ? "معطل" : "Off")}
          </span>
        </button>
      </div>

      {/* 3. TAB CONTENT */}

      {/* ========================================================= */}
      {/* TAB 1: فترة سكون الموظف وقواعد استقبال الطلبات */}
      {/* ========================================================= */}
      {activeTab === "cooldown" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Main Cooldown Setting Card */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {isAr
                      ? "فترة سكون الموظف لاستقبال الطلبات (Employee Acceptance Cooldown)"
                      : "Employee Lead Acceptance Cooldown"}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isAr
                      ? "المدة الزمنية الإلزامية بالدقائق التي تمنع الموظف من قبول طلب جديد فور استلامه لأي طلب."
                      : "Mandatory delay in minutes preventing an employee from claiming another lead immediately after accepting one."}
                  </p>
                </div>
              </div>

              {/* Enable / Disable Toggle */}
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 hidden sm:inline">
                  {settings.isOrderCooldownEnabled
                    ? (isAr ? "مفعلة" : "Enabled")
                    : (isAr ? "معطلة" : "Disabled")}
                </span>
                <input
                  type="checkbox"
                  checked={settings.isOrderCooldownEnabled}
                  onChange={(e) => handleChange("isOrderCooldownEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#207281]" />
              </label>
            </div>

            {/* Explanatory Banner */}
            <div className="p-4 rounded-2xl bg-teal-50/80 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-900/60 text-teal-900 dark:text-teal-200 text-xs sm:text-sm leading-relaxed flex items-start gap-3">
              <Info className="w-5 h-5 text-[#207281] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  {isAr ? "آلية عمل فترة السكون والتوزيع العادل:" : "How Cooldown & Fair Distribution Works:"}
                </p>
                <p className="mt-1 text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                  {isAr ? (
                    <>
                      عند قيام الموظف بالنقر على زر <span className="font-bold text-[#0a2c3d] dark:text-white">&quot;استلام الطلب&quot;</span>، يتم إدخاله في فترة سكون مؤقتة لمدة (<span className="font-bold text-[#207281]">{settings.orderCooldownMinutes} دقيقة</span>). وخلال هذه الفترة يُعطل زر القبول لديه وتظهر رسالة واضحة: <span className="font-bold text-amber-700 dark:text-amber-400">&quot;انتظر إلى انتهاء مدة السكون&quot;</span> مع عدّ تنازلي دقيق، حتى لا يستحوذ موظف واحد على جميع الطلبات ويتم التوزيع بعدالة بين جميع الزملاء.
                    </>
                  ) : (
                    <>
                      When an employee clicks <span className="font-bold text-[#0a2c3d] dark:text-white">&quot;Claim Lead&quot;</span>, a temporary cooldown period of (<span className="font-bold text-[#207281]">{settings.orderCooldownMinutes} minutes</span>) is triggered. During this cooldown, their claim button is disabled displaying <span className="font-bold text-amber-700 dark:text-amber-400">&quot;Wait until cooldown ends&quot;</span> with an active countdown, preventing lead hoarding and ensuring fair distribution among team members.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Cooldown Minutes Input */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/80 space-y-3">
                <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                  {isAr ? "المدة الزمنية لسكون الموظف (بالدقائق)" : "Employee Cooldown Duration (Minutes)"}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={0}
                      max={120}
                      step={1}
                      value={settings.orderCooldownMinutes}
                      onChange={(e) => handleChange("orderCooldownMinutes", Math.max(0, parseInt(e.target.value) || 0))}
                      disabled={!settings.isOrderCooldownEnabled}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-base font-black text-slate-900 dark:text-white focus:outline-hidden focus:border-[#207281] focus:ring-4 focus:ring-[#207281]/15 transition-all disabled:opacity-50 text-center"
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                    {isAr ? "دقيقة" : "min"}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1 text-xs text-slate-500">
                  <span>{isAr ? "خيارات سريعة:" : "Quick options:"}</span>
                  {[1, 2, 3, 5, 10].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => handleChange("orderCooldownMinutes", mins)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                        settings.orderCooldownMinutes === mins
                          ? "bg-[#207281] text-white"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                      }`}
                    >
                      {mins} {isAr ? "د" : "m"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max Active Leads Per Employee */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/80 space-y-3">
                <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                  {isAr ? "الحد الأقصى للطلبات النشطة لكل موظف في آنٍ واحد" : "Max Concurrent Active Leads Per Employee"}
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={settings.maxActiveLeadsPerEmployee}
                      onChange={(e) => handleChange("maxActiveLeadsPerEmployee", Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-base font-black text-slate-900 dark:text-white focus:outline-hidden focus:border-[#207281] focus:ring-4 focus:ring-[#207281]/15 transition-all text-center"
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                    {isAr ? "طلب نشط" : "active leads"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {isAr
                    ? "يمنع الموظف من سحب المزيد إذا وصل رصيد طلباته المفتوحة لهذا العدد حتى يقوم بإنجازها."
                    : "Restricts an agent from claiming additional leads once active quota is reached until existing requests are fulfilled."}
                </p>
              </div>
            </div>

            {/* Live Interactive Cooldown Simulation Widget */}
            <div className="mt-4 p-5 rounded-2xl bg-slate-900 text-white space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-300">
                    {isAr
                      ? "معاينة حية: كيف ستظهر فترة السكون للموظف عند قبول طلب؟"
                      : "Live preview: How cooldown countdown appears to agent upon claiming a lead"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleStartDemo}
                  className="px-3 py-1.5 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-teal-500/30"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? "بدء تجربة السكون الآن" : "Start Cooldown Demo"}</span>
                </button>
              </div>

              {/* Demo Button Simulation */}
              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className={isAr ? "text-right" : "text-left"}>
                  <div className="text-xs text-slate-400 font-medium">
                    {isAr ? "حالة زر استلام الطلب في صفحة الحجوزات:" : "Lead claim button status in bookings view:"}
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {isDemoRunning ? (
                      <span className="text-amber-400 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 animate-spin" />
                        {isAr
                          ? `فترة سكون نشطة: انتظر حتى انتهاء الوقت المتبقي (${formatDemoTime(demoRemainingSec)})`
                          : `Active Cooldown: Wait until remaining time finishes (${formatDemoTime(demoRemainingSec)})`}
                      </span>
                    ) : (
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <Check className="w-4 h-4" />
                        {isAr ? "الموظف جاهز لاستقبال الطلبات" : "Agent is ready to accept new leads"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 w-full sm:w-auto">
                  {isDemoRunning ? (
                    <div className="px-5 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4 animate-pulse" />
                      <span>
                        {isAr
                          ? `انتظر إلى انتهاء مدة السكون (${formatDemoTime(demoRemainingSec)})`
                          : `Please wait until cooldown expires (${formatDemoTime(demoRemainingSec)})`}
                      </span>
                    </div>
                  ) : (
                    <div className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-bold text-xs flex items-center justify-center gap-2 opacity-90 shadow-sm">
                      <span>{isAr ? "⚡ استلام الطلب وبدء التواصل" : "⚡ Claim Lead & Start Contact"}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: روابط صفحات السوشيال ميديا */}
      {/* ========================================================= */}
      {activeTab === "social" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#207281] flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {isAr
                    ? "روابط قنوات وصفحات التواصل الاجتماعي (Social Media Channels)"
                    : "Official Social Media Channels"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isAr
                    ? "هذه الروابط تظهر في الفوتر، الهيدر، وصفحات الهبوط وحملات التسويق الخاصة بكفاءة."
                    : "These links appear across the site footer, header, landing pages, and marketing campaigns."}
                </p>
              </div>
            </div>

            {/* Social Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* X / Twitter */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <XTwitterIcon className="w-4 h-4 text-slate-900 dark:text-white" />
                  <span>{isAr ? "منصة إكس (Twitter / X)" : "X (Twitter)"}</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.socialTwitter || ""}
                    onChange={(e) => handleChange("socialTwitter", e.target.value)}
                    placeholder="https://twitter.com/kafaa_rec"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialTwitter && (
                    <a
                      href={settings.socialTwitter}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#207281]"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Instagram */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <InstagramIcon className="w-4 h-4 text-pink-600" />
                  <span>{isAr ? "إنستغرام (Instagram)" : "Instagram"}</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.socialInstagram || ""}
                    onChange={(e) => handleChange("socialInstagram", e.target.value)}
                    placeholder="https://instagram.com/kafaa_rec"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialInstagram && (
                    <a
                      href={settings.socialInstagram}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-600"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Snapchat */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <SnapchatIcon className="w-4 h-4 text-amber-500" />
                  <span>{isAr ? "سناب شات (Snapchat)" : "Snapchat"}</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.socialSnapchat || ""}
                    onChange={(e) => handleChange("socialSnapchat", e.target.value)}
                    placeholder="https://snapchat.com/add/kafaa_rec"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialSnapchat && (
                    <a
                      href={settings.socialSnapchat}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-500"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* TikTok */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <TikTokIcon className="w-4 h-4 text-cyan-600" />
                  <span>{isAr ? "تيك توك (TikTok)" : "TikTok"}</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.socialTiktok || ""}
                    onChange={(e) => handleChange("socialTiktok", e.target.value)}
                    placeholder="https://tiktok.com/@kafaa_rec"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialTiktok && (
                    <a
                      href={settings.socialTiktok}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-600"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* WhatsApp */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <WhatsAppIcon className="w-4 h-4 text-emerald-600" />
                  <span>{isAr ? "رقم الواتساب المعتمد (WhatsApp)" : "Official WhatsApp Number"}</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={settings.socialWhatsapp || ""}
                    onChange={(e) => handleChange("socialWhatsapp", e.target.value)}
                    placeholder="966500000000"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialWhatsapp && (
                    <a
                      href={buildWhatsAppUrl(settings.socialWhatsapp)}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Facebook */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <FacebookIcon className="w-4 h-4 text-blue-600" />
                  <span>{isAr ? "فيسبوك (Facebook)" : "Facebook"}</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.socialFacebook || ""}
                    onChange={(e) => handleChange("socialFacebook", e.target.value)}
                    placeholder="https://facebook.com/kafaarec"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialFacebook && (
                    <a
                      href={settings.socialFacebook}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* LinkedIn */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <LinkedInIcon className="w-4 h-4 text-sky-600" />
                  <span>{isAr ? "لينكد إن (LinkedIn)" : "LinkedIn"}</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.socialLinkedin || ""}
                    onChange={(e) => handleChange("socialLinkedin", e.target.value)}
                    placeholder="https://linkedin.com/company/kafaa-recruitment"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialLinkedin && (
                    <a
                      href={settings.socialLinkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-600"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* YouTube */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <YouTubeIcon className="w-4 h-4 text-rose-600" />
                  <span>{isAr ? "يوتيوب (YouTube)" : "YouTube"}</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.socialYoutube || ""}
                    onChange={(e) => handleChange("socialYoutube", e.target.value)}
                    placeholder="https://youtube.com/@kafaa_rec"
                    className="w-full rtl:pr-4 rtl:pl-10 ltr:pl-4 ltr:pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white text-left font-mono"
                    dir="ltr"
                  />
                  {settings.socialYoutube && (
                    <a
                      href={settings.socialYoutube}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: بيانات وهوية المكتب والترخيص */}
      {/* ========================================================= */}
      {activeTab === "office" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {isAr ? "بيانات المنشأة وترخيص منصة مساند" : "Entity Profile & Musaned License"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isAr
                    ? "البيانات الرسمية المعتمدة التي تظهر في الفواتير وعقود مساند الإلكترونية."
                    : "Accredited corporate credentials displayed on invoices, contracts, and Musaned paperwork."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Office Name Ar */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? "اسم المكتب الرسمي (بالعربية)" : "Official Office Name (Arabic)"}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={settings.officeNameAr}
                  onChange={(e) => handleChange("officeNameAr", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-[#207281]"
                />
              </div>

              {/* Office Name En */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? "اسم المكتب بالإنجليزية" : "Official Office Name (English)"}
                </label>
                <input
                  type="text"
                  value={settings.officeNameEn || ""}
                  onChange={(e) => handleChange("officeNameEn", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-[#207281] ltr:text-left rtl:text-right"
                  dir={isAr ? "rtl" : "ltr"}
                />
              </div>

              {/* Musaned License */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? "رقم ترخيص مساند المعتمد" : "Accredited Musaned License No."}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={settings.musanedLicenseNumber}
                    onChange={(e) => handleChange("musanedLicenseNumber", e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-black text-[#207281] focus:outline-hidden focus:border-[#207281]"
                  />
                  <div className="absolute rtl:left-3.5 ltr:right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isAr ? "مرخص" : "Licensed"}</span>
                  </div>
                </div>
              </div>

              {/* Commercial Registration */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? "رقم السجل التجاري (CR Number)" : "Commercial Registration (CR No.)"}
                </label>
                <input
                  type="text"
                  value={settings.commercialRegistration || ""}
                  onChange={(e) => handleChange("commercialRegistration", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:border-[#207281]"
                />
              </div>

              {/* Contact Phone */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? "هاتف الاتصال الموحد" : "Unified Contact Phone"}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={settings.contactPhone || ""}
                    onChange={(e) => handleChange("contactPhone", e.target.value)}
                    className="w-full rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#207281]"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute rtl:right-3.5 ltr:left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Contact Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? "البريد الإلكتروني الرسمي" : "Official Contact Email"}
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={settings.contactEmail || ""}
                    onChange={(e) => handleChange("contactEmail", e.target.value)}
                    className="w-full rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#207281] ltr:text-left rtl:text-right"
                    dir="ltr"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute rtl:right-3.5 ltr:left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Address */}
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? "العنوان والمقر الرئيسي" : "Headquarters Address"}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={settings.officeAddress || ""}
                    onChange={(e) => handleChange("officeAddress", e.target.value)}
                    className="w-full rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#207281]"
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute rtl:right-3.5 ltr:left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: التنبيهات والإشعارات */}
      {/* ========================================================= */}
      {activeTab === "notifications" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {isAr ? "إعدادات التنبيهات وإشعارات العمليات" : "Operations Alerts & Notifications Settings"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isAr
                    ? "التحكم في التنبيهات الصوتية وتنبيهات وصول العقود والطلبات الجديدة."
                    : "Manage browser chime sound alerts and instant dispatch notifications for new leads and contracts."}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Option 1: Notify on New Booking */}
              <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isAr
                      ? "تنبيه فوري عند وصول طلب حجز جديد من الموقع"
                      : "Instant Notification on New Website Booking"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr
                      ? "إرسال إشعار فوري لجميع موظفي خدمة العملاء والمبيعات فور تسجيل العميل لطلبه."
                      : "Dispatch instant notification to sales and customer care staff when a client submits a booking."}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifyOnNewBooking}
                  onChange={(e) => handleChange("notifyOnNewBooking", e.target.checked)}
                  className="w-5 h-5 text-teal-600 rounded-md border-slate-300 focus:ring-teal-500 cursor-pointer"
                />
              </div>

              {/* Option 2: Notify on Musaned Update */}
              <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isAr
                      ? "إشعارات تحديث مراحل مساند الموحدة"
                      : "Unified Musaned Pipeline Stage Updates"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr
                      ? "إشعار مسؤولي العمليات عند تغير حالة الفحص الطبي أو صدور التأشيرة أو إصدار تذكرة السفر."
                      : "Notify operations officers whenever medical check, visa stamping, or flight ticket is updated."}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifyOnMusanedUpdate}
                  onChange={(e) => handleChange("notifyOnMusanedUpdate", e.target.checked)}
                  className="w-5 h-5 text-teal-600 rounded-md border-slate-300 focus:ring-teal-500 cursor-pointer"
                />
              </div>

              {/* Option 3: Sound Alerts */}
              <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isAr
                      ? "تفعيل التنبيه الصوتي (Sound Alert)"
                      : "Enable Browser Audio Chime (Sound Alert)"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr
                      ? "تشغيل نغمة تنبيه لطيفة داخل المتصفح عند وصول طلب جديد لتنبيه الموظف المتواجد."
                      : "Play a gentle browser chime notification upon new incoming leads to alert on-duty agents."}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.soundAlertsEnabled}
                  onChange={(e) => handleChange("soundAlertsEnabled", e.target.checked)}
                  className="w-5 h-5 text-teal-600 rounded-md border-slate-300 focus:ring-teal-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 6: ثيمات وهوية ألوان المنصة والوضع الليلي/النهاري */}
      {/* ========================================================= */}
      {activeTab === "themes" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* 1. Header Information & Status Card */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#207281]/10 text-[#207281] flex items-center justify-center">
                  <Palette className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    {isAr
                      ? "إدارة ثيمات المنصة وهوية الألوان والوضع الليلي"
                      : "Platform Themes, Brand Colors & Night Mode"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr
                      ? "تحكم بالألوان الرسمية للموقع والوضع الليلي / النهاري بما يتماشى مع هوية مكتب كفاءة."
                      : "Manage official brand palette & Dark/Light mode appearance for Kafaa Recruitment."}
                  </p>
                </div>
              </div>

              {/* Current Status Pill */}
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#207281]/10 text-[#207281] border border-[#207281]/25 flex items-center gap-1.5 uppercase font-mono">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{settings.brandTheme || "teal"}</span>
                </span>
                <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
                  {effectiveMode === "dark" ? (
                    <Moon className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  <span>
                    {isAr
                      ? effectiveMode === "dark"
                        ? "الوضع الليلي نشط"
                        : "الوضع النهاري نشط"
                      : effectiveMode === "dark"
                      ? "Dark Mode Active"
                      : "Light Mode Active"}
                  </span>
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isAr ? (
                <>
                  💡 <strong>كيف تعمل الثيمات؟</strong> يمكنك اختيار واحدة من <strong>4 لوحات ألوان ملكية معتمدة</strong>، وسيتم تطبيقها مباشرة على الأزرار والشارات والقوائم في كافة صفحات الموقع والداشبورد. كما يمكن للزوار والموظفين التبديل بحرية بين <strong>الوضع النهاري والليلي</strong> عبر أيقونة الشمس/القمر في القائمة العلوية.
                </>
              ) : (
                <>
                  💡 <strong>How Themes Work:</strong> Choose from <strong>4 prestigious brand palettes</strong>, automatically styling primary buttons, badges, navigation, and accents across all pages. Visitors & agents can switch between <strong>Light & Dark Mode</strong> anytime via the Sun/Moon toggle.
                </>
              )}
            </p>
          </div>

          {/* 2. Dark / Light Mode Preference Card */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Moon className="w-4 h-4 text-[#207281]" />
              <span>{isAr ? "الوضع الافتراضي للشاشة (النهاري / الليلي)" : "Color Mode Preference"}</span>
            </h3>
            <p className="text-xs text-slate-500">
              {isAr
                ? "اختر وضع العرض المفضل لك في هذا المتصفح. يمكنك أيضاً التبديل بنقرة سريعة من زر الشمس/القمر في أعلى الشاشة."
                : "Choose your active view mode. You can also toggle anytime from the top bar Sun/Moon button."}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {/* Option 1: Light */}
              <button
                type="button"
                onClick={() => setThemeMode("light")}
                className={`p-4 rounded-2xl border-2 text-start transition-all cursor-pointer flex items-center gap-3.5 ${
                  themeMode === "light"
                    ? "border-[#207281] bg-teal-50/40 dark:bg-slate-800 ring-2 ring-[#207281]/20"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-slate-50"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">
                    {isAr ? "الوضع النهاري (Light)" : "Light Mode"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isAr ? "خلفيات بيضاء نقية ومريحة" : "Clean, bright surfaces"}
                  </p>
                </div>
              </button>

              {/* Option 2: Dark */}
              <button
                type="button"
                onClick={() => setThemeMode("dark")}
                className={`p-4 rounded-2xl border-2 text-start transition-all cursor-pointer flex items-center gap-3.5 ${
                  themeMode === "dark"
                    ? "border-[#207281] bg-teal-50/40 dark:bg-slate-800 ring-2 ring-[#207281]/20"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-slate-50"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 border border-slate-700 flex items-center justify-center shrink-0">
                  <Moon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">
                    {isAr ? "الوضع الليلي الفاخر (Dark)" : "Dark Mode"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isAr ? "كحلي داكن ملكي يريح العين" : "Luxury deep navy theme"}
                  </p>
                </div>
              </button>

              {/* Option 3: System Sync */}
              <button
                type="button"
                onClick={() => setThemeMode("system")}
                className={`p-4 rounded-2xl border-2 text-start transition-all cursor-pointer flex items-center gap-3.5 ${
                  themeMode === "system"
                    ? "border-[#207281] bg-teal-50/40 dark:bg-slate-800 ring-2 ring-[#207281]/20"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-slate-50"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center shrink-0 font-mono text-xs font-black">
                  OS
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">
                    {isAr ? "مزامنة مع جهاز المستخدم" : "System Match"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isAr ? "يتبع إعدادات جهاز الزائر تلقائياً" : "Syncs with visitor's device"}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* 3. Brand Identity & Live Custom Colors */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <BrandThemeSelector
              currentTheme={settings.brandTheme || "teal"}
              primaryColor={settings.brandPrimaryColor || "#207281"}
              headingColor={settings.brandHeadingColor || "#0a2c3d"}
              backgroundColor={settings.brandBackgroundColor || "#ffffff"}
              textColor={settings.brandTextColor || "#212529"}
              onThemeChange={(newTheme) => handleChange("brandTheme", newTheme)}
              onColorChange={(updates) => {
                setSettings((prev) => ({
                  ...prev,
                  ...updates,
                }));
              }}
            />
          </div>

          {/* 4. Brand Typography & Web Fonts Selection */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <BrandFontSelector
              currentFont={settings.brandFont || "aktiv"}
              customFontUrl={settings.customFontUrl}
              customFontName={settings.customFontName}
              onFontChange={(newFont) => handleChange("brandFont", newFont)}
              onCustomFontChange={(url, name) => {
                setSettings((prev) => ({
                  ...prev,
                  brandFont: "custom",
                  customFontUrl: url,
                  customFontName: name,
                }));
              }}
            />
          </div>

          {/* 5. Direct Save Bar */}
          <div className="bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] p-6 rounded-3xl text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-lg">
            <div>
              <h4 className="text-base font-black">
                {isAr ? "تأكيد وحفظ هوية وثيمات المنصة" : "Confirm & Apply Platform Theme"}
              </h4>
              <p className="text-xs text-white/80 mt-0.5">
                {isAr
                  ? "سيتم اعتماد الثيم كالهوية الافتراضية لكافة الزوار والمستخدمين فور الحفظ."
                  : "The selected theme will become default for all visitors immediately upon saving."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {feedback?.type === "success" && (
                <div className="px-3.5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 animate-in fade-in shadow-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{feedback.text}</span>
                </div>
              )}
              {feedback?.type === "error" && (
                <div className="px-3.5 py-2 rounded-xl bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 animate-in fade-in shadow-xs">
                  <AlertCircle className="w-4 h-4" />
                  <span>{feedback.text}</span>
                </div>
              )}
              <button
                type="button"
                onClick={handleSave}
                disabled={isPending}
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-[#0a2c3d] font-black text-sm shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isAr ? "جاري الحفظ والتطبيق..." : "Saving..."}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 text-[#207281]" />
                    <span>{isAr ? "حفظ وتطبيق الثيم على المنصة" : "Save & Apply Theme"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "hero" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* 1. Header Information & Status Card */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#207281]/10 text-[#207281] flex items-center justify-center">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    {isAr
                      ? "إدارة صور خلفية الهيرو (سلايدر الصفحة الرئيسية)"
                      : "Home Hero Background Slider Management"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr
                      ? "تحكم بصور البانر المعروضة خلفيةً لعنوان 'شركة كفاءة للاستقدام' والأزرار الثلاثة."
                      : "Manage background banners displayed behind 'Kafaa Recruitment Company' & the 3 action buttons."}
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2">
                {heroImages.length === 0 ? (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isAr ? "الصور الافتراضية المعتمدة (3 صور)" : "Default Brand Posters Active (3)"}</span>
                  </span>
                ) : heroImages.length === 1 ? (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isAr ? "بانر ثابت مفرد (1 / 5 صور)" : "Static Single Banner (1/5)"}</span>
                  </span>
                ) : (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? `سلايدر متحرك نشط (${heroImages.length} من 5 صور)`
                        : `Active Auto-Slider (${heroImages.length}/5 slides)`}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isAr ? (
                <>
                  💡 <strong>كيف يعمل نظام الهيرو؟</strong> عند رفع <span className="font-bold text-[#207281]">صورة واحدة</span>، ستظهر كخلفية ثابتة راقية. وعند رفع <span className="font-bold text-[#207281]">صورة ثانية حتى 5 صور</span>، سيتحول الهيرو تلقائياً إلى <strong>سلايدر متحرك تلقائي</strong> مع مؤشرات نقطية أنيقة. وفي حال عدم رفع أي صورة، يتم اعتماد صور المكتب الافتراضية تلقائياً.
                </>
              ) : (
                <>
                  💡 <strong>How it works:</strong> If you upload <span className="font-bold text-[#207281]">1 image</span>, it displays as a luxury static banner. If you upload <span className="font-bold text-[#207281]">2 to 5 images</span>, it automatically becomes an <strong>interactive auto-slider</strong> with sleek indicator dots. If no images are uploaded, the curated default brand posters are shown.
                </>
              )}
            </p>
          </div>

          {/* Dimension Guidelines Card */}
          <div className="bg-gradient-to-br from-slate-50 to-teal-50/30 dark:from-slate-900 dark:to-slate-800/40 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <h4 className="text-xs font-black text-[#0a2c3d] dark:text-teal-300 flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-[#207281]" />
              <span>{isAr ? "دليل المقاسات والأبعاد المثالية للبانر (لكي تظهر الصور بأعلى جاذبية)" : "Recommended Dimensions & Aspect Ratio Guide"}</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white dark:bg-slate-800/80 p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block">{isAr ? "المقاس الأنسب (العرض × الطول)" : "Optimal Dimensions"}</span>
                <span className="font-black text-[#207281] font-mono text-sm">1920 × 1080 px</span>
                <p className="text-[10px] text-slate-500 leading-normal">{isAr ? "نسبة 16:9 أفقية قياسية تملأ خلفية الهيرو بكامل الوضوح" : "16:9 standard landscape"}</p>
              </div>
              <div className="bg-white dark:bg-slate-800/80 p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block">{isAr ? "تقنية التكيف التلقائي" : "Auto-Fitting Technology"}</span>
                <span className="font-black text-[#0a2c3d] dark:text-white font-mono text-sm">Cover & Center</span>
                <p className="text-[10px] text-slate-500 leading-normal">{isAr ? "النظام يمنع التمطيط تلقائياً ويحافظ على أبعاد وتفاصيل الصورة" : "Prevents stretching & preserves proportions"}</p>
              </div>
              <div className="bg-white dark:bg-slate-800/80 p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block">{isAr ? "منطقة الأمان للعناصر" : "Content Safe Zone"}</span>
                <span className="font-black text-amber-600 dark:text-amber-400 font-mono text-sm">{isAr ? "منتصف الصورة" : "Centered Focus"}</span>
                <p className="text-[10px] text-slate-500 leading-normal">{isAr ? "احرص أن تكون الوجوه والأشخاص في المنتصف لتظهر واضحة بالجوال" : "Keep important subjects centered for mobile"}</p>
              </div>
            </div>
          </div>

          {/* 2. Upload Box & Dropzone */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <UploadCloud className="w-4 h-4 text-[#207281]" />
                  <span>{isAr ? "رفع صورة جديدة للهيرو" : "Upload New Hero Banner"}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isAr
                    ? "الصيغ المدعومة: JPG, PNG, WebP بجودة عالية وأبعاد أفقية موصى بها (1920x1080) بحد أقصى 10MB."
                    : "Supported formats: JPG, PNG, WebP (Recommended 1920x1080, max 10MB)."}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-400 font-mono">
                {heroImages.length} / 5
              </span>
            </div>

            {/* Hidden Input */}
            <input
              type="file"
              ref={heroFileInputRef}
              accept="image/jpeg,image/png,image/webp"
              onChange={handleHeroFileSelect}
              disabled={uploadingHero || heroImages.length >= 5}
              className="hidden"
            />

            {uploadError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-between">
                <span>{uploadError}</span>
                <button
                  type="button"
                  onClick={() => setUploadError(null)}
                  className="hover:opacity-75"
                >
                  ✕
                </button>
              </div>
            )}

            {dimensionWarning && (
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center justify-between">
                <span>{dimensionWarning}</span>
                <button
                  type="button"
                  onClick={() => setDimensionWarning(null)}
                  className="hover:opacity-75"
                >
                  ✕
                </button>
              </div>
            )}

            {uploadingHero ? (
              <div className="p-8 rounded-2xl border-2 border-dashed border-[#207281] bg-[#207281]/5 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-[#207281] animate-spin mx-auto" />
                <p className="text-sm font-bold text-[#0a2c3d] dark:text-white">
                  {isAr ? "جاري رفع الصورة السحابية..." : "Uploading image to cloud..."} ({uploadProgress}%)
                </p>
                <div className="w-64 max-w-full mx-auto h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#207281] to-[#288596] transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            ) : heroImages.length >= 5 ? (
              <div className="p-6 rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-center space-y-1">
                <p className="text-sm font-bold">
                  {isAr
                    ? "تم الوصول إلى الحد الأقصى (5 صور بنجاح)."
                    : "Maximum limit reached (5 hero banners configured)."}
                </p>
                <p className="text-xs text-amber-700/80 dark:text-amber-400">
                  {isAr
                    ? "لحذف أو استبدال أي صورة، اضغط على زر الحذف أسفل الصورة المراد استبدالها."
                    : "To replace a banner, delete an existing image below first."}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => heroFileInputRef.current?.click()}
                className="w-full p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#207281] hover:bg-[#207281]/5 transition-all text-center space-y-2 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:bg-[#207281]/10 group-hover:text-[#207281] flex items-center justify-center mx-auto transition-colors">
                  <Plus className="w-6 h-6" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-[#207281]">
                    {isAr
                      ? "اضغط هنا لاختيار صورة الهيرو من جهازك"
                      : "Click here to choose a hero banner image from your device"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {isAr
                      ? `يمكنك إضافة حتى ${5 - heroImages.length} صور إضافية (الحد الأقصى 5 صور)`
                      : `You can add up to ${5 - heroImages.length} more images (max 5)`}
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* 3. Uploaded Images Grid / Reorder & Delete */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#207281]" />
                <span>
                  {heroImages.length > 0
                    ? isAr
                      ? `الصور المرفوعة المعتمدة (${heroImages.length})`
                      : `Configured Custom Banners (${heroImages.length})`
                    : isAr
                    ? "الصور الافتراضية النشطة حالياً"
                    : "Current Default Active Posters"}
                </span>
              </h3>

              {heroImages.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetHeroImages}
                  className="text-xs font-bold text-slate-500 hover:text-rose-600 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? "استعادة الصور الافتراضية للمكتب" : "Reset to Default Brand Posters"}</span>
                </button>
              )}
            </div>

            {heroImages.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {heroImages.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-3 shadow-xs hover:shadow-md transition-shadow"
                  >
                    {/* Image Preview Box */}
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-900">
                      <Image
                        src={imgUrl}
                        alt={`Hero Slide ${idx + 1}`}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                      {/* Gradient overlay for preview */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                      {/* Slide Badge */}
                      <div className="absolute top-2 start-2 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white text-[11px] font-bold">
                        {isAr
                          ? idx === 0
                            ? "الشريحة 1 (الرئيسية)"
                            : `الشريحة ${idx + 1}`
                          : idx === 0
                          ? "Slide 1 (Main)"
                          : `Slide ${idx + 1}`}
                      </div>

                      {/* Direct Action Buttons on Image */}
                      <div className="absolute bottom-2 end-2 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditExistingHeroImage(imgUrl, idx)}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/85 hover:bg-white text-slate-900 backdrop-blur-md transition-all cursor-pointer flex items-center gap-1 shadow-xs hover:scale-105"
                          title={isAr ? "تعديل اتجاه الصورة وضبط الكادر والزوم" : "Edit orientation, crop & zoom"}
                        >
                          <Crop className="w-3 h-3 text-[#207281]" />
                          <span>{isAr ? "تعديل وزوم" : "Edit"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewSlideIdx(idx)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md transition-colors cursor-pointer ${
                            previewSlideIdx === idx
                              ? "bg-[#207281] text-white font-black"
                              : "bg-white/75 text-slate-800 hover:bg-white"
                          }`}
                        >
                          {isAr ? "معاينة بالأسفل" : "Preview"}
                        </button>
                      </div>
                    </div>

                    {/* Card Actions (Reorder, Edit & Delete) */}
                    <div className="flex items-center justify-between pt-1 gap-2">
                      {/* Reorder Buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveHeroImage(idx, idx - 1)}
                          title={isAr ? "تحريك للأمام (تقديم الشريحة)" : "Move forward"}
                          className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                        >
                          {direction === "rtl" ? (
                            <ArrowRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowLeft className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={idx === heroImages.length - 1}
                          onClick={() => handleMoveHeroImage(idx, idx + 1)}
                          title={isAr ? "تحريك للخلف (تأخير الشريحة)" : "Move backward"}
                          className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-[#207281] hover:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                        >
                          {direction === "rtl" ? (
                            <ArrowLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Edit & Orient Button */}
                      <button
                        type="button"
                        onClick={() => handleEditExistingHeroImage(imgUrl, idx)}
                        className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#207281] hover:bg-[#207281] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-[#207281]/25 shadow-2xs hover:shadow-xs"
                        title={isAr ? "تعديل اتجاه الصورة (تدوير 90°، عكس، زوم وضبط الكادر)" : "Edit orientation, rotate & zoom"}
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>{isAr ? "تعديل الاتجاه والزوم" : "Edit & Rotate"}</span>
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleDeleteHeroImage(idx)}
                        className="px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isAr ? "حذف" : "Delete"}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {HERO_POSTERS.map((poster, idx) => (
                    <div
                      key={poster.id}
                      className="relative aspect-video rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900"
                    >
                      <Image
                        src={poster.image}
                        alt={poster.titleAr}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
                      <div className="absolute top-2 start-2 px-2.5 py-1 rounded-lg bg-[#207281]/80 backdrop-blur-md text-white text-[11px] font-bold">
                        {isAr ? `صورة افتراضية ${idx + 1}` : `Default Poster ${idx + 1}`}
                      </div>
                      <div className="absolute bottom-2 start-2 end-2 text-white text-xs font-bold truncate">
                        {isAr ? poster.titleAr : poster.titleEn}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 text-center">
                  {isAr
                    ? "هذه هي الصور الافتراضية للمكتب التي تظهر حالياً لزوار الموقع. بمجرد رفع أي صورة خاصة بك أعلاه، سيتم استبدالها فوراً."
                    : "These default posters currently show to visitors. Once you upload your own images above, they will take over immediately."}
                </p>
              </div>
            )}
          </div>

          {/* 4. Live Interactive Mini-Preview of Hero */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#207281]" />
                <span>{isAr ? "معاينة حية لواجهة الهيرو في الموقع" : "Live Mockup Preview of Home Hero"}</span>
              </h3>
              <span className="text-xs text-slate-400">
                {isAr ? "مطابقة للشكل النهائي للزوار" : "Identical to visitor view"}
              </span>
            </div>

            {/* Mockup Box */}
            <div className="relative w-full aspect-[16/9] min-h-[240px] rounded-2xl overflow-hidden bg-[#061f2b] text-white flex flex-col items-center justify-center p-6 border border-slate-700 shadow-2xl">
              {/* Background Slide Image */}
              <div className="absolute inset-0 pointer-events-none">
                <Image
                  src={
                    heroImages.length > 0
                      ? heroImages[previewSlideIdx] || heroImages[0]
                      : HERO_POSTERS[previewSlideIdx]?.image || HERO_POSTERS[0].image
                  }
                  alt="Live Hero Preview"
                  fill
                  unoptimized={isUnoptimizedImageSrc(
                    heroImages.length > 0
                      ? heroImages[previewSlideIdx] || heroImages[0]
                      : HERO_POSTERS[previewSlideIdx]?.image || HERO_POSTERS[0].image
                  )}
                  sizes="100vw"
                  className="object-cover object-center transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#061f2b]/80 via-[#061f2b]/45 to-[#061f2b]/95" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(32,114,129,0.25)_0%,transparent_55%)]" />
              </div>

              {/* Overlay Content */}
              <div className="relative z-10 text-center space-y-4 max-w-xl mx-auto">
                <h4 className="text-xl sm:text-3xl font-black text-white drop-shadow-lg tracking-tight">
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

                {/* 3 Buttons Mini */}
                <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
                  <div className="px-3.5 py-1.5 rounded-xl bg-white text-[#0b3140] text-[11px] sm:text-xs font-black shadow-md">
                    {isAr ? "طلب استقدام (تصفح السير)" : "Browse CVs"}
                  </div>
                  <div className="px-3.5 py-1.5 rounded-xl bg-[#207281] text-white text-[11px] sm:text-xs font-bold shadow-md">
                    {isAr ? "تتبع الطلب (تأشيرة / مساند)" : "Track Order"}
                  </div>
                  <div className="px-3.5 py-1.5 rounded-xl bg-[#061f2b]/80 border border-white/25 text-white text-[11px] sm:text-xs font-bold backdrop-blur-md">
                    {isAr ? "استشارة فورية" : "Instant Consultation"}
                  </div>
                </div>

                {/* Slider Dots in Preview */}
                {((heroImages.length > 1) || (heroImages.length === 0 && HERO_POSTERS.length > 1)) && (
                  <div className="pt-2 flex items-center justify-center gap-1.5">
                    {(heroImages.length > 0 ? heroImages : HERO_POSTERS).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPreviewSlideIdx(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          previewSlideIdx === idx
                            ? "w-6 bg-[#207281]"
                            : "w-2 bg-white/40 hover:bg-white/70"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 5. Direct Save Bar */}
          <div className="bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] p-6 rounded-3xl text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-lg">
            <div>
              <h4 className="text-base font-black">
                {isAr ? "تأكيد وحفظ إعدادات الهيرو" : "Confirm & Apply Hero Banners"}
              </h4>
              <p className="text-xs text-white/80 mt-0.5">
                {isAr
                  ? "سيتم تطبيق التغييرات فوراً على الصفحة الرئيسية لجميع الزوار فور الحفظ."
                  : "Changes will reflect immediately on the homepage for all visitors upon saving."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-[#0a2c3d] font-black text-sm shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isAr ? "جاري الحفظ والتطبيق..." : "Saving..."}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-[#207281]" />
                  <span>{isAr ? "حفظ وتطبيق على الموقع" : "Save & Apply Now"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 7: البكسلات والتتبع الإعلاني (Marketing & Tracking Pixels) */}
      {/* ========================================================= */}
      {activeTab === "pixels" && (
        <TrackingPixelsCard
          settings={settings}
          handleChange={handleChange}
          handleSave={handleSave}
          isPending={isPending}
          isAr={isAr}
        />
      )}

      {/* Interactive 16:9 Hero Banner Cropper Modal */}
      <HeroImageCropperModal
        isOpen={isCropperOpen}
        file={selectedCropFile}
        imageUrl={selectedCropUrl}
        isEditingExisting={editingHeroIndex !== null}
        onClose={() => {
          setIsCropperOpen(false);
          setSelectedCropFile(null);
          setSelectedCropUrl(null);
          setEditingHeroIndex(null);
        }}
        onCropComplete={handleCropComplete}
        targetWidth={1920}
        targetHeight={1080}
      />
    </div>
  );
}
