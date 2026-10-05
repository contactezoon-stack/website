import { RecruitmentContractItem } from "@/lib/actions/operations";

export interface ContractDurationInfo {
  elapsed: number;
  remaining: number;
  level: "green" | "orange" | "red";
  label: string;
  subLabel: string;
}

/**
 * Calculates contract 90-day duration status according to Musaned regulations:
 * - < 60 days elapsed: green
 * - 60 - 89 days elapsed: orange (approaching deadline)
 * - >= 90 days elapsed: red (overdue)
 */
export function getContractDuration(contractDateStr: string, isAr: boolean = true): ContractDurationInfo {
  if (!contractDateStr) {
    return {
      elapsed: 0,
      remaining: 90,
      level: "green",
      label: isAr ? "متبقي 90 يوم" : "90 days remaining",
      subLabel: isAr ? "0 يوم منقضي" : "0 days elapsed",
    };
  }
  const contractDate = new Date(contractDateStr);
  const now = new Date();
  const d1 = new Date(
    contractDate.getFullYear(),
    contractDate.getMonth(),
    contractDate.getDate(),
  );
  const d2 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffTime = d2.getTime() - d1.getTime();
  const elapsed = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  const remaining = 90 - elapsed;

  if (elapsed < 60) {
    return {
      elapsed,
      remaining,
      level: "green",
      label: isAr ? `متبقي ${remaining} يوم` : `${remaining} days remaining`,
      subLabel: isAr ? `${elapsed} يوم منقضي` : `${elapsed} days elapsed`,
    };
  } else if (elapsed <= 89) {
    return {
      elapsed,
      remaining,
      level: "orange",
      label: isAr ? `متبقي ${remaining} يوم` : `${remaining} days remaining`,
      subLabel: isAr ? `${elapsed} يوم منقضي (قارب المهلة)` : `${elapsed} days elapsed (near deadline)`,
    };
  } else {
    const overdue = elapsed - 90;
    return {
      elapsed,
      remaining: 0,
      level: "red",
      label: overdue > 0 
        ? (isAr ? `متأخر ${overdue} يوم` : `${overdue} days overdue`)
        : (isAr ? `بلغ 90 يوماً` : `Reached 90 days`),
      subLabel: isAr ? `${elapsed} يوم منقضي (تجاوز المهلة)` : `${elapsed} days elapsed (overdue)`,
    };
  }
}

/**
 * Generates official WhatsApp message link for client updates
 */
export function generateContractWhatsAppUrl(c: RecruitmentContractItem): string {
  const currentStatusDesc =
    c.visaStampingStatus === "visa_stamped"
      ? "تم ختم التأشيرة بنجاح وجاري تنسيق الرحلة"
      : c.wekalaStatus === "need_wekala"
        ? "بانتظار تفويض الوكالة"
        : "المعاملة قيد الإجراء الطبي والمتابعة";

  const msg = encodeURIComponent(
    `مرحباً أستاذ ${c.client.fullName}، نفيدك من مكتب كفاءة للإستقدام بتحديث حالة معاملة استقدام العاملة (${c.worker.fullNameAr || c.worker.fullNameEn}) - رقم التأشيرة: ${c.visaNumber}. الحالة الحالية: ${currentStatusDesc}.`
  );
  const cleanPhone = c.client.primaryPhone.replace(/^0/, "");
  return `https://wa.me/966${cleanPhone}?text=${msg}`;
}

/**
 * Exports all 22 Musaned operations columns (A to V) to an Excel-compatible CSV file
 */
export function exportOperationsToCsv(contracts: RecruitmentContractItem[]): void {
  if (contracts.length === 0) return;
  const headers = [
    "م (A)",
    "المدة من 90 يوم (B)",
    "اسم المكتب ومن أي دولة (C)",
    "تاريخ العقد (D)",
    "الموظف المسؤول (E)",
    "مدينة الوصول (F)",
    "اسم العميل (G)",
    "رقم التأشيرة (H)",
    "هوية العميل وتاريخ ميلاده (I)",
    "رقم عقد مساند (J-1)",
    "رقم عقد التوسط (J-2)",
    "جوال العميل الأساسي - إلزامي (K-1)",
    "جوال إضافي - اختياري (K-2)",
    "اسم العاملة (L)",
    "رقم جواز العاملة (M)",
    "هوية العاملة والـ CV (N)",
    "الفحص الطبي وافد (O)",
    "التدريب والتأهيل (P)",
    "حالة الوكالة والتفويض (Q-1)",
    "رقم التفويض أو الوكالة (Q-2)",
    "ختم التأشيرة بالسفارة (R)",
    "تاريخ السفر (S)",
    "تاريخ الوصول (T)",
    "ساعة الوصول (U)",
    "مطار الوصول (V)",
  ];

  const rows = contracts.map((c) => {
    const dur = getContractDuration(c.contractDate);
    const durText = `${dur.label} (${dur.subLabel})`;
    const agencyText = c.agency
      ? `${c.agency.nameAr} - ${c.agency.country}`
      : (c.worker.nationalityAr || "غير محدد");
    return [
      c.serialNumber,
      `"${durText}"`,
      `"${agencyText}"`,
      c.contractDate,
      `"${c.assignedEmployee?.name || "—"}"`,
      `"${c.arrivalCity || "—"}"`,
      `"${c.client.fullName}"`,
      `'${c.visaNumber}`,
      `'${c.client.nationalId}${c.client.hijriBirthDate ? ` (${c.client.hijriBirthDate})` : ""}`,
      `"${c.musanedContractNumber || "—"}"`,
      `"${c.intermediaryNumber || "—"}"`,
      `'${c.client.primaryPhone}`,
      `'${c.client.secondaryPhone || "—"}`,
      `"${c.worker.fullNameAr || c.worker.fullNameEn}"`,
      `"${c.worker.passportNumber}"`,
      `"${c.worker.workerNationalId || "—"} [${c.worker.referenceCode}]"`,
      `"${c.medicalStatus}"`,
      `"${c.trainingStatusName || "—"}"`,
      `"${c.wekalaStatus === "wekala_done" ? "تمت الوكالة" : c.wekalaStatus === "need_wekala" ? "المكتب يطلب وكالة" : "غير محدد"}"`,
      `"${c.wekalaNumber || "—"}"`,
      `"${c.visaStampingStatus}"`,
      `"${c.travelDate || ""}"`,
      `"${c.arrivalDate || ""}"`,
      `"${c.arrivalTime || ""}"`,
      `"${c.arrivalAirport || ""}"`,
    ];
  });

  const csvContent =
    "\uFEFF" +
    [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `kafaa_musaned_operations_A_to_V_${new Date().toISOString().split("T")[0]}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
