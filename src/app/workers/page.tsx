import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkersCatalogView } from "@/components/workers/workers-catalog-view";
import { getWorkersAction } from "@/lib/actions/workers";

export const metadata: Metadata = {
  title: "كتالوج السير الذاتية المتاحة | مكتب كفاءة للإستقدام",
  description:
    "استعرض السير الذاتية المتاحة للعمالة المنزلية من الفلبين، إندونيسيا، إثيوبيا، كينيا، أوغندا، وسيريلانكا. شاهد فيديوهات المقابلات والمهارات واحجز عاملتك فورياً عبر مساند مع ضمان 90 يوماً.",
  keywords: [
    "سير ذاتية عمالة منزلية",
    "استقدام فلبين",
    "استقدام إندونيسيا",
    "استقدام إثيوبيا",
    "استقدام سيرلانكا",
    "عاملات كينيا",
    "خادمات مساند",
    "حجز عاملة منزلية",
    "مكتب كفاءة عنيزة",
  ],
  openGraph: {
    title: "كتالوج السير الذاتية المتاحة للاستقدام الفوري | كفاءة",
    description:
      "تصفح السير الذاتية المعتمدة والمفحوصة طبياً للعمالة المنزلية. حجز فوري ومباشر مع توثيق عبر منصة مساند.",
  },
};

export default async function WorkersPage() {
  // Fetch real workers directly from Neon PostgreSQL Database
  const { workers } = await getWorkersAction();

  // Public catalog displays candidates that are ready for clients
  const publicWorkers = workers.filter(
    (w) =>
      w.status === "published" ||
      (w.status as string) === "available" ||
      w.status === "approved_ready" ||
      w.status === "reserved"
  );

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafb] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#207281] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <WorkersCatalogView initialWorkers={publicWorkers.length > 0 ? publicWorkers : workers} />
    </Suspense>
  );
}
