import type { Metadata } from "next";
import { TermsView } from "@/components/legal/terms-view";

export const metadata: Metadata = {
  title: "الشروط والأحكام وسياسات الخدمة | شركة كفاءة للإستقدام",
  alternates: {
    canonical: "/terms",
  },
  description:
    "الشروط والأحكام وسياسات استقدام العمالة المنزلية لدى شركة كفاءة للإستقدام - ترخيص مساند 4027836. ضمان 90 يوماً وتوثيق إلكتروني 100% عبر مساند.",
  keywords: [
    "شروط استقدام كفاءة",
    "ضمان 90 يوما",
    "استقدام مساند",
    "شركة كفاءة للإستقدام",
    "حقوق المستقدم",
  ],
  openGraph: {
    title: "الشروط والأحكام وسياسات الخدمة | شركة كفاءة للإستقدام",
    description:
      "الشروط والأحكام الرسمية المعتمدة لاستقدام العمالة المنزلية وضمان الـ 90 يوماً.",
  },
};

export default function TermsPage() {
  return <TermsView />;
}
