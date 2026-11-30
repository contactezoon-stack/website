import type { Metadata } from "next";
import { PackagesView } from "@/components/packages/packages-view";
import { getPublicPricingPackagesAction } from "@/lib/actions/countries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "باقات ودول الاستقدام المعتمدة والأسعار الرسمية | مكتب كفاءة للإستقدام",
  description:
    "استعرض باقات استقدام العمالة المنزلية المعتمدة من الفلبين، إندونيسيا، كينيا، أوغندا، سيريلانكا، وإثيوبيا بالأسعار الرسمية المحددة من منصة مساند وبضمان شامل 90 يوماً.",
  keywords: [
    "باقات الاستقدام",
    "أسعار استقدام العمالة المنزلية",
    "استقدام الفلبين",
    "استقدام إندونيسيا",
    "استقدام كينيا",
    "استقدام سيرلانكا",
    "كفاءة للاستقدام",
    "سقف أسعار مساند",
  ],
  alternates: {
    canonical: "/packages",
  },
  openGraph: {
    title: "باقات ودول الاستقدام المعتمدة والأسعار | مكتب كفاءة للإستقدام",
    description:
      "أسعار رسمية موثقة وفق سقف وزارة الموارد البشرية ومنصة مساند وضمان رسمي لمدة 90 يوماً.",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
  },
};

export default async function PackagesPage() {
  const packages = await getPublicPricingPackagesAction();
  return <PackagesView initialPackages={packages} />;
}

