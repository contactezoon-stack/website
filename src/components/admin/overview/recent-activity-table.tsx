"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { MessageSquare, Phone, ArrowLeft, UserCheck, Inbox, Trash2, RefreshCw } from "lucide-react";
import { RecentActivityItem } from "@/lib/actions/overview";
import { deleteBookingAction } from "@/lib/actions/bookings";
import { useRouter } from "next/navigation";

interface RecentActivityTableProps {
  activity: RecentActivityItem[];
}

export function RecentActivityTable({ activity }: RecentActivityTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [itemToDelete, setItemToDelete] = useState<RecentActivityItem | null>(null);

  const handleDelete = () => {
    if (!itemToDelete) return;
    startTransition(async () => {
      const res = await deleteBookingAction(itemToDelete.id);
      if (res.success) {
        setItemToDelete(null);
        router.refresh();
      } else {
        alert(res.error || "فشل حذف الطلب");
      }
    });
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            أحدث طلبات وحجوزات الاستقدام الواردة
          </h3>
          <p className="text-[11px] text-slate-400">
            قادمة من الكتالوج العام للموقع وحسابات العملاء المباشرة
          </p>
        </div>

        <Link
          href="/admin/bookings"
          className="text-xs font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center gap-1"
        >
          <span>عرض كل الطلبات</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>

      {activity.length === 0 ? (
        <div className="py-10 text-center flex flex-col items-center justify-center text-slate-400">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2">
            <Inbox className="w-6 h-6" />
          </div>
          <div className="text-xs font-bold text-slate-600">لا توجد طلبات استقدام واردة حتى الآن</div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            عند قيام أي عميل بحجز عاملة من الموقع العام ستظهر المعاملة هنا فوراً.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold">
                <th className="py-2.5 px-3">العميل المستقدم</th>
                <th className="py-2.5 px-3">العاملة المطلوبة</th>
                <th className="py-2.5 px-3">حالة الطلب</th>
                <th className="py-2.5 px-3">مسؤول المتابعة</th>
                <th className="py-2.5 px-3">التوقيت</th>
                <th className="py-2.5 px-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {activity.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  
                  {/* Client info */}
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{item.clientName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{item.clientPhone}</div>
                  </td>

                  {/* Worker info */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <span>{item.flag}</span>
                      <span>{item.workerName}</span>
                    </div>
                    <span className="text-[10px] text-[#207281] font-mono font-bold">
                      {item.workerCode}
                    </span>
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-3">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${item.statusColor}`}>
                      {item.statusLabel}
                    </span>
                  </td>

                  {/* Assigned Employee */}
                  <td className="py-3 px-3 text-slate-600 text-[11px]">
                    {item.assignedTo ? (
                      <span className="inline-flex items-center gap-1 text-slate-700 font-bold">
                        <UserCheck className="w-3.5 h-3.5 text-[#207281]" />
                        <span>{item.assignedTo}</span>
                      </span>
                    ) : (
                      <span className="text-red-500 font-bold text-[10px] bg-red-50 px-2 py-0.5 rounded">
                        بانتظار استلام موظف
                      </span>
                    )}
                  </td>

                  {/* Date */}
                  <td className="py-3 px-3 text-slate-400 text-[11px]">
                    {item.date}
                  </td>

                  {/* Quick actions */}
                  <td className="py-3 px-3 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <a
                        href={`https://wa.me/966${item.clientPhone.replace(/^0/, "")}?text=${encodeURIComponent(`مرحباً أستاذ ${item.clientName}، بخصوص طلبك في مكتب كفاءة للإستقدام للعاملة (${item.workerName})`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                        title="محادثة واتساب مباشرة"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`tel:${item.clientPhone}`}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                        title="اتصال هاتفي"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setItemToDelete(item)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                        title="حذف الطلب نهائياً"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn relative overflow-hidden">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 border border-rose-100">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-base font-black text-slate-900">
              تأكيد حذف طلب الاستقدام
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              هل أنت متأكد من حذف طلب العميل ({itemToDelete.clientName}) للعاملة ({itemToDelete.workerName})؟
            </p>

            <div className="my-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
              💡 سيتم إزالة الطلب فوراً وتحرير العاملة المحجوزة لتصبح متاحة في الكتالوج العام.
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleDelete}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                {isPending ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>نعم، حذف الطلب</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


