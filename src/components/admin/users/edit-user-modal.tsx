"use client";

import React, { useState, useEffect } from "react";
import { X, Edit3, Shield, Mail, Phone, Lock, Building2, UserCheck, AlertCircle, KeyRound, Check, MessageCircle, Headphones } from "lucide-react";
import { UserRole } from "@/lib/auth/roles";
import { updateAdminUserAction } from "@/lib/actions/users-admin";
import type { AdminUserItem } from "@/types/user-admin";
import { useTranslation } from "@/i18n/context";

interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user: AdminUserItem | null;
  currentUserId: string;
  agenciesList: { id: string; nameAr: string; nameEn: string; country: string }[];
  onOpenPermissionsModal?: (user: AdminUserItem) => void;
}

export function EditUserModal({
  isOpen,
  onClose,
  onSuccess,
  user,
  currentUserId,
  agenciesList,
  onOpenPermissionsModal,
}: EditUserModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("employee");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [jobTitle, setJobTitle] = useState("خدمة العملاء والمبيعات");
  const [showInSupport, setShowInSupport] = useState(true);
  const [agencyId, setAgencyId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      setName(user.name || "");
      setNameEn(user.nameEn || "");
      setEmail(user.email || "");
      setRole(user.role);
      setPhone(user.phone || "");
      setWhatsapp(user.whatsapp || user.phone || "");
      setJobTitle(user.jobTitle || "خدمة العملاء والمبيعات");
      setShowInSupport(user.showInSupport !== undefined ? user.showInSupport : user.role === "employee");
      setAgencyId(user.agencyId || "");
      setIsActive(user.isActive);
      setPassword(user.savedPassword || "");
      setError(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user]);

  if (!isOpen || !user) return null;

  const isSelf = user.id === currentUserId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim()) {
      setError(isAr ? "يرجى إدخال اسم المستخدم والبريد الإلكتروني" : "Please enter user name and email");
      return;
    }

    if (password && password.length < 6) {
      setError(isAr ? "كلمة المرور يجب أن لا تقل عن 6 خانات" : "Password must be at least 6 characters");
      return;
    }

    if (role === "employee") {
      if (!phone.trim()) {
        setError(isAr ? "يرجى إدخال رقم الاتصال المباشر للموظف لعرضه في بطاقات خدمة العملاء بالموقع العام" : "Please enter direct phone number for support display");
        return;
      }
      if (!whatsapp.trim()) {
        setError(isAr ? "يرجى إدخال رقم الواتساب المباشر للموظف للتواصل الفوري" : "Please enter direct WhatsApp number for employee");
        return;
      }
    }

    if (phone.trim().length > 20) {
      setError(isAr ? "رقم الاتصال يجب ألا يتجاوز 20 خانة" : "Phone number must not exceed 20 characters");
      return;
    }

    if (role === "external_agency" && !agencyId) {
      setError(isAr ? "يرجى اختيار الوكالة الخارجية التابع لها هذا الحساب" : "Please select the overseas agency for this account");
      return;
    }

    setLoading(true);
    try {
      const res = await updateAdminUserAction(user.id, {
        name: name.trim(),
        nameEn: nameEn.trim() || undefined,
        email: email.trim(),
        password: password.trim() || undefined,
        role: isSelf ? undefined : role, // don't allow changing own role to lock oneself out
        phone: phone.trim() || undefined,
        whatsapp: whatsapp.trim() || phone.trim() || undefined,
        jobTitle: jobTitle.trim() || "خدمة العملاء والمبيعات",
        showInSupport: role === "employee" ? showInSupport : false,
        agencyId: role === "external_agency" ? agencyId : null,
        isActive: isSelf ? true : isActive,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || (isAr ? "فشلت عملية تحديث البيانات" : "Failed to update user account"));
      }
    } catch (err: unknown) {
      setError(err instanceof Error && err.message ? err.message : (isAr ? "حدث خطأ غير متوقع" : "An unexpected error occurred"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200" dir={direction}>
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isAr ? `تعديل بيانات المستخدم: ${user.name}` : `Edit User Details: ${user.name}`}
              </h3>
              <p className="text-xs text-slate-400">
                {isAr ? "تحديث الدور، بيانات الاتصال، وكلمة المرور" : "Update role, contact details & password"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isSelf && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-[11px]">
              {isAr
                ? "⚠️ أنت تقوم بتعديل حسابك الشخصي النشط حالياً. لا يمكنك تغيير دورك أو تعطيل حسابك."
                : "⚠️ You are editing your currently active personal account. You cannot change your role or suspend your account."}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {isAr ? "الاسم الكامل" : "Full Name"} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {isAr ? "البريد الإلكتروني" : "Email Address"} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3.5" : "left-3.5"}`} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 direction-ltr ${
                  isAr ? "pr-10 pl-3.5 text-right" : "pl-10 pr-3.5 text-left"
                }`}
              />
            </div>
          </div>

          {/* Password (Reset / Update) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                {isAr ? "كلمة المرور" : "Password"}
              </label>
              <span className="text-[10px] text-slate-400">
                {user.hasPasswordAccount
                  ? isAr ? "يوجد كلمة مرور مسجلة" : "Password already configured"
                  : isAr ? "لم يتم تسجيل كلمة مرور بعد" : "No password set yet"}
              </span>
            </div>
            <div className="relative">
              <Lock className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3.5" : "left-3.5"}`} />
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isAr ? "اتركها كما هي، أو أدخل كلمة مرور جديدة لتحديثها..." : "Leave as is, or enter new password..."}
                className={`w-full py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 ${
                  isAr ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
                }`}
              />
            </div>
          </div>

          {/* Role Selection (Disabled for self) */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {isAr ? "الدور والصلاحية" : "Role & Permissions"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSelf}
                onClick={() => setRole("employee")}
                className={`p-3 rounded-xl border text-start transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
                  role === "employee"
                    ? "bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-blue-200 shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>{isAr ? "موظف عمليات واستقدام" : "Operations Employee"}</span>
                  {role === "employee" && <UserCheck className="w-4 h-4 text-blue-600" />}
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  {isAr ? "السير، الحجوزات، ومسار مساند" : "CVs, bookings & Musaned"}
                </div>
              </button>

              <button
                type="button"
                disabled={isSelf}
                onClick={() => setRole("admin")}
                className={`p-3 rounded-xl border text-start transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
                  role === "admin"
                    ? "bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-900 dark:text-purple-200 shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>{isAr ? "مدير عام (Admin)" : "System Admin"}</span>
                  {role === "admin" && <Shield className="w-4 h-4 text-purple-600" />}
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  {isAr ? "كامل الصلاحيات والإعدادات" : "Full access & settings"}
                </div>
              </button>

              <button
                type="button"
                disabled={isSelf}
                onClick={() => setRole("external_agency")}
                className={`p-3 rounded-xl border text-start transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
                  role === "external_agency"
                    ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-200 shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>{isAr ? "وكيل خارجي (Agency)" : "Overseas Agency"}</span>
                  {role === "external_agency" && <Building2 className="w-4 h-4 text-amber-600" />}
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  {isAr ? "بوابة المكتب الخارجي فقط" : "Agency portal access only"}
                </div>
              </button>

              <button
                type="button"
                disabled={isSelf}
                onClick={() => setRole("client")}
                className={`p-3 rounded-xl border text-start transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
                  role === "client"
                    ? "bg-slate-200 dark:bg-slate-700 border-slate-400 text-slate-900 dark:text-white shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>{isAr ? "عميل (Client)" : "Client"}</span>
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  {isAr ? "تتبع رحلة العاملة" : "Track worker progress"}
                </div>
              </button>
            </div>

            {/* Custom Individual Permissions Button */}
            {onOpenPermissionsModal && (
              <div className="mt-3 p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {isAr ? "الصلاحيات الفردية للمستخدم" : "User Custom Permissions"}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isAr ? "تحديد الأقسام المسموحة والمحظورة الـ 11 بدقة" : "Configure access for all 11 modules"}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPermissionsModal(user);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition flex items-center gap-1 shrink-0 cursor-pointer shadow-2xs"
                >
                  <span>{isAr ? "تخصيص الصلاحيات" : "Customize Permissions"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Agency Linkage if External Agency */}
          {role === "external_agency" && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "الوكالة الخارجية التابع لها" : "Affiliated Overseas Agency"} <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={agencyId}
                onChange={(e) => setAgencyId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 cursor-pointer"
              >
                <option value="">{isAr ? "-- اختر الوكالة الخارجية من القائمة --" : "-- Select overseas agency from list --"}</option>
                {agenciesList.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.nameAr} - {ag.nameEn} ({ag.country})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Employee Support Fields OR Regular Phone */}
          {role === "employee" ? (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/80 via-white to-teal-50/50 dark:from-blue-950/30 dark:via-slate-900 dark:to-teal-950/20 border-2 border-blue-200/80 dark:border-blue-900/60 space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between pb-2 border-b border-blue-100 dark:border-blue-900/50">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#207281] text-white flex items-center justify-center">
                    <Headphones className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white text-xs">
                      {isAr ? "بيانات التواصل وخدمة العملاء المباشرة" : "Direct Contact & Support Details"}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isAr
                        ? "تظهر هذه البيانات مباشرة في بطاقات 'خدمة العملاء والمبيعات' بالموقع العام"
                        : "Appears on Customer Support cards on the public website"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Phone & WhatsApp Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Direct Call Phone */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? "رقم الاتصال المباشر" : "Direct Phone Number"} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className={`w-4 h-4 text-blue-600 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3.5" : "left-3.5"}`} />
                    <input
                      type="tel"
                      required
                      maxLength={20}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0532986666"
                      className={`w-full py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-bold focus:outline-hidden focus:border-blue-600 direction-ltr ${
                        isAr ? "pr-10 pl-3.5 text-right" : "pl-10 pr-3.5 text-left"
                      }`}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">{isAr ? "يُشغّل زر الاتصال الهاتفي المباشر" : "Enables direct phone calling"}</div>
                </div>

                {/* WhatsApp Number */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      {isAr ? "رقم الواتساب المباشر" : "Direct WhatsApp"} <span className="text-rose-500">*</span>
                    </label>
                    {phone && (
                      <button
                        type="button"
                        onClick={() => setWhatsapp(phone)}
                        className="text-[10px] text-blue-600 hover:underline font-bold cursor-pointer"
                      >
                        {isAr ? "مطابق للاتصال؟" : "Same as phone?"}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <MessageCircle className={`w-4 h-4 text-emerald-600 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3.5" : "left-3.5"}`} />
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder={isAr ? "0532986666 أو 966532986666" : "0532986666 or 966532986666"}
                      className={`w-full py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-bold focus:outline-hidden focus:border-emerald-600 direction-ltr ${
                        isAr ? "pr-10 pl-3.5 text-right" : "pl-10 pr-3.5 text-left"
                      }`}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">{isAr ? "يفتح محادثة واتساب فوري للعميل" : "Launches instant WhatsApp chat"}</div>
                </div>
              </div>

              {/* Job Title & English Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? "المسمى الوظيفي" : "Job Title"}
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder={isAr ? "خدمة العملاء والمبيعات" : "Customer Support & Sales"}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-blue-600 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? "الاسم بالإنجليزية (اختياري)" : "English Name (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="Mr. Mohammed"
                    className={`w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-blue-600 text-xs direction-ltr ${
                      isAr ? "text-right" : "text-left"
                    }`}
                  />
                </div>
              </div>

              {/* Show in Public Support Checkbox */}
              <label className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 dark:bg-slate-850/80 border border-blue-100 dark:border-blue-900/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInSupport}
                  onChange={(e) => setShowInSupport(e.target.checked)}
                  className="w-4 h-4 rounded text-[#207281] focus:ring-0 cursor-pointer"
                />
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  {isAr
                    ? "إظهار بطاقة هذا الموظف في قسم خدمة العملاء والمبيعات بالموقع العام"
                    : "Show this employee card in the public website Customer Support section"}
                </span>
              </label>
            </div>
          ) : (
            /* Regular Phone for other roles */
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {isAr ? "رقم الجوال" : "Phone Number"}
              </label>
              <div className="relative">
                <Phone className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3.5" : "left-3.5"}`} />
                <input
                  type="tel"
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className={`w-full py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 direction-ltr ${
                    isAr ? "pr-10 pl-3.5 text-right" : "pl-10 pr-3.5 text-left"
                  }`}
                />
              </div>
            </div>
          )}

          {/* Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <div className="font-bold text-slate-800 dark:text-white">{isAr ? "حالة الحساب" : "Account Status"}</div>
              <div className="text-[10px] text-slate-400">
                {isActive
                  ? isAr ? "الحساب نشط حالياً" : "Account is currently active"
                  : isAr ? "الحساب موقوف ولن يتمكن من الدخول" : "Account is suspended, login blocked"}
              </div>
            </div>
            <label className={`relative inline-flex items-center ${isSelf ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                disabled={isSelf}
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-600" />
            </label>
          </div>

          {/* Submit Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{loading ? (isAr ? "جاري الحفظ..." : "Saving...") : (isAr ? "حفظ التعديلات" : "Save Changes")}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
