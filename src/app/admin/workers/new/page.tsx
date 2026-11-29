import { hasModuleCapability } from "@/lib/auth/roles";
import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { getWorkerAgencyOptions } from "@/lib/workers/agency-options";
import { AddWorkerWizard } from "@/components/admin/workers/add-worker-wizard";

export const metadata: Metadata = {
  title: "إضافة سيرة ذاتية جديدة | كفاءة للإستقدام",
  description: "معالج تسجيل وإضافة بيانات وسير العاملات والكوادر المنزلية لمنصة مساند",
};

export default async function NewWorkerPage() {
  const user = await getCurrentSession();

  if (!user) {
    redirect("/admin/login");
  }
  if (!hasModuleCapability(user, "workers_add", "canCreate")) redirect("/admin/unauthorized");

  // Only Admin, Employee or External Agency can register new candidates
  if (user.role !== "admin" && user.role !== "employee" && user.role !== "external_agency") {
    redirect("/admin/unauthorized");
  }

  // Fetch agencies list for dropdown assignment
  const agencies = await getWorkerAgencyOptions();

  let agencyName = user.agencyName;
  if (user.role === "external_agency" && user.agencyId && !agencyName) {
    const matchedAg = agencies.find((a) => a.id === user.agencyId);
    if (matchedAg) {
      agencyName = matchedAg.nameAr || matchedAg.nameEn;
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      <Suspense fallback={<div className="p-12 text-center text-slate-400 font-bold">جاري تحميل معالج السيرة الذاتية...</div>}>
        <AddWorkerWizard
          agencies={agencies}
          userRole={user.role}
          currentUserAgencyId={user.agencyId}
          currentUserAgencyName={agencyName}
        />
      </Suspense>
    </div>
  );
}
