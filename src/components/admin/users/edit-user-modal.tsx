"use client";

import React, { useState, useEffect } from "react";
import { X, Edit3, Shield, Mail, Phone, Lock, Building2, UserCheck, AlertCircle, KeyRound, Check } from "lucide-react";
import { UserRole } from "@/lib/auth/roles";
import { updateAdminUserAction } from "@/lib/actions/users-admin";
import type { AdminUserItem } from "@/types/user-admin";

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("employee");
  const [phone, setPhone] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setRole(user.role);
      setPhone(user.phone || "");
      setAgencyId(user.agencyId || "");
      setIsActive(user.isActive);
      setPassword(user.savedPassword || "");
      setError(null);
    }
  }, [user]);

  if (!isOpen || !user) return null;

  const isSelf = user.id === currentUserId;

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
      const res = await updateAdminUserAction(user.id, {
        name: name.trim(),
        email: email.trim(),
        password: password.trim() || undefined,
        role: isSelf ? undefined : role, // don't allow changing own role to lock oneself out
        phone: phone.trim() || undefined,
        agencyId: role === "external_agency" ? agencyId : null,
        isActive: isSelf ? true : isActive,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || "فشلت عملية تحديث البيانات");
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
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                تعديل بيانات المستخدم: {user.name}
              </h3>
              <p className="text-xs text-slate-400">
                تحديث الدور، بيانات الاتصال، وكلمة المرور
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

          {isSelf && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-[11px]">
              ⚠️ أنت تقوم بتعديل حسابك الشخصي النشط حالياً. لا يمكنك تغيير دورك أو تعطيل حسابك.
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              الاسم الكامل <span className="text-rose-500">*</span>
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
              البريد الإلكتروني <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pr-10 pl-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 direction-ltr text-right"
              />
            </div>
          </div>

          {/* Password (Reset / Update) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                كلمة المرور
              </label>
              <span className="text-[10px] text-slate-400">
                {user.hasPasswordAccount ? "يوجد كلمة مرور مسجلة" : "لم يتم تسجيل كلمة مرور بعد"}
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="اتركها كما هي، أو أدخل كلمة مرور جديدة لتحديثها..."
                className="w-full pr-10 pl-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Role Selection (Disabled for self) */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              الدور والصلاحية
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSelf}
                onClick={() => setRole("employee")}
                className={`p-3 rounded-xl border text-right transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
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
                disabled={isSelf}
                onClick={() => setRole("admin")}
                className={`p-3 rounded-xl border text-right transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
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
                disabled={isSelf}
                onClick={() => setRole("external_agency")}
                className={`p-3 rounded-xl border text-right transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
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
                disabled={isSelf}
                onClick={() => setRole("client")}
                className={`p-3 rounded-xl border text-right transition-all ${
                  isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
                  role === "client"
                    ? "bg-slate-200 dark:bg-slate-700 border-slate-400 text-slate-900 dark:text-white shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>عميل (Client)</span>
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  تتبع رحلة العاملة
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
                      الصلاحيات الفردية للمستخدم
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      تحديد الأقسام المسموحة والمحظورة الـ 11 بدقة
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
                  <span>تخصيص الصلاحيات</span>
                </button>
              </div>
            )}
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
                placeholder="05XXXXXXXX"
                className="w-full pr-10 pl-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-hidden focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 direction-ltr text-right"
              />
            </div>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <div className="font-bold text-slate-800 dark:text-white">حالة الحساب</div>
              <div className="text-[10px] text-slate-400">
                {isActive ? "الحساب نشط حالياً" : "الحساب موقوف ولن يتمكن من الدخول"}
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
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{loading ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
