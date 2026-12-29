import type { WorkerCV } from "@/types/worker";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://kfr.sa";
  return raw.replace(/\/+$/, "");
}

/**
 * Safely serializes JSON-LD payloads for inline `<script type="application/ld+json">`
 * per Next.js 16 security guidance to prevent HTML tag breakout.
 */
export function serializeJsonLd(data: Record<string, unknown> | Array<Record<string, unknown>>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildOrganizationJsonLd(siteUrl: string = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": ["EmploymentAgency", "LocalBusiness"],
    "@id": `${siteUrl}/#organization`,
    name: "شركة كفاءة للإستقدام",
    alternateName: "Kafaa Recruitment Company",
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    image: `${siteUrl}/logo.png`,
    telephone: "+966163637171",
    areaServed: {
      "@type": "Country",
      name: "Saudi Arabia",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "شارع زامل العبدالله السليم",
      addressLocality: "عنيزة",
      addressRegion: "القصيم",
      addressCountry: "SA",
    },
    identifier: {
      "@type": "PropertyValue",
      name: "Musaned License",
      value: "4027836",
    },
    sameAs: [
      "https://x.com/rec_kafaa",
      "https://www.instagram.com/with.kafaa/",
      "https://www.tiktok.com/@rec_kafaa",
      "https://www.snapchat.com/add/rec_kafaa",
    ],
  };
}

export function buildWebSiteJsonLd(siteUrl: string = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: "شركة كفاءة للإستقدام",
    inLanguage: ["ar-SA", "en"],
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/workers?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  siteUrl: string = getSiteUrl(),
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : `${siteUrl}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * Privacy-safe Schema.org payload for publicly listed domestic worker profiles.
 * Strictly omits passport numbers, national IDs, and private document URLs.
 */
export function buildPublicWorkerJsonLd(worker: WorkerCV, siteUrl: string = getSiteUrl()) {
  const canonicalUrl = `${siteUrl}/workers/${encodeURIComponent(worker.id)}`;
  const imageUrl =
    worker.personalPhotoUrl && worker.personalPhotoUrl.startsWith("http")
      ? worker.personalPhotoUrl
      : worker.personalPhotoUrl
        ? `${siteUrl}${worker.personalPhotoUrl.startsWith("/") ? "" : "/"}${worker.personalPhotoUrl}`
        : `${siteUrl}/logo.png`;

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: worker.fullNameAr || worker.fullNameEn,
      alternateName: worker.fullNameEn,
      jobTitle: worker.professionAr || "عاملة منزلية",
      nationality: {
        "@type": "Country",
        name: worker.nationalityAr || worker.nationalityEn || worker.nationality,
      },
      image: imageUrl,
      url: canonicalUrl,
    },
  };
}
