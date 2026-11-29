"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AutoTranslateButton } from "@/components/ui/auto-translate-button";
import { MediaUploaderCard } from "./media-uploader-card";
import { createWorkerCvAction, checkPassportDuplicateAction, CreateWorkerInput, DuplicateWorkerPreview } from "@/lib/actions/workers";
import { getErrorMessage } from "@/lib/utils/error";
import { createDirectHireContractAction } from "@/lib/actions/operations";
import { showAlert, confirmAlert } from "@/components/ui/sweet-alert";
import { AgencySelectDropdown } from "./agency-select-dropdown";
import { useTranslation } from "@/context/translation-context";
import { MusanedCvUploadModal } from "./musaned-cv-upload-modal";
import { ParsedMusanedCv } from "@/lib/parsers/musaned";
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
  ChevronRight,
  AlertTriangle,
  ExternalLink,
  Loader2,
  FileUp
} from "lucide-react";

export interface AgencyItem {
  id: string;
  nameAr: string;
  countryCode: string;
  nameEn?: string;
  country?: string;
}

interface AddWorkerWizardProps {
  agencies: AgencyItem[];
  userRole?: string;
  currentUserAgencyId?: string | null;
  currentUserAgencyName?: string | null;
}

const NATIONALITIES = [
  { id: "philippines", nameAr: "الفلبين", nameEn: "Philippines", flagUrl: "/flags/ph.svg", code: "PH", defaultSalary: 1500, defaultPrice: 14490 },
  { id: "indonesia", nameAr: "إندونيسيا", nameEn: "Indonesia", flagUrl: "/flags/id.svg", code: "ID", defaultSalary: 1750, defaultPrice: 17500 },
  { id: "srilanka", nameAr: "سيرلانكا", nameEn: "Sri Lanka", flagUrl: "/flags/lk.svg", code: "LK", defaultSalary: 1100, defaultPrice: 12500 },
  { id: "kenya", nameAr: "كينيا", nameEn: "Kenya", flagUrl: "/flags/ke.svg", code: "KE", defaultSalary: 1100, defaultPrice: 8500 },
  { id: "uganda", nameAr: "أوغندا", nameEn: "Uganda", flagUrl: "/flags/ug.svg", code: "UG", defaultSalary: 1000, defaultPrice: 7500 },
  { id: "ethiopia", nameAr: "إثيوبيا", nameEn: "Ethiopia", flagUrl: "/flags/et.svg", code: "ET", defaultSalary: 1000, defaultPrice: 6900 },
  { id: "sudan", nameAr: "السودان", nameEn: "Sudan", flagUrl: "https://flagcdn.com/w80/sd.png", code: "SD", defaultSalary: 1500, defaultPrice: 9500 },
];

export function getNationalityForAgency(agency?: { countryCode?: string; country?: string }) {
  if (!agency) return NATIONALITIES[0];
  const code = (agency.countryCode || "").toUpperCase();
  const byCode = NATIONALITIES.find((n) => n.code.toUpperCase() === code);
  if (byCode) return byCode;
  const country = (agency.country || "").toLowerCase();
  const byCountry = NATIONALITIES.find(
    (n) => country.includes(n.id) || (agency.country || "").includes(n.nameAr) || country.includes(n.nameEn.toLowerCase())
  );
  if (byCountry) return byCountry;

  // Dynamic fallback for any recruitment country in the world
  if (agency.countryCode) {
    const cleanCode = agency.countryCode.toUpperCase();
    return {
      id: cleanCode.toLowerCase(),
      nameAr: agency.country || cleanCode,
      nameEn: agency.country || cleanCode,
      flagUrl: `https://flagcdn.com/w80/${cleanCode.toLowerCase()}.png`,
      code: cleanCode,
      defaultSalary: 1200,
      defaultPrice: 11500,
    };
  }

  return NATIONALITIES[0];
}

