"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Lock,
  Mail,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
  ExternalLink,
  HelpCircle,
  Globe,
} from "lucide-react";
import { loginWithCredentialsAction } from "@/lib/auth/actions";
import { requestPasswordResetAction } from "@/lib/actions/password-reset";
import { useTranslation } from "@/i18n/context";

export function LoginForm() {
  const { locale, setLocale, direction } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetPending, setResetPending] = useState(false);
  const [resetNotice, setResetNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleRequestReset = async () => {
    setResetNotice(null);
    setResetPending(true);
    try {
      const res = await requestPasswordResetAction(resetEmail);
      if (res.success) {
        setResetNotice({ type: "success", text: res.message });
      } else {
        setResetNotice({
          type: "error",
          text: res.error || (isAr ? "تعذر إرسال طلب الاستعادة" : "Could not process reset request"),
        });
      }
    } finally {
      setResetPending(false);
    }
  };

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
      } catch (err: unknown) {
        setErrorMessage(
          err instanceof Error && err.message
            ? err.message
            : (isAr
              ? "حدث خطأ أثناء تسجيل الدخول"
              : "An unexpected error occurred during sign-in")
        );
      }
    });
  };

  return (
    <div
      className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950"
      dir={direction}
    >
      {/* ================= 1. SIDE HALF: الشعار الرسمي لمكتب كفاءة للإستقدام ================= */}
      <div className="relative hidden lg:flex flex-col items-center justify-center h-full min-h-screen bg-white dark:bg-slate-900 border-e border-slate-200/80 dark:border-slate-800 overflow-hidden select-none p-8 xl:p-12">
        {/* Subtle Brand Watermark & Ambient Radial Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(32,114,129,0.07)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute -top-24 -start-24 w-96 h-96 bg-[#207281]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -end-24 w-96 h-96 bg-[#207281]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Centered Logo Presentation */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-md">
          {/* Official Emblem */}
          <div className="relative w-40 h-40 sm:w-48 sm:h-48 xl:w-56 xl:h-56 mb-6 drop-shadow-md transition-transform duration-500 hover:scale-105">
            <svg
              viewBox="0 0 86 84"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full text-[#207281]"
            >
              <g transform="translate(229.369 -13.414)">
                <g transform="translate(-211.725 13.414)" fill="currentColor">
                  <path
                    d="M-136.232,70.385c-.315-2.092-2.283-3.688-3.845-4.9-4.427-3.443-9.971-5.833-13.626-10.194a8.061,8.061,0,0,1-1.776-3.27,5.207,5.207,0,0,1-.112-1.746,5.16,5.16,0,0,1,.193-.9c.312.314.589.6.816.828,1.762,1.757,3.567,3.506,5.426,5.159,1.735,1.543,3.832,3.441,6.195,3.889,2.768.526,4.168-2.549,5.31-4.535.342-.6.261-.631-.148-.1-.072.093-.139.191-.209.287.028-.027-.007.03-.092.126-.471.66-.9,1.356-1.3,2.054a23.054,23.054,0,0,1,1.241-1.988,2.387,2.387,0,0,1-.924.6,3.01,3.01,0,0,1-1.233.115,6.981,6.981,0,0,1-2.818-1.079,32.982,32.982,0,0,1-5.788-4.758c-1.695-1.628-3.334-3.334-5.073-4.913a6,6,0,0,0-3.231-1.853c-1.3-.109-2.126.877-2.837,1.823a20.91,20.91,0,0,0-1.6,2.467c-.3.54-.328.731.148.1,1.636-2.178,4.125-.177,5.808,1.465l-.011.017c-1.667,2.58-2.986,5.155-1.366,8.095,1.432,2.6,4.059,4.477,6.441,6.135,2.693,1.875,5.54,3.538,8.145,5.537,1.943,1.492,4.275,3.439,4.029,6.151a4.983,4.983,0,0,1-.145.8c-.334.316-.67.628-1.035.918-.5.4-.891.934-1.431.5a11.148,11.148,0,0,0-1.255-1.037,8.239,8.239,0,0,0-5.86-1.01,7.769,7.769,0,0,0,.825-1.851,4.528,4.528,0,0,0-1.092-4.165c-2.278-2.746-5.776-4.088-8.386-6.451a5.407,5.407,0,0,1-1.4-1.764,2.282,2.282,0,0,1-.031-1.705,15.888,15.888,0,0,1-1.358,1.987,19.971,19.971,0,0,0,1.6-2.467c.3-.543.331-.726-.148-.1a16.231,16.231,0,0,0-2.355,3.794,2.55,2.55,0,0,0-.106,1.62,3.085,3.085,0,0,0,.23.568A8.427,8.427,0,0,0-162.18,69.3c.064,2.234,2.056,3.6,3.94,4.354,2.1.841,6.8.922,7.51,3.454a2.253,2.253,0,0,0-.187.5,3.021,3.021,0,0,1-1.676-.151c-1.317-.433-2.587-.965-3.931-1.323-3.228-.857-7.018-1.116-9.554,1.368a5.019,5.019,0,0,0,.308-1.1,10.97,10.97,0,0,0,.08-1.924c-.017-.957,0-1.917,0-2.874q0-6.488.01-12.977.007-8.654.014-17.307.005-1.322,0-2.647,0-5.82.009-11.641,0-2.157,0-4.314c0-.225,0-.451,0-.676a20.14,20.14,0,0,1,.391-4.079,14.186,14.186,0,0,1,.423-1.56c.321-.959,1.518-2.591-.343-.009a23.956,23.956,0,0,0,1.6-2.467c.293-.534.319-.745-.148-.1a23.7,23.7,0,0,0-3.251,5.613,14.2,14.2,0,0,0-.593,2.189,16.156,16.156,0,0,0-2.248,3.483c.736.458.851,1.961.979,2.707a52.03,52.03,0,0,1,.563,5.58c.257,4.2.319,8.41.331,12.615,0,1.207-.005,2.414-.006,3.622l.016-.017-.017,22.013,0,5.138c0,.4-.007.806,0,1.208,0,.058,0,.117,0,.174a9.846,9.846,0,0,1,0,1.064,7.037,7.037,0,0,1-.132.928c-.028.132-.3.85-.061.426l.033-.048c-.076.153-.153.3-.222.421l-.12.188a.28.28,0,0,1-.106.1,1.8,1.8,0,0,0,.815-.746c3.092-2.486,7.716-1.388,11.187-.169,1.263.443,2.723,1.307,4.018.509a4.768,4.768,0,0,0,1.335-1.408c.21-.234.408-.477.6-.722,2.579-.657,6.084.19,7.516,2.379l.069-.045a16.921,16.921,0,0,0,4.518-4.6C-137.314,74.661-135.893,72.628-136.232,70.385Zm-15.1,8.549,0,0v0Zm-7.522-10.611a3.919,3.919,0,0,1-1.033-2.156,3.734,3.734,0,0,1-.012-.752,11.2,11.2,0,0,0,1.966,1.725c1.8,1.336,4.058,2.494,5.837,4.044-.734-.19-1.474-.336-2.113-.487A8.986,8.986,0,0,1-158.857,68.323Z"
                    transform="translate(195.567 -13.414)"
                  />
                  <path
                    d="M-125.94,70.719a1.754,1.754,0,0,0-.153.192c.022-.023.043-.046.061-.066Z"
                    transform="translate(183.499 -29.228)"
                  />
                  <path
                    d="M-153.884,76.656c.063-.122.043-.109,0,0Z"
                    transform="translate(191.169 -30.843)"
                  />
                  <path
                    d="M-161.153,72.819c.544.421,2.206,1.266,1.681,2.187.036-.064-.314.523-.258.559s.45-.521.406-.463a23.178,23.178,0,0,0,1.6-2.467c.643-1.129.735-1.974-.391-2.769-.584-.413-1.9-1.109-1.777-1.975.118-.216.188-.376.151-.4-.118-.077-1.218,1.646-1.238,1.677-.369.574-1.216,1.522-1.2,2.276C-162.158,72.028-161.573,72.494-161.153,72.819Z"
                    transform="translate(193.456 -28.337)"
                  />
                  <path
                    d="M-196.826,77.491a29.974,29.974,0,0,1-3.834-2.365c.57-1.069,1.162-2.129,1.819-3.143.065-.1.63-.951.9-1.451.13-.151.293-.381.264-.342a23.309,23.309,0,0,0,1.6-2.467c.642-1.129.734-1.974-.392-2.769-.553-.391-1.76-1.037-1.782-1.84.444-.631.856-1.292,1.235-1.959.643-1.129.735-1.974-.391-2.769-.584-.413-1.9-1.108-1.777-1.975.117-.216.188-.376.151-.4-.117-.076-1.218,1.646-1.237,1.677-.369.575-1.216,1.523-1.2,2.276.014.584.6,1.051,1.02,1.375.495.382,1.9,1.116,1.767,1.937-.316.454-.642.964-.652.98-.369.575-1.216,1.523-1.2,2.276.015.584.6,1.051,1.021,1.376.544.421,2.205,1.266,1.68,2.187.013-.023-.024.039-.074.127a17,17,0,0,0-1.148,1.625c-.651,1-1.272,2.027-1.881,3.058a8.857,8.857,0,0,1-.975-.941,4.664,4.664,0,0,1-1.161-2.34,4.29,4.29,0,0,1,.041-1.477,5.833,5.833,0,0,1,.251-.868c.07-.193.477-.968.216-.555.093-.147.805-1.367.662-1.3-.529.241-1.182,1.647-1.467,2.1-1.03,1.631-2.279,3.561-1.969,5.593a5.653,5.653,0,0,0,2.352,3.441q-.665,1.253-1.293,2.525c-.723,1.467-1.411,2.952-.2,4.366,1.1,1.285,2.832,1.942,4.256,2.788,1.209.719,2.743,1.77,2.394,3.394-.034.16-.143.338-.172.5l-.049.08c-.009.016-.623,1.013-.526,1.061.182.088.919-.917,1-1.013a36.973,36.973,0,0,0,4.745-7.216c.754-1.537,1.207-3.118.075-4.579A13.08,13.08,0,0,0-196.826,77.491Zm2.218,9.843c-.083.221-.177.437-.278.649-.044.093-.358.816-.212.429.252-.671-.005-.012-.209.251-.224.29-.463.568-.7.846a1.79,1.79,0,0,1-.176.169h0c.764-1.368.994-2.674-.23-3.837a21.858,21.858,0,0,0-3.971-2.468c-1.342-.811-2.861-1.978-2.455-3.75a5.192,5.192,0,0,1,.248-.772,47.969,47.969,0,0,0,4.245,2.557,9.984,9.984,0,0,1,3.54,2.832A3.032,3.032,0,0,1-194.289,86,4.323,4.323,0,0,1-194.608,87.334Z"
                    transform="translate(205.38 -25.168)"
                  />
                  <path
                    d="M-182.229,81.624a10.726,10.726,0,0,0,3.341,2.59,1.2,1.2,0,0,0,1.193-.121,9.084,9.084,0,0,0,2.035-2.871q.654-.892.428-.784c.1-.226-.025-.148-.323.241a.485.485,0,0,1-.1.069c-.084.013-.174.064-.261.08a1.285,1.285,0,0,1-.544-.05,4.088,4.088,0,0,1-1.37-.771c-1.177-.883-2.206-1.957-3.286-2.95-1.534-1.411-4.425-4.307-6.531-2.292a10.739,10.739,0,0,0-1.467,2.1,5.255,5.255,0,0,0-.629,1.074c-.011.034-.193.382-.033.228,1.3-1.248,3.03-.468,4.567.714-.377.554-.73,1.129-1.058,1.706-.821,1.447-1.3,2.954-.424,4.5a10.694,10.694,0,0,0,3.646,3.322,23.46,23.46,0,0,1,3.958,2.766,2.426,2.426,0,0,1,.746,1.261,10.532,10.532,0,0,0-2,1.571l0-.01c.151-.829-.548-1.336-1.187-1.707-.85-.5-1.791-.813-2.653-1.287a3.23,3.23,0,0,1-1-.731,2.952,2.952,0,0,1-.239-.423.51.51,0,0,1-.009-.366c.2-.3.368-.61,0-.325a9.355,9.355,0,0,0-1.587,2.363c-.4.66-1.006,1.454-.468,2.2a4.653,4.653,0,0,0,1.854,1.179,13.709,13.709,0,0,1,2.223,1.125,2.083,2.083,0,0,1,.712.728,1.707,1.707,0,0,1,.1.359q-.118.227-.229.458a2.127,2.127,0,0,0-.335.644c-.007.025-.168.35-.051.244-.033.081-.066.161-.1.243-.09.238.245-.169.195-.124a6.045,6.045,0,0,0,.725-1.011c.206-.306.434-.623.649-.949a7.234,7.234,0,0,1,.715-.474c.453-.266.931-.489,1.365-.788a11.328,11.328,0,0,0,2.936-3.9,3.447,3.447,0,0,0,.495-2.975,4.62,4.62,0,0,0-1.544-1.581c-2.218-1.638-8.043-4.194-7.126-7.762C-183.81,80.014-182.847,81.044-182.229,81.624Z"
                    transform="translate(201.092 -30.154)"
                  />
                  <path
                    d="M-183.2,62.049c.424-.447.761-1.381,1.064-1.7-1.261,1.326-3.134,2.093-4.65.708a3.419,3.419,0,0,1-1.047-1.846,1.9,1.9,0,0,1-.02-.464,4.7,4.7,0,0,1,2.837.159c1.2.337,2.406.675,3.58,1.091a9.986,9.986,0,0,1,3.157,1.607,2.851,2.851,0,0,1,.893,1.18,1.933,1.933,0,0,1,.112.691c-.007.285-.227.746-.146.687a2.368,2.368,0,0,0-.441.784c0,.014-.006.025-.008.035-.03.066-.04.1,0,.07.02.037.124-.119.2-.245a6.992,6.992,0,0,0,1.762-3.278c.154-1.541-1.014-2.8-1.96-3.862-1.591-1.793-4.354-3.664-2.806-6.4.185-.326.141-.269-.074-.049a6.093,6.093,0,0,0-.8,1.234c-1.258,2.226-.477,4.028,1.3,5.666.051.046.1.1.148.143a33.791,33.791,0,0,0-4.289-1.234,3.661,3.661,0,0,0-2.692.149,5.273,5.273,0,0,0-1.547,2,2.875,2.875,0,0,0,.515,3.43C-186.59,64.247-184.542,63.466-183.2,62.049Z"
                    transform="translate(200.854 -23.797)"
                  />
                </g>
              </g>
            </svg>
          </div>

          {/* Typography in BigVesta Font */}
          <div className="space-y-2">
            <h2 className="text-3xl xl:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              <span>مكتب </span>
              <span className="text-[#207281]">كفاءة </span>
              <span>للإستقدام</span>
            </h2>
            <p className="text-xs xl:text-sm font-bold tracking-[0.24em] text-[#207281] uppercase font-mono">
              KAFAA RECRUITMENT OFFICE
            </p>
          </div>
        </div>
      </div>

      {/* ================= 2. LEFT HALF: كارد الدخول الموحد ================= */}
      <div className="min-h-screen flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-16 bg-slate-50 dark:bg-slate-950 relative">
        {/* Subtle decorative glow for the card container */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#207281]/5 rounded-full blur-3xl pointer-events-none" />

        {/* The Login Card */}
        <div className="w-full max-w-[430px] bg-white dark:bg-slate-900 rounded-3xl p-7 sm:p-9 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/80 dark:border-slate-800 relative z-10">
          {/* Top Bar: Language Toggle Switcher */}
          <div className="flex items-center justify-end mb-2">
            <button
              type="button"
              onClick={() => setLocale(isAr ? "en" : "ar")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition cursor-pointer"
              title={isAr ? "Switch to English" : "التحويل للغة العربية"}
            >
              <Globe className="w-3.5 h-3.5 text-[#207281]" />
              <span>{isAr ? "English" : "العربية"}</span>
            </button>
          </div>

          {/* Card Top: Logo & Title */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#f0f8f9] to-[#e4f3f5] border border-[#207281]/25 p-3 shadow-2xs mb-3 group hover:scale-105 transition-transform">
              <Image
                src="/logo-emblem.svg"
                alt="Logo"
                width={52}
                height={52}
                className="w-full h-full object-contain filter drop-shadow-2xs"
                priority
              />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isAr ? "كفاءة للإستقدام" : "Kafaa Recruitment"}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {isAr
                ? "تسجيل الدخول إلى لوحة الإدارة والعمليات"
                : "Sign in to Admin & Operations Dashboard"}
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
                {isAr ? "البريد الإلكتروني" : "Email Address"} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="username"
                  placeholder="user@kafaa-recruitment.com"
                  className="w-full ps-10 pe-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-[#207281]/15 transition-all text-start"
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
                  {isAr ? "كلمة المرور" : "Password"} <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowHelp((prev) => !prev)}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? "نسيت كلمة المرور؟" : "Forgot Password?"}</span>
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  className="w-full ps-10 pe-11 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-[#207281] focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-[#207281]/15 transition-all text-start"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 end-0 pe-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  title={showPassword ? (isAr ? "إخفاء كلمة المرور" : "Hide password") : (isAr ? "عرض كلمة المرور" : "Show password")}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Forgot password recovery popover */}
            {showHelp && (
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs space-y-2.5 animate-in fade-in">
                <p className="font-bold">{isAr ? "استعادة كلمة المرور:" : "Password Recovery:"}</p>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="user@kafaa-recruitment.com"
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    disabled={resetPending}
                    onClick={handleRequestReset}
                    className="px-3 py-2 rounded-xl bg-[#207281] hover:bg-[#185864] text-white font-bold text-xs shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {resetPending ? "..." : isAr ? "إرسال" : "Send"}
                  </button>
                </div>
                {resetNotice && (
                  <p className={`text-[11px] font-bold ${resetNotice.type === "error" ? "text-rose-600" : "text-emerald-700"}`}>
                    {resetNotice.text}
                  </p>
                )}
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span>
                    {isAr
                      ? "أو أدخل رمز الاستعادة الصادر من الإدارة:"
                      : "Or use an admin-issued reset link:"}
                  </span>
                  <Link href="/admin/reset-password" className="font-bold text-[#207281] hover:underline">
                    {isAr ? "لدي رمز استعادة" : "I have a token"}
                  </Link>
                </div>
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
                <span>{isAr ? "تذكر تسجيل دخولي على هذا الجهاز" : "Remember me on this device"}</span>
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
                  <span>{isAr ? "جاري التحقق والدخول..." : "Authenticating..."}</span>
                </>
              ) : (
                <>
                  <span>{isAr ? "تسجيل الدخول" : "Sign In"}</span>
                  <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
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
              <span>{isAr ? "الموقع العام" : "Public Website"}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <span className="text-[11px] text-slate-400 font-mono">
              © {new Date().getFullYear()} {isAr ? "كفاءة للإستقدام" : "Kafaa"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
