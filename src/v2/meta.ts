import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/seo/schema";

/** Page names, titles and descriptions. Wording matches the classic pages so search listings do not change. */
export const PAGES = {
  home: {
    path: "/",
    name: "الرئيسية",
    title: "شركة كفاءة للاستقدام | ترخيص مساند 4027836",
    description:
      "المنصة الرسمية لشركة كفاءة للاستقدام - استقدام العمالة المنزلية المعتمدة وفق اشتراطات وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند. اختيار موثوق وسريع بدون تعقيد.",
  },
  packages: {
    path: "/packages",
    name: "الباقات والأسعار",
    title: "باقات ودول الاستقدام المعتمدة والأسعار الرسمية | مكتب كفاءة للاستقدام",
    description:
      "استعرض باقات استقدام العمالة المنزلية المعتمدة من الفلبين، إندونيسيا، كينيا، أوغندا، سيريلانكا، وإثيوبيا بالأسعار الرسمية المحددة من منصة مساند وبضمان شامل 90 يومًا.",
  },
  workers: {
    path: "/workers",
    name: "كتالوج السير الذاتية",
    title: "كتالوج السير الذاتية المتاحة | شركة كفاءة للاستقدام",
    description:
      "استعرض السير الذاتية المتاحة للعمالة المنزلية من الفلبين، إندونيسيا، إثيوبيا، كينيا، أوغندا، وسريلانكا. اطّلع على الخبرات والمهارات واحجز عاملتك فوريًا عبر مساند مع ضمان 90 يومًا.",
  },
  rental: {
    path: "/rental",
    name: "عاملات التأجير",
    title: "عاملات التأجير | شركة كفاءة للاستقدام",
    description:
      "عاملات متوفرات داخل المملكة للتأجير عن طريق شركة كفاءة للاستقدام. اطلع على السير الذاتية وأرسل طلبك.",
  },
  procedures: {
    path: "/procedures",
    name: "الإجراءات والمتطلبات",
    title: "إجراءات الاستقدام والوثائق والمتطلبات الرسمية | مكتب كفاءة للاستقدام",
    description:
      "تعرف على كافة خطوات وإجراءات استقدام العمالة المنزلية عبر منصة مساند، الوثائق والمستندات المطلوبة للمواطنين والمقيمين، ضوابط القدرة المالية، وضمان الـ 90 يومًا المعتمد من مكتب كفاءة بترخيص 4027836.",
  },
  track: {
    path: "/track",
    name: "تتبع الطلب",
    title: "تتبع حالة الطلب برقم التأشيرة أو عقد مساند | مكتب كفاءة للاستقدام",
    description:
      "استعلم عن حالة طلب استقدام العمالة المنزلية برقم التأشيرة أو رقم عقد مساند. تابع مراحل المعاملة الخمس: الفحص الطبي، الوكالة، ختم التأشيرة، حجز الطيران، وجدولة الاستقبال.",
  },
  about: {
    path: "/about",
    name: "عن كفاءة",
    title: "عن مكتب كفاءة للاستقدام | ترخيص مساند 4027836",
    description:
      "تعرف على مكتب كفاءة للاستقدام، صرح سعودي مرخص رسميًا من وزارة الموارد البشرية والتنمية الاجتماعية برقم ترخيص 4027836. رؤيتنا ورسالتنا وقيمنا في تقديم كوادر منزلية مؤهلة.",
  },
  contact: {
    path: "/contact",
    name: "تواصل معنا",
    title: "تواصل معنا | مكتب كفاءة للاستقدام",
    description:
      "تواصل مع مكتب كفاءة للاستقدام بعنيزة، القصيم. الهاتف الموحد 0163637171، واتساب المبيعات 0532986666، ونموذج الاستفسار المباشر وخريطة المقر.",
  },
  offer: {
    path: "/offer",
    name: "العروض",
    title: "عروض استقدام العمالة المنزلية بضمان 90 يومًا | شركة كفاءة للاستقدام",
    description:
      "احجز عرض استقدام عاملتك المنزلية الآن مع شركة كفاءة للاستقدام. ضمان شامل 90 يومًا، وتوثيق عقود مساند 100% برقم ترخيص 4027836.",
  },
  privacy: {
    path: "/privacy",
    name: "سياسة الخصوصية",
    title: "سياسة الخصوصية وسرية المعلومات | شركة كفاءة للاستقدام",
    description:
      "سياسة الخصوصية وسرية المعلومات لشركة كفاءة للاستقدام - ترخيص مساند رقم 4027836. التزام تام بحماية البيانات الشخصية وفق نظام PDPL السعودي.",
  },
  terms: {
    path: "/terms",
    name: "الشروط والأحكام",
    title: "الشروط والأحكام وسياسات الخدمة | شركة كفاءة للاستقدام",
    description:
      "الشروط والأحكام وسياسات استقدام العمالة المنزلية لدى شركة كفاءة للاستقدام - ترخيص مساند 4027836. ضمان 90 يومًا وتوثيق إلكتروني 100% عبر مساند.",
  },
} as const;

