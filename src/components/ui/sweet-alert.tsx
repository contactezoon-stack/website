"use client";

import React, { useState, useEffect, useRef } from "react";
import { useFocusTrap } from "@/lib/hooks/use-focus-trap";
import { 
  AlertTriangle, 
  Trash2, 
  CheckCircle2, 
  Info, 
  HelpCircle, 
  X,
  ShieldAlert
} from "lucide-react";

export type SweetAlertIcon = "warning" | "danger" | "success" | "info" | "question";
export type SweetAlertVariant = "danger" | "teal" | "emerald" | "amber" | "default";

export interface SweetAlertOptions {
  title: string;
  text?: string;
  icon?: SweetAlertIcon;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: SweetAlertVariant;
  showCancelButton?: boolean;
}

interface ActiveAlert extends SweetAlertOptions {
  id: string;
  resolve: (value: boolean) => void;
}

// Global Event Bus for Alert triggers
type AlertListener = (alert: ActiveAlert | null) => void;
const listeners = new Set<AlertListener>();

function emitAlert(alert: ActiveAlert | null) {
  listeners.forEach((listener) => listener(alert));
}

/**
 * دالة طلب التأكيد الاحترافية (بديل SweetAlert confirm)
 * قابلة للاستدعاء من أي مكان كـ Promise
 * مثال:
 * const ok = await confirmAlert({
 *   title: "حذف السيرة الذاتية",
 *   text: "هل أنت متأكد من الحذف؟",
 *   icon: "danger",
 *   confirmText: "نعم، حذف",
 *   cancelText: "إلغاء"
 * });
 */
export function confirmAlert(options: SweetAlertOptions): Promise<boolean> {
  const isEn = typeof document !== "undefined" && document.documentElement.lang === "en";
  return new Promise<boolean>((resolve) => {
    const alert: ActiveAlert = {
      ...options,
      id: Math.random().toString(36).substring(7),
      showCancelButton: options.showCancelButton ?? true,
      confirmText: options.confirmText || (isEn ? "Confirm" : "تأكيد"),
      cancelText: options.cancelText || (isEn ? "Cancel" : "إلغاء"),
      icon: options.icon || "warning",
      confirmVariant: options.confirmVariant || (options.icon === "danger" ? "danger" : "teal"),
      resolve: (val: boolean) => {
        emitAlert(null);
        resolve(val);
      },
    };
    emitAlert(alert);
  });
}

/**
 * دالة التنبيه والإشعار (بديل SweetAlert alert)
 */
export function showAlert(options: Omit<SweetAlertOptions, "showCancelButton">): Promise<void> {
  const isEn = typeof document !== "undefined" && document.documentElement.lang === "en";
  return new Promise<void>((resolve) => {
    confirmAlert({
      ...options,
      showCancelButton: false,
      confirmText: options.confirmText || (isEn ? "OK" : "حسناً"),
    }).then(() => resolve());
  });
}

/**
 * الحاوية المركزية لـ SweetAlert (يتم وضعها مرة واحدة في Layout)
 */
export function SweetAlertContainer() {
  const [activeAlert, setActiveAlert] = useState<ActiveAlert | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const listener: AlertListener = (alert) => {
      setActiveAlert(alert);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useFocusTrap({
    isOpen: Boolean(activeAlert),
    containerRef: dialogRef,
    onClose: () => activeAlert?.resolve(false),
    lockScroll: true,
  });

  if (!activeAlert) return null;

  const {
    title,
    text,
    icon = "warning",
    confirmText = "تأكيد",
    cancelText = "إلغاء",
    confirmVariant = "teal",
    showCancelButton = true,
    resolve,
  } = activeAlert;

  // Icon Configuration
  const renderIcon = () => {
    switch (icon) {
      case "danger":
        return (
          <div className="w-16 h-16 rounded-3xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-inner mb-4 ring-8 ring-rose-50/60 animate-bounce">
            <Trash2 className="w-8 h-8" />
          </div>
        );
      case "warning":
        return (
          <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-inner mb-4 ring-8 ring-amber-50/60">
            <AlertTriangle className="w-8 h-8" />
          </div>
        );
      case "success":
        return (
          <div className="w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-inner mb-4 ring-8 ring-emerald-50/60">
            <CheckCircle2 className="w-8 h-8" />
          </div>
        );
      case "question":
        return (
          <div className="w-16 h-16 rounded-3xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#207281] shadow-inner mb-4 ring-8 ring-teal-50/60">
            <HelpCircle className="w-8 h-8" />
          </div>
        );
      case "info":
      default:
        return (
          <div className="w-16 h-16 rounded-3xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-inner mb-4 ring-8 ring-blue-50/60">
            <Info className="w-8 h-8" />
          </div>
        );
    }
  };

  // Button Variant Styles
  const getConfirmButtonClass = () => {
    switch (confirmVariant) {
      case "danger":
        return "bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20";
      case "emerald":
        return "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20";
      case "amber":
        return "bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20";
      case "teal":
      default:
        return "bg-[#207281] hover:bg-[#185864] text-white shadow-md shadow-[#207281]/25";
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={() => resolve(false)}
      />

      {/* Modal Dialog Card */}
      <div 
        ref={dialogRef}
        tabIndex={-1}
        role="dialog" 
        aria-modal="true"
        className="relative z-10 w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200/90 text-center animate-in zoom-in-95 fade-in duration-200 focus:outline-none"
      >
        {/* Close X Button */}
        <button
          type="button"
          onClick={() => resolve(false)}
          className="absolute top-4 start-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 hover:text-slate-800 p-2 rounded-full hover:bg-slate-100 transition cursor-pointer"
          aria-label="إغلاق"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Animated Icon */}
        <div className="flex justify-center">
          {renderIcon()}
        </div>

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
          {title}
        </h3>

        {/* Description Text */}
        {text && (
          <p className="mt-2 text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-sm mx-auto">
            {text}
          </p>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {showCancelButton && (
            <button
              type="button"
              onClick={() => resolve(false)}
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition active:scale-95 cursor-pointer"
            >
              {cancelText}
            </button>
          )}

          <button
            type="button"
            data-autofocus="true"
            onClick={() => resolve(true)}
            className={`flex-1 min-h-[44px] py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition active:scale-95 cursor-pointer ${getConfirmButtonClass()}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
