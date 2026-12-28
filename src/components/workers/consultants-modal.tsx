"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Headphones, Phone, Sparkles, Clock, ShieldCheck } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import Image from "next/image";
import { WorkerCV } from "@/types/worker";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { REPS, type CustomerRep } from "@/data/customer-reps";
import { getPublicSupportStaffAction } from "@/lib/actions/users-admin";
import { CustomerCareIcon } from "@/components/home-customer-service";

interface ConsultantsModalProps {
  worker: WorkerCV;
  isOpen: boolean;
  onClose: () => void;
}

export function ConsultantsModal({
  worker,
  isOpen,
  onClose,
}: ConsultantsModalProps) {
  const { locale, direction } = useTranslation();
  const { contactPhone } = useSystemSettings();
  const isAr = locale === "ar";
  const [repsList, setRepsList] = React.useState<CustomerRep[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    getPublicSupportStaffAction()
      .then((data) => {
        setRepsList(data || []);
      })
      .catch(() => {
        setRepsList([]);
      });
  }, [isOpen]);

  // Lock scroll on open without horizontal layout jump
  useEffect(() => {
    if (!isOpen) return;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-[#061822]/85 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div
        data-staff-direct
        className="bg-white rounded-3xl max-w-4xl w-full my-auto max-h-[92vh] overflow-y-auto shadow-2xl shadow-[#0a2c3d]/25 border border-slate-100 relative animate-in fade-in zoom-in-95 duration-150 scrollbar-thin flex flex-col transform-gpu will-change-transform"
        dir={direction}
      >
        {/* Brand Accent Strip */}
        <div className="h-2 w-full bg-gradient-to-r from-[#207281] via-[#288596] to-[#0a2c3d] shrink-0 rounded-t-3xl" />

        <div className="p-5 sm:p-7 flex-1 flex flex-col">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#207281] text-xs font-black border border-[#207281]/25 shadow-2xs">
                <Headphones className="w-3.5 h-3.5 text-[#207281]" />
                <span>
                  {isAr
                    ? "استشارات وخدمة عملاء فورية"
                    : "Direct Customer Advisors"}
                </span>
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{isAr ? "متاحون للرد السريع" : "Online & Available"}</span>
              </div>
            </div>

            {/* Circular Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center text-sm font-bold transition-all cursor-pointer hover:rotate-90 shadow-2xs shrink-0"
              title={isAr ? "إغلاق" : "Close"}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Title & Subtitle */}
          <div className="mb-4">
            <h3 className="text-xl sm:text-2xl font-black text-[#0a2c3d] tracking-tight">
              {isAr
                ? "تحدث مع مستشاري كفاءة حول هذه السيرة"
                : "Consult with Kafaa Advisors"}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isAr
                ? "اختر المستشار المفضل للتواصل المباشر عبر واتساب أو الاتصال الهاتفي السريع"
                : "Choose your preferred advisor for instant WhatsApp chat or direct call"}
            </p>

            {/* Selected Worker Context Ribbon */}
            <div className="mt-3 p-3 rounded-2xl bg-gradient-to-r from-[#0a2c3d] via-[#103d4c] to-[#1a5b68] text-white flex items-center justify-between gap-3 shadow-sm border border-[#207281]/40">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden ring-2 ring-teal-400/50 bg-slate-800 shrink-0">
                  <Image
                    src={worker.personalPhotoUrl}
                    alt={worker.fullNameAr || worker.fullNameEn}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-teal-400/20 text-teal-300 border border-teal-400/30">
                      [{worker.referenceCode}]
                    </span>
                    <span className="font-bold text-xs truncate">
                      {worker.fullNameAr || worker.fullNameEn}
                    </span>
                  </div>
                  <div className="text-[11px] text-white/80 mt-0.5 truncate">
                    {worker.nationalityAr} • {worker.professionAr}
                    {worker.monthlySalary > 0 && (
                      <>
                        {" "}•{" "}
                        <span className="font-mono font-bold text-teal-300">
                          {worker.monthlySalary} ر.س / شهرياً
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-end shrink-0 hidden sm:block ps-3 border-s border-white/15">
                <div className="text-[10px] text-white/70">
                  {isAr ? "تكلفة الاستقدام" : "Price"}
                </div>
                <div className="text-sm font-black text-teal-300 font-mono">
                  {worker.recruitmentPrice ? `${worker.recruitmentPrice.toLocaleString()} ر.س` : isAr ? "تواصل معنا" : "Contact us"}
                </div>
              </div>
            </div>
          </div>

          {/* Advisors Grid: dynamic cards */}
          <div
            className={`grid ${
              repsList.length === 1
                ? "grid-cols-1 max-w-sm mx-auto"
                : repsList.length === 2
                ? "grid-cols-1 sm:grid-cols-2 max-w-xl mx-auto"
                : repsList.length === 3
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-3xl mx-auto"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            } gap-4 my-2 w-full`}
          >
            {repsList.map((rep: CustomerRep) => {
              const transliteratedRepName = (name: string, nameEn?: string) => {
                if (isAr) return name;
                if (nameEn && !/[\u0600-\u06FF]/.test(nameEn)) return nameEn;
                const knownNames: Record<string, string> = {
                  "أحمد علي": "Ahmed Ali",
                  "أ. محمد": "Mr. Mohammed",
                  "أ. علا": "Ms. Ola",
                  "أ. خديجة": "Ms. Khadijah",
                  "أ. خالد": "Mr. Khaled",
                  "أ. عويض": "Mr. Owaid",
                  "أ. عبدالله": "Mr. Abdullah",
                  "محمد": "Mohammed",
                  "علي": "Ali",
                  "خالد": "Khaled",
                  "سارة": "Sarah",
                };
                return knownNames[name.trim()] || (nameEn || name);
              };

              const displayName = transliteratedRepName(rep.name, rep.nameEn);
              const workerName = isAr
                ? worker.fullNameAr || worker.fullNameEn
                : worker.fullNameEn || worker.fullNameAr;
              const waMessage = isAr
                ? `السلام عليكم ${displayName}، أود الاستفسار بخصوص العاملة (${workerName}) بالكود [${worker.referenceCode}] من جنسية (${worker.nationalityAr}). هل السيرة متاحة حالياً لتجهيز عقد مساند؟`
                : `Hello ${displayName}, I would like to inquire about worker (${workerName}) with code [${worker.referenceCode}] from (${worker.nationalityEn}). Is this CV currently available on Musaned?`;
              const waUrl = `https://api.whatsapp.com/send?phone=${rep.whatsapp}&text=${encodeURIComponent(waMessage)}`;

              const roleTitle = !isAr
                ? !rep.role ||
                  rep.role === "خدمة العملاء والمبيعات" ||
                  rep.role === "خدمة العملاء" ||
                  /[\u0600-\u06FF]/.test(rep.role)
                  ? "Customer Care & Sales"
                  : rep.role
                : rep.role || "خدمة العملاء والمبيعات";

              return (
                <div
                  key={rep.id}
                  className="bg-white rounded-2xl p-5 flex flex-col items-center text-center border border-slate-200/90 hover:border-[#207281]/40 shadow-xs hover:shadow-lg transition-all duration-200 group"
                >
                  {/* Status Badge */}
                  <div className="mb-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>{isAr ? "متاح للرد السريع" : "Online"}</span>
                  </div>

                  {/* Customer Care Emblem Avatar */}
                  <div className="mb-3">
                    <CustomerCareIcon className="w-18 h-18" />
                  </div>

                  {/* Name */}
                  <h4 className="text-lg font-black text-[#0a2c3d] tracking-tight group-hover:text-[#207281] transition-colors">
                    {displayName}
                  </h4>

                  {/* Role Title */}
                  <span className="text-[11px] font-bold text-[#207281] bg-[#f0f8f9] px-2.5 py-0.5 rounded-full border border-[#207281]/15 mt-1 mb-2">
                    {roleTitle}
                  </span>

                  {/* Direct Phone Number */}
                  <div
                    className="font-mono text-xs text-slate-500 font-bold tracking-wider mb-4"
                    dir="ltr"
                  >
                    {rep.displayPhone}
                  </div>

                  {/* Action Buttons: Call & WhatsApp */}
                  <div className="flex items-center justify-center gap-3 mt-auto pt-3 border-t border-slate-100 w-full">
                    {/* Call Button */}
                    <a
                      href={`tel:${rep.phone}`}
                      className="w-10 h-10 rounded-full bg-[#0a2c3d] hover:bg-[#124254] text-white flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-105 active:scale-95"
                      title={isAr ? `اتصال هاتفي بـ ${displayName}` : `Call ${displayName}`}
                    >
                      <Phone className="w-4 h-4" />
                    </a>

                    {/* WhatsApp Button */}
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center transition-all duration-200 shadow-sm hover:shadow-emerald-500/30 hover:scale-105 active:scale-95"
                      title={isAr ? `محادثة واتساب مع ${displayName}` : `WhatsApp ${displayName}`}
                    >
                      <WhatsAppIcon className="w-5 h-5 fill-white" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Assistance Banner */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#207281]" />
              <span>
                {isAr
                  ? "أوقات الدوام: السبت إلى الخميس (9:00 ص - 10:00 م)"
                  : "Hours: Sat - Thu (9:00 AM - 10:00 PM)"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {isAr
                  ? `هاتف المكتب الموحد: ${contactPhone}`
                  : `Office Tel: ${contactPhone}`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
