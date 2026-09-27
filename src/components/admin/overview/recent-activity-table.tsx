import React from "react";
import Link from "next/link";
import { MessageSquare, Phone, ArrowLeft, ExternalLink, UserCheck } from "lucide-react";

interface RecentItem {
  id: string;
  clientName: string;
  clientPhone: string;
  workerName: string;
  workerCode: string;
  nationality: string;
  flag: string;
  status: "new" | "claimed" | "contacted" | "contracted";
  statusLabel: string;
  statusColor: string;
  assignedTo?: string;
  date: string;
}

const DEMO_RECENT_ACTIVITY: RecentItem[] = [
  {
    id: "act_1",
    clientName: "عبدالعزيز الغامدي",
    clientPhone: "0554129876",
    workerName: "ماريا سانتوس",
    workerCode: "PH-4821",
    nationality: "الفلبين",
    flag: "🇵🇭",
    status: "new",
    statusLabel: "طلب جديد في الصندوق",
    statusColor: "bg-red-50 text-red-600 border-red-200",
    date: "اليوم 11:20 ص",
  },
  {
    id: "act_2",
    clientName: "خالد التميمي",
    clientPhone: "0503344556",
    workerName: "سيتي نورهاياتي",
    workerCode: "ID-1092",
    nationality: "إندونيسيا",
    flag: "🇮🇩",
    status: "claimed",
    statusLabel: "مستلم وجاري التواصل",
    statusColor: "bg-blue-50 text-blue-600 border-blue-200",
    assignedTo: "سارة العلي",
    date: "اليوم 10:45 ص",
  },
  {
    id: "act_3",
    clientName: "محمد المنصور",
    clientPhone: "0561234567",
    workerName: "بيكيلي تسفاي",
    workerCode: "ET-7712",
    nationality: "إثيوبيا",
    flag: "🇪🇹",
    status: "contracted",
    statusLabel: "عقد مساند معتمد",
    statusColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
    assignedTo: "م. فهد التميمي",
    date: "أمس 04:15 م",
  },
  {
    id: "act_4",
    clientName: "سليمان الرشيد",
    clientPhone: "0598877665",
    workerName: "غريس وانجيرو",
    workerCode: "KE-3301",
    nationality: "كينيا",
    flag: "🇰🇪",
    status: "contacted",
    statusLabel: "تم التواصل وتأكيد الرغبة",
    statusColor: "bg-amber-50 text-amber-600 border-amber-200",
    assignedTo: "سارة العلي",
    date: "أمس 01:30 م",
  },
];

export function RecentActivityTable() {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            أحدث طلبات وحجوزات الاستقدام الواردة
          </h3>
          <p className="text-[11px] text-slate-400">
            قادمة من الكتالوج العام للموقع وحسابات العملاء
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

      <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-bold">
              <th className="py-2.5 px-3">العميل المستقدم</th>
              <th className="py-2.5 px-3">العاملة المطلوبة</th>
              <th className="py-2.5 px-3">حالة الطلب</th>
              <th className="py-2.5 px-3">مسؤول المتابعة</th>
              <th className="py-2.5 px-3">التوقيت</th>
              <th className="py-2.5 px-3 text-center">إجراء سريع</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {DEMO_RECENT_ACTIVITY.map((item) => (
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
                  </div>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