export type PageKey = keyof typeof PAGES;

/** English names, titles and descriptions. */
export const PAGES_EN: Record<PageKey, { name: string; title: string; description: string }> = {
  home: {
    name: "Home",
    title: "Kafaa Recruitment | Musaned licence 4027836",
    description: "The official website of Kafaa Recruitment. Approved domestic worker recruitment under the Ministry of Human Resources and Musaned, made simple and reliable.",
  },
  packages: {
    name: "Packages & prices",
    title: "Approved packages and official prices | Kafaa Recruitment",
    description: "Compare approved domestic worker packages from the Philippines, Indonesia, Kenya, Uganda, Sri Lanka and Ethiopia at official Musaned prices with a 90-day guarantee.",
  },
  workers: {
    name: "CV catalogue",
    title: "Available CVs | Kafaa Recruitment",
    description: "Browse available domestic worker CVs from the Philippines, Indonesia, Ethiopia, Kenya, Uganda and Sri Lanka. Review experience and skills and book through Musaned.",
  },
  rental: {
    name: "Workers for hire",
    title: "Workers for hire | Kafaa Recruitment",
    description: "Domestic workers already in the Kingdom, for hire through Kafaa Recruitment. View CVs and send your request.",
  },
  procedures: {
    name: "Process & requirements",
    title: "Recruitment steps, documents and requirements | Kafaa Recruitment",
    description: "Every step of recruiting a domestic worker on Musaned: required documents for citizens and residents, financial requirements and the 90-day guarantee.",
  },
  track: {
    name: "Track request",
    title: "Track your request by visa or Musaned contract number | Kafaa Recruitment",
    description: "Check your domestic worker recruitment status by visa or Musaned contract number, through all five stages.",
  },
  about: {
    name: "About Kafaa",
    title: "About Kafaa Recruitment | Musaned licence 4027836",
    description: "Kafaa Recruitment is licensed by the Ministry of Human Resources and Social Development, no. 4027836. Our vision, mission and values.",
  },
  contact: {
    name: "Contact us",
    title: "Contact us | Kafaa Recruitment",
    description: "Contact Kafaa Recruitment in Unaizah, Qassim. Phone 0163637171, WhatsApp 0532986666, enquiry form and office map.",
  },
  offer: {
    name: "Offers",
    title: "Domestic worker offers with a 90-day guarantee | Kafaa Recruitment",
    description: "Claim your domestic worker recruitment offer with Kafaa. Full 90-day guarantee and 100% Musaned contracts, licence 4027836.",
  },
  privacy: {
    name: "Privacy policy",
    title: "Privacy policy | Kafaa Recruitment",
    description: "Privacy and confidentiality policy of Kafaa Recruitment, Musaned licence 4027836, in line with the Saudi PDPL.",
  },
  terms: {
    name: "Terms & conditions",
    title: "Terms & conditions | Kafaa Recruitment",
    description: "Terms, conditions and service policies of Kafaa Recruitment, Musaned licence 4027836.",
  },
};

export const TITLES = Object.fromEntries(
  Object.entries(PAGES).map(([key, page]) => [key, page.title]),
) as Record<PageKey, string>;

export const TITLES_EN = Object.fromEntries(
  Object.entries(PAGES_EN).map(([key, page]) => [key, page.title]),
) as Record<PageKey, string>;

export function pageFor(slug: string[]): { page: PageKey; workerId?: string } | null {
  if (slug.length === 0) return { page: "home" };
  if (slug.length === 2 && slug[0] === "workers") return { page: "workers", workerId: slug[1] };
  if (slug.length === 1 && slug[0] !== "home" && slug[0] in PAGES) return { page: slug[0] as PageKey };
  return null;
}

export const BASE_METADATA: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  authors: [{ name: "شركة كفاءة للاستقدام" }],
  openGraph: {
    locale: "ar_SA",
    type: "website",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للاستقدام" }],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};
