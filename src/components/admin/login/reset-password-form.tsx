"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { Lock, CheckCircle2, AlertCircle, Eye, EyeOff, Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import { confirmPasswordResetAction } from "@/lib/actions/password-reset";
import { useTranslation } from "@/i18n/context";

function extractResetToken(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return "";
  if (trimmed.includes("token=")) {
    try {
      const parsed = trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? new URL(trimmed)
        : new URL(trimmed, "http://localhost");
      return parsed.searchParams.get("token")?.trim() || trimmed;
    } catch {
      const match = /[?&]token=([^&]+)/.exec(trimmed);
      if (match?.[1]) {
        try {
          return decodeURIComponent(match[1]).trim();
        } catch {
          return match[1].trim();
        }
      }
    }
  }
  return trimmed;
}

export function ResetPasswordForm({ initialToken }: { initialToken: string }) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = isAr ? ArrowRight : ArrowLeft;

  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await confirmPasswordResetAction({
        token: extractResetToken(token),
        newPassword,
        confirmPassword,
      });
      if (!res.success) {
        setError(res.error || (isAr ? "تعذر تعيين كلمة المرور" : "Failed to reset password"));
        return;
      }
      setDone(true);
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950" dir={direction}>
      <div className="w-full max-w-[440px] bg-white dark:bg-slate-900 rounded-3xl p-7 sm:p-9 shadow-xl border border-slate-200/80 dark:border-slate-800">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#f0f8f9] text-[#207281] border border-[#207281]/20 mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            {isAr ? "تعيين كلمة مرور جديدة" : "Set New Password"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAr
              ? "أدخل كلمة مرور قوية (12 خانة على الأقل تشمل حروفاً وأرقاماً)."
              : "Choose a strong password (at least 12 characters with letters and numbers)."}
          </p>
        </div>

        {done ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                {isAr
                  ? "تم تحديث كلمة المرور بنجاح وإلغاء الجلسات السابقة. يمكنك الآن تسجيل الدخول."
                  : "Your password has been updated and prior sessions revoked. You may now sign in."}
              </span>
            </div>
            <Link
              href="/admin/login"
              className="w-full py-3 rounded-2xl bg-[#207281] hover:bg-[#185864] text-white font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <ArrowIcon className="w-4 h-4" />
              <span>{isAr ? "الانتقال لتسجيل الدخول" : "Go to Sign In"}</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {!initialToken && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {isAr ? "رمز الاستعادة:" : "Recovery Token:"}
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "كلمة المرور الجديدة" : "New Password"}
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={12}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full ps-4 pe-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute inset-y-0 end-0 pe-3 flex items-center text-slate-400"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}
              </label>
              <input
                type={showPass ? "text" : "password"}
                required
                minLength={12}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#0a2c3d] to-[#207281] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isAr ? "حفظ كلمة المرور الجديدة" : "Save New Password"}</span>
            </button>

            <div className="pt-3 border-t border-slate-100 text-center">
              <Link href="/admin/login" className="text-xs font-bold text-[#207281] hover:underline">
                {isAr ? "العودة لتسجيل الدخول" : "Back to Sign In"}
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
