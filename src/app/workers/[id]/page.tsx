import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWorkerByIdAction } from "@/lib/actions/workers";
import { MOCK_WORKERS } from "@/data/workers-data";
import { WorkerDetailsView } from "@/components/workers/worker-details-view";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getWorker(id: string) {
  // 1. Fetch from PostgreSQL database
  const dbWorker = await getWorkerByIdAction(id);
  if (dbWorker) return dbWorker;

  // 2. Fallback to mock workers if ID matches legacy mock ID
  const mockWorker = MOCK_WORKERS.find((w) => w.id === id || w.referenceCode === id);
  return mockWorker || null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const worker = await getWorker(id);

  if (!worker) {
    return {
      title: "السيرة الذاتية غير موجودة | مكتب كفاءة للإستقدام",
    };
  }

  return {
    title: `السيرة الذاتية: ${worker.fullNameAr} (${worker.referenceCode}) | مكتب كفاءة`,
    description: `تفاصيل السيرة الذاتية للعاملة المنزلية ${worker.fullNameAr} من ${worker.nationalityAr}. العمر: ${worker.age} سنة، المهنة: ${worker.professionAr}، تكلفة الاستقدام: ${worker.recruitmentPrice} ر.س عبر مساند.`,
    openGraph: {
      title: `السيرة الذاتية: ${worker.fullNameAr} [${worker.referenceCode}] | كفاءة`,
      description: `حجز فوري للعاملة ${worker.fullNameAr} بضمان 90 يوماً معتمد وفحوصات Wafid الطبية.`,
      images: [worker.personalPhotoUrl],
    },
  };
}

export default async function WorkerDetailPage({ params }: PageProps) {
  const { id } = await params;
  const worker = await getWorker(id);

  if (!worker) {
    notFound();
  }

  return <WorkerDetailsView worker={worker} />;
}
