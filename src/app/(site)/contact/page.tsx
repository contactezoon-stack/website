import type { Metadata } from "next";
import { ContactView } from "@/components/contact-view";
import { buildBreadcrumbJsonLd, buildOrganizationJsonLd, serializeJsonLd } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: "تواصل معنا | مكتب كفاءة للإستقدام",
  description:
    "تواصل مع مكتب كفاءة للإستقدام بعنيزة، القصيم. الهاتف الموحد 0163637171، واتساب المبيعات 0532986666، ونموذج الاستفسار المباشر وخريطة المقر.",
  keywords: [
    "تواصل مع كفاءة",
    "رقم مكتب كفاءة",
    "واتساب كفاءة",
    "موقع كفاءة عنيزة",
    "خدمة عملاء كفاءة",
  ],
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "تواصل معنا | مكتب كفاءة للإستقدام",
    description:
      "تواصل مع فريق خدمة العملاء والمبيعات بمكتب كفاءة للإستقدام. أرقام التواصل المباشرة وخريطة الموقع.",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
  },
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            buildOrganizationJsonLd(),
            buildBreadcrumbJsonLd([
              { name: "الرئيسية", path: "/" },
              { name: "تواصل معنا", path: "/contact" },
            ]),
          ]),
        }}
      />
      <ContactView />
    </>
  );
}
