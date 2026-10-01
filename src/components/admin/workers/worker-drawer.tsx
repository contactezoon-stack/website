"use client";

import React, { useState } from "react";
import { WorkerCV } from "@/types/worker";
import { WorkerStatusBadge } from "./worker-status-badge";
import { 
  X, 
  User, 
  CreditCard, 
  MapPin, 
  Calendar, 
  Baby, 
  HeartHandshake, 
  Utensils, 
  Sparkles, 
  Shirt, 
  HeartPulse, 
  Briefcase, 
  DollarSign, 
  Check, 
  ExternalLink,
  Play,
  FileText,
  Printer,
  ShieldCheck,
  Languages,
  CheckCircle2
} from "lucide-react";

interface WorkerDrawerProps {
  worker: WorkerCV | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (workerId: string, status: any) => Promise<void>;
  userRole?: string;
}

export function WorkerDrawer({
  worker,
  isOpen,
  onClose,
  onStatusChange,
  userRole = "admin"
}: WorkerDrawerProps) {
  const [activeMediaTab, setActiveMediaTab] = useState<"personal" | "standing" | "passport" | "video">("personal");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  if (!isOpen || !worker) return null;

  const handleStatusSelect = async (newStatus: any) => {
    if (!onStatusChange) return;
    try {
      setIsUpdatingStatus(true);
      await onStatusChange(worker.id, newStatus);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handlePrintCv = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 start-0 max-w-full flex pl-0 md:pl-10">
        <div className="w-screen max-w-2xl bg-white border-e border-slate-200 text-slate-800 shadow-2xl flex flex-col">
          
          {/* Drawer Header */}
          <div className="p-6 border-b border-slate-200 bg-white sticky top-0 z-20 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img 
                  src={worker.personalPhotoUrl || "/placeholder-avatar.png"} 
                  alt={worker.fullNameAr} 
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#207281]/30 border border-slate-100 shadow-md"
                />
                <img
                  src={worker.flag}
                  alt={worker.nationalityAr}
                  className="absolute -bottom-1 -end-1 w-6 h-4 rounded-sm object-cover border border-white shadow-md"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-slate-900">{worker.fullNameAr}</h2>
                  <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#207281]/10 text-[#207281] font-mono font-bold">
                    {worker.referenceCode}
                  </span>
                </div>
                <p className="text-sm text-slate-500 font-sans mt-0.5 font-medium">{worker.fullNameEn}</p>
                <div className="mt-2 flex items-center gap-2">
                  <WorkerStatusBadge status={worker.status} size="sm" />
                  <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {worker.nationalityAr} - {worker.cityOfOriginAr}
                  </span>
                </div>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              title="إغلاق النافذة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc]">
            
            {/* 1. Media Viewer (الوسائط الأربعة الأساسية) */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#207281]" />
                  ملفات ووسائط العاملة المعتمدة (Cloudflare R2)
                </h3>
                <span className="text-xs text-slate-500 font-medium">4 وسائط أساسية</span>
              </div>

              {/* Media Tabs */}
              <div className="grid grid-cols-4 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("personal")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "personal"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  صورة الوجه
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("standing")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "standing"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  صورة الوقوف
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("passport")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "passport"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  صورة الجواز
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab("video")}
                  className={`py-2 px-1 text-xs rounded-xl font-bold transition text-center border cursor-pointer ${
                    activeMediaTab === "video"
                      ? "bg-[#207281] border-[#207281] text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  فيديو المقابلة
                </button>
              </div>

              {/* Active Media Display */}
              <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center min-h-[260px]">
                {activeMediaTab === "personal" && (
                  <img
                    src={worker.personalPhotoUrl}
                    alt="صورة الوجه"
                    className="max-h-[300px] w-auto object-contain rounded-lg"
                  />
                )}
                {activeMediaTab === "standing" && (
                  <img
                    src={worker.standingPhotoUrl || worker.personalPhotoUrl}
                    alt="صورة الوقوف كاملة"
                    className="max-h-[300px] w-auto object-contain rounded-lg"
                  />
                )}
                {activeMediaTab === "passport" && (
                  worker.passportPhotoUrl ? (
                    <img
                      src={worker.passportPhotoUrl}
                      alt="صورة جواز السفر"
                      className="max-h-[300px] w-auto object-contain rounded-lg"
                    />
                  ) : (
                    <div className="text-center p-6 text-slate-400 text-xs">
                      لا تتوفر صورة لجواز السفر حالياً
                    </div>
                  )
                )}
                {activeMediaTab === "video" && (
                  worker.videoUrl ? (
                    <video
                      controls
                      className="max-h-[300px] w-full rounded-lg bg-black"
                      src={worker.videoUrl}
                    >
                      متصفحك لا يدعم تشغيل الفيديو
                    </video>
                  ) : (
                    <div className="text-center p-6 text-slate-400 text-xs">
                      لا يتوفر فيديو مقابلة مسجل لهذه السيرة
                    </div>
                  )
                )}
              </div>
            </div>

            {/* 2. Personal & Passport Details */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-[#207281]" />
                البيانات الشخصية ووثائق السفر
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">رقم الجواز</span>
                  <span className="font-mono font-bold text-slate-900 text-sm tracking-wide bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 inline-block">
                    {worker.passportNumber}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">العمر</span>
                  <span className="text-slate-900 font-bold text-sm">{worker.age} سنة</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">الديانة</span>
                  <span className="text-slate-800 font-bold">
                    {worker.religion === "muslim" ? "مسلمة ☪️" : "غير مسلمة ✝️"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">الحالة الاجتماعية</span>
                  <span className="text-slate-800 font-bold">
                    {worker.maritalStatus === "single" ? "عزباء" :
                     worker.maritalStatus === "married" ? "متزوجة" :
                     worker.maritalStatus === "divorced" ? "مطلقة" : "أرملة"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">عدد الأطفال</span>
                  <span className="text-slate-800 font-bold">{worker.numberOfKids} أطفال</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">الطول / الوزن</span>
                  <span className="text-slate-800 font-bold">
                    {worker.heightCm ? `${worker.heightCm} سم` : "-"} / {worker.weightKg ? `${worker.weightKg} كجم` : "-"}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block mb-1 font-medium">المؤهل الدراسي</span>
                  <span className="text-slate-800 font-bold">{worker.educationLevelAr}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1 font-medium">وكالة التعاقد</span>
                  <span className="text-slate-800 font-bold">{worker.agencyName || "مكتب خارجي معتمد"}</span>
                </div>
              </div>
            </div>

            {/* 3. Language Proficiencies */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Languages className="w-4 h-4 text-[#207281]" />
                إتقان اللغات
              </h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <span className="text-slate-600 font-medium">اللغة العربية</span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    {worker.arabicLevel === "fluent" ? "طلاقة ممتازة" :
                     worker.arabicLevel === "good" ? "جيد جداً" :
                     worker.arabicLevel === "basic" ? "مبادئ بسيطة" : "لا تجيد"}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <span className="text-slate-600 font-medium">اللغة الإنجليزية</span>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold border border-blue-200">
                    {worker.englishLevel === "fluent" ? "طلاقة تامة" :
                     worker.englishLevel === "good" ? "مستوى متقدم" :
                     worker.englishLevel === "basic" ? "مستوى متوسط" : "لا تجيد"}
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Musaned Skills Checklist */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#207281]" />
                المهارات والقدرات المنزلية (مطابقة لمنصة مساند)
              </h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.childCare ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <Baby className="w-4 h-4 text-emerald-600" />
                    رعاية الأطفال
                  </span>
                  {worker.skills.childCare ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.elderlyCare ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-emerald-600" />
                    رعاية كبار السن
                  </span>
                  {worker.skills.elderlyCare ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.cooking ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-emerald-600" />
                    الطبخ وإعداد الوجبات
                  </span>
                  {worker.skills.cooking ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.desireToLearnCooking ? "bg-amber-50/70 border-amber-200 text-amber-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-amber-600" />
                    الرغبة في تعلم الطبخ السعودي
                  </span>
                  {worker.skills.desireToLearnCooking ? <Check className="w-4 h-4 text-amber-600" /> : <X className="w-4 h-4" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.cleaning ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    التنظيف والترتيب المنزلي
                  </span>
                  {worker.skills.cleaning ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.washingIroning ? "bg-emerald-50/70 border-emerald-200 text-emerald-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <Shirt className="w-4 h-4 text-emerald-600" />
                    الغسيل والكي
                  </span>
                  {worker.skills.washingIroning ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.infantsCare ? "bg-blue-50/70 border-blue-200 text-blue-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <Baby className="w-4 h-4 text-blue-600" />
                    العناية بالرضع حديثي الولادة
                  </span>
                  {worker.skills.infantsCare ? <Check className="w-4 h-4 text-blue-600" /> : <X className="w-4 h-4" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${worker.skills.specialNeedsCare ? "bg-rose-50/70 border-rose-200 text-rose-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                  <span className="flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-rose-600" />
                    رعاية ذوي الاحتياجات الخاصة
                  </span>
                  {worker.skills.specialNeedsCare ? <Check className="w-4 h-4 text-rose-600" /> : <X className="w-4 h-4" />}
                </div>
              </div>
            </div>

            {/* 5. Work Experience */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#207281]" />
                سجل الخبرات العملية السابقة
              </h3>
              {worker.workExperience && worker.workExperience.length > 0 ? (
                <div className="space-y-3">
                  {worker.workExperience.map((exp, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                        <span>{exp.positionAr || exp.position}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                          {exp.durationYears} سنوات
                        </span>
                      </div>
                      <p className="text-slate-600 font-medium">{exp.countryAr || exp.country}</p>
                      {exp.notes && <p className="text-slate-500 mt-1 italic">{exp.notes}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                  لا توجد خبرات سابقة مسجلة (استقدام لأول مرة - First Timer)
                </div>
              )}
            </div>

            {/* 6. Pricing & Financials (Admin Only) */}
            {userRole === "admin" && (
              <div className="bg-emerald-50/40 border border-emerald-200 rounded-2xl p-5 shadow-2xs">
                <h3 className="text-sm font-bold text-emerald-800 mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  البيانات المالية والتسعير (خاص بالإدارة)
                </h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 bg-white rounded-xl border border-emerald-200/80 shadow-2xs">
                    <span className="text-slate-500 block mb-1 font-medium">سعر الاستقدام الشامل للضريبة</span>
                    <span className="text-lg font-black text-emerald-700">{worker.recruitmentPrice?.toLocaleString()} ر.س</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-emerald-200/80 shadow-2xs">
                    <span className="text-slate-500 block mb-1 font-medium">الراتب الشهري المقترح</span>
                    <span className="text-lg font-black text-slate-900">{worker.monthlySalary} ر.س</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Drawer Footer Actions */}
          <div className="p-5 border-t border-slate-200 bg-white sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrintCv}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition border border-slate-200 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                طباعة السيرة (PDF)
              </button>
            </div>

            {(userRole === "admin" || userRole === "employee") && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-bold">تغيير الحالة:</span>
                <select
                  disabled={isUpdatingStatus}
                  value={worker.status}
                  onChange={(e) => handleStatusSelect(e.target.value)}
                  aria-label="تغيير حالة السيرة الذاتية"
                  className="bg-slate-50 border border-slate-300 text-xs rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#207281] font-bold cursor-pointer"
                >
                  <option value="published">متاحة للعرض (Published)</option>
                  <option value="pending_admin_review">بانتظار الاعتماد (Pending Review)</option>
                  <option value="approved_ready">معتمدة وجاهزة (Approved)</option>
                  <option value="reserved">محجوزة لعميل (Reserved)</option>
                  <option value="contracted">تم إبرام العقد (Contracted)</option>
                  <option value="draft">مسودة (Draft)</option>
                  <option value="archived">أرشفة السيرة (Archived)</option>
                  <option value="rejected">رفض السيرة (Rejected)</option>
                </select>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
