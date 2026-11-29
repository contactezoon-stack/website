"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { MessageSquare, Phone, ArrowLeft, UserCheck, Inbox, Trash2, RefreshCw } from "lucide-react";
import { RecentActivityItem } from "@/lib/actions/overview";
import { deleteBookingAction } from "@/lib/actions/bookings";
import { useRouter } from "next/navigation";

import { useTranslation } from "@/i18n/context";
import { ArrowRight } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import { showAlert } from "@/components/ui/sweet-alert";

interface RecentActivityTableProps {
  activity: RecentActivityItem[];
}

export function RecentActivityTable({ activity }: RecentActivityTableProps) {
  const router = useRouter();
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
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
        await showAlert({
          title: isAr ? "تعذر حذف الطلب" : "Delete Failed",
          text: res.error || (isAr ? "فشل حذف الطلب" : "Failed to delete booking"),
          icon: "danger",
        });
      }
    });
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            {isAr ? "أحدث طلبات وحجوزات الاستقدام الواردة" : "Latest Incoming Bookings & Inquiries"}
          </h3>
          <p className="text-[11px] text-slate-400">
            {isAr ? "قادمة من الكتالوج العام للموقع وحسابات العملاء المباشرة" : "From the public catalog and direct customer inquiries"}
          </p>
        </div>

        <Link
          href="/admin/bookings"
          className="text-xs font-bold text-[#207281] hover:text-[#0a2c3d] flex items-center gap-1"
        >
          <span>{isAr ? "عرض كل الطلبات" : "View All Bookings"}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      {activity.length === 0 ? (
        <div className="py-10 text-center flex flex-col items-center justify-center text-slate-400">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2">
            <Inbox className="w-6 h-6" />
          </div>
          <div className="text-xs font-bold text-slate-600">{isAr ? "لا توجد طلبات استقدام واردة حتى الآن" : "No incoming bookings yet"}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {isAr ? "عند قيام أي عميل بحجز عاملة من الموقع العام ستظهر المعاملة هنا فوراً." : "When clients submit a booking from the public website, it will appear here immediately."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className={`w-full text-xs ${isAr ? "text-right" : "text-left"}`}>
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold">
                <th className="py-2.5 px-3">{isAr ? "العميل المستقدم" : "Client"}</th>
                <th className="py-2.5 px-3">{isAr ? "العاملة المطلوبة" : "Candidate"}</th>
                <th className="py-2.5 px-3">{isAr ? "حالة الطلب" : "Status"}</th>
                <th className="py-2.5 px-3">{isAr ? "مسؤول المتابعة" : "Assigned To"}</th>
                <th className="py-2.5 px-3">{isAr ? "التوقيت" : "Time"}</th>
                <th className="py-2.5 px-3 text-center">{isAr ? "إجراءات" : "Actions"}</th>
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
                        {isAr ? "بانتظار استلام موظف" : "Awaiting Staff"}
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
                        href={buildWhatsAppUrl(
                          item.clientPhone,
                          isAr
                            ? `مرحباً أستاذ ${item.clientName}، بخصوص طلبك في مكتب كفاءة للإستقدام للعاملة (${item.workerName})`
                            : `Hello ${item.clientName}, regarding your booking at Kafaa Recruitment for (${item.workerName})`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                        title={isAr ? "محادثة واتساب مباشرة" : "Direct WhatsApp Chat"}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`tel:${item.clientPhone}`}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                        title={isAr ? "اتصال هاتفي" : "Direct Call"}
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setItemToDelete(item)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                        title={isAr ? "حذف الطلب نهائياً" : "Delete Booking"}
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
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn relative overflow-hidden" dir={direction}>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 border border-rose-100">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-base font-black text-slate-900">
              {isAr ? "تأكيد حذف طلب الاستقدام" : "Confirm Booking Deletion"}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {isAr 
                ? `هل أنت متأكد من حذف طلب العميل (${itemToDelete.clientName}) للعاملة (${itemToDelete.workerName})؟`
                : `Are you sure you want to delete the booking for client (${itemToDelete.clientName}) for candidate (${itemToDelete.workerName})?`}
            </p>

            <div className="my-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
              {isAr 
                ? "💡 سيتم إزالة الطلب فوراً وتحرير العاملة المحجوزة لتصبح متاحة في الكتالوج العام."
                : "💡 The booking will be removed immediately and the candidate released back to the public catalog."}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {isAr ? "إلغاء" : "Cancel"}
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
                <span>{isAr ? "نعم، حذف الطلب" : "Yes, Delete Booking"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


