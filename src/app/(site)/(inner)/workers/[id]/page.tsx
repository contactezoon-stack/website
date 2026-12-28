import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWorkerByIdAction } from "@/lib/actions/workers";
import { MOCK_WORKERS } from "@/data/workers-data";
import { WorkerDetailsView } from "@/components/workers/worker-details-view";
import { getCurrentSession } from "@/lib/auth/session";
import { buildBreadcrumbJsonLd, buildPublicWorkerJsonLd, serializeJsonLd } from "@/lib/seo/schema";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getWorker(id: string) {
  // 1. Fetch from PostgreSQL database
  const dbWorker = await getWorkerByIdAction(id);
  if (dbWorker) return { worker: dbWorker, isMock: false };

  // 2. Fallback to mock workers only if ID matches legacy mock ID (never indexed)
  const mockWorker = MOCK_WORKERS.find((w) => w.id === id || w.referenceCode === id);
  return mockWorker ? { worker: mockWorker, isMock: true } : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const resolved = await getWorker(id);

  if (!resolved) {
    return {
      title: "السيرة الذاتية غير موجودة | شركة كفاءة للإستقدام",
      robots: { index: false, follow: false },
    };
  }

  const { worker, isMock } = resolved;
  const isIndexable = !isMock && worker.status === "published";
  const priceText =
    worker.recruitmentPrice && worker.recruitmentPrice > 0
      ? `، تكلفة الاستقدام: ${worker.recruitmentPrice} ر.س`
      : "";

  return {
    title: `السيرة الذاتية: ${worker.fullNameAr} (${worker.referenceCode}) | شركة كفاءة`,
    description: `تفاصيل السيرة الذاتية للعاملة المنزلية ${worker.fullNameAr} من ${worker.nationalityAr}. ${worker.age ? `العمر: ${worker.age} سنة، ` : ""}المهنة: ${worker.professionAr}${priceText} عبر مساند.`,
    robots: {
      index: isIndexable,
      follow: true,
    },
    alternates: {
      canonical: `/workers/${encodeURIComponent(worker.id)}`,
    },
    openGraph: {
      title: `السيرة الذاتية: ${worker.fullNameAr} [${worker.referenceCode}] | كفاءة`,
      description: `حجز فوري للعاملة ${worker.fullNameAr} بضمان 90 يوماً معتمد وفحوصات Wafid الطبية.`,
      images: [worker.personalPhotoUrl || "/logo.png"],
    },
  };
}

export default async function WorkerDetailPage({ params }: PageProps) {
  const { id } = await params;
  const [resolved, session] = await Promise.all([getWorker(id), getCurrentSession()]);

  if (!resolved) {
    notFound();
  }

  const { worker, isMock } = resolved;
  const isStaff = Boolean(session && session.role !== "client");
  const isIndexable = !isMock && worker.status === "published";

  return (
    <>
      {isIndexable && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd([
              buildPublicWorkerJsonLd(worker),
              buildBreadcrumbJsonLd([
                { name: "الرئيسية", path: "/" },
                { name: "كتالوج السير الذاتية", path: "/workers" },
                { name: `${worker.fullNameAr} (${worker.referenceCode})`, path: `/workers/${encodeURIComponent(worker.id)}` },
              ]),
            ]),
          }}
        />
      )}
      <WorkerDetailsView worker={worker} isStaff={isStaff} />
    </>
  );
}
