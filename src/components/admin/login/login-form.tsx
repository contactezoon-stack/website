"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Lock,
  Mail,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
  ExternalLink,
  HelpCircle,
} from "lucide-react";
import { loginWithCredentialsAction } from "@/lib/auth/actions";

export function LoginForm() {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      try {
        const res = await loginWithCredentialsAction(formData);
        if (res?.error) {
          setErrorMessage(res.error);
        } else if (res?.success) {
          window.location.replace(res.targetPath || "/admin");
        }
      } catch (err: any) {
        setErrorMessage(err?.message || "حدث خطأ أثناء تسجيل الدخول");
      }
    });
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
      {/* ================= 1. RIGHT HALF (ع اليمين): الصورة تعبي كل الجزء اليمين بانسيابية تامة بدون شادو ================= */}
      <div className="relative hidden lg:flex items-center justify-center h-full min-h-screen bg-white border-l border-slate-200/80 overflow-hidden select-none">
        <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-6 lg:p-8 xl:p-12">
          <Image
            src="/imgs/about-worker-2x.png"
            alt="مكتب كفاءة للإستقدام - كوادر مؤهلة"
            fill
            priority
            unoptimized
            className="object-contain object-center"
          />
        </div>
      </div>

      {/* ================= 2. LEFT HALF (ع الشمال): الكارد الموحدة (الشعار + فورم الدخول) ================= */}
      <div className="min-h-screen flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-16 bg-slate-50 dark:bg-slate-950 relative">
        {/* Subtle decorative glow for the card container */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#207281]/5 rounded-full blur-3xl pointer-events-none" />

        {/* The Login Card */}
        <div className="w-full max-w-[430px] bg-white dark:bg-slate-900 rounded-3xl p-7 sm:p-9 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/80 dark:border-slate-800 relative z-10">
          {/* Card Top: Logo & Title */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#f0f8f9] to-[#e4f3f5] border border-[#207281]/25 p-3 shadow-2xs mb-3 group hover:scale-105 transition-transform">
              <Image
                src="/logo-emblem.svg"
                alt="شعار كفاءة للإستقدام"
                width={52}
                height={52}
                className="w-full h-full object-contain filter drop-shadow-2xs"
                priority
              />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              كفاءة للإستقدام
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              تسجيل الدخول إلى لوحة الإدارة والعمليات
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2.5 animate-in fade-in zoom-in-95">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                البريد الإلكتروني <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="username"
                  placeholder="admin@kafaa-recruitment.com"
                  className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-[#207281]/15 transition-all direction-ltr text-right"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  كلمة المرور <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowHelp((prev) => !prev)}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>نسيت كلمة المرور؟</span>
                </button>
              </div>

              <div className="relative">
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  className="w-full pr-10 pl-11 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-[#207281]/15 transition-all direction-ltr text-right"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 cursor-pointer"
                  title={showPassword ? "إخفاء كلمة المرور" : "عرض كلمة المرور"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Forgot password hint popover */}
            {showHelp && (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs animate-in fade-in">
                <p className="font-bold">استعادة بيانات الدخول:</p>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  يرجى التواصل مع إدارة النظام في مكتب كفاءة لإعادة تعيين كلمة المرور الخاصة بحسابك.
                </p>
              </div>
            )}

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  name="rememberMe"
                  defaultChecked
                  className="w-4 h-4 text-teal-600 rounded-md border-slate-300 dark:border-slate-700 focus:ring-teal-500 cursor-pointer"
                />
                <span>تذكر تسجيل دخولي على هذا الجهاز</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#0a2c3d] via-[#1b626f] to-[#207281] hover:from-[#082230] hover:to-[#17545f] text-white font-bold text-sm shadow-lg shadow-[#207281]/20 hover:shadow-xl hover:shadow-[#207281]/30 transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 group mt-2"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري التحقق والدخول...</span>
                </>
              ) : (
                <>
                  <span>تسجيل الدخول</span>
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Footer Note & Public Site Link */}
          <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <Link
              href="/"
              className="flex items-center gap-1 text-slate-500 hover:text-[#207281] font-bold transition-colors"
            >
              <span>الموقع العام</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <span className="text-[11px] text-slate-400">
              © {new Date().getFullYear()} مكتب كفاءة للإستقدام
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
