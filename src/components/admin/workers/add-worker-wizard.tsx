"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AutoTranslateButton } from "@/components/ui/auto-translate-button";
import { MediaUploaderCard } from "./media-uploader-card";
import { createWorkerCvAction, CreateWorkerInput } from "@/lib/actions/workers";
import { showAlert } from "@/components/ui/sweet-alert";
import { 
  User, 
  Briefcase, 
  Sparkles, 
  Camera, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Save, 
  DollarSign, 
  Baby, 
  HeartHandshake, 
  Utensils, 
  Shirt, 
  HeartPulse, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Info,
  Building2,
  FileCheck,
  CreditCard,
  MapPin,
  Calendar,
  Languages,
  Check,
  Globe2,
  Award,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

interface AddWorkerWizardProps {
  agencies: { id: string; nameAr: string; countryCode: string }[];
  userRole?: string;
}

const NATIONALITIES = [
  { id: "philippines", nameAr: "الفلبين", nameEn: "Philippines", flagUrl: "/flags/ph.svg", code: "PH", defaultSalary: 1500, defaultPrice: 13996 },
  { id: "indonesia", nameAr: "إندونيسيا", nameEn: "Indonesia", flagUrl: "/flags/id.svg", code: "ID", defaultSalary: 1600, defaultPrice: 15500 },
  { id: "srilanka", nameAr: "سيرلانكا", nameEn: "Sri Lanka", flagUrl: "/flags/lk.svg", code: "LK", defaultSalary: 1300, defaultPrice: 12500 },
  { id: "kenya", nameAr: "كينيا", nameEn: "Kenya", flagUrl: "/flags/ke.svg", code: "KE", defaultSalary: 1100, defaultPrice: 8500 },
  { id: "uganda", nameAr: "أوغندا", nameEn: "Uganda", flagUrl: "/flags/ug.svg", code: "UG", defaultSalary: 1000, defaultPrice: 7200 },
  { id: "ethiopia", nameAr: "إثيوبيا", nameEn: "Ethiopia", flagUrl: "/flags/et.svg", code: "ET", defaultSalary: 1000, defaultPrice: 6800 },
];

export function AddWorkerWizard({ agencies, userRole = "admin" }: AddWorkerWizardProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<CreateWorkerInput>({
    agencyId: agencies[0]?.id || "",
    fullNameAr: "",
    fullNameEn: "",
    passportNumber: "",
    workerNationalId: "",
    dateOfBirth: "",
    age: 28,
    cityOfOrigin: "",
    nationality: "philippines",
    gender: "female",
    religion: "non_muslim",
    maritalStatus: "single",
    numberOfKids: 0,
    heightCm: 158,
    weightKg: 52,
    educationLevel: "ثانوية عامة ودبلوم تدريب منزلي",

    // 4 Media Assets
    personalPhotoUrl: "",
    standingPhotoUrl: "",
    passportPhotoUrl: "",
    videoUrl: "",

    // Languages
    arabicLevel: "basic",
    englishLevel: "good",

    // Skills Checklist
    skillChildCare: true,
    skillElderlyCare: false,
    skillCooking: true,
    skillDesireToLearnCooking: true,
    skillCleaning: true,
    skillWashingIroning: true,
    skillInfantsCare: false,
    skillSpecialNeedsCare: false,

    // Work Experience
    workExperience: [],

    // Admin / Pricing
    profession: "عاملة منزلية ورعاية أطفال",
    recruitmentPrice: 13996,
    monthlySalary: 1500,
    status: userRole === "admin" ? "published" : "pending_admin_review",
    adminNotes: "",
  });

  // Step 2: Experience entries
  const [hasGccExp, setHasGccExp] = useState<boolean>(false);
  const [experiences, setExperiences] = useState<Array<{
    country: string;
    position: string;
    durationYears: number;
    notes?: string;
  }>>([]);

  const addExperienceItem = () => {
    setExperiences((prev) => [
      ...prev,
      { country: "المملكة العربية السعودية", position: "عاملة منزلية", durationYears: 2, notes: "" },
    ]);
  };

  const removeExperienceItem = (index: number) => {
    setExperiences((prev) => prev.filter((_, i) => i !== index));
  };

  const updateExperienceItem = (index: number, field: string, val: any) => {
    setExperiences((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const handleSelectNationality = (nat: typeof NATIONALITIES[0]) => {
    setFormData((prev) => ({
      ...prev,
      nationality: nat.id,
      monthlySalary: nat.defaultSalary,
      recruitmentPrice: nat.defaultPrice,
    }));
  };

  // Step Validation
  const validateStep = (step: number): boolean => {
    setErrorMessage(null);
    if (step === 1) {
      if (!formData.fullNameEn.trim()) {
        setErrorMessage("يرجى إدخال اسم العاملة باللغة الإنجليزية أو استخدام زر الترجمة الفورية.");
        return false;
      }
      if (!formData.passportNumber.trim()) {
        setErrorMessage("يرجى إدخال رقم جواز السفر.");
        return false;
      }
      if (formData.age < 21 || formData.age > 55) {
        setErrorMessage("عمر العاملة يجب أن يكون بين 21 و 55 سنة وفقاً لاشتراطات وزارة الموارد البشرية.");
        return false;
      }
    }

    if (step === 4) {
      if (!formData.personalPhotoUrl) {
        setErrorMessage("يرجى رفع صورة الوجه الشخصية للعاملة (الملف رقم 1).");
        return false;
      }
      if (!formData.standingPhotoUrl) {
        setErrorMessage("يرجى رفع صورة الوقوف الكاملة للعاملة (الملف رقم 2).");
        return false;
      }
      if (!formData.passportPhotoUrl) {
        setErrorMessage("يرجى رفع صورة واضحة لجواز السفر (الملف رقم 3).");
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(4)) return;

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const payload: CreateWorkerInput = {
        ...formData,
        workExperience: hasGccExp ? experiences : [],
      };

      const result = await createWorkerCvAction(payload);

      if (result.success) {
        await showAlert({
          title: "تم تسجيل السيرة الذاتية بنجاح! ✨",
          text: `تم حفظ سيرة العاملة "${formData.fullNameAr || formData.fullNameEn}" بنجاح في قاعدة البيانات. الرمز المرجعي: [${result.referenceCode}].`,
          icon: "success",
          confirmText: "الانتقال لقائمة السير الذاتية",
          confirmVariant: "emerald",
        });
        router.push("/admin/workers");
        router.refresh();
      } else {
        setErrorMessage(result.error || "حدث خطأ أثناء حفظ السيرة الذاتية");
        await showAlert({
          title: "تعذر حفظ السيرة",
          text: result.error || "يرجى مراجعة البيانات والمحاولة مجدداً.",
          icon: "warning",
          confirmText: "حسناً، مراجعة البيانات",
          confirmVariant: "amber",
        });
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "فشل الاتصال بالخادم");
      await showAlert({
        title: "خطأ في الاتصال",
        text: err?.message || "تعذر الاتصال بالخادم، يرجى التحقق من الشبكة.",
        icon: "danger",
        confirmVariant: "danger",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentNat = NATIONALITIES.find((n) => n.id === formData.nationality) || NATIONALITIES[0];
  const progressPercent = currentStep * 20;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* 1. Prestigious Top Banner */}
      <div className="bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl shadow-[#0a2c3d]/10">
        <div className="absolute top-0 end-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-mono font-bold border border-white/10">
                منصة مساند | ترخيص 4027836
              </span>
              <span className="text-xs text-slate-300 font-medium">خطوة {currentStep} من 5</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              معالج تسجيل سيرة ذاتية جديدة
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium max-w-xl">
              إدخال بيانات الكوادر والعمالة المنزلية وفق معايير وزارة الموارد البشرية مع الترجمة الفورية والرفع السحابي المباشر.
            </p>
          </div>

          <Link
            href="/admin/workers"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/20 self-start backdrop-blur-md cursor-pointer"
          >
            ← إلغاء والعودة للقائمة
          </Link>
        </div>

        {/* Progress Bar Line */}
        <div className="mt-6 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-200 mb-1.5 font-bold">
            <span>نسبة إنجاز البيانات</span>
            <span className="font-mono text-emerald-300">{progressPercent}% مكتمل</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-400 to-teal-300 h-full transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Interactive Step Navigator */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div className="grid grid-cols-5 gap-2 text-center text-xs">
          
          {/* Step 1 */}
          <button
            type="button"
            onClick={() => currentStep > 1 && setCurrentStep(1)}
            className={`p-3 rounded-xl border transition cursor-pointer text-start flex items-center gap-3 ${
              currentStep === 1
                ? "bg-[#207281] border-[#207281] text-white font-black shadow-md ring-2 ring-[#207281]/20"
                : currentStep > 1
                ? "bg-emerald-50/70 border-emerald-300 text-emerald-800 font-bold"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              currentStep === 1 ? "bg-white/20 text-white" : currentStep > 1 ? "bg-emerald-200/70 text-emerald-900" : "bg-slate-200 text-slate-500"
            }`}>
              {currentStep > 1 ? <Check className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className="hidden md:block">
              <span className="text-[10px] opacity-75 block">الخطوة 1</span>
              <span className="font-bold text-xs truncate">البيانات الشخصية</span>
            </div>
          </button>

          {/* Step 2 */}
          <button
            type="button"
            onClick={() => currentStep > 2 && setCurrentStep(2)}
            className={`p-3 rounded-xl border transition cursor-pointer text-start flex items-center gap-3 ${
              currentStep === 2
                ? "bg-[#207281] border-[#207281] text-white font-black shadow-md ring-2 ring-[#207281]/20"
                : currentStep > 2
                ? "bg-emerald-50/70 border-emerald-300 text-emerald-800 font-bold"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              currentStep === 2 ? "bg-white/20 text-white" : currentStep > 2 ? "bg-emerald-200/70 text-emerald-900" : "bg-slate-200 text-slate-500"
            }`}>
              {currentStep > 2 ? <Check className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
            </div>
            <div className="hidden md:block">
              <span className="text-[10px] opacity-75 block">الخطوة 2</span>
              <span className="font-bold text-xs truncate">الخبرات السابقة</span>
            </div>
          </button>

          {/* Step 3 */}
          <button
            type="button"
            onClick={() => currentStep > 3 && setCurrentStep(3)}
            className={`p-3 rounded-xl border transition cursor-pointer text-start flex items-center gap-3 ${
              currentStep === 3
                ? "bg-[#207281] border-[#207281] text-white font-black shadow-md ring-2 ring-[#207281]/20"
                : currentStep > 3
                ? "bg-emerald-50/70 border-emerald-300 text-emerald-800 font-bold"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              currentStep === 3 ? "bg-white/20 text-white" : currentStep > 3 ? "bg-emerald-200/70 text-emerald-900" : "bg-slate-200 text-slate-500"
            }`}>
              {currentStep > 3 ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>
            <div className="hidden md:block">
              <span className="text-[10px] opacity-75 block">الخطوة 3</span>
              <span className="font-bold text-xs truncate">مهارات مساند</span>
            </div>
          </button>

          {/* Step 4 */}
          <button
            type="button"
            onClick={() => currentStep > 4 && setCurrentStep(4)}
            className={`p-3 rounded-xl border transition cursor-pointer text-start flex items-center gap-3 ${
              currentStep === 4
                ? "bg-[#207281] border-[#207281] text-white font-black shadow-md ring-2 ring-[#207281]/20"
                : currentStep > 4
                ? "bg-emerald-50/70 border-emerald-300 text-emerald-800 font-bold"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              currentStep === 4 ? "bg-white/20 text-white" : currentStep > 4 ? "bg-emerald-200/70 text-emerald-900" : "bg-slate-200 text-slate-500"
            }`}>
              {currentStep > 4 ? <Check className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
            </div>
            <div className="hidden md:block">
              <span className="text-[10px] opacity-75 block">الخطوة 4</span>
              <span className="font-bold text-xs truncate">الوسائط الأربعة</span>
            </div>
          </button>

          {/* Step 5 */}
          <button
            type="button"
            className={`p-3 rounded-xl border transition text-start flex items-center gap-3 ${
              currentStep === 5
                ? "bg-[#207281] border-[#207281] text-white font-black shadow-md ring-2 ring-[#207281]/20"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              currentStep === 5 ? "bg-white/20 text-white" : "bg-slate-200 text-slate-500"
            }`}>
              <FileCheck className="w-4 h-4" />
            </div>
            <div className="hidden md:block">
              <span className="text-[10px] opacity-75 block">الخطوة 5</span>
              <span className="font-bold text-xs truncate">المراجعة والاعتماد</span>
            </div>
          </button>

        </div>
      </div>

      {/* Error Alert Box */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3 font-bold shadow-xs animate-shake">
          <Info className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 3. Main Form Section Card */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-9 shadow-xs space-y-7">
        
        {/* ======================================================== */}
        {/* STEP 1: Personal Info & AI Instant Auto-Translation */}
        {/* ======================================================== */}
        {currentStep === 1 && (
          <div className="space-y-6">
            
            {/* Nationality Country Selector (Visual Grid) */}
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-[#207281]" />
                <span>دولة وجنسية الاستقدام</span>
                <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {NATIONALITIES.map((nat) => {
                  const isSelected = formData.nationality === nat.id;
                  return (
                    <div
                      key={nat.id}
                      onClick={() => handleSelectNationality(nat)}
                      className={`p-3 rounded-2xl border-2 cursor-pointer transition flex flex-col items-center text-center gap-2 ${
                        isSelected
                          ? "bg-[#207281]/10 border-[#207281] shadow-xs ring-2 ring-[#207281]/15"
                          : "bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white"
                      }`}
                    >
                      <img
                        src={nat.flagUrl}
                        alt={nat.nameAr}
                        className="w-10 h-7 rounded-md object-cover border border-slate-200 shadow-2xs shrink-0"
                      />
                      <div>
                        <div className="font-black text-slate-900 text-xs sm:text-sm">{nat.nameAr}</div>
                        <div className="text-[10px] text-slate-500 font-sans font-medium">{nat.nameEn} ({nat.code})</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Names & Auto-Translate */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              
              {/* Full Name AR */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    الاسم باللغة العربية
                  </label>
                  <AutoTranslateButton
                    sourceText={formData.fullNameAr}
                    from="ar"
                    to="en"
                    onTranslated={(translated) => {
                      setFormData((prev) => ({ ...prev, fullNameEn: translated }));
                    }}
                    label="✨ ترجم للإنجليزي"
                  />
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.fullNameAr}
                    onChange={(e) => setFormData({ ...formData, fullNameAr: e.target.value })}
                    placeholder="مثال: ماريا سانتوس ديل كروز"
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-semibold"
                  />
                </div>
              </div>

              {/* Full Name EN */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    الاسم باللغة الإنجليزية <span className="text-rose-500">*</span>
                  </label>
                  <AutoTranslateButton
                    sourceText={formData.fullNameEn}
                    from="en"
                    to="ar"
                    onTranslated={(translated) => {
                      if (!formData.fullNameAr) {
                        setFormData((prev) => ({ ...prev, fullNameAr: translated }));
                      }
                    }}
                    label="✨ تعريب الاسم"
                  />
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.fullNameEn}
                    onChange={(e) => setFormData({ ...formData, fullNameEn: e.target.value })}
                    placeholder="e.g. Maria Santos Del Cruz"
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-sans font-semibold"
                  />
                </div>
              </div>

              {/* Passport Number */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  رقم جواز السفر <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.passportNumber}
                    onChange={(e) => setFormData({ ...formData, passportNumber: e.target.value.toUpperCase() })}
                    placeholder="e.g. P9824151B"
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-mono font-bold tracking-wider"
                  />
                </div>
                <span className="text-[11px] text-slate-500 block font-medium">رقم فريد يمنع تكرار العاملة في النظام</span>
              </div>

              {/* Worker National / Border ID */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  رقم الهوية الوطنية / رقم الحدود (إن وجد)
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.workerNationalId || ""}
                    onChange={(e) => setFormData({ ...formData, workerNationalId: e.target.value })}
                    placeholder="رقم الهوية في بلدها أو الحدود"
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-mono font-medium"
                  />
                </div>
              </div>

              {/* City of Origin */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    مدينة الإقامة / الأصل
                  </label>
                  <AutoTranslateButton
                    sourceText={formData.cityOfOrigin || ""}
                    from="auto"
                    to="en"
                    onTranslated={(translated) => {
                      setFormData((prev) => ({ ...prev, cityOfOrigin: translated }));
                    }}
                    label="✨ ترجم للإنجليزي"
                  />
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.cityOfOrigin || ""}
                    onChange={(e) => setFormData({ ...formData, cityOfOrigin: e.target.value })}
                    placeholder="مثال: مانيلا أو أديس أبابا"
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-medium"
                  />
                </div>
              </div>

              {/* Age & Date of Birth */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">
                    العمر (21-55) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={21}
                    max={55}
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">
                    تاريخ الميلاد
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth || ""}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white font-medium"
                  />
                </div>
              </div>

            </div>

            {/* Religion & Marital Status Pill Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100">
              
              {/* Religion Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">الديانة</label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, religion: "muslim" })}
                    className={`py-2.5 px-4 rounded-xl border-2 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                      formData.religion === "muslim"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 shadow-2xs"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span>☪️</span>
                    <span>مسلمة (Muslim)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, religion: "non_muslim" })}
                    className={`py-2.5 px-4 rounded-xl border-2 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                      formData.religion === "non_muslim"
                        ? "bg-blue-50 border-blue-500 text-blue-800 shadow-2xs"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span>✝️</span>
                    <span>غير مسلمة (Non-Muslim)</span>
                  </button>
                </div>
              </div>

              {/* Marital Status Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">الحالة الاجتماعية</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: "single", label: "عزباء" },
                    { val: "married", label: "متزوجة" },
                    { val: "divorced", label: "مطلقة" },
                    { val: "widowed", label: "أرملة" },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setFormData({ ...formData, maritalStatus: item.val as any })}
                      className={`py-2.5 px-2 rounded-xl border-2 text-xs font-bold transition cursor-pointer text-center ${
                        formData.maritalStatus === item.val
                          ? "bg-[#207281]/10 border-[#207281] text-[#207281] shadow-2xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Measurements & Languages */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-100">
              
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">عدد الأطفال</label>
                <input
                  type="number"
                  min={0}
                  value={formData.numberOfKids}
                  onChange={(e) => setFormData({ ...formData, numberOfKids: Number(e.target.value) })}
                  className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">الطول (سم)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={formData.heightCm || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    const num = parseFloat(val);
                    setFormData({ ...formData, heightCm: isNaN(num) ? 0 : num });
                  }}
                  onBlur={() => {
                    const current = formData.heightCm;
                    if (current && current > 0 && current < 10) {
                      // Automatically convert feet to cm (e.g. 5.2 feet -> 159 cm)
                      setFormData((prev) => ({ ...prev, heightCm: Math.round(current * 30.48) }));
                    } else if (current && current > 0) {
                      setFormData((prev) => ({ ...prev, heightCm: Math.round(current) }));
                    }
                  }}
                  placeholder="مثال: 160 أو 5.2"
                  className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">الوزن (كجم)</label>
                <input
                  type="number"
                  value={formData.weightKg || ""}
                  onChange={(e) => setFormData({ ...formData, weightKg: Math.round(Number(e.target.value)) })}
                  placeholder="55"
                  className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">اللغة العربية</label>
                <select
                  value={formData.arabicLevel}
                  onChange={(e) => setFormData({ ...formData, arabicLevel: e.target.value as any })}
                  className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white font-bold cursor-pointer"
                >
                  <option value="none">لا تجيد</option>
                  <option value="basic">مبادئ بسيطة</option>
                  <option value="good">جيد جداً</option>
                  <option value="fluent">طلاقة ممتازة</option>
                </select>
              </div>

            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 2: Work Experience */}
        {/* ======================================================== */}
        {currentStep === 2 && (
          <div className="space-y-6">
            
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">هل سبق للعاملة العمل بدول الخليج (GCC Experience)؟</h3>
                <p className="text-xs text-slate-500 mt-0.5">حدد إذا كانت العاملة تملك خبرات سابقة أو مستقدمة لأول مرة (First Timer)</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHasGccExp(false);
                    setExperiences([]);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                    !hasGccExp
                      ? "bg-[#207281] border-[#207281] text-white shadow-2xs"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  استقدام لأول مرة (First Timer)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHasGccExp(true);
                    if (experiences.length === 0) addExperienceItem();
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                    hasGccExp
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-2xs"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  تملك خبرة خليجية
                </button>
              </div>
            </div>

            {hasGccExp && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-800">قائمة الخبرات المسجلة</h4>
                  <button
                    type="button"
                    onClick={addExperienceItem}
                    className="px-3.5 py-1.5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة خبرة أخرى</span>
                  </button>
                </div>

                {experiences.map((exp, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-black text-[#207281] font-mono">الخبرة #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeExperienceItem(idx)}
                        className="text-rose-600 hover:text-rose-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-600 block mb-1 font-bold">الدولة والمدينة</label>
                        <input
                          type="text"
                          value={exp.country}
                          onChange={(e) => updateExperienceItem(idx, "country", e.target.value)}
                          placeholder="مثال: السعودية - الرياض"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-600 block mb-1 font-bold">المسمى الوظيفي</label>
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) => updateExperienceItem(idx, "position", e.target.value)}
                          placeholder="مثال: عاملة منزلية ورعاية أطفال"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-600 block mb-1 font-bold">المدة (سنوات)</label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={exp.durationYears}
                          onChange={(e) => updateExperienceItem(idx, "durationYears", Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 3: Musaned Skills Checklist */}
        {/* ======================================================== */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#207281]" />
                مصفوفة المهارات والقدرات (نموذج مساند الرسمي)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                فعل المهارات والقدرات الفعلية التي تجيدها العاملة وستظهر في بطاقة السيرة للعميل
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Child Care */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillChildCare
                  ? "bg-emerald-50/80 border-emerald-400 text-emerald-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-2xs border border-emerald-100">
                    <Baby className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">رعاية الأطفال (Childcare)</span>
                    <span className="text-[11px] text-slate-500">التعامل مع الأطفال والأنشطة اليومية</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillChildCare}
                  onChange={(e) => setFormData({ ...formData, skillChildCare: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

              {/* Elderly Care */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillElderlyCare
                  ? "bg-emerald-50/80 border-emerald-400 text-emerald-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-2xs border border-emerald-100">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">رعاية كبار السن (Elderly Care)</span>
                    <span className="text-[11px] text-slate-500">مساعدة كبار السن والاهتمام الصحي</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillElderlyCare}
                  onChange={(e) => setFormData({ ...formData, skillElderlyCare: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

              {/* Cooking */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillCooking
                  ? "bg-emerald-50/80 border-emerald-400 text-emerald-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-2xs border border-emerald-100">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">الطبخ وإعداد الوجبات (Cooking)</span>
                    <span className="text-[11px] text-slate-500">إجادة الطهي وإعداد الوجبات الأساسية</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillCooking}
                  onChange={(e) => setFormData({ ...formData, skillCooking: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

              {/* Desire to learn cooking */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillDesireToLearnCooking
                  ? "bg-amber-50/80 border-amber-400 text-amber-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-amber-600 shadow-2xs border border-amber-100">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">الرغبة في تعلم الطبخ السعودي</span>
                    <span className="text-[11px] text-slate-500">استعداد تام لتعلم الوصفات السعودية</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillDesireToLearnCooking}
                  onChange={(e) => setFormData({ ...formData, skillDesireToLearnCooking: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

              {/* Cleaning */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillCleaning
                  ? "bg-emerald-50/80 border-emerald-400 text-emerald-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-2xs border border-emerald-100">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">التنظيف والترتيب (Cleaning)</span>
                    <span className="text-[11px] text-slate-500">ترتيب الغرف والصالونات والتعقيم المنزلي</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillCleaning}
                  onChange={(e) => setFormData({ ...formData, skillCleaning: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

              {/* Washing & Ironing */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillWashingIroning
                  ? "bg-emerald-50/80 border-emerald-400 text-emerald-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-2xs border border-emerald-100">
                    <Shirt className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">الغسيل والكي (Washing/Ironing)</span>
                    <span className="text-[11px] text-slate-500">غسيل الملابس وكي العبايات والأقمشة</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillWashingIroning}
                  onChange={(e) => setFormData({ ...formData, skillWashingIroning: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

              {/* Infants Care */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillInfantsCare
                  ? "bg-blue-50/80 border-blue-400 text-blue-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-600 shadow-2xs border border-blue-100">
                    <Baby className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">العناية بالرضع حديثي الولادة</span>
                    <span className="text-[11px] text-slate-500">تغذية وتبديل ومتابعة نوم الرضع</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillInfantsCare}
                  onChange={(e) => setFormData({ ...formData, skillInfantsCare: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

              {/* Special Needs */}
              <label className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                formData.skillSpecialNeedsCare
                  ? "bg-rose-50/80 border-rose-400 text-rose-950 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/50"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-rose-600 shadow-2xs border border-rose-100">
                    <HeartPulse className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-slate-900">رعاية ذوي الاحتياجات الخاصة</span>
                    <span className="text-[11px] text-slate-500">رعاية ومتابعة الحالات الخاصة والصحية</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.skillSpecialNeedsCare}
                  onChange={(e) => setFormData({ ...formData, skillSpecialNeedsCare: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#207281] cursor-pointer"
                />
              </label>

            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 4: The 4 Essential Media Files (Direct Cloudflare R2) */}
        {/* ======================================================== */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#207281]" />
                الوسائط الأربعة المعتمدة للسيرة الذاتية (Cloudflare R2)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                رفع فوري لسحابة R2 مع حفظ الروابط وتوليد المعاينة المباشرة:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* 1. Portrait Photo */}
              <MediaUploaderCard
                title="1. صورة شخصية للوجه (Portrait Photo)"
                description="صورة واضحة للوجه بخلفية محايدة (أبعاد 3:4 أو 1:1)"
                folder="personal-photos"
                accept="image/*"
                required
                value={formData.personalPhotoUrl}
                onChange={(url) => setFormData({ ...formData, personalPhotoUrl: url })}
              />

              {/* 2. Standing Photo */}
              <MediaUploaderCard
                title="2. صورة وقوف كاملة (Full Body Photo)"
                description="صورة تظهر العاملة واقفة بالزي الكامل المحتشم"
                folder="standing-photos"
                accept="image/*"
                required
                value={formData.standingPhotoUrl}
                onChange={(url) => setFormData({ ...formData, standingPhotoUrl: url })}
              />

              {/* 3. Passport Photo */}
              <MediaUploaderCard
                title="3. صورة واضحة لجواز السفر (Passport Scan)"
                description="صورة عالية الوضوح لصفحة البيانات وتوقيع الجواز"
                folder="passport-scans"
                accept="image/*,application/pdf"
                required
                value={formData.passportPhotoUrl}
                onChange={(url) => setFormData({ ...formData, passportPhotoUrl: url })}
              />

              {/* 4. Video */}
              <MediaUploaderCard
                title="4. فيديو المقابلة والمهارات (Interview Video)"
                description="مقطع فيديو مسجل للعاملة يتحدث عن نفسها ومهاراتها (MP4/WebM)"
                folder="worker-videos"
                accept="video/*"
                isVideo
                value={formData.videoUrl || ""}
                onChange={(url) => setFormData({ ...formData, videoUrl: url })}
              />

            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 5: Pricing, Review & Final Submission */}
        {/* ======================================================== */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#207281]" />
                التسعير والاعتماد والمراجعة النهائية
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                راجع بطاقة السيرة قبل حفظها واعتمادها في النظام
              </p>
            </div>

            {/* Pricing Section */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
              <h3 className="text-xs font-black text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#207281]" />
                إعدادات الوكالة والتسعير
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                <div>
                  <label className="text-xs text-slate-700 block mb-1 font-bold">مكتب التعاقد الخارجي</label>
                  <select
                    value={formData.agencyId}
                    onChange={(e) => setFormData({ ...formData, agencyId: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-bold cursor-pointer shadow-2xs"
                  >
                    {agencies.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nameAr} ({a.countryCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-700 block mb-1 font-bold">الراتب الشهري (ر.س)</label>
                  <input
                    type="number"
                    value={formData.monthlySalary}
                    onChange={(e) => setFormData({ ...formData, monthlySalary: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-black shadow-2xs"
                  />
                </div>

                {userRole === "admin" && (
                  <div>
                    <label className="text-xs text-slate-700 block mb-1 font-bold">سعر الاستقدام الشامل للضريبة</label>
                    <input
                      type="number"
                      value={formData.recruitmentPrice}
                      onChange={(e) => setFormData({ ...formData, recruitmentPrice: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-emerald-700 font-black shadow-2xs"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Official Musaned Candidate Summary Card Preview */}
            <div className="p-6 rounded-3xl bg-white border-2 border-slate-200/90 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-4">
                  <img
                    src={formData.personalPhotoUrl || "/placeholder-avatar.png"}
                    alt="Headshot"
                    className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#207281]/30 border-2 border-white shadow-md"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-black text-slate-900">{formData.fullNameAr || formData.fullNameEn}</h4>
                      <img
                        src={currentNat.flagUrl}
                        alt={currentNat.nameAr}
                        className="w-6 h-4 rounded object-cover border border-slate-200 shadow-2xs"
                      />
                    </div>
                    <p className="text-xs text-slate-500 font-sans font-medium">{formData.fullNameEn}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-700 font-medium">
                      <span>رقم الجواز: <strong className="font-mono text-[#207281] font-bold">{formData.passportNumber}</strong></span>
                      <span>•</span>
                      <span>{formData.age} سنة</span>
                      <span>•</span>
                      <span>{formData.religion === "muslim" ? "مسلمة" : "غير مسلمة"}</span>
                    </div>
                  </div>
                </div>

                <div className="text-start sm:text-end">
                  <div className="text-xs text-slate-500 font-medium">سعر الاستقدام المعتمد</div>
                  <div className="text-2xl font-black text-emerald-700 font-mono mt-0.5">
                    {Number(formData.recruitmentPrice).toLocaleString()} ر.س
                  </div>
                  <div className="text-[11px] text-slate-400">شامل ضريبة القيمة المضافة</div>
                </div>
              </div>

              {/* 4 Media Verification Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">صورة الوجه</span>
                  <span className="text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5">
                    <Check className="w-3.5 h-3.5" /> تم الرفع
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">صورة الوقوف</span>
                  <span className="text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5">
                    <Check className="w-3.5 h-3.5" /> تم الرفع
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">صورة الجواز</span>
                  <span className="text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5">
                    <Check className="w-3.5 h-3.5" /> تم الرفع
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">فيديو المقابلة</span>
                  <span className={formData.videoUrl ? "text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5" : "text-slate-400 font-medium mt-0.5 inline-block"}>
                    {formData.videoUrl ? <><Check className="w-3.5 h-3.5" /> تم الرفع</> : "غير متوفر"}
                  </span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* 4. Wizard Step Navigation Buttons */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-6">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-2 transition border border-slate-200 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>السابق</span>
            </button>
          ) : <div />}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 transition shadow-md shadow-[#0a2c3d]/15 cursor-pointer active:scale-95"
            >
              <span>المتابعة للخطوة التالية</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-700 to-[#207281] hover:opacity-95 text-white text-sm font-black flex items-center gap-2.5 transition shadow-lg shadow-emerald-900/20 disabled:opacity-50 cursor-pointer active:scale-95"
            >
              <Save className="w-5 h-5" />
              <span>{isSubmitting ? "جاري الاعتماد والحفظ في مساند..." : "اعتماد وحفظ السيرة الذاتية"}</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
}