export function calculateAgeFromDob(dobString: string): number {
  if (!dobString) return 0;
  const birthDate = new Date(dobString);
  if (isNaN(birthDate.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

export function AddWorkerWizard({ 
  agencies, 
  userRole = "admin",
  currentUserAgencyId,
  currentUserAgencyName
}: AddWorkerWizardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [heightUnit, setHeightUnit] = useState<"cm" | "in">("cm");

  // Passport Uniqueness & Re-hire States
  const [isCheckingPassport, setIsCheckingPassport] = useState<boolean>(false);
  const [passportCheckStatus, setPassportCheckStatus] = useState<"idle" | "checking" | "unique" | "duplicate" | "can_rehire">("idle");
  const [duplicateWorkerInfo, setDuplicateWorkerInfo] = useState<{
    id: string;
    referenceCode: string;
    fullNameAr: string | null;
    fullNameEn: string;
    nationality: string;
    status: string;
    passportNumber?: string;
  } | null>(null);
  const [fullDuplicateWorker, setFullDuplicateWorker] = useState<DuplicateWorkerPreview | null>(null);
  const [passportDuplicateError, setPassportDuplicateError] = useState<string | null>(null);
  const [canRehireWorker, setCanRehireWorker] = useState<boolean>(false);
  const [isActiveContractWorker, setIsActiveContractWorker] = useState<boolean>(false);
  const [isRehireMode, setIsRehireMode] = useState<boolean>(false);
  const [rehireWorkerId, setRehireWorkerId] = useState<string | null>(null);
  const [isCreatingDirectHire, setIsCreatingDirectHire] = useState<boolean>(false);

  // Default initial date of birth (28 years old)
  const defaultDob = React.useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 28);
    return d.toISOString().split("T")[0];
  }, []);

  // Match initial agency based strictly on user role and agencyId
  const initialAgency = React.useMemo(() => {
    if (userRole === "external_agency") {
      if (currentUserAgencyId) {
        const match = agencies.find((a) => a.id === currentUserAgencyId);
        if (match) return match;
      }
      if (currentUserAgencyName) {
        const matchByName = agencies.find(
          (a) => a.nameAr === currentUserAgencyName || a.nameEn === currentUserAgencyName
        );
        if (matchByName) return matchByName;
      }
      return agencies[0];
    }
    return agencies[0];
  }, [agencies, userRole, currentUserAgencyId, currentUserAgencyName]);

  const initialNat = getNationalityForAgency(initialAgency);

  // Form State
  const [formData, setFormData] = useState<CreateWorkerInput>(() => ({
    agencyId: initialAgency?.id || "",
    fullNameAr: "",
    fullNameEn: "",
    passportNumber: "",
    workerNationalId: "",
    dateOfBirth: defaultDob,
    age: 28,
    cityOfOrigin: "",
    nationality: initialNat.id,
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
    recruitmentPrice: initialNat.defaultPrice,
    monthlySalary: initialNat.defaultSalary,
    status: (userRole === "admin" || userRole === "employee") ? "published" : "pending_admin_review",
    adminNotes: "",
  }));

  // Step 2: Experience entries
  const [hasExperience, setHasExperience] = useState<boolean>(false);
  const [experiences, setExperiences] = useState<Array<{
    country: string;
    position: string;
    durationYears: number;
    notes?: string;
  }>>([]);

  const addExperienceItem = () => {
    setExperiences((prev) => [
      ...prev,
      { country: "", position: "عاملة منزلية ورعاية أطفال", durationYears: 2, notes: "" },
    ]);
  };

  const removeExperienceItem = (index: number) => {
    setExperiences((prev) => prev.filter((_, i) => i !== index));
  };

  const updateExperienceItem = (
    index: number,
    field: "country" | "position" | "durationYears" | "notes",
    val: string | number
  ) => {
    setExperiences((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const handleSelectAgency = (agencyId: string) => {
    const selected = agencies.find((a) => a.id === agencyId);
    if (!selected) return;
    const nat = getNationalityForAgency(selected);
    setFormData((prev) => ({
      ...prev,
      agencyId: selected.id,
      nationality: nat.id,
      monthlySalary: nat.defaultSalary,
      recruitmentPrice: nat.defaultPrice,
    }));
  };

  const handleSelectNationality = (nat: typeof NATIONALITIES[0]) => {
    setFormData((prev) => ({
      ...prev,
      nationality: nat.id,
      monthlySalary: nat.defaultSalary,
      recruitmentPrice: nat.defaultPrice,
    }));
  };

  const handleDateOfBirthChange = (dob: string) => {
    const calculatedAge = calculateAgeFromDob(dob);
    setFormData((prev) => ({
      ...prev,
      dateOfBirth: dob,
      age: calculatedAge > 0 ? calculatedAge : prev.age,
    }));
  };

  const handleAgeChange = (newAge: number) => {
    const validAge = Math.max(18, Math.min(65, newAge || 21));
    setFormData((prev) => {
      const today = new Date();
      const birthYear = today.getFullYear() - validAge;
      const monthDay = prev.dateOfBirth && prev.dateOfBirth.length >= 10 ? prev.dateOfBirth.slice(5) : "01-01";
      return {
        ...prev,
        age: validAge,
        dateOfBirth: `${birthYear}-${monthDay}`,
      };
    });
  };

  const displayedHeight = heightUnit === "cm" 
    ? (formData.heightCm || "") 
    : (formData.heightCm ? Math.round(formData.heightCm / 2.54) : "");

  const handleHeightChange = (valStr: string) => {
    const val = parseFloat(valStr);
    if (isNaN(val) || val <= 0) {
      setFormData((prev) => ({ ...prev, heightCm: 0 }));
      return;
    }
    if (heightUnit === "cm") {
      if (val < 10) {
        setFormData((prev) => ({ ...prev, heightCm: Math.round(val * 30.48) }));
      } else {
        setFormData((prev) => ({ ...prev, heightCm: Math.round(val) }));
      }
    } else {
      if (val < 10) {
        setFormData((prev) => ({ ...prev, heightCm: Math.round(val * 30.48) }));
      } else {
        setFormData((prev) => ({ ...prev, heightCm: Math.round(val * 2.54) }));
      }
    }
  };

  // Step Validation
  const validateStep = (step: number): boolean => {
    setErrorMessage(null);
    if (step === 1) {
      if (!formData.agencyId) {
        setErrorMessage(isAr ? "يرجى تحديد المكتب الخارجي التابعة له العاملة." : "Please select the external recruitment agency.");
        return false;
      }
      if (!formData.fullNameEn.trim()) {
        setErrorMessage(isAr ? "يرجى إدخال اسم العاملة باللغة الإنجليزية أو استخدام زر الترجمة الفورية." : "Please enter the worker's name in English or use instant translation.");
        return false;
      }
      if (!formData.passportNumber.trim()) {
        setErrorMessage(isAr ? "يرجى إدخال رقم جواز السفر." : "Please enter the passport number.");
        return false;
      }
      if (passportCheckStatus === "duplicate") {
        setErrorMessage(passportDuplicateError || (isAr ? "رقم جواز السفر مسجل مسبقاً في النظام. يمنع تكرار السير الذاتية." : "Passport number is already registered in the system. Duplicate CVs are not permitted."));
        return false;
      }
      if (formData.age < 21 || formData.age > 55) {
        setErrorMessage(isAr ? "عمر العاملة يجب أن يكون بين 21 و 55 سنة وفقاً لاشتراطات وزارة الموارد البشرية." : "Worker age must be between 21 and 55 years per Ministry of Human Resources regulations.");
        return false;
      }
    }

    if (step === 4) {
      if (!formData.personalPhotoUrl) {
        setErrorMessage(isAr ? "يرجى رفع صورة الوجه الشخصية للعاملة (الملف الوحيد الإلزامي)." : "Please upload the worker's portrait photo (mandatory).");
        return false;
      }
    }

    return true;
  };

  // Check passport duplicate or re-hire suitability on demand
  const checkPassportDuplicate = async (rawVal: string): Promise<boolean> => {
    const clean = rawVal.trim().toUpperCase().replace(/[\s-]/g, "");
    if (!clean || clean.length < 3) {
      setPassportCheckStatus("idle");
      setPassportDuplicateError(null);
      setDuplicateWorkerInfo(null);
      setFullDuplicateWorker(null);
      setCanRehireWorker(false);
      setIsActiveContractWorker(false);
      return true;
    }

    try {
      setIsCheckingPassport(true);
      setPassportCheckStatus("checking");
      const res = await checkPassportDuplicateAction(clean, isRehireMode && rehireWorkerId ? rehireWorkerId : undefined);
      if (res.isDuplicate && res.worker) {
        setDuplicateWorkerInfo(res.worker);
        setFullDuplicateWorker(res.worker);
        setCanRehireWorker(!!res.canRehire);
        setIsActiveContractWorker(!!res.isActiveContract);

        if (res.canRehire) {
          setPassportCheckStatus("can_rehire");
          setPassportDuplicateError(null);
          return true; // Eligible for re-hire!
        } else {
          setPassportCheckStatus("duplicate");
          const name = (isAr ? res.worker.fullNameAr : res.worker.fullNameEn) || res.worker.fullNameEn || res.worker.fullNameAr;
          const msg = isAr 
            ? (res.message || `رقم جواز السفر (${clean}) مسجل مسبقاً باسم العاملة "${name}" برقم مرجعي [${res.worker.referenceCode}]. يمنع منعاً باتاً تكرار السير الذاتية لنفس الجواز.`)
            : `Passport number (${clean}) is already registered under worker "${name}" with reference [${res.worker.referenceCode}]. Duplicate CV entries are strictly prohibited.`;
          setPassportDuplicateError(msg);
          return false;
        }
      } else {
        setPassportCheckStatus("unique");
        setDuplicateWorkerInfo(null);
        setFullDuplicateWorker(null);
        setCanRehireWorker(false);
        setIsActiveContractWorker(false);
        setPassportDuplicateError(null);
        return true;
      }
    } catch (err) {
      console.error("Passport check failed:", err);
      return true;
    } finally {
      setIsCheckingPassport(false);
    }
  };

  // Handler to import past worker data into wizard with Ex-KSA upgrade
  const handleImportPreviousWorkerData = () => {
    if (!fullDuplicateWorker) return;

    // Pre-fill form data with previous worker data
    setFormData((prev) => ({
      ...prev,
      agencyId: fullDuplicateWorker.agencyId || prev.agencyId,
      fullNameAr: fullDuplicateWorker.fullNameAr || "",
      fullNameEn: fullDuplicateWorker.fullNameEn || "",
      passportNumber: fullDuplicateWorker.passportNumber || prev.passportNumber,
      workerNationalId: fullDuplicateWorker.workerNationalId || "",
      dateOfBirth: fullDuplicateWorker.dateOfBirth || prev.dateOfBirth,
      age: fullDuplicateWorker.dateOfBirth 
        ? calculateAgeFromDob(fullDuplicateWorker.dateOfBirth) 
        : (fullDuplicateWorker.age ? Number(fullDuplicateWorker.age) + 2 : prev.age),
      cityOfOrigin: fullDuplicateWorker.cityOfOrigin || "",
      nationality: fullDuplicateWorker.nationality || prev.nationality,
      gender: fullDuplicateWorker.gender || "female",
      religion: fullDuplicateWorker.religion || "non_muslim",
      maritalStatus: fullDuplicateWorker.maritalStatus || "single",
      numberOfKids: fullDuplicateWorker.numberOfKids || 0,
      heightCm: fullDuplicateWorker.heightCm || 158,
      weightKg: fullDuplicateWorker.weightKg || 52,
      educationLevel: fullDuplicateWorker.educationLevel || (isAr ? "ثانوية عامة" : "High School"),
      personalPhotoUrl: fullDuplicateWorker.personalPhotoUrl || "",
      standingPhotoUrl: fullDuplicateWorker.standingPhotoUrl || "",
      passportPhotoUrl: fullDuplicateWorker.passportPhotoUrl || "",
      videoUrl: fullDuplicateWorker.videoUrl || "",
      arabicLevel: fullDuplicateWorker.arabicLevel || "basic",
      englishLevel: fullDuplicateWorker.englishLevel || "good",
      skillChildCare: fullDuplicateWorker.skillChildCare ?? true,
      skillElderlyCare: fullDuplicateWorker.skillElderlyCare ?? false,
      skillCooking: fullDuplicateWorker.skillCooking ?? true,
      skillDesireToLearnCooking: fullDuplicateWorker.skillDesireToLearnCooking ?? true,
      skillCleaning: fullDuplicateWorker.skillCleaning ?? true,
      skillWashingIroning: fullDuplicateWorker.skillWashingIroning ?? true,
      skillInfantsCare: fullDuplicateWorker.skillInfantsCare ?? false,
      skillSpecialNeedsCare: fullDuplicateWorker.skillSpecialNeedsCare ?? false,
      profession: isAr ? "عاملة منزلية (خبرة سابقة في السعودية)" : "Domestic Worker (Ex-KSA Experienced)",
      recruitmentPrice: fullDuplicateWorker.recruitmentPrice ? Number(fullDuplicateWorker.recruitmentPrice) : prev.recruitmentPrice,
      monthlySalary: fullDuplicateWorker.monthlySalary ? Number(fullDuplicateWorker.monthlySalary) : prev.monthlySalary,
      rehireWorkerId: fullDuplicateWorker.id,
    }));

    // Add Saudi Arabia experience automatically
    const prevExp = Array.isArray(fullDuplicateWorker.workExperience) ? fullDuplicateWorker.workExperience : [];
    const hasKsa = prevExp.some((e) => e.country?.includes("السعودية") || e.country?.toLowerCase()?.includes("saudi"));
    const updatedExp = hasKsa 
      ? prevExp 
      : [
          {
            country: isAr ? "المملكة العربية السعودية" : "Saudi Arabia",
            position: isAr ? "عاملة منزلية ورعاية منزلية" : "Domestic Housekeeper",
            durationYears: 2,
            notes: isAr ? "عقد استقدام سابق مكتمل العقد بنجاح (سنتين)" : "Previous recruitment contract completed successfully (2 years)",
          },
          ...prevExp,
        ];

    setExperiences(updatedExp);
    setHasExperience(true);
    setIsRehireMode(true);
    setRehireWorkerId(fullDuplicateWorker.id);
    setPassportCheckStatus("unique");
    setPassportDuplicateError(null);

    const displayName = (isAr ? fullDuplicateWorker.fullNameAr : fullDuplicateWorker.fullNameEn) || fullDuplicateWorker.fullNameEn || fullDuplicateWorker.fullNameAr;
    showAlert({
      title: isAr ? "تم جلب بيانات العاملة وترقيتها بنجاح! 🇸🇦" : "Worker Data Imported & Upgraded! 🇸🇦",
      text: isAr
        ? `تم استيراد كافة بيانات وسجلات العاملة "${displayName}" بنجاح، وتحديث تصنيفها لخبرة سابقة في المملكة العربية السعودية (Ex-KSA). يمكنك الآن مراجعة أو تحديث أي بيانات ثم النقر على التالي.`
        : `All records for candidate "${displayName}" have been imported and upgraded to Ex-KSA (Previous Saudi Experience). You may now review or edit details.`,
      icon: "success",
      confirmText: isAr ? "رائع، متابعة المراجعة" : "Great, Continue Review",
      confirmVariant: "emerald",
    });
  };

  // Handler for Direct Hire (استقدام بالاسم وتفريغ بيانات العميل ونقل لمساند)
  const handleDirectHire = async () => {
    if (!fullDuplicateWorker?.id) return;

    const workerName = (isAr ? fullDuplicateWorker.fullNameAr : fullDuplicateWorker.fullNameEn) || fullDuplicateWorker.fullNameEn || (isAr ? "العاملة" : "Worker");
    const confirmed = await confirmAlert({
      title: isAr ? "استقدام بالاسم (عقد مباشر)" : "Direct Hire by Name",
      text: isAr
        ? `سيتم نقل معاملة العاملة "${workerName}" من الأرشيف مباشرة إلى مسار عمليات مساند مع تفريغ بيانات العميل والتأشيرة لتسجيل بيانات الكفيل الجديد. هل ترغب في المتابعة؟`
        : `Candidate "${workerName}" will be transferred from archive directly into the Musaned operations pipeline with cleared client and visa data for new sponsor registration. Do you wish to proceed?`,
      icon: "info",
      showCancelButton: true,
      confirmText: isAr ? "نعم، نقل لمساند وتفريغ البيانات" : "Yes, Transfer to Musaned",
      cancelText: isAr ? "إلغاء" : "Cancel",
      confirmVariant: "teal",
    });

    if (!confirmed) return;

    try {
      setIsCreatingDirectHire(true);
      const res = await createDirectHireContractAction(fullDuplicateWorker.id);
      if (res.success) {
        await showAlert({
          title: isAr ? "تم نقل المعاملة وتفريغ البيانات بنجاح! 🚀" : "Operation Transferred Successfully! 🚀",
          text: isAr
            ? `تم نقل العاملة "${workerName}" إلى مسار عمليات مساند بحالة (بانتظار تسجيل بيانات العميل). يمكنك الآن تسجيل بيانات الكفيل والتأشيرة ومتابعة الإجراءات.`
            : `Worker "${workerName}" was transferred to Musaned operations awaiting new client details. You may now input sponsor and visa info.`,
          icon: "success",
          confirmText: isAr ? "الانتقال لعمليات مساند" : "Go to Operations",
          confirmVariant: "emerald",
        });
        router.push("/admin/operations");
      } else {
        await showAlert({
          title: isAr ? "تعذر إتمام العملية" : "Action Could Not Complete",
          text: res.error || (isAr ? "حدث خطأ أثناء نقل المعاملة لعمليات مساند." : "An error occurred while transferring to operations."),
          icon: "danger",
          confirmText: isAr ? "إغلاق" : "Close",
          confirmVariant: "danger",
        });
      }
    } catch (err: unknown) {
      console.error("Direct hire error:", err);
      await showAlert({
        title: isAr ? "خطأ غير متوقع" : "Unexpected Error",
        text: getErrorMessage(err, isAr ? "حدث خطأ غير متوقع أثناء المعالجة." : "An unexpected error occurred."),
        icon: "danger",
        confirmText: isAr ? "إغلاق" : "Close",
        confirmVariant: "danger",
      });
    } finally {
      setIsCreatingDirectHire(false);
    }
  };

  // Handler for Musaned CV Auto-Import Modal
  const [isMusanedModalOpen, setIsMusanedModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (searchParams?.get("import") === "musaned") {
      const timer = window.setTimeout(() => setIsMusanedModalOpen(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, [searchParams]);

  const handleApplyMusanedCv = async (data: ParsedMusanedCv) => {
    // 1. Resolve matching agency based strictly on detected nationality/country (do not switch randomly if unknown)
    let targetAgency = (data.nationalityId || data.country)
      ? agencies.find((a) => {
          const nat = getNationalityForAgency(a);
          return (
            (data.nationalityId && nat.id === data.nationalityId) ||
            (a.country && data.country && (a.country.includes(data.country) || data.country.includes(a.country))) ||
            (a.countryCode && data.nationalityId && a.countryCode.toLowerCase() === data.nationalityId.slice(0, 2).toLowerCase())
          );
        })
      : undefined;

    if (!targetAgency && agencies.length > 0 && !data.nationalityId) {
      targetAgency = undefined;
    }

    const matchedNat = targetAgency
      ? getNationalityForAgency(targetAgency)
      : (data.nationalityId ? NATIONALITIES.find((n) => n.id === data.nationalityId) : undefined);

    // 2. Populate form fields with reviewed data from Musaned
    setFormData((prev) => ({
      ...prev,
      fullNameAr: data.fullNameAr || prev.fullNameAr,
      fullNameEn: data.fullNameEn || prev.fullNameEn,
      passportNumber: data.passportNumber || prev.passportNumber,
      workerNationalId: data.workerNationalId || prev.workerNationalId,
      dateOfBirth: data.dateOfBirth || prev.dateOfBirth,
      age: data.age > 0 ? data.age : prev.age,
      cityOfOrigin: data.city || data.address || prev.cityOfOrigin,
      gender: data.gender || prev.gender,
      religion: data.religion || prev.religion,
      maritalStatus: data.maritalStatus || prev.maritalStatus,
      numberOfKids: data.numberOfKids ?? prev.numberOfKids,
      educationLevel: data.educationLevel || prev.educationLevel,
      profession: data.profession || prev.profession,
      agencyId: (userRole === "external_agency" && currentUserAgencyId) ? currentUserAgencyId : (targetAgency ? targetAgency.id : prev.agencyId),
      nationality: matchedNat?.id || prev.nationality,
      monthlySalary: matchedNat?.defaultSalary || prev.monthlySalary,
      recruitmentPrice: matchedNat?.defaultPrice || prev.recruitmentPrice,
      arabicLevel: data.arabicLevel || prev.arabicLevel,
      englishLevel: data.englishLevel || prev.englishLevel,
      skillChildCare: data.skills.skillChildCare,
      skillElderlyCare: data.skills.skillElderlyCare,
      skillCooking: data.skills.skillCooking,
      skillDesireToLearnCooking: data.skills.skillDesireToLearnCooking,
      skillCleaning: data.skills.skillCleaning,
      skillWashingIroning: data.skills.skillWashingIroning,
      skillInfantsCare: data.skills.skillInfantsCare,
      skillSpecialNeedsCare: data.skills.skillSpecialNeedsCare,
      adminNotes: data.adminNotesFormatted || prev.adminNotes,
      generatedCvPdfUrl: data.uploadedCvPdfUrl || prev.generatedCvPdfUrl,
      personalPhotoUrl:
        data.personalPhotoUrl === ""
          ? ""
          : (data.personalPhotoUrl || prev.personalPhotoUrl),
      passportPhotoUrl: data.passportPhotoUrl || prev.passportPhotoUrl,
    }));

    // 3. Verify passport duplicate if provided
    if (data.passportNumber) {
      checkPassportDuplicate(data.passportNumber);
    }

    // 4. Alert user with feedback
    const candidateName = (isAr ? data.fullNameAr : data.fullNameEn) || data.fullNameEn || data.fullNameAr || (isAr ? "المرشح" : "Candidate");
    await showAlert({
      title: isAr ? "تم استيراد سيرة مساند بنجاح! 🇸🇦" : "Musaned CV Imported Successfully! 🇸🇦",
      text: isAr
        ? `تمت تعبئة البيانات المستخرجة لـ(${candidateName}). راجع الحقول والمرفقات وأكمل أي بيانات ناقصة قبل حفظ السيرة.`
        : `Extracted details for ${candidateName} were filled in. Review the fields and attachments and complete missing details before saving.`,
      icon: "success",
      confirmText: isAr ? "ممتاز، مراجعة البيانات" : "Great, Review Fields",
      confirmVariant: "emerald",
    });
  };

  const handleNext = async () => {
    if (!validateStep(currentStep)) return;

    if (currentStep === 1) {
      // Async check to guarantee no duplicate passport is passed
      const isUnique = await checkPassportDuplicate(formData.passportNumber);
      if (!isUnique) {
        const name = (isAr ? duplicateWorkerInfo?.fullNameAr : duplicateWorkerInfo?.fullNameEn) || duplicateWorkerInfo?.fullNameEn || duplicateWorkerInfo?.fullNameAr || (isAr ? "عاملة أخرى" : "Another worker");
        const code = duplicateWorkerInfo?.referenceCode || "N/A";
        setErrorMessage(isAr ? `يمنع تكرار السيرة الذاتية: رقم جواز السفر مسجل مسبقاً باسم "${name}" [${code}].` : `Duplicate CV prevented: Passport number already registered for "${name}" [${code}].`);
        await showAlert({
          title: isAr ? "جواز السفر مسجل مسبقاً!" : "Passport Already Registered!",
          text: isAr
            ? `تم العثور على سيرة ذاتية مسجلة مسبقاً في النظام بنفس رقم الجواز باسم "${name}" بالرمز [${code}]. يمنع النظام تكرار السير الذاتية لنفس الجواز.`
            : `A candidate CV is already registered in the system with this passport number under "${name}" [${code}]. Duplicate profiles for identical passports are not allowed.`,
          icon: "warning",
          confirmText: isAr ? "حسناً، مراجعة البيانات" : "OK, Review Data",
          confirmVariant: "amber",
        });
        return;
      }
    }

    setCurrentStep((prev) => Math.min(prev + 1, 5));
    document.getElementById("admin-main-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    document.getElementById("admin-main-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(4)) return;

    // Strict duplicate check before final submission
    const isUnique = await checkPassportDuplicate(formData.passportNumber);
    if (!isUnique) {
      const name = (isAr ? duplicateWorkerInfo?.fullNameAr : duplicateWorkerInfo?.fullNameEn) || duplicateWorkerInfo?.fullNameEn || duplicateWorkerInfo?.fullNameAr || (isAr ? "عاملة أخرى" : "Another worker");
      const code = duplicateWorkerInfo?.referenceCode || "N/A";
      setErrorMessage(isAr ? `يمنع تكرار السيرة الذاتية: رقم جواز السفر مسجل مسبقاً باسم "${name}" [${code}].` : `Duplicate CV prevented: Passport number already registered for "${name}" [${code}].`);
      await showAlert({
        title: isAr ? "جواز السفر مسجل مسبقاً!" : "Passport Already Registered!",
        text: isAr
          ? `رقم جواز السفر مسجل مسبقاً باسم "${name}" بالرمز [${code}]. يمنع منعاً باتاً تكرار السير الذاتية لنفس الجواز.`
          : `Passport number is already registered under "${name}" [${code}]. Duplicate CV entries are strictly prohibited.`,
        icon: "warning",
        confirmText: isAr ? "حسناً، مراجعة البيانات" : "OK, Review Data",
        confirmVariant: "amber",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const payload: CreateWorkerInput = {
        ...formData,
        rehireWorkerId: isRehireMode && rehireWorkerId ? rehireWorkerId : undefined,
        passportNumber: formData.passportNumber.trim().toUpperCase().replace(/[\s-]/g, ""),
        workExperience: hasExperience ? experiences : [],
      };

      const result = await createWorkerCvAction(payload);

      if (result.success) {
        const workerDisplayName = (isAr ? formData.fullNameAr : formData.fullNameEn) || formData.fullNameEn || formData.fullNameAr;
        await showAlert({
          title: isAr ? "تم تسجيل السيرة الذاتية بنجاح! ✨" : "CV Registered Successfully! ✨",
          text: isAr
            ? `تم حفظ سيرة العاملة "${workerDisplayName}" بنجاح في قاعدة البيانات. الرمز المرجعي: [${result.referenceCode}].`
            : `Candidate "${workerDisplayName}" has been successfully added to the database. Reference Code: [${result.referenceCode}].`,
          icon: "success",
          confirmText: isAr ? "الانتقال لقائمة السير الذاتية" : "Go to Workers List",
          confirmVariant: "emerald",
        });
        router.push("/admin/workers");
        router.refresh();
      } else {
        setErrorMessage(result.error || (isAr ? "حدث خطأ أثناء حفظ السيرة الذاتية" : "An error occurred while saving the CV"));
        await showAlert({
          title: isAr ? "تعذر حفظ السيرة" : "Could Not Save CV",
          text: result.error || (isAr ? "يرجى مراجعة البيانات والمحاولة مجدداً." : "Please review the data and try again."),
          icon: "warning",
          confirmText: isAr ? "حسناً، مراجعة البيانات" : "OK, Review Data",
          confirmVariant: "amber",
        });
      }
    } catch (err: unknown) {
      const msg = getErrorMessage(err, isAr ? "فشل الاتصال بالخادم" : "Server connection failed");
      setErrorMessage(msg);
      await showAlert({
        title: isAr ? "خطأ في الاتصال" : "Connection Error",
        text: getErrorMessage(err, isAr ? "تعذر الاتصال بالخادم، يرجى التحقق من الشبكة." : "Unable to reach the server, please check your connection."),
        icon: "danger",
        confirmVariant: "danger",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedAgency = agencies.find((a) => a.id === formData.agencyId) || initialAgency || agencies[0];
  const currentNat = getNationalityForAgency(selectedAgency) || NATIONALITIES.find((n) => n.id === formData.nationality) || NATIONALITIES[0];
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
                {isAr ? "منصة مساند | ترخيص 4027836" : "Musaned Platform | License 4027836"}
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {isAr ? `خطوة ${currentStep} من 5` : `Step ${currentStep} of 5`}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isAr ? "معالج تسجيل سيرة ذاتية جديدة" : "New Worker Registration Wizard"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium max-w-xl">
              {isAr 
                ? "إدخال بيانات الكوادر والعمالة المنزلية وفق معايير وزارة الموارد البشرية مع الترجمة الفورية والرفع السحابي المباشر." 
                : "Register domestic workers following Ministry of Human Resources standards with instant translation and direct cloud upload."}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start flex-wrap">
            <button
              type="button"
              onClick={() => setIsMusanedModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-600 hover:to-teal-500 text-white text-xs font-black transition-all shadow-lg shadow-emerald-950/30 border border-emerald-300/30 cursor-pointer flex items-center gap-2 active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
              <span>{isAr ? "رفع سيرة مساند (PDF / نص)" : "Upload Musaned CV (PDF / Text)"}</span>
              <span className="bg-white/20 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">
                {isAr ? "تعبئة ذكية" : "Auto-Fill"}
              </span>
            </button>

            <Link
              href="/admin/workers"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/20 backdrop-blur-md cursor-pointer flex items-center gap-1.5"
            >
              {isAr ? (
                <>
                  <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                  <span>إلغاء والعودة للقائمة</span>
                </>
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4" />
                  <span>Cancel & Return to List</span>
                </>
              )}
            </Link>
          </div>
        </div>

        {/* Progress Bar Line */}
        <div className="mt-6 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-200 mb-1.5 font-bold">
            <span>{isAr ? "نسبة إنجاز البيانات" : "Completion Progress"}</span>
            <span className="font-mono text-emerald-300">
              {progressPercent}% {isAr ? "مكتمل" : "Completed"}
            </span>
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
              <span className="text-[10px] opacity-75 block">{isAr ? "الخطوة 1" : "Step 1"}</span>
              <span className="font-bold text-xs truncate">{isAr ? "البيانات الشخصية" : "Personal Info"}</span>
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
              <span className="text-[10px] opacity-75 block">{isAr ? "الخطوة 2" : "Step 2"}</span>
              <span className="font-bold text-xs truncate">{isAr ? "الخبرات السابقة" : "Experience"}</span>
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
              <span className="text-[10px] opacity-75 block">{isAr ? "الخطوة 3" : "Step 3"}</span>
              <span className="font-bold text-xs truncate">{isAr ? "مهارات مساند" : "Musaned Skills"}</span>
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
              <span className="text-[10px] opacity-75 block">{isAr ? "الخطوة 4" : "Step 4"}</span>
              <span className="font-bold text-xs truncate">{isAr ? "الوسائط الأربعة" : "Media Assets"}</span>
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
              <span className="text-[10px] opacity-75 block">{isAr ? "الخطوة 5" : "Step 5"}</span>
              <span className="font-bold text-xs truncate">{isAr ? "المراجعة والاعتماد" : "Review & Submit"}</span>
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
            
            {/* Quick Musaned Banner in Step 1 */}
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border border-emerald-300/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-700/20 shrink-0">
                  <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
                </div>
                <div>
                  <div className="text-sm font-black text-emerald-950 flex items-center gap-2">
                    <span>{isAr ? "هل لديك ملف السيرة الذاتية من مساند؟" : "Have an Official Musaned CV File?"}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-200/70 text-emerald-900 text-[10px] font-bold">
                      {isAr ? "تعبئة ذكية وفورية" : "Instant Auto-Fill"}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800/80 mt-1 max-w-xl">
                    {isAr 
                      ? "ارفع ملف الـ PDF الصادر من منصة مساند الرسمية أو الصق النص ليتم استخراج كافة البيانات الشخصية والجواز والمهارات تلقائياً." 
                      : "Upload Musaned PDF or paste text to auto-populate all personal info, passport details, address, and skill checklist."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMusanedModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black transition-all shadow-md shadow-emerald-900/20 flex items-center justify-center gap-2 cursor-pointer shrink-0 active:scale-95"
              >
                <FileUp className="w-4 h-4 text-emerald-100" />
                <span>{isAr ? "رفع واستيراد سيرة مساند" : "Upload Musaned CV"}</span>
              </button>
            </div>
            
            {/* External Agency & Associated Nationality Selector */}
            {userRole === "external_agency" ? (
              // READ-ONLY LOCKED CARD FOR EXTERNAL AGENCY
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-teal-50/90 via-emerald-50/50 to-slate-50 border-2 border-teal-500/30 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-teal-200 flex items-center justify-center shadow-xs shrink-0 text-[#207281]">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-100/90 text-teal-800 border border-teal-200">
                          {isAr ? "المكتب الخارجي المعتمد" : "Authorized External Agency"}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isAr ? "حساب موثق" : "Verified Account"}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-slate-900 mt-1">
                        {isAr 
                          ? (selectedAgency?.nameAr || currentUserAgencyName || "المكتب الخارجي المعتمد")
                          : (selectedAgency?.nameEn || currentUserAgencyName || selectedAgency?.nameAr || "Authorized External Agency")}
                      </h3>
                      {selectedAgency?.nameEn && isAr && selectedAgency.nameEn !== selectedAgency.nameAr && (
                        <p className="text-xs text-slate-500 font-sans font-medium">{selectedAgency.nameEn}</p>
                      )}
                    </div>
                  </div>

                  {/* Nationality & Country Badge */}
                  <div className="flex items-center gap-3 bg-white/95 border border-teal-100 px-4 py-2.5 rounded-xl shadow-2xs self-start sm:self-center">
                    <img
                      src={currentNat.flagUrl}
                      alt={isAr ? currentNat.nameAr : currentNat.nameEn}
                      className="w-8 h-6 rounded-md object-cover border border-slate-200 shadow-2xs shrink-0"
                    />
                    <div className="text-start">
                      <div className="text-[10px] text-slate-500 font-medium">
                        {isAr ? "دولة وجنسية الاستقدام" : "Country & Nationality"}
                      </div>
                      <div className="text-xs font-black text-slate-900">
                        {isAr ? `${currentNat.nameAr} (${currentNat.nameEn})` : `${currentNat.nameEn} (${currentNat.code})`}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 bg-white/70 rounded-xl px-3.5 py-2 border border-slate-200/70 flex items-center gap-2">
                  <Info className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>
                    {isAr 
                      ? "يتم تسجيل بيانات وسيرة العاملة وربطها تلقائياً تحت مظلة هذا المكتب وجنسيته المعتمدة وفق معايير مساند."
                      : "The candidate profile is automatically affiliated under this agency and its authorized nationality per Musaned standards."}
                  </span>
                </div>
              </div>
            ) : (
              // ADMIN & EMPLOYEE: INTERACTIVE AGENCY SELECTOR DROPDOWN
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/90 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#207281]" />
                      <span>{isAr ? "المكتب الخارجي التابعة له العاملة" : "External Agency Affiliation"}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {isAr 
                        ? "اختر المكتب الخارجي المعتمد، وستُحدد جنسية العاملة والراتب وسعر الاستقدام تلقائياً بناءً على دولة المكتب."
                        : "Select the external recruitment agency. Nationality, default salary, and price will auto-populate based on the agency's country."}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#207281]/10 text-[#207281] self-start sm:self-center">
                    {isAr ? `${agencies.length} مكاتب معتمدة` : `${agencies.length} Authorized Agencies`}
                  </span>
                </div>

                <div className="space-y-3">
                  <AgencySelectDropdown
                    agencies={agencies}
                    selectedAgencyId={formData.agencyId}
                    onSelectAgency={handleSelectAgency}
                  />

                  {/* Quick helpful indicator bar below the dropdown */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                    <div className="flex items-center gap-1.5 text-teal-800 font-bold bg-teal-50/80 border border-teal-200/70 px-3 py-1.5 rounded-xl shadow-2xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>
                        {isAr 
                          ? `الجنسية المعتمدة تلقائياً: ${currentNat.nameAr} (${currentNat.nameEn})`
                          : `Auto-assigned Nationality: ${currentNat.nameEn} (${currentNat.code})`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs">
                      <span className="text-[11px] text-slate-400 font-medium">
                        {isAr ? "الراتب الافتراضي:" : "Default Salary:"}
                      </span>
                      <span className="font-mono font-bold text-teal-700">
                        {currentNat.defaultSalary.toLocaleString()} {isAr ? "ر.س" : "SAR"}
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {isAr ? "الاستقدام:" : "Recruitment:"}
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {currentNat.defaultPrice.toLocaleString()} {isAr ? "ر.س" : "SAR"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Names & Auto-Translate */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              
              {/* Full Name AR */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="wizard-full-name-ar" className="text-xs font-bold text-slate-700">
                    {isAr ? "الاسم باللغة العربية" : "Full Name (Arabic)"}
                  </label>
                  <AutoTranslateButton
                    sourceText={formData.fullNameAr}
                    from="ar"
                    to="en"
                    onTranslated={(translated) => {
                      setFormData((prev) => ({ ...prev, fullNameEn: translated }));
                    }}
                    label={isAr ? "✨ ترجم للإنجليزي" : "✨ Translate to EN"}
                  />
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="wizard-full-name-ar"
                    type="text"
                    value={formData.fullNameAr}
                    onChange={(e) => setFormData({ ...formData, fullNameAr: e.target.value })}
                    placeholder={isAr ? "مثال: ماريا سانتوس ديل كروز" : "e.g. Maria Santos in Arabic"}
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-semibold"
                  />
                </div>
              </div>

              {/* Full Name EN */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="wizard-full-name-en" className="text-xs font-bold text-slate-700">
                    {isAr ? "الاسم باللغة الإنجليزية" : "Full Name (English)"} <span className="text-rose-500">*</span>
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
                    label={isAr ? "✨ تعريب الاسم" : "✨ Translate to AR"}
                  />
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="wizard-full-name-en"
                    type="text"
                    required
                    value={formData.fullNameEn}
                    onChange={(e) => setFormData({ ...formData, fullNameEn: e.target.value })}
                    placeholder="e.g. Maria Santos Del Cruz"
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-sans font-semibold"
                  />
                </div>
              </div>

              {/* Passport Number (المرجع الرئيسي لمنع التكرار) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="wizard-passport-number" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span>{isAr ? "رقم جواز السفر (المرجع الرئيسي)" : "Passport Number (Primary Key)"}</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  
                  {/* Status Indicator */}
                  {passportCheckStatus === "checking" && (
                    <span className="text-xs text-teal-700 font-semibold flex items-center gap-1.5 animate-pulse bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                      <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping"></span>
                      {isAr ? "جاري فحص تفرد الجواز وتاريخ السجلات..." : "Checking passport uniqueness & history..."}
                    </span>
                  )}
                  {passportCheckStatus === "unique" && (
                    <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {isRehireMode 
                        ? (isAr ? "نمط إعادة استقدام معتمد (Ex-KSA)" : "Approved Re-hire Mode (Ex-KSA)") 
                        : (isAr ? "جواز متاح وجديد (غير مكرر)" : "Available & Unique Passport")}
                    </span>
                  )}
                  {passportCheckStatus === "can_rehire" && (
                    <span className="text-xs text-amber-800 font-black flex items-center gap-1.5 bg-amber-100/90 px-2.5 py-0.5 rounded-md border border-amber-300">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      {isAr ? "مستقدمة سابقاً (متاحة لإعادة الاستقدام)" : "Previously Recruited (Eligible for Re-hire)"}
                    </span>
                  )}
                  {passportCheckStatus === "duplicate" && (
                    <span className="text-xs text-rose-700 font-black flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      {isActiveContractWorker 
                        ? (isAr ? "على رأس العمل / عقد سارٍ" : "Active / Currently Under Contract") 
                        : (isAr ? "سيرة مسجلة مسبقاً (مكرر)!" : "Previously Registered (Duplicate)!")}
                    </span>
                  )}
                </div>

                <div className="relative">
                  <CreditCard className={`w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                    passportCheckStatus === "duplicate" ? "text-rose-500" :
                    passportCheckStatus === "can_rehire" ? "text-amber-500" :
                    passportCheckStatus === "unique" ? "text-emerald-500" : "text-slate-400"
                  }`} />
                  <input
                    id="wizard-passport-number"
                    type="text"
                    required
                    value={formData.passportNumber}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setFormData({ ...formData, passportNumber: val });
                      if (passportCheckStatus !== "idle") {
                        setPassportCheckStatus("idle");
                        setPassportDuplicateError(null);
                      }
                    }}
                    onBlur={(e) => {
                      checkPassportDuplicate(e.target.value);
                    }}
                    placeholder="e.g. P9824151B"
                    className={`w-full rounded-xl ps-10 pe-4 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none transition font-mono font-bold tracking-wider ${
                      passportCheckStatus === "duplicate"
                        ? "bg-rose-50/70 border-2 border-rose-500 text-rose-950 focus:ring-2 focus:ring-rose-500/20"
                        : passportCheckStatus === "can_rehire"
                        ? "bg-amber-50/80 border-2 border-amber-500 text-amber-950 focus:ring-2 focus:ring-amber-500/20"
                        : passportCheckStatus === "unique"
                        ? "bg-emerald-50/40 border border-emerald-400 text-emerald-950 focus:ring-2 focus:ring-emerald-500/20"
                        : "bg-slate-50/70 border border-slate-200 text-slate-900 focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15"
                    }`}
                  />
                </div>

                {/* Smart Re-hire Assistance Card for Eligible Returning Workers */}
                {passportCheckStatus === "can_rehire" && duplicateWorkerInfo && (
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50/90 via-emerald-50/70 to-teal-50/80 border-2 border-amber-400/80 text-slate-900 text-xs space-y-3 shadow-xs animate-in fade-in duration-200">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-teal-600 flex items-center justify-center shrink-0 text-white shadow-xs">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-amber-950 text-sm">
                            {isAr 
                              ? "✨ تم التعرف على العاملة: مستقدمة سابقاً في النظام (عقد سابق منتهي)"
                              : "✨ Worker Identified: Previously Recruited (Completed Contract)"}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                            {isAr ? "جاهزة لإعادة الاستقدام" : "Ready for Re-hire"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                          {isAr ? (
                            <>
                              العاملة <span className="font-bold underline text-slate-900">{duplicateWorkerInfo.fullNameAr || duplicateWorkerInfo.fullNameEn}</span> مسجلة برقم مرجعي <span className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-amber-200">[{duplicateWorkerInfo.referenceCode}]</span>. تتوفر كافة بياناتها ومستنداتها في النظام ويمكنك استيرادها فوراً لتحديثها وترقيتها لخبرة سابقة في السعودية (Ex-KSA)، أو استقدامها بالاسم مباشرة.
                            </>
                          ) : (
                            <>
                              Candidate <span className="font-bold underline text-slate-900">{duplicateWorkerInfo.fullNameEn || duplicateWorkerInfo.fullNameAr}</span> is registered with code <span className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-amber-200">[{duplicateWorkerInfo.referenceCode}]</span>. Her records are available to import directly, upgrade to Ex-KSA, or initiate Direct Hire by Name.
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-amber-200/80">
                      <button
                        type="button"
                        onClick={handleImportPreviousWorkerData}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-[#207281] text-white font-bold text-xs shadow-xs hover:from-emerald-700 hover:to-teal-700 flex items-center gap-2 transition cursor-pointer active:scale-95"
                      >
                        <Sparkles className="w-4 h-4 text-emerald-200" />
                        <span>{isAr ? "📥 استيراد وتحديث البيانات (ترقية تلقائية لـ Ex-KSA)" : "📥 Import & Upgrade to Ex-KSA"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDirectHire}
                        disabled={isCreatingDirectHire}
                        className="px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-xs hover:bg-amber-50 flex items-center gap-1.5 transition shadow-2xs cursor-pointer active:scale-95 disabled:opacity-50"
                      >
                        {isCreatingDirectHire ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                            <span>{isAr ? "جاري النقل والتفريغ..." : "Transferring..."}</span>
                          </>
                        ) : (
                          <>
                            <FileCheck className="w-3.5 h-3.5 text-amber-600" />
                            <span>{isAr ? "📋 استقدام بالاسم (عقد مباشر لعميل)" : "📋 Direct Hire (Contract for Client)"}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Re-hire Mode Active Notice */}
                {isRehireMode && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        {isAr 
                          ? `تم تفعيل نمط إعادة الاستقدام للعاملة ${formData.fullNameAr || formData.fullNameEn}. تم ترقيتها لخبرة سابقة في السعودية (Ex-KSA) وسيتم حفظ التحديثات دون تكرار السجلات.`
                          : `Re-hire mode activated for worker ${formData.fullNameEn || formData.fullNameAr}. Upgraded to Ex-KSA; records will be saved cleanly without duplication.`}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md shrink-0">
                      Ex-KSA Re-hire
                    </span>
                  </div>
                )}

                {/* Block Alert Box when worker is duplicate */}
                {passportCheckStatus === "duplicate" && duplicateWorkerInfo && (
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 via-rose-50/90 to-amber-50/60 border border-rose-300 text-rose-900 text-xs space-y-2 shadow-xs animate-in fade-in duration-200">
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-rose-100 border border-rose-300 flex items-center justify-center shrink-0 text-rose-600 mt-0.5">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="font-black text-rose-900 text-xs">
                          {isActiveContractWorker 
                            ? (isAr ? "⚠️ تنبيه: العاملة على رأس العمل حالياً أو محجوزة لعميل!" : "⚠️ Notice: Worker is currently under an active contract or reserved!") 
                            : (isAr ? "⚠️ تنبيه: تم العثور على سيرة مسجلة مسبقاً بنفس رقم الجواز!" : "⚠️ Notice: Existing CV found with this passport number!")}
                        </div>
                        <div className="mt-1 text-[11px] text-rose-800 leading-relaxed">
                          {isActiveContractWorker ? (
                            <>
                              {isAr ? (
                                <>
                                  رقم الجواز مسجل باسم العاملة <span className="font-bold underline decoration-rose-400">{duplicateWorkerInfo.fullNameAr || duplicateWorkerInfo.fullNameEn}</span> بالرمز المرجعي <span className="font-mono font-black text-rose-900 bg-rose-200/60 px-1.5 py-0.5 rounded">[{duplicateWorkerInfo.referenceCode}]</span>. لا يمكن بدء استقدام جديد حتى يتم إنهاء وأرشفة العقد الحالي في مسار العمليات.
                                </>
                              ) : (
                                <>
                                  Passport is registered to <span className="font-bold underline decoration-rose-400">{duplicateWorkerInfo.fullNameEn || duplicateWorkerInfo.fullNameAr}</span> [ref: <span className="font-mono font-black text-rose-900 bg-rose-200/60 px-1.5 py-0.5 rounded">{duplicateWorkerInfo.referenceCode}</span>]. New recruitment cannot start until the existing active contract is completed and archived.
                                </>
                              )}
                            </>
                          ) : (
                            <>
                              {isAr ? (
                                <>
                                  رقم الجواز مسجل مسبقاً في النظام باسم العاملة <span className="font-bold underline decoration-rose-400">{duplicateWorkerInfo.fullNameAr || duplicateWorkerInfo.fullNameEn}</span> بالرمز المرجعي <span className="font-mono font-black text-rose-900 bg-rose-200/60 px-1.5 py-0.5 rounded">[{duplicateWorkerInfo.referenceCode}]</span> وحالتها الحالية <span className="font-bold text-rose-950 bg-rose-100 px-1.5 py-0.5 rounded">({duplicateWorkerInfo.status === "published" ? "متاحة للعرض والطلب" : duplicateWorkerInfo.status})</span> ولم يسبق استقدامها بعد. يمنع منعاً باتاً تكرار إدخال السيرة الذاتية لنفس الجواز.
                                </>
                              ) : (
                                <>
                                  Passport is already registered to <span className="font-bold underline decoration-rose-400">{duplicateWorkerInfo.fullNameEn || duplicateWorkerInfo.fullNameAr}</span> [ref: <span className="font-mono font-black text-rose-900 bg-rose-200/60 px-1.5 py-0.5 rounded">{duplicateWorkerInfo.referenceCode}</span>] with status <span className="font-bold text-rose-950 bg-rose-100 px-1.5 py-0.5 rounded">({duplicateWorkerInfo.status})</span>. Duplicate profile registration is prohibited.
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-rose-200/80 text-[11px]">
                      <span className="font-bold text-rose-700 flex items-center gap-1">
                        {isAr ? "⛔ يمنع النظام تكرار السير الذاتية لنفس الجواز" : "⛔ Duplicate passport entries are restricted"}
                      </span>
                      <a
                        href={`/admin/workers`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-rose-800 hover:text-rose-950 underline decoration-rose-400 bg-white/80 px-2.5 py-1 rounded-lg border border-rose-200 shadow-2xs transition"
                      >
                        <span>{isAr ? "مراجعة وتعديل السيرة في السجل" : "Review Worker in Registry"}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}

                {passportCheckStatus !== "duplicate" && passportCheckStatus !== "can_rehire" && !isRehireMode && (
                  <span className="text-[11px] text-slate-500 block font-medium">
                    {isAr 
                      ? "المرجع الرئيسي والفريد للعاملة في النظام — يمنع النظام تكرار السير الذاتية لنفس الجواز نهائياً."
                      : "The primary and unique identifier for the worker in the system."}
                  </span>
                )}
              </div>

              {/* Worker National / Border ID */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  {isAr ? "رقم الهوية الوطنية / رقم الحدود (إن وجد)" : "National ID / Border Number (If any)"}
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.workerNationalId || ""}
                    onChange={(e) => setFormData({ ...formData, workerNationalId: e.target.value })}
                    placeholder={isAr ? "رقم الهوية في بلدها أو الحدود" : "Worker national ID or border number"}
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-mono font-medium"
                  />
                </div>
              </div>

              {/* City of Origin */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    {isAr ? "مدينة الإقامة / الأصل" : "City of Origin"}
                  </label>
                  <AutoTranslateButton
                    sourceText={formData.cityOfOrigin || ""}
                    from="auto"
                    to="en"
                    onTranslated={(translated) => {
                      setFormData((prev) => ({ ...prev, cityOfOrigin: translated }));
                    }}
                    label={isAr ? "✨ ترجم للإنجليزي" : "✨ Translate to EN"}
                  />
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.cityOfOrigin || ""}
                    onChange={(e) => setFormData({ ...formData, cityOfOrigin: e.target.value })}
                    placeholder={isAr ? "مثال: مانيلا أو أديس أبابا" : "e.g. Manila or Addis Ababa"}
                    className="w-full bg-slate-50/70 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 transition font-medium"
                  />
                </div>
              </div>

              {/* Date of Birth & Age (Auto-calculated) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* 1. Date of Birth */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#207281]" />
                      <span>{isAr ? "تاريخ الميلاد" : "Date of Birth"}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {isAr ? "يحدد العمر تلقائياً" : "Auto-calculates age"}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={formData.dateOfBirth || ""}
                      onChange={(e) => handleDateOfBirthChange(e.target.value)}
                      className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 font-mono font-medium transition cursor-pointer"
                    />
                  </div>
                </div>

                {/* 2. Age (Auto-calculated) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <span>{isAr ? "العمر (بالسنوات)" : "Age (Years)"}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      {isAr ? "محسوب تلقائياً" : "Auto-calculated"}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min={21}
                      max={55}
                      value={formData.age || ""}
                      onChange={(e) => handleAgeChange(Number(e.target.value))}
                      className="w-full bg-emerald-50/30 border border-emerald-200/90 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white focus:ring-2 focus:ring-[#207281]/15 font-mono font-black transition"
                    />
                    <span className="absolute end-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                      {isAr ? "سنة" : "yrs"}
                    </span>
                  </div>
                  {(formData.age < 21 || formData.age > 55) && (
                    <span className="text-[10px] text-rose-500 font-bold block">
                      {isAr 
                        ? "⚠️ تنبيه: اشتراطات مساند تتطلب أن يكون العمر بين 21 و 55 سنة" 
                        : "⚠️ Notice: Musaned requires candidate age between 21 and 55 years"}
                    </span>
                  )}
                </div>

              </div>

            </div>

            {/* Religion & Marital Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100">
              
              {/* Religion Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  {isAr ? "الديانة" : "Religion"} <span className="text-rose-500">*</span>
                </label>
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
                    <span>{isAr ? "مسلمة (Muslim)" : "Muslim"}</span>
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
                    <span>{isAr ? "غير مسلمة (Non-Muslim)" : "Non-Muslim"}</span>
                  </button>
                </div>
              </div>

              {/* Marital Status Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 block">
                    {isAr ? "الحالة الاجتماعية" : "Marital Status"} <span className="text-rose-500">*</span>
                  </label>
                  {(formData.numberOfKids || 0) > 0 && (
                    <span className="text-[11px] font-bold text-teal-700">
                      {isAr ? `عدد الأطفال: ${formData.numberOfKids}` : `Children count: ${formData.numberOfKids}`}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: "single", labelAr: "عزباء", labelEn: "Single" },
                    { val: "married", labelAr: "متزوجة", labelEn: "Married" },
                    { val: "divorced", labelAr: "مطلقة", labelEn: "Divorced" },
                    { val: "widowed", labelAr: "أرملة", labelEn: "Widowed" },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setFormData((prev) => ({ 
                        ...prev, 
                        maritalStatus: item.val as CreateWorkerInput["maritalStatus"],
                      }))}
                      className={`py-2.5 px-2 rounded-xl border-2 text-xs font-bold transition cursor-pointer text-center ${
                        formData.maritalStatus === item.val
                          ? "bg-[#207281]/10 border-[#207281] text-[#207281] shadow-2xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {isAr ? item.labelAr : item.labelEn}
                    </button>
                  ))}
                </div>

                {/* Number of children counter - available for all marital statuses */}
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-teal-50/70 border border-teal-200/80 animate-in fade-in duration-200">
                  <span className="text-xs font-bold text-teal-900">
                    {isAr ? "كم عدد الأطفال لدى العاملة؟" : "How many children does the worker have?"}
                  </span>
                  <div className="flex items-stretch rounded-lg border border-teal-200 bg-white overflow-hidden shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, numberOfKids: Math.max(0, (prev.numberOfKids || 0) - 1) }))}
                      className="px-3 py-1 text-slate-600 hover:bg-teal-50 font-bold transition cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={formData.numberOfKids || 0}
                      onChange={(e) => setFormData({ ...formData, numberOfKids: Math.max(0, Number(e.target.value)) })}
                      className="w-12 px-2 py-1 text-xs font-mono font-bold text-slate-900 text-center focus:outline-none border-x border-teal-200"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, numberOfKids: (prev.numberOfKids || 0) + 1 }))}
                      className="px-3 py-1 text-slate-600 hover:bg-teal-50 font-bold transition cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Measurements & Languages */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-3 border-t border-slate-100">
              
              {/* 1. Height with clean Addon & Unit Switcher */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    {isAr ? "الطول" : "Height"}
                  </label>
                  <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setHeightUnit("cm")}
                      className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                        heightUnit === "cm"
                          ? "bg-[#207281] text-white shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {isAr ? "سم (cm)" : "cm"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeightUnit("in")}
                      className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                        heightUnit === "in"
                          ? "bg-[#207281] text-white shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {isAr ? "إنش (in)" : "in"}
                    </button>
                  </div>
                </div>

                <div className="flex items-stretch rounded-xl border border-slate-200 bg-slate-50/70 focus-within:border-[#207281] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#207281]/15 overflow-hidden transition shadow-2xs">
                  <input
                    type="number"
                    step={heightUnit === "cm" ? "1" : "0.5"}
                    value={displayedHeight}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    placeholder={heightUnit === "cm" ? "160" : "63"}
                    className="w-full bg-transparent px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none text-start font-mono"
                  />
                  <span className="inline-flex items-center px-3 bg-slate-100/90 border-s border-slate-200 text-xs font-bold text-slate-600 select-none shrink-0">
                    {heightUnit === "cm" ? (isAr ? "سم" : "cm") : (isAr ? "إنش" : "in")}
                  </span>
                </div>

                {Boolean(formData.heightCm && formData.heightCm > 0) && (
                  <span className="text-[10px] text-slate-400 font-sans block mt-1">
                    {isAr ? (
                      heightUnit === "cm"
                        ? `يعادل: ${Math.round((formData.heightCm || 0) / 2.54)} إنش`
                        : `يعادل: ${formData.heightCm || 0} سم`
                    ) : (
                      heightUnit === "cm"
                        ? `Equiv: ${Math.round((formData.heightCm || 0) / 2.54)} in`
                        : `Equiv: ${formData.heightCm || 0} cm`
                    )}
                  </span>
                )}
              </div>

              {/* 2. Weight with clean Addon */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {isAr ? "الوزن" : "Weight"}
                </label>
                <div className="flex items-stretch rounded-xl border border-slate-200 bg-slate-50/70 focus-within:border-[#207281] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#207281]/15 overflow-hidden transition shadow-2xs">
                  <input
                    type="number"
                    min={35}
                    max={150}
                    value={formData.weightKg || ""}
                    onChange={(e) => setFormData({ ...formData, weightKg: Math.round(Number(e.target.value)) })}
                    placeholder="55"
                    className="w-full bg-transparent px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none text-start font-mono"
                  />
                  <span className="inline-flex items-center px-3 bg-slate-100/90 border-s border-slate-200 text-xs font-bold text-slate-600 select-none shrink-0">
                    {isAr ? "كجم" : "kg"}
                  </span>
                </div>
              </div>

              {/* 3. Arabic Language Level */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {isAr ? "اللغة العربية" : "Arabic Proficiency"}
                </label>
                <select
                  value={formData.arabicLevel}
                  onChange={(e) => setFormData({ ...formData, arabicLevel: e.target.value as CreateWorkerInput["arabicLevel"] })}
                  className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#207281] focus:bg-white cursor-pointer shadow-2xs h-[38px]"
                >
                  <option value="none">{isAr ? "لا تجيد العربية" : "Does not speak Arabic"}</option>
                  <option value="basic">{isAr ? "مبادئ بسيطة" : "Basic understanding"}</option>
                  <option value="good">{isAr ? "جيد جداً" : "Good"}</option>
                  <option value="fluent">{isAr ? "طلاقة ممتازة" : "Fluent"}</option>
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
                <h3 className="text-sm font-black text-slate-900">
                  {isAr ? "هل تملك العاملة خبرات عمل سابقة (Work Experience)؟" : "Does the candidate have previous work experience?"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isAr 
                    ? "حدد ما إذا كانت العاملة مستقدمة لأول مرة (First Timer) أو تملك خبرات مهنية سابقة (Experienced)" 
                    : "Specify whether the worker is a First Timer or has prior professional experience"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHasExperience(false);
                    setExperiences([]);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                    !hasExperience
                      ? "bg-[#207281] border-[#207281] text-white shadow-2xs"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {isAr ? "استقدام لأول مرة (First Timer)" : "First Timer (New to work)"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHasExperience(true);
                    if (experiences.length === 0) addExperienceItem();
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                    hasExperience
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-2xs"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {isAr ? "تملك خبرات سابقة (Experienced)" : "Experienced (Previous work)"}
                </button>
              </div>
            </div>

            {hasExperience && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-800">
                    {isAr ? "قائمة الخبرات المسجلة" : "Registered Work Experiences"}
                  </h4>
                  <button
                    type="button"
                    onClick={addExperienceItem}
                    className="px-3.5 py-1.5 rounded-xl bg-[#207281] hover:bg-[#185864] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? "إضافة خبرة أخرى" : "Add Another Experience"}</span>
                  </button>
                </div>

                {experiences.map((exp, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-black text-[#207281] font-mono">
                        {isAr ? `الخبرة #${idx + 1}` : `Experience #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeExperienceItem(idx)}
                        className="text-rose-600 hover:text-rose-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {isAr ? "حذف" : "Remove"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-600 block mb-1 font-bold">
                          {isAr ? "الدولة أو جهة العمل" : "Country / Workplace"}
                        </label>
                        <input
                          type="text"
                          value={exp.country}
                          onChange={(e) => updateExperienceItem(idx, "country", e.target.value)}
                          placeholder={isAr ? "مثال: السعودية، الأردن، الإمارات، سنغافورة..." : "e.g. Saudi Arabia, Jordan, UAE, Singapore..."}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-600 block mb-1 font-bold">
                          {isAr ? "المسمى الوظيفي" : "Job Title / Role"}
                        </label>
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) => updateExperienceItem(idx, "position", e.target.value)}
                          placeholder={isAr ? "مثال: عاملة منزلية ورعاية أطفال" : "e.g. Domestic Housekeeper & Childcare"}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-600 block mb-1 font-bold">
                          {isAr ? "المدة (سنوات)" : "Duration (Years)"}
                        </label>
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
                {isAr ? "مصفوفة المهارات والقدرات (نموذج مساند الرسمي)" : "Skills & Capabilities Matrix (Official Musaned Model)"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAr 
                  ? "فعل المهارات والقدرات الفعلية التي تجيدها العاملة وستظهر في بطاقة السيرة للعميل" 
                  : "Enable verified skills and capabilities to display on the client CV card"}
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "رعاية الأطفال (Childcare)" : "Childcare (Children Care)"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "التعامل مع الأطفال والأنشطة اليومية" : "Handling children and daily routines"}
                    </span>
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "رعاية كبار السن (Elderly Care)" : "Elderly Care"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "مساعدة كبار السن والاهتمام الصحي" : "Assisting elderly and health care"}
                    </span>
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "الطبخ وإعداد الوجبات (Cooking)" : "Cooking & Meal Preparation"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "إجادة الطهي وإعداد الوجبات الأساسية" : "Cooking and basic meal preparation"}
                    </span>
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "الرغبة في تعلم الطبخ السعودي" : "Willingness to Learn Saudi Cuisine"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "استعداد تام لتعلم الوصفات السعودية" : "Ready to learn Saudi traditional recipes"}
                    </span>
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "التنظيف والترتيب (Cleaning)" : "Cleaning & Housekeeping"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "ترتيب الغرف والصالونات والتعقيم المنزلي" : "Room organizing and household sanitization"}
                    </span>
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "الغسيل والكي (Washing/Ironing)" : "Washing & Ironing"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "غسيل الملابس وكي العبايات والأقمشة" : "Laundry and ironing clothes and fabrics"}
                    </span>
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "العناية بالرضع حديثي الولادة" : "Newborn & Infant Care"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "تغذية وتبديل ومتابعة نوم الرضع" : "Feeding, changing and infant sleep monitoring"}
                    </span>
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
                    <span className="font-bold text-sm block text-slate-900">
                      {isAr ? "رعاية ذوي الاحتياجات الخاصة" : "Special Needs Care"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? "رعاية ومتابعة الحالات الخاصة والصحية" : "Care and supervision of special health cases"}
                    </span>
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
                {isAr ? "الوسائط الأربعة المعتمدة للسيرة الذاتية (Cloudflare R2)" : "The 4 Essential CV Media Assets (Cloudflare R2)"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAr 
                  ? "رفع فوري لسحابة R2 مع حفظ الروابط وتوليد المعاينة المباشرة:" 
                  : "Direct Cloudflare R2 upload with link storage and live preview:"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* 1. Portrait Photo */}
              <MediaUploaderCard
                title={isAr ? "1. صورة شخصية للوجه (Portrait Photo)" : "1. Portrait Headshot Photo"}
                description={isAr ? "صورة واضحة للوجه بخلفية محايدة (أبعاد 3:4 أو 1:1)" : "Clear facial photo with neutral background (3:4 or 1:1 aspect ratio)"}
                folder="personal-photos"
                accept="image/*"
                required
                value={formData.personalPhotoUrl}
                onChange={(url) => setFormData({ ...formData, personalPhotoUrl: url })}
              />

              {/* 2. Standing Photo (Optional) */}
              <MediaUploaderCard
                title={isAr ? "2. صورة وقوف كاملة (Full Body Photo)" : "2. Full Body Standing Photo"}
                description={isAr ? "صورة تظهر العاملة واقفة بالزي الكامل المحتشم (اختياري)" : "Full length photo standing in appropriate attire (optional)"}
                folder="standing-photos"
                accept="image/*"
                value={formData.standingPhotoUrl || ""}
                onChange={(url) => setFormData({ ...formData, standingPhotoUrl: url })}
              />

              {/* 3. Passport Photo (Optional) */}
              <MediaUploaderCard
                title={isAr ? "3. صورة واضحة لجواز السفر (Passport Scan)" : "3. Clear Passport Scan"}
                description={isAr ? "صورة عالية الوضوح لصفحة البيانات وتوقيع الجواز (اختياري)" : "High resolution scan of bio page and signature (optional)"}
                folder="passport-scans"
                accept="image/*,application/pdf"
                value={formData.passportPhotoUrl || ""}
                onChange={(url) => setFormData({ ...formData, passportPhotoUrl: url })}
              />

              {/* 4. Video */}
              <MediaUploaderCard
                title={isAr ? "4. فيديو المقابلة والمهارات (Interview Video)" : "4. Skills & Interview Video"}
                description={isAr ? "مقطع فيديو مسجل للعاملة يتحدث عن نفسها ومهاراتها (MP4/WebM)" : "Recorded interview clip showcasing language and skills (MP4/WebM)"}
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
                {isAr ? "التسعير والاعتماد والمراجعة النهائية" : "Pricing, Approval & Final Review"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAr ? "راجع بطاقة السيرة قبل حفظها واعتمادها في النظام" : "Review candidate CV profile card before confirming and saving"}
              </p>
            </div>

            {/* Pricing Section */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
              <h3 className="text-xs font-black text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#207281]" />
                {isAr ? "إعدادات الوكالة والتسعير" : "Agency Settings & Pricing"}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                <div className="sm:col-span-1">
                  <label className="text-xs text-slate-700 block mb-1 font-bold">
                    {isAr ? "مكتب التعاقد الخارجي" : "External Agency"}
                  </label>
                  {userRole === "external_agency" ? (
                    <div className="w-full bg-slate-100/90 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-slate-900 font-bold flex items-center justify-between">
                      <span className="truncate">
                        {isAr 
                          ? (selectedAgency?.nameAr || currentUserAgencyName || "المكتب الخارجي المعتمد")
                          : (selectedAgency?.nameEn || currentUserAgencyName || selectedAgency?.nameAr || "Authorized External Agency")}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-sans font-bold shrink-0">
                        {isAr ? currentNat.nameAr : currentNat.nameEn}
                      </span>
                    </div>
                  ) : (
                    <AgencySelectDropdown
                      agencies={agencies}
                      selectedAgencyId={formData.agencyId}
                      onSelectAgency={handleSelectAgency}
                    />
                  )}
                </div>

                <div>
                  <label className="text-xs text-slate-700 block mb-1 font-bold">
                    {isAr ? "الراتب الشهري (ر.س)" : "Monthly Salary (SAR)"}
                  </label>
                  <input
                    type="number"
                    value={formData.monthlySalary}
                    onChange={(e) => setFormData({ ...formData, monthlySalary: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-black shadow-2xs"
                  />
                </div>

                {(userRole === "admin" || userRole === "employee") && (
                  <div>
                    <label className="text-xs text-slate-700 block mb-1 font-bold">
                      {isAr ? "سعر الاستقدام الشامل للضريبة" : "Recruitment Price (VAT Incl.)"}
                    </label>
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
                      <h4 className="text-lg font-black text-slate-900">
                        {(isAr ? formData.fullNameAr : formData.fullNameEn) || formData.fullNameEn || formData.fullNameAr}
                      </h4>
                      <img
                        src={currentNat.flagUrl}
                        alt={isAr ? currentNat.nameAr : currentNat.nameEn}
                        className="w-6 h-4 rounded object-cover border border-slate-200 shadow-2xs"
                      />
                    </div>
                    <p className="text-xs text-slate-500 font-sans font-medium">{formData.fullNameEn}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-700 font-medium flex-wrap">
                      <span>{isAr ? "رقم الجواز:" : "Passport:"} <strong className="font-mono text-[#207281] font-bold">{formData.passportNumber}</strong></span>
                      <span>•</span>
                      <span>{isAr ? `${formData.age} سنة` : `${formData.age} yrs`}</span>
                      <span>•</span>
                      <span>{formData.religion === "muslim" ? (isAr ? "مسلمة" : "Muslim") : (isAr ? "غير مسلمة" : "Non-Muslim")}</span>
                      <span>•</span>
                      <span>
                        {formData.maritalStatus === "single" ? (isAr ? "عزباء" : "Single") :
                         formData.maritalStatus === "married" ? (isAr ? "متزوجة" : "Married") :
                         formData.maritalStatus === "divorced" ? (isAr ? "مطلقة" : "Divorced") : (isAr ? "أرملة" : "Widowed")}
                        {(formData.numberOfKids || 0) > 0 ? (isAr ? ` (${formData.numberOfKids} أطفال)` : ` (${formData.numberOfKids} kids)`) : ""}
                      </span>
                      <span>•</span>
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                        hasExperience
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}>
                        {hasExperience 
                          ? (isAr ? `تملك خبرات سابقة (${experiences.length})` : `Experienced (${experiences.length})`) 
                          : (isAr ? "استقدام لأول مرة" : "First Timer")}
                      </span>
                    </div>
                  </div>
                </div>

                {(userRole === "admin" || userRole === "employee") && (
                  <div className="text-start sm:text-end">
                    <div className="text-xs text-slate-500 font-medium">
                      {isAr ? "سعر الاستقدام المعتمد" : "Approved Recruitment Price"}
                    </div>
                    <div className="text-2xl font-black text-emerald-700 font-mono mt-0.5">
                      {Number(formData.recruitmentPrice).toLocaleString()} {isAr ? "ر.س" : "SAR"}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {isAr ? "شامل ضريبة القيمة المضافة" : "Inclusive of VAT"}
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Media Verification Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">
                    {isAr ? "صورة الوجه" : "Portrait Photo"}
                  </span>
                  <span className="text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5">
                    <Check className="w-3.5 h-3.5" /> {isAr ? "تم الرفع" : "Uploaded"}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">
                    {isAr ? "صورة الوقوف" : "Full Body"}
                  </span>
                  <span className={formData.standingPhotoUrl ? "text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5" : "text-slate-400 font-medium mt-0.5 inline-block text-[11px]"}>
                    {formData.standingPhotoUrl ? <><Check className="w-3.5 h-3.5" /> {isAr ? "تم الرفع" : "Uploaded"}</> : (isAr ? "غير متوفر (اختياري)" : "Not provided (optional)")}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">
                    {isAr ? "صورة الجواز" : "Passport Scan"}
                  </span>
                  <span className={formData.passportPhotoUrl ? "text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5" : "text-slate-400 font-medium mt-0.5 inline-block text-[11px]"}>
                    {formData.passportPhotoUrl ? <><Check className="w-3.5 h-3.5" /> {isAr ? "تم الرفع" : "Uploaded"}</> : (isAr ? "غير متوفر (اختياري)" : "Not provided (optional)")}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block text-[11px]">
                    {isAr ? "فيديو المقابلة" : "Interview Video"}
                  </span>
                  <span className={formData.videoUrl ? "text-emerald-700 font-bold inline-flex items-center gap-1 mt-0.5" : "text-slate-400 font-medium mt-0.5 inline-block text-[11px]"}>
                    {formData.videoUrl ? <><Check className="w-3.5 h-3.5" /> {isAr ? "تم الرفع" : "Uploaded"}</> : (isAr ? "غير متوفر (اختياري)" : "Not provided (optional)")}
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
              {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{isAr ? "السابق" : "Previous"}</span>
            </button>
          ) : <div />}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#0a2c3d] via-[#124254] to-[#207281] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 transition shadow-md shadow-[#0a2c3d]/15 cursor-pointer active:scale-95"
            >
              <span>{isAr ? "المتابعة للخطوة التالية" : "Continue to Next Step"}</span>
              {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-700 to-[#207281] hover:opacity-95 text-white text-sm font-black flex items-center gap-2.5 transition shadow-lg shadow-emerald-900/20 disabled:opacity-50 cursor-pointer active:scale-95"
            >
              <Save className="w-5 h-5" />
              <span>
                {isSubmitting 
                  ? (isAr ? "جاري الاعتماد والحفظ في مساند..." : "Submitting to Musaned...") 
                  : (isAr ? "اعتماد وحفظ السيرة الذاتية" : "Confirm & Save Worker CV")}
              </span>
            </button>
          )}
        </div>

      </div>

      {/* Musaned Official CV Auto-Import Modal */}
      {isMusanedModalOpen && (
        <MusanedCvUploadModal
          onClose={() => setIsMusanedModalOpen(false)}
          onApply={handleApplyMusanedCv}
        />
      )}

    </div>
  );
}
