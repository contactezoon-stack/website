"use client";

import React, { useState } from "react";
import { X, UserPlus, Shield, ShieldCheck, Mail, Phone, Lock, Building2, UserCheck, AlertCircle } from "lucide-react";
import { UserRole } from "@/lib/auth/roles";
import { createAdminUserAction } from "@/lib/actions/users-admin";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  agenciesList: { id: string; nameAr: string; nameEn: string; country: string }[];
}

export function AddUserModal({
  isOpen,
  onClose,
  onSuccess,
  agenciesList,
}: AddUserModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("employee");
  const [phone, setPhone] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim()) {
      setError("يرجى إدخال اسم المستخدم والبريد الإلكتروني");
      return;
    }

    if (password && password.length < 6) {
      setError("كلمة المرور يجب أن لا تقل عن 6 خانات");
      return;
    }

    if (role === "external_agency" && !agencyId) {
      setError("يرجى اختيار الوكالة الخارجية التابع لها هذا الحساب");
      return;
    }

    setLoading(true);
    try {
      const res = await createAdminUserAction({
        name: name.trim(),
        email: email.trim(),
        password: password.trim() || undefined,
        role,
        phone: phone.trim() || undefined,
        agencyId: role === "external_agency" ? agencyId : undefined,
        isActive,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || "فشلت عملية إنشاء الحساب");
      }
    } catch (err: any) {
      setError(err?.message || "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                إضافة عضو فريق أو مستخدم جديد
              </h3>
              <p className="text-xs text-slate-400">
                تسجيل مستخدم وتعيين الدور والصلاحيات وكلمة المرور
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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

          {/* Full Name */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              الاسم الكامل <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: سارة القحطاني / فهد التميمي"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              البريد الإلكتروني (اسم المستخدم) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@kafaa-recruitment.com"
                className="w-full pr-10 pl-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 direction-ltr text-right"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              كلمة المرور (6 خانات على الأقل)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة مرور الحساب..."
                className="w-full pr-10 pl-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              إذا تُركت فارغة، لن يتمكن المستخدم من الدخول التقليدي حتى تعيين كلمة مرور.
            </p>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              الدور والصلاحية <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("employee")}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  role === "employee"
                    ? "bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-blue-200 shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>موظف عمليات واستقدام</span>
                  {role === "employee" && <UserCheck className="w-4 h-4 text-blue-600" />}
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  السير، الحجوزات، ومسار مساند
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  role === "admin"
                    ? "bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-900 dark:text-purple-200 shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>مدير عام (Admin)</span>
                  {role === "admin" && <Shield className="w-4 h-4 text-purple-600" />}
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  كامل الصلاحيات والإعدادات
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("external_agency")}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  role === "external_agency"
                    ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-200 shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>وكيل خارجي (Agency)</span>
                  {role === "external_agency" && <Building2 className="w-4 h-4 text-amber-600" />}
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  بوابة المكتب الخارجي فقط
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("client")}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  role === "client"
                    ? "bg-slate-200 dark:bg-slate-700 border-slate-400 text-slate-900 dark:text-white shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>عميل (Client)</span>
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  تتبع رحلة العاملة والموقع
                </div>
              </button>
            </div>

            <div className="mt-2.5 px-3 py-2 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/70 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
              <span>
                يمكنك بعد إضافة المستخدم تخصيص الصلاحيات الفردية الدقيقة للأقسام الـ 11 عبر زر <strong>"الصلاحيات"</strong>.
              </span>
            </div>
          </div>

          {/* Agency Linkage if External Agency */}
          {role === "external_agency" && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                الوكالة الخارجية التابع لها <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={agencyId}
                onChange={(e) => setAgencyId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 cursor-pointer"
              >
                <option value="">-- اختر الوكالة الخارجية من القائمة --</option>
                {agenciesList.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.nameAr} - {ag.nameEn} ({ag.country})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Phone */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              رقم الجوال
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XXXXXXXX أو +966XXXXXXXXX"
                className="w-full pr-10 pl-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 direction-ltr text-right"
              />
            </div>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <div className="font-bold text-slate-800 dark:text-white">حالة الحساب</div>
              <div className="text-[10px] text-slate-400">
                {isActive ? "الحساب نشط ويمكنه الدخول فوراً" : "الحساب موقوف ولن يتمكن من الدخول"}
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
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
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#207281] hover:bg-[#1a5d6a] text-white font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>{loading ? "جاري الحفظ..." : "حفظ وإنشاء المستخدم"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
