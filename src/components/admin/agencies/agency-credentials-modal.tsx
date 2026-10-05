"use client";

import React, { useState, useTransition } from "react";
import {
  X,
  KeyRound,
  Mail,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Eye,
  EyeOff,
  Send,
  Sparkles,
  AlertCircle,
  Building2,
  Lock,
} from "lucide-react";
import type { AdminAgencyItem } from "@/types/agency-admin";
import { setAgencyCredentialsAction } from "@/lib/actions/agencies-admin";
import { useTranslation } from "@/i18n/context";

interface AgencyCredentialsModalProps {
  agency: AdminAgencyItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AgencyCredentialsModal({
  agency,
  isOpen,
  onClose,
  onSuccess,
}: AgencyCredentialsModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState(agency.email || "");
  const [password, setPassword] = useState(agency.portalAccount?.savedPassword || "");
  const [showPassword, setShowPassword] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (!isOpen) return null;

  const portalUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/admin/login` 
    : "https://kafaa-recruitment.com/admin/login";

  const generateStrongPassword = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const specialChars = "@#$!";
    let randomStr = "";
    for (let i = 0; i < 6; i++) {
      randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const special = specialChars.charAt(Math.floor(Math.random() * specialChars.length));
    const generated = `Kafaa@${agency.countryCode.toLowerCase()}${special}${randomStr.slice(0, 3)}`;
    setPassword(generated);
    setShowPassword(true);
  };

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const getWhatsAppMessage = () => {
    return `مرحباً ${agency.nameAr} (${agency.nameEn})،
يسعدنا اعتماد مكتبكم كشريك إرسال رسمي لدى شركة كفاءة للإستقدام في المملكة العربية السعودية.

تم تفعيل حسابكم الرسمي على بوابة الشركاء والوكالات الخارجية لإدارة السير الذاتية ومتابعة مسار التدريب والتأهيل:

🌐 رابط البوابة: ${portalUrl}
📧 البريد الإلكتروني: ${email}
🔑 كلمة المرور: ${password || "(يرجى حفظ كلمة المرور أولاً)"}

---
Welcome ${agency.nameEn},
You have been verified as an official recruitment partner with Kafaa Recruitment (Saudi Arabia).
Access your agency portal:
🌐 URL: ${portalUrl}
📧 Email: ${email}
🔑 Password: ${password || "(Please generate password)"}

مع تحيات إدارة شركة كفاءة للإستقدام.`;
  };

  const handleSaveCredentials = () => {
    if (!email.trim() || !password.trim()) {
      setStatusMessage({ type: "error", text: isAr ? "يرجى كتابة البريد وكلمة المرور" : "Please provide email and password" });
      return;
    }

    if (password.length < 6) {
      setStatusMessage({ type: "error", text: isAr ? "كلمة المرور يجب ألا تقل عن 6 خانات" : "Password must be at least 6 characters" });
      return;
    }

    setStatusMessage(null);
    startTransition(async () => {
      const res = await setAgencyCredentialsAction({
        agencyId: agency.id,
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });

      if (res.success) {
        setStatusMessage({ type: "success", text: isAr ? "تم حفظ وتفعيل حساب المكتب بنجاح! يمكن للمكتب الآن تسجيل الدخول." : "Credentials saved successfully! The agency can now log in." });
        onSuccess();
      } else {
        setStatusMessage({ type: "error", text: res.error || (isAr ? "فشل حفظ بيانات الدخول" : "Failed to save credentials") });
      }
    });
  };

  const cleanPhone = agency.phone.replace(/[^0-9]/g, "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto" dir={direction}>
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 w-full max-w-lg overflow-hidden my-8">
        
        {/* Modal Top Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#0a2c3d] via-[#114057] to-[#207281] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shadow-xs">
              <KeyRound className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-black flex items-center gap-2">
                <span>{isAr ? "بيانات دخول بوابة المكتب الخارجي" : "Agency Portal Credentials"}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-normal border border-emerald-400/30">
                  {agency.countryCode}
                </span>
              </h3>
              <p className="text-xs text-slate-300 font-medium">
                {isAr ? agency.nameAr : (agency.nameEn || agency.nameAr)} • {agency.country}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق النافذة" : "Close modal"}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs">
          
          {/* Status Alert */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-2xl border flex items-center gap-2.5 ${
                statusMessage.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200"
                  : "bg-red-50 border-red-200 text-red-900 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200"
              }`}
            >
              {statusMessage.type === "success" ? (
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              )}
              <span className="font-bold">{statusMessage.text}</span>
            </div>
          )}

          {/* Account Status Badge */}
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl">
            <span className="text-slate-600 dark:text-slate-400 font-bold">
              {isAr ? "حالة الحساب في النظام:" : "System Account Status:"}
            </span>
            {agency.portalAccount?.hasAccount ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {isAr ? "حساب نشط ومفعّل للبوابة" : "Active Portal Account"}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                {isAr ? "لم يتم تعيين كلمة مرور بعد" : "No password set yet"}
              </span>
            )}
          </div>

          {/* 1. Portal URL */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
              {isAr ? "رابط تسجيل دخول المكتب (Portal URL):" : "Portal Login URL:"}
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-slate-100/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 font-mono text-[11px] truncate dir-ltr text-left">
                {portalUrl}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(portalUrl, "url")}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                title={isAr ? "نسخ الرابط" : "Copy URL"}
              >
                {copiedField === "url" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      {isAr ? "تم النسخ" : "Copied"}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-[11px]">{isAr ? "نسخ" : "Copy"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 2. Login Email */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
              {isAr ? "البريد الإلكتروني المعتمد للدخول (Username / Email):" : "Login Email (Username):"}
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-slate-400 absolute rtl:right-3 ltr:left-3 top-2.5" />
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agency@example.com"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl rtl:pr-9 rtl:pl-3 ltr:pl-9 ltr:pr-3 py-2 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-[#207281] focus:border-transparent outline-hidden"
                />
              </div>
              <button
                type="button"
                onClick={() => handleCopy(email, "email")}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {copiedField === "email" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      {isAr ? "تم" : "Done"}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-[11px]">{isAr ? "نسخ" : "Copy"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3. Password Field + Generator */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                {isAr ? "كلمة المرور (Password):" : "Password:"}
              </label>
              <button
                type="button"
                onClick={generateStrongPassword}
                className="text-[11px] text-[#207281] hover:text-[#0a2c3d] dark:text-teal-400 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{isAr ? "توليد كلمة سر قوية تلقائياً" : "Generate strong password"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Lock className="w-4 h-4 text-slate-400 absolute rtl:right-3 ltr:left-3 top-2.5" />
                <input
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isAr ? "أدخل كلمة مرور لا تقل عن 6 خانات" : "Enter password (min 6 characters)"}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl rtl:pr-9 rtl:pl-10 ltr:pl-9 ltr:pr-10 py-2 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-[#207281] focus:border-transparent outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute rtl:left-2.5 ltr:right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title={showPassword ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(password, "pwd")}
                disabled={!password}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                {copiedField === "pwd" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      {isAr ? "تم" : "Done"}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-[11px]">{isAr ? "نسخ" : "Copy"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action: Save & Activate */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleSaveCredentials}
              disabled={isPending || !email || !password}
              className="w-full py-3 rounded-2xl bg-[#207281] hover:bg-[#185864] text-white font-black text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-[#207281]/20 cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>
                {isPending
                  ? (isAr ? "جارٍ حفظ واعتماد الحساب..." : "Saving credentials...")
                  : (isAr ? "حفظ واعتماد بيانات الدخول للمكتب" : "Save & Activate Agency Credentials")}
              </span>
            </button>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* 4. WhatsApp Sharing & Copy Invite Section */}
          <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-black text-emerald-950 dark:text-emerald-300 flex items-center gap-1.5">
                <span>{isAr ? "💬 إرسال بيانات الدخول للشريك الخارجي:" : "💬 Send Credentials to Overseas Partner:"}</span>
              </span>
            </div>

            <p className="text-[11px] text-emerald-800 dark:text-emerald-300/90 leading-relaxed">
              {isAr
                ? "يمكنك نسخ رسالة الترحيب والاعتماد الكاملة (باللغتين العربية والإنجليزية) وإرسالها مباشرة إلى مسؤول المكتب عبر الواتساب أو البريد."
                : "You can copy the bilingual welcome message and send it directly to the agency representative via WhatsApp or Email."}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {/* Copy Full Message */}
              <button
                type="button"
                onClick={() => handleCopy(getWhatsAppMessage(), "fullMsg")}
                className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100/60 dark:hover:bg-slate-750 text-emerald-900 dark:text-emerald-300 font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                {copiedField === "fullMsg" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>{isAr ? "تم نسخ الرسالة بالكامل" : "Full message copied"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>{isAr ? "نسخ رسالة الاعتماد الكاملة" : "Copy Full Invitation Message"}</span>
                  </>
                )}
              </button>

              {/* Direct WhatsApp button if phone exists */}
              {cleanPhone && (
                <a
                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(getWhatsAppMessage())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isAr ? "فتح في واتساب" : "Open in WhatsApp"}</span>
                </a>
              )}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold transition-colors cursor-pointer text-xs"
          >
            {isAr ? "إغلاق" : "Close"}
          </button>
        </div>

      </div>
    </div>
  );
}
