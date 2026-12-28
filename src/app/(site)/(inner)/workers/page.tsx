import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkersCatalogView } from "@/components/workers/workers-catalog-view";
import { getPublicWorkersAction } from "@/lib/actions/workers";
import { canonicalizeNationality } from "@/lib/utils/nationality";
import { canonicalizeProfession } from "@/lib/utils/profession";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const rawPage = typeof params.page === "string" ? parseInt(params.page, 10) : 1;
  const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  const hasFilters = Boolean(
    params.nationality ||
      params.country ||
      params.profession ||
      params.gender ||
      params.religion ||
      params.q ||
      params.search ||
      params.experience ||
      params.maritalStatus ||
      params.ageRange ||
      (typeof params.sortBy === "string" && params.sortBy !== "featured"),
  );

  const pageSuffix = page > 1 && !hasFilters ? ` - صفحة ${page}` : "";
  const canonical = page > 1 && !hasFilters ? `/workers?page=${page}` : "/workers";

  return {
    title: `كتالوج السير الذاتية المتاحة${pageSuffix} | شركة كفاءة للإستقدام`,
    description:
      "استعرض السير الذاتية المتاحة للعمالة المنزلية من الفلبين، إندونيسيا، إثيوبيا، كينيا، أوغندا، وسريلانكا. شاهد فيديوهات المقابلات والمهارات واحجز عاملتك فورياً عبر مساند مع ضمان 90 يوماً.",
    keywords: [
      "سير ذاتية عمالة منزلية",
      "استقدام فلبين",
      "استقدام إندونيسيا",
      "استقدام إثيوبيا",
      "استقدام سريلانكا",
      "عاملات كينيا",
      "خادمات مساند",
      "حجز عاملة منزلية",
      "شركة كفاءة عنيزة",
    ],
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
    alternates: {
      canonical,
    },
    openGraph: {
      title: `كتالوج السير الذاتية المتاحة للاستقدام الفوري${pageSuffix} | شركة كفاءة للإستقدام`,
      description:
        "تصفح السير الذاتية المعتمدة والمفحوصة طبياً للعمالة المنزلية. حجز فوري ومباشر مع توثيق عبر منصة مساند.",
      images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
    },
  };
}

export default async function WorkersPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const rawNat = typeof (resolvedParams.nationality || resolvedParams.country) === "string"
    ? ((resolvedParams.nationality || resolvedParams.country) as string)
    : undefined;
  const nationality = rawNat ? canonicalizeNationality(rawNat) : undefined;
  const rawProf = typeof resolvedParams.profession === "string" ? resolvedParams.profession : undefined;
  const profession = rawProf && rawProf !== "all" ? canonicalizeProfession(rawProf) : undefined;
  const gender = typeof resolvedParams.gender === "string" ? resolvedParams.gender : undefined;
  const religion = typeof resolvedParams.religion === "string" ? resolvedParams.religion : undefined;
  const searchQuery = typeof (resolvedParams.q || resolvedParams.search) === "string"
    ? ((resolvedParams.q || resolvedParams.search) as string)
    : undefined;
  const experience = typeof resolvedParams.experience === "string" ? resolvedParams.experience : undefined;
  const maritalStatus = typeof resolvedParams.maritalStatus === "string" ? resolvedParams.maritalStatus : undefined;
  const ageRange = typeof resolvedParams.ageRange === "string" ? resolvedParams.ageRange : undefined;
  const sortBy = typeof resolvedParams.sortBy === "string" ? resolvedParams.sortBy : "featured";
  const rawPage = typeof resolvedParams.page === "string" ? parseInt(resolvedParams.page, 10) : 1;
  const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  // Fetch real workers directly from Neon PostgreSQL Database with server filtering & pagination
  const result = await getPublicWorkersAction({
    status: "published",
    nationality,
    profession,
    gender,
    religion,
    searchQuery,
    experience,
    maritalStatus,
    ageRange,
    sortBy,
    page,
    limit: 50,
  });
  const { workers, total, totalPages } = result;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafb] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#207281] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <WorkersCatalogView
        initialWorkers={workers}
        everyone={"everyone" in result ? result.everyone : undefined}
        initialTotal={total}
        initialPage={page}
        initialTotalPages={totalPages}
      />
    </Suspense>
  );
}
