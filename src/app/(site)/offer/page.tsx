import type { Metadata } from "next";
import { CampaignLandingView } from "@/components/landing/campaign-landing-view";
import { getPublicPricingPackagesAction } from "@/lib/actions/countries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "عروض استقدام العمالة المنزلية بضمان 90 يوماً | شركة كفاءة للإستقدام",
  description:
    "احجز عرض استقدام عاملتك المنزلية الآن مع شركة كفاءة للإستقدام. ضمان شامل 90 يوماً، وتوثيق عقود مساند 100% برقم ترخيص 4027836.",
  keywords: [
    "عروض استقدام",
    "استقدام عاملات",
    "عاملات فلبين",
    "عاملات كينيا",
    "عاملات إندونيسيا",
    "استقدام مساند",
    "شركة كفاءة",
  ],
  alternates: {
    canonical: "/offer",
  },
  openGraph: {
    title: "عروض استقدام العمالة المنزلية بضمان 90 يوماً | شركة كفاءة للإستقدام",
    description:
      "احجز عرض استقدام عاملتك المنزلية الآن مع شركة كفاءة للإستقدام. ضمان شامل 90 يوماً، وتوثيق عقود مساند 100% برقم ترخيص 4027836.",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
  },
};

export default async function OfferPage() {
  const packages = await getPublicPricingPackagesAction();
  return <CampaignLandingView initialPackages={packages} />;
}

