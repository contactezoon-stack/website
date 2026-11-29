import type { Metadata } from "next";
import { HomeView } from "@/components/home-view";
import { getPublicPricingPackagesAction } from "@/lib/actions/countries";
import { getPublicSupportStaffAction } from "@/lib/actions/users-admin";
import { getSystemSettingsAction } from "@/lib/actions/settings";
import { ar } from "@/i18n/dictionaries/ar";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  serializeJsonLd,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "شركة كفاءة للإستقدام | ترخيص مساند 4027836",
  description:
    "المنصة الرسمية لشركة كفاءة للإستقدام - استقدام العمالة المنزلية المعتمدة وفق اشتراطات وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند. اختيار موثوق وسريع بدون تعقيد.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "استقدام كفاءة",
    "شركة استقدام عنيزة",
    "استقدام عمالة منزلية",
    "عاملات فلبين",
    "عاملات إندونيسيا",
    "عاملات كينيا",
    "عاملات أوغندا",
    "مساند",
    "ترخيص 4027836",
  ],
  openGraph: {
    title: "شركة كفاءة للإستقدام | ترخيص مساند 4027836",
    description:
      "المنصة الرسمية لشركة كفاءة للإستقدام - استقدام العمالة المنزلية المعتمدة وفق اشتراطات وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند.",
    type: "website",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
  },
};

export default async function HomePage() {
  const [packages, supportStaff, settingsRes] = await Promise.all([
    getPublicPricingPackagesAction(),
    getPublicSupportStaffAction(),
    getSystemSettingsAction(),
  ]);

  const heroBannerImages = settingsRes?.settings?.heroBannerImages || [];
  const homeFaqSchema = buildFaqJsonLd(
    ar.home.faq.items.map((item) => ({ question: item.q, answer: item.a })),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            buildOrganizationJsonLd(),
            buildWebSiteJsonLd(),
            homeFaqSchema,
          ]),
        }}
      />
      <HomeView
        initialPackages={packages}
        initialSupportStaff={supportStaff}
        heroBannerImages={heroBannerImages}
      />
    </>
  );
}
