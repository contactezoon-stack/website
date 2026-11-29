"use client";

import React from "react";
import {
  Target,
  Megaphone,
  BarChart3,
  ExternalLink,
  Save,
  Loader2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  SnapchatIcon,
  TikTokIcon,
  FacebookIcon,
  XTwitterIcon,
} from "@/components/ui/social-icons";
import { SystemSettingsData } from "@/lib/actions/settings";

interface TrackingPixelsCardProps {
  settings: SystemSettingsData;
  handleChange: <K extends keyof SystemSettingsData>(field: K, value: SystemSettingsData[K]) => void;
  handleSave: () => void;
  isPending: boolean;
  isAr: boolean;
}

export function TrackingPixelsCard({
  settings,
  handleChange,
  handleSave,
  isPending,
  isAr,
}: TrackingPixelsCardProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Master Tracking Switch Card */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#207281]/20 to-[#288596]/20 flex items-center justify-center text-[#207281] dark:text-teal-400 shadow-xs">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {isAr
                  ? "نظام التتبع والبكسلات الإعلانية المركزي"
                  : "Centralized Ad Tracking & Pixels"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr
                  ? "إدارة وربط بكسلات سناب شات، تيك توك، ميتا (فيسبوك)، وجوجل لتتبع الحملات وحساب تكلفة العميل تلقائياً."
                  : "Manage Snapchat, TikTok, Meta, and Google pixels to measure ad campaigns and ROI automatically."}
              </p>
            </div>
          </div>

          {/* Master Toggle */}
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.isTrackingEnabled !== false}
              onChange={(e) =>
                handleChange("isTrackingEnabled", e.target.checked)
              }
              className="sr-only peer"
            />
            <div className="w-14 h-8 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:start-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-slate-600 peer-checked:bg-[#207281]"></div>
            <span className="ms-3 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
              {settings.isTrackingEnabled !== false
                ? isAr
                  ? "التتبع مفعّل"
                  : "Tracking Active"
                : isAr
                  ? "التتبع معطّل"
                  : "Tracking Disabled"}
            </span>
          </label>
        </div>

        {/* Quick Stats & Event Info Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-slate-800 dark:text-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 mb-1">
              <SnapchatIcon className="w-4 h-4 fill-current" />
              <span>{isAr ? "سناب شات بكسل" : "Snapchat Pixel"}</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {isAr
                ? "يرصد زيارات صفحات السير الذاتية، حجز الباقات، والنقر على الواتساب."
                : "Tracks CV views, package bookings, and WhatsApp leads."}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/10 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white mb-1">
              <TikTokIcon className="w-4 h-4 fill-current" />
              <span>{isAr ? "تيك توك بكسل" : "TikTok Pixel"}</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {isAr
                ? "يرصد أحداث SubmitForm و GenerateLead و Contact لدعم الحملات."
                : "Tracks SubmitForm, GenerateLead, and Contact events."}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-slate-800 dark:text-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 mb-1">
              <FacebookIcon className="w-4 h-4 fill-current" />
              <span>
                {isAr ? "ميتا (إنستغرام وفيسبوك)" : "Meta (Insta & FB)"}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {isAr
                ? "يرصد أحداث Lead و ViewContent و Contact لدعم إعادة الاستهداف."
                : "Tracks Lead, ViewContent, and Contact for retargeting."}
            </p>
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="space-y-4 pt-2">
          {/* 1. Snapchat Pixel ID */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <SnapchatIcon className="w-4 h-4 text-amber-500 fill-current" />
                <span>
                  {isAr
                    ? "معرّف سناب شات بكسل (Snapchat Pixel ID)"
                    : "Snapchat Pixel ID"}
                </span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {isAr
                  ? "مثال: e4f1a23b-56c7-8901-abcd-ef1234567890"
                  : "Format: UUID"}
              </span>
            </div>
            <input
              type="text"
              dir="ltr"
              value={settings.snapchatPixelId || ""}
              onChange={(e) => handleChange("snapchatPixelId", e.target.value)}
              placeholder="e4f1a23b-56c7-8901-abcd-ef1234567890"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 transition-all text-start"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isAr
                ? "تجد هذا الرمز في مدير إعلانات سناب شات > مدير الأحداث (Events Manager) > Pixel ID."
                : "Found in Snapchat Ads Manager > Events Manager > Pixel ID."}
            </p>
          </div>

          {/* 2. TikTok Pixel ID */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <TikTokIcon className="w-4 h-4 text-slate-900 dark:text-white fill-current" />
                <span>
                  {isAr
                    ? "معرّف تيك توك بكسل (TikTok Pixel ID)"
                    : "TikTok Pixel ID"}
                </span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {isAr ? "مثال: C8ABCDEF1234567890" : "Format: Alphanumeric"}
              </span>
            </div>
            <input
              type="text"
              dir="ltr"
              value={settings.tiktokPixelId || ""}
              onChange={(e) => handleChange("tiktokPixelId", e.target.value)}
              placeholder="C8ABCDEF1234567890"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 transition-all text-start"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isAr
                ? "تجد هذا المعرف في مدير إعلانات تيك توك > الأصول (Assets) > Events > Web Events."
                : "Found in TikTok Ads Manager > Assets > Events > Web Events."}
            </p>
          </div>

          {/* 3. Meta (Facebook / Instagram) Pixel ID */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <FacebookIcon className="w-4 h-4 text-blue-600 fill-current" />
                <span>
                  {isAr
                    ? "معرّف ميتا بكسل (Meta / Instagram / Facebook Pixel ID)"
                    : "Meta Pixel ID"}
                </span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {isAr ? "مثال: 123456789012345" : "Format: Digits"}
              </span>
            </div>
            <input
              type="text"
              dir="ltr"
              value={settings.metaPixelId || ""}
              onChange={(e) => handleChange("metaPixelId", e.target.value)}
              placeholder="123456789012345"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 transition-all text-start"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isAr
                ? "تجد هذا المعرف في مدير إعلانات ميتا (Meta Events Manager) > Data Sources > Settings."
                : "Found in Meta Events Manager > Data Sources > Settings > Pixel ID."}
            </p>
          </div>

          {/* 4. Google Tag / GA4 / Ads ID */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                <span>
                  {isAr
                    ? "معرّف جوجل أدز / إحصاءات جوجل (Google Tag / GA4 / Ads ID)"
                    : "Google Tag / GA4 ID"}
                </span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {isAr
                  ? "مثال: G-XXXXX أو AW-XXXXX أو GTM-XXXXX"
                  : "Format: G-XXX / AW-XXX / GTM-XXX"}
              </span>
            </div>
            <input
              type="text"
              dir="ltr"
              value={settings.googleTagId || ""}
              onChange={(e) => handleChange("googleTagId", e.target.value)}
              placeholder="G-ABC123XYZ or AW-123456789"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 transition-all text-start"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isAr
                ? "يدعم كود تتبع تحويلات Google Ads وكود إحصاءات Google Analytics 4 و Google Tag Manager."
                : "Supports Google Analytics 4 Measurement ID, Google Ads Conversion Tag, and GTM."}
            </p>
          </div>

          {/* 5. Twitter / X Pixel ID */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <XTwitterIcon className="w-4 h-4 fill-current" />
                <span>
                  {isAr
                    ? "معرّف إعلانات منصة إكس (Twitter / X Ads Pixel ID)"
                    : "Twitter/X Pixel ID"}
                </span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {isAr ? "مثال: o8xyz" : "Format: Code"}
              </span>
            </div>
            <input
              type="text"
              dir="ltr"
              value={settings.twitterPixelId || ""}
              onChange={(e) => handleChange("twitterPixelId", e.target.value)}
              placeholder="o8xyz"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 transition-all text-start"
            />
          </div>
        </div>
      </div>

      {/* 2. Dedicated Landing Page Direct Link & Actions */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#061f2b] via-[#0a2c3d] to-[#207281] text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-start">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-teal-300">
            <Megaphone className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? "رابط صفحة الهبوط المخصصة للإعلانات"
                : "Dedicated Ad Landing Page"}
            </span>
          </div>
          <h4 className="text-base font-black">
            {isAr
              ? "صفحة الهبوط الإعلانية السريعة الخاصة بحملات كفاءة"
              : "Kafaa Dedicated Ad Campaign Landing Page"}
          </h4>
          <p className="text-xs text-white/80">
            {isAr
              ? "صفحة فائقة السرعة على الجوال بدون أي روابط مشتتة، مجهزة لجمع طلبات الاستقدام وتتبع البكسلات تلقائياً."
              : "High-converting, ultra-fast mobile landing page without distracting navigation."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/offer"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#0a2c3d] text-xs font-black shadow-md flex items-center gap-2 transition-transform hover:scale-105 active:scale-95"
          >
            <span>
              {isAr ? "معاينة صفحة الإعلانات" : "Preview Landing Page"}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* 3. Bottom Save Bar */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#207281] via-[#103d52] to-[#0a2c3d] text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm">
            {isAr
              ? "حفظ وتفعيل البكسلات والتتبع الإعلاني"
              : "Save & Activate Tracking Pixels"}
          </h4>
          <p className="text-xs text-white/80 mt-0.5">
            {isAr
              ? "سيتم تفعيل وحقن الأكواد فوراً في كامل صفحات الموقع وصفحات الهبوط بعد الحفظ."
              : "Tracking scripts will be injected across all site pages and landing pages immediately upon saving."}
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
              <span>
                {isAr ? "حفظ وتفعيل البكسلات الآن" : "Save & Activate Now"}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
