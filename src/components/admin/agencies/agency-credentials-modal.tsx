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
      setStatusMessage({ type: "error", text: "يرجى كتابة البريد وكلمة المرور" });
      return;
    }

    if (password.length < 6) {
      setStatusMessage({ type: "error", text: "كلمة المرور يجب ألا تقل عن 6 خانات" });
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
        setStatusMessage({ type: "success", text: "تم حفظ وتفعيل حساب المكتب بنجاح! يمكن للمكتب الآن تسجيل الدخول." });
        onSuccess();
      } else {
        setStatusMessage({ type: "error", text: res.error || "فشل حفظ بيانات الدخول" });
      }
    });
  };

  const cleanPhone = agency.phone.replace(/[^0-9]/g, "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-lg overflow-hidden my-8">
        
        {/* Modal Top Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#0a2c3d] via-[#114057] to-[#207281] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shadow-xs">
              <KeyRound className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-black flex items-center gap-2">
                <span>بيانات دخول بوابة المكتب الخارجي</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-normal border border-emerald-400/30">
                  {agency.countryCode}
                </span>
              </h3>
              <p className="text-xs text-slate-300 font-medium">
                {agency.nameAr} • {agency.nameEn}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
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
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-red-50 border-red-200 text-red-900"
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
          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
            <span className="text-slate-600 font-bold">حالة الحساب في النظام:</span>
            {agency.portalAccount?.hasAccount ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                حساب نشط ومفعّل للبوابة
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                لم يتم تعيين كلمة مرور بعد
              </span>
            )}
          </div>

          {/* 1. Portal URL */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 block">
              رابط تسجيل دخول المكتب (Portal URL):
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-slate-100/90 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-mono text-[11px] truncate dir-ltr text-left">
                {portalUrl}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(portalUrl, "url")}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                title="نسخ الرابط"
              >
                {copiedField === "url" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] text-emerald-700">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-[11px]">نسخ</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 2. Login Email */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 block">
              البريد الإلكتروني المعتمد للدخول (Username / Email):
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agency@example.com"
                  className="w-full bg-white border border-slate-300 rounded-xl pr-9 pl-3 py-2 text-slate-900 font-mono text-xs focus:ring-2 focus:ring-[#207281] focus:border-transparent outline-hidden"
                />
              </div>
              <button
                type="button"
                onClick={() => handleCopy(email, "email")}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {copiedField === "email" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] text-emerald-700">تم</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-[11px]">نسخ</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3. Password Field + Generator */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700">
                كلمة المرور (Password):
              </label>
              <button
                type="button"
                onClick={generateStrongPassword}
                className="text-[11px] text-[#207281] hover:text-[#0a2c3d] font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>توليد كلمة سر قوية تلقائياً</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة مرور لا تقل عن 6 خانات"
                  className="w-full bg-white border border-slate-300 rounded-xl pr-9 pl-10 py-2 text-slate-900 font-mono text-xs focus:ring-2 focus:ring-[#207281] focus:border-transparent outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(password, "pwd")}
                disabled={!password}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                {copiedField === "pwd" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] text-emerald-700">تم</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-[11px]">نسخ</span>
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
              <span>{isPending ? "جارٍ حفظ واعتماد الحساب..." : "حفظ واعتماد بيانات الدخول للمكتب"}</span>
            </button>
          </div>

          <hr className="border-slate-100" />

          {/* 4. WhatsApp Sharing & Copy Invite Section */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-black text-emerald-950 flex items-center gap-1.5">
                <span>💬 إرسال بيانات الدخول للشريك الخارجي:</span>
              </span>
            </div>

            <p className="text-[11px] text-emerald-800 leading-relaxed">
              يمكنك نسخ رسالة الترحيب والاعتماد الكاملة (باللغتين العربية والإنجليزية) وإرسالها مباشرة إلى مسؤول المكتب عبر الواتساب أو البريد.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {/* Copy Full Message */}
              <button
                type="button"
                onClick={() => handleCopy(getWhatsAppMessage(), "fullMsg")}
                className="flex-1 py-2 px-3 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100/60 text-emerald-900 font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                {copiedField === "fullMsg" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>تم نسخ الرسالة بالكامل</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-emerald-700" />
                    <span>نسخ رسالة الاعتماد الكاملة</span>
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
                  <span>فتح في واتساب</span>
                </a>
              )}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold transition-colors cursor-pointer text-xs"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
}
