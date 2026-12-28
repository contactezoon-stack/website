"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslation } from "@/i18n/context";

// Open dialogs, the last one on top: only it answers the keyboard.
const open: symbol[] = [];
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

/** A small window over the page: Escape, the shaded area and the cross close it, and Tab stays inside. */
export function SiteDialog({ title, description, onClose, children, wide }: { title: string; description?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { locale, direction } = useTranslation();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const me = Symbol();
    open.push(me);
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // The page behind stays still; when that hides its scrollbar, its width is kept so nothing jumps.
    const page = document.documentElement;
    const { overflow, paddingRight } = page.style;
    const width = page.clientWidth;
    page.style.overflow = "hidden";
    if (page.clientWidth > width) page.style.paddingRight = `${page.clientWidth - width}px`;
    box.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (open.at(-1) !== me || (e.key !== "Escape" && e.key !== "Tab")) return;
      // The site's other windows listen too, and this one may be over them.
      e.stopImmediatePropagation();
      if (e.key === "Escape") return close.current();
      const items = [...(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((el) => el.offsetParent !== null);
      const now = document.activeElement;
      const edge = e.shiftKey ? items[0] : items.at(-1);
      if (!items.length || now === edge || now === box.current || !box.current?.contains(now)) {
        e.preventDefault();
        (e.shiftKey ? items.at(-1) : items[0])?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      open.splice(open.indexOf(me), 1);
      window.removeEventListener("keydown", onKey, true);
      page.style.overflow = overflow;
      page.style.paddingRight = paddingRight;
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-end justify-center bg-[#061822]/75 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        dir={direction}
        className={`flex max-h-[92dvh] w-full flex-col rounded-t-2xl border border-slate-200 bg-white text-[#0a2c3d] shadow-xl outline-none sm:rounded-2xl dark:border-[#144358] dark:text-white ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-[#144358]">
          <div>
            <h2 className="text-lg font-bold">{title}</h2>
            {description && <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label={locale === "en" ? "Close" : "إغلاق"} className="-me-2 -mt-1 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
