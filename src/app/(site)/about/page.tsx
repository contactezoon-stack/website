import type { Metadata } from "next";
import { AboutView } from "@/components/about-view";

export const metadata: Metadata = {
  title: "عن مكتب كفاءة للإستقدام | ترخيص مساند 4027836",
  description:
    "تعرف على مكتب كفاءة للإستقدام، صرح سعودي مرخص رسمياً من وزارة الموارد البشرية والتنمية الاجتماعية برقم ترخيص 4027836. رؤيتنا ورسالتنا وقيمنا في تقديم كوادر منزلية مؤهلة.",
  keywords: [
    "عن كفاءة",
    "مكتب كفاءة للاستقدام",
    "ترخيص مساند 4027836",
    "استقدام عمالة منزلية عنيزة",
    "مكتب استقدام القصيم",
  ],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "عن مكتب كفاءة للإستقدام | ترخيص مساند 4027836",
    description:
      "صرح سعودي مرخص رسمياً من وزارة الموارد البشرية برقم 4027836. كوادر مؤهلة وضمان رسمي 90 يوماً.",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
  },
};

export default function AboutPage() {
  return <AboutView />;
}
