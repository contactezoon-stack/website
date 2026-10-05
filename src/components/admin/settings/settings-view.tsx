"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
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
} from "lucide-react";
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
  const [activeTab, setActiveTab] = useState<"cooldown" | "social" | "office" | "notifications">("cooldown");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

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

  const handleChange = (field: keyof SystemSettingsData, value: any) => {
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
                      href={`https://wa.me/${settings.socialWhatsapp.replace(/\+/g, "")}`}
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
    </div>
  );
}
