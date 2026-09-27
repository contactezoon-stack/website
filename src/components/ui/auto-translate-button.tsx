"use client";

import React, { useState } from "react";
import { Sparkles, Loader2, ArrowLeftRight } from "lucide-react";

interface AutoTranslateButtonProps {
  sourceText: string;
  from?: "ar" | "en" | "auto";
  to: "ar" | "en";
  onTranslated: (translatedText: string) => void;
  className?: string;
  label?: string;
}

export function AutoTranslateButton({
  sourceText,
  from = "auto",
  to,
  onTranslated,
  className = "",
  label,
}: AutoTranslateButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText || !sourceText.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceText.trim(),
          from,
          to,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.translatedText) {
          onTranslated(data.translatedText);
        }
      }
    } catch (err) {
      console.error("Auto-translate error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleTranslate}
      disabled={loading || !sourceText || !sourceText.trim()}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        to === "en"
          ? "bg-[#207281]/10 text-[#207281] hover:bg-[#207281]/20 border border-[#207281]/20"
          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
      } ${className}`}
      title={to === "en" ? "ترجمة تلقائية للإنجليزية" : "تعريب تلقائي للعربية"}
    >
      {loading ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : (
        <Sparkles className="w-3 h-3" />
      )}
      <span>{label || (to === "en" ? "ترجم للإنجليزي" : "تعريب الاسم")}</span>
    </button>
  );
}
