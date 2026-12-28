"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Check, CheckCircle2, Clock, Loader2, ShieldCheck, XCircle } from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { getTrackOrderByQueryAction } from "@/lib/actions/track";
import { extractDigits } from "@/lib/utils/digits";
import type { SanedTracking, TrackSearchResult } from "@/types/track";

/** Asks for the last four digits of the customer's mobile before anything about the order is shown. */
export function SanedPhoneForm({ number, onFound }: { number: string; onFound: (result: TrackSearchResult) => void }) {
  const { locale } = useTranslation();
  const isAr = locale !== "en";
  const [digits, setDigits] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await getTrackOrderByQueryAction(number, digits);
      if (res.success) return onFound(res);
      setError(
        res.error === "rate_limited"
          ? isAr ? "محاولات كثيرة. يرجى المحاولة لاحقاً أو التواصل معنا." : "Too many tries. Please try later or contact us."
          : res.error === "server_error"
            ? isAr ? "تعذر الاستعلام الآن. يرجى المحاولة بعد قليل." : "Could not check right now. Please try again shortly."
            : isAr ? "لم نجد طلباً بهذا الرقم مع هذا الجوال. تأكد منهما أو تواصل معنا." : "No order matches this number and mobile. Check both or contact us.",
      );
    });
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-lg mx-auto space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#f0f8f9] text-[#207281] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#0a2c3d]">{isAr ? "تأكيد صاحب الطلب" : "Confirm it is your order"}</h3>
          <label htmlFor="saned-phone" className="block text-sm text-slate-600 mt-1 leading-relaxed">
            {isAr ? "اكتب آخر 4 أرقام من الجوال المسجل في الطلب" : "Enter the last 4 digits of the mobile on the order"}{" "}
            <span dir="ltr" className="font-mono font-bold text-[#207281]">{number}</span>
          </label>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex gap-2">
        <input
          id="saned-phone"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required
          dir="ltr"
          value={digits}
          onChange={(e) => setDigits(extractDigits(e.target.value).slice(-4))}
          placeholder="1234"
          className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-center text-base font-mono font-bold tracking-widest text-slate-800 focus:outline-hidden focus:border-[#207281]"
        />
        <button
          type="submit"
          disabled={pending || digits.length !== 4}
          className="px-6 py-3 rounded-xl bg-[#207281] hover:bg-[#185864] text-white text-sm font-bold transition-colors flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {pending && <Loader2 className="w-4 h-4 animate-spin" />}
          {isAr ? "عرض الحالة" : "Show status"}
        </button>
      </div>
    </form>
  );
}

const STEP_EN: Record<string, string> = {
  contract: "Musaned contract",
  worker: "Worker selection",
  approvals: "Approvals in her country",
  authorization: "Authorization",
  visa: "Visa issuance",
  ticket: "Flight booking",
  arrival: "Worker arrival",
};
const LABEL_EN = { waiting: "Your request is with the office", in_progress: "In progress", done: "Completed", cancelled: "Cancelled" };

export function SanedProgressCard({ order }: { order: SanedTracking }) {
  const { locale } = useTranslation();
  const isAr = locale !== "en";
  const Icon = order.status === "done" ? CheckCircle2 : order.status === "cancelled" ? XCircle : Clock;
  const current = order.steps.find((s) => s.state === "current");
  const label = isAr ? order.label : (current && STEP_EN[current.key]) || LABEL_EN[order.status];
  const date = order.arrivalDate ?? order.expectedArrival;

  return (
    <div role="status" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${order.status === "cancelled" ? "bg-slate-100 text-slate-500" : "bg-[#f0f8f9] text-[#207281]"}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <p dir="ltr" className="text-sm font-mono text-[#207281] text-start rtl:text-right">{order.number}</p>
          <h3 className="text-base font-bold text-[#0a2c3d] leading-snug">{label}</h3>
        </div>
      </div>

      {date && (
        <p className="mt-4 text-sm text-slate-600">
          {order.arrivalDate ? (isAr ? "وصلت بتاريخ" : "Arrived on") : isAr ? "الوصول المتوقع" : "Expected arrival"}{" "}
          <span dir="ltr" className="font-mono font-bold text-slate-800">{date}</span>
        </p>
      )}

      {order.steps.length > 0 && (
        <ol className="mt-6 space-y-3">
          {order.steps.map((step, i) => (
            <li key={step.key} aria-current={step.state === "current" ? "step" : undefined} className="flex items-center gap-3 text-sm">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  step.state === "done"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : step.state === "current"
                      ? "bg-[#207281] text-white"
                      : "bg-slate-50 text-slate-500 border border-slate-200"
                }`}
              >
                {step.state === "done" ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </span>
              <span className={step.state === "current" ? "font-bold text-[#0a2c3d]" : step.state === "done" ? "text-slate-700" : "text-slate-500"}>
                {isAr ? step.label : (STEP_EN[step.key] ?? step.label)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
