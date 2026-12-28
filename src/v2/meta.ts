import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/seo/schema";

/** Page names, titles and descriptions. Wording matches the classic pages so search listings do not change. */
export const PAGES = {
  home: {
    path: "/",
    name: "الرئيسية",
    title: "شركة كفاءة للإستقدام | ترخيص مساند 4027836",
    description:
      "المنصة الرسمية لشركة كفاءة للإستقدام - استقدام العمالة المنزلية المعتمدة وفق اشتراطات وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند. اختيار موثوق وسريع بدون تعقيد.",
  },
  packages: {
    path: "/packages",
    name: "الباقات والأسعار",
    title: "باقات ودول الاستقدام المعتمدة والأسعار الرسمية | مكتب كفاءة للإستقدام",
    description:
      "استعرض باقات استقدام العمالة المنزلية المعتمدة من الفلبين، إندونيسيا، كينيا، أوغندا، سيريلانكا، وإثيوبيا بالأسعار الرسمية المحددة من منصة مساند وبضمان شامل 90 يوماً.",
  },
  workers: {
    path: "/workers",
    name: "كتالوج السير الذاتية",
    title: "كتالوج السير الذاتية المتاحة | شركة كفاءة للإستقدام",
    description:
      "استعرض السير الذاتية المتاحة للعمالة المنزلية من الفلبين، إندونيسيا، إثيوبيا، كينيا، أوغندا، وسريلانكا. شاهد فيديوهات المقابلات والمهارات واحجز عاملتك فورياً عبر مساند مع ضمان 90 يوماً.",
  },
  rental: {
    path: "/rental",
    name: "عاملات التأجير",
    title: "عاملات التأجير | شركة كفاءة للإستقدام",
    description:
      "عاملات متوفرات داخل المملكة للتأجير عن طريق شركة كفاءة للإستقدام. اطلع على السير الذاتية وأرسل طلبك.",
  },
  procedures: {
    path: "/procedures",
    name: "الإجراءات والمتطلبات",
    title: "إجراءات الاستقدام والوثائق والمتطلبات الرسمية | مكتب كفاءة للإستقدام",
    description:
      "تعرف على كافة خطوات وإجراءات استقدام العمالة المنزلية عبر منصة مساند، الوثائق والمستندات المطلوبة للمواطنين والمقيمين، ضوابط القدرة المالية، وضمان الـ 90 يوماً المعتمد من مكتب كفاءة بترخيص 4027836.",
  },
  track: {
    path: "/track",
    name: "تتبع الطلب",
    title: "تتبع حالة الطلب برقم التأشيرة أو عقد مساند | مكتب كفاءة للإستقدام",
    description:
      "استعلم عن حالة طلب استقدام العمالة المنزلية برقم التأشيرة أو رقم عقد مساند. تابع مراحل المعاملة الخمس: الفحص الطبي، الوكالة، ختم التأشيرة، حجز الطيران، وجدولة الاستقبال.",
  },
  about: {
    path: "/about",
    name: "عن كفاءة",
    title: "عن مكتب كفاءة للإستقدام | ترخيص مساند 4027836",
    description:
      "تعرف على مكتب كفاءة للإستقدام، صرح سعودي مرخص رسمياً من وزارة الموارد البشرية والتنمية الاجتماعية برقم ترخيص 4027836. رؤيتنا ورسالتنا وقيمنا في تقديم كوادر منزلية مؤهلة.",
  },
  contact: {
    path: "/contact",
    name: "تواصل معنا",
    title: "تواصل معنا | مكتب كفاءة للإستقدام",
    description:
      "تواصل مع مكتب كفاءة للإستقدام بعنيزة، القصيم. الهاتف الموحد 0163637171، واتساب المبيعات 0532986666، ونموذج الاستفسار المباشر وخريطة المقر.",
  },
  offer: {
    path: "/offer",
    name: "العروض",
    title: "عروض استقدام العمالة المنزلية بضمان 90 يوماً | شركة كفاءة للإستقدام",
    description:
      "احجز عرض استقدام عاملتك المنزلية الآن مع شركة كفاءة للإستقدام. ضمان شامل 90 يوماً، وتوثيق عقود مساند 100% برقم ترخيص 4027836.",
  },
  privacy: {
    path: "/privacy",
    name: "سياسة الخصوصية",
    title: "سياسة الخصوصية وسرية المعلومات | شركة كفاءة للإستقدام",
    description:
      "سياسة الخصوصية وسرية المعلومات لشركة كفاءة للإستقدام - ترخيص مساند رقم 4027836. التزام تام بحماية البيانات الشخصية وفق نظام PDPL السعودي.",
  },
  terms: {
    path: "/terms",
    name: "الشروط والأحكام",
    title: "الشروط والأحكام وسياسات الخدمة | شركة كفاءة للإستقدام",
    description:
      "الشروط والأحكام وسياسات استقدام العمالة المنزلية لدى شركة كفاءة للإستقدام - ترخيص مساند 4027836. ضمان 90 يوماً وتوثيق إلكتروني 100% عبر مساند.",
  },
} as const;

export type PageKey = keyof typeof PAGES;

export const TITLES = Object.fromEntries(
  Object.entries(PAGES).map(([key, page]) => [key, page.title]),
) as Record<PageKey, string>;

export function pageFor(slug: string[]): { page: PageKey; workerId?: string } | null {
  if (slug.length === 0) return { page: "home" };
  if (slug.length === 2 && slug[0] === "workers") return { page: "workers", workerId: slug[1] };
  if (slug.length === 1 && slug[0] !== "home" && slug[0] in PAGES) return { page: slug[0] as PageKey };
  return null;
}

export const BASE_METADATA: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  authors: [{ name: "شركة كفاءة للإستقدام" }],
  openGraph: {
    locale: "ar_SA",
    type: "website",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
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
