"use client";

import React, { useState, useTransition } from "react";
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  ArrowLeft, 
  Crown, 
  UserCheck, 
  PlaneTakeoff, 
  Loader2,
  Sparkles
} from "lucide-react";
import { loginWithCredentialsAction, quickDemoLoginAction } from "@/lib/auth/actions";
import { UserRole } from "@/lib/auth/roles";

export function LoginForm() {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"quick" | "credentials">("quick");

  const handleQuickLogin = (role: UserRole) => {
    setErrorMessage(null);
    startTransition(async () => {
      try {
        const res = await quickDemoLoginAction(role);
        if (res.success && res.targetPath) {
          window.location.href = res.targetPath;
        } else {
          setErrorMessage(res.error || "حدث خطأ أثناء تسجيل الدخول");
        }
      } catch (err: any) {
        window.location.href = "/admin";
      }
    });
  };

  const handleCredentialsSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await loginWithCredentialsAction(formData);
      if (res?.error) {
        setErrorMessage(res.error);
      } else if (res?.success && res.targetPath) {
        window.location.href = res.targetPath;
      }
    });
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Login Card */}
      <div className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-slate-900/10">
        
        {/* Card Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0a2c3d] via-[#207281] to-[#2ba0b5] text-white shadow-lg shadow-[#207281]/25 mb-3">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-[#0a2c3d] tracking-tight">
            بوابة الإدارة والعمليات
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            مكتب كفاءة للإستقدام | ترخيص مساند رقم 4027836
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("quick")}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === "quick"
                ? "bg-white text-[#0a2c3d] shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            ⚡ تجربة سريعة بالأدوار
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("credentials")}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === "credentials"
                ? "bg-white text-[#0a2c3d] shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            🔒 بالبريد وكلمة المرور
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
            <span>⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* TAB 1: Quick Role Login (Testing & Dev) */}
        {activeTab === "quick" ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 text-center mb-2">
              اختر الدور لتسجيل الدخول الفوري وتجربة مصفوفة الصلاحيات:
            </p>

            {/* 1. Admin */}
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleQuickLogin("admin")}
              className="w-full group p-3.5 rounded-2xl border-2 border-slate-200 hover:border-[#207281] bg-slate-50/60 hover:bg-[#207281]/5 transition-all flex items-center justify-between text-right disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <span>مدير النظام (Admin)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">كامل الصلاحيات</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    رؤية مالية، تسعير، اعتماد السير، وإدارة المستخدمين
                  </div>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-[#207281] transition-transform group-hover:-translate-x-1" />
            </button>

            {/* 2. Employee */}
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleQuickLogin("employee")}
              className="w-full group p-3.5 rounded-2xl border-2 border-slate-200 hover:border-[#207281] bg-slate-50/60 hover:bg-[#207281]/5 transition-all flex items-center justify-between text-right disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <span>موظف المكتب (Employee)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">تشغيل ومتابعة مساند</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    متابعة العمليات ومساند والعملاء (بدون صلاحيات مالية)
                  </div>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-[#207281] transition-transform group-hover:-translate-x-1" />
            </button>

            {/* 3. External Agency */}
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleQuickLogin("external_agency")}
              className="w-full group p-3.5 rounded-2xl border-2 border-slate-200 hover:border-[#207281] bg-slate-50/60 hover:bg-[#207281]/5 transition-all flex items-center justify-between text-right disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  <PlaneTakeoff className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <span>شركة التعاقد بالخارج (Agency)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">فحص وتذاكر + رفع سير</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    تحديث الفحص والسفر لعمالتها ورفع سير جديدة
                  </div>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-[#207281] transition-transform group-hover:-translate-x-1" />
            </button>

            {isPending && (
              <div className="flex items-center justify-center gap-2 py-3 text-sm text-[#207281] font-bold">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري تسجيل الدخول وتجهيز الصلاحيات...</span>
              </div>
            )}
          </div>
        ) : (
          /* TAB 2: Standard Credentials Form */
          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="admin@kafaa-recruitment.com"
                  className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/15 font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#207281] to-[#2ba0b5] text-white font-bold text-sm hover:shadow-lg hover:shadow-[#207281]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <span>دخول النظام</span>
              )}
            </button>
          </form>
        )}

        {/* Footer info */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#207281]" />
            <span>نظام إداري موحد ومحمي وفق معايير الأمن السيبراني ومساند</span>
          </p>
        </div>

      </div>
    </div>
  );
}
