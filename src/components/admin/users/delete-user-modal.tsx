"use client";

import React, { useState } from "react";
import { X, Trash2, AlertTriangle } from "lucide-react";
import { deleteAdminUserAction } from "@/lib/actions/users-admin";
import type { AdminUserItem } from "@/types/user-admin";

interface DeleteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user: AdminUserItem | null;
  currentUserId: string;
}

export function DeleteUserModal({
  isOpen,
  onClose,
  onSuccess,
  user,
  currentUserId,
}: DeleteUserModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const isSelf = user.id === currentUserId;

  const handleDelete = async () => {
    if (isSelf) {
      setError("لا يمكنك حذف حسابك الشخصي الحالي.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await deleteAdminUserAction(user.id);
      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || "فشل حذف المستخدم");
      }
    } catch (err: any) {
      setError(err?.message || "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-rose-50/40 dark:bg-rose-950/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                تأكيد حذف المستخدم
              </h3>
              <p className="text-xs text-slate-400">إجراء نهائي لا يمكن التراجع عنه</p>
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

        {/* Content */}
        <div className="p-5 space-y-3 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            هل أنت متأكد من رغبتك في حذف حساب المستخدم{" "}
            <span className="font-bold text-slate-900 dark:text-white">{user.name}</span> (
            <span className="font-mono text-slate-500">{user.email}</span>)؟
          </p>

          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-[11px] space-y-1">
            <div className="font-bold">تنبيه أمان:</div>
            <div>
              سيتم إيقاف صلاحيات الدخول لهذا المستخدم فوراً وحذف بيانات الجلسة المرتبطة به.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            disabled={loading || isSelf}
            onClick={handleDelete}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>{loading ? "جاري الحذف..." : "نعم، حذف الحساب نهائياً"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
