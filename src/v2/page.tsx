import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ar } from "@/i18n/dictionaries/ar";
import {
  buildBreadcrumbJsonLd, buildFaqJsonLd, buildOrganizationJsonLd,
  buildPublicWorkerJsonLd, buildWebSiteJsonLd, serializeJsonLd,
} from "@/lib/seo/schema";
import { SiteBridge } from "@/v2/bridge";
import { getContact, getSiteData } from "@/v2/data";
import { renderBody } from "@/v2/markup";
import { BASE_METADATA, PAGES, pageFor } from "@/v2/meta";

interface PageProps {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const load = cache(async (path: string) => {
  const route = pageFor(path ? path.split("/").map(decodeURIComponent) : []);
  if (!route) return null;
  const contact = await getContact();
  const site = await getSiteData(contact, route.workerId);
  if (route.workerId && !site.requested) return null;
  // rental workers live in Saned only
  if (route.page === "rental" && !site.data.linked) return null;
  return { route, contact, ...site };
});

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const site = await load(((await params).slug ?? []).join("/"));
  if (!site) return { ...BASE_METADATA, title: "الصفحة غير موجودة | شركة كفاءة للإستقدام", robots: { index: false } };
  const { route, requested: cv } = site;
  if (route.workerId && cv) {
    const title = `السيرة الذاتية: ${cv.fullNameAr} (${cv.referenceCode}) | شركة كفاءة`;
    const price = cv.recruitmentPrice > 0 ? `، تكلفة الاستقدام: ${cv.recruitmentPrice} ر.س` : "";
    return {
      ...BASE_METADATA,
      title,
      description: `تفاصيل السيرة الذاتية للعاملة المنزلية ${cv.fullNameAr} من ${cv.nationalityAr}. ${cv.age ? `العمر: ${cv.age} سنة، ` : ""}المهنة: ${cv.professionAr}${price} عبر مساند.`,
      robots: { index: cv.status === "published", follow: true },
      alternates: { canonical: `/workers/${encodeURIComponent(cv.id)}` },
      openGraph: { title, images: [cv.personalPhotoUrl || "/logo.png"] },
    };
  }
  const page = PAGES[route.page];
  const filtered = route.page === "workers" && Object.keys(await searchParams).length > 0;
  return {
    ...BASE_METADATA,
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    robots: { index: !filtered, follow: true },
    openGraph: { ...BASE_METADATA.openGraph, title: page.title, description: page.description },
  };
}

export default async function DesignV2Page({ params }: PageProps) {
  const site = await load(((await params).slug ?? []).join("/"));
  if (!site) notFound();
  const { route, contact, data, requested: cv } = site;
  const page = PAGES[route.page];
  const crumbs = [{ name: PAGES.home.name, path: "/" }, { name: page.name, path: page.path }];

  const schema: Array<Record<string, unknown>> =
    route.page === "home"
      ? [buildOrganizationJsonLd(), buildWebSiteJsonLd(),
          buildFaqJsonLd(ar.home.faq.items.map((item) => ({ question: item.q, answer: item.a })))]
      : cv && cv.status === "published"
        ? [buildPublicWorkerJsonLd(cv), buildBreadcrumbJsonLd([...crumbs,
            { name: `${cv.fullNameAr} (${cv.referenceCode})`, path: `/workers/${encodeURIComponent(cv.id)}` }])]
        : [buildOrganizationJsonLd(), buildBreadcrumbJsonLd(crumbs)];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div style={{ display: "contents" }} suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: renderBody(route.workerId ? "profile" : route.page, contact, data.linked) }} />
      <SiteBridge data={data} />
    </>
  );
}
