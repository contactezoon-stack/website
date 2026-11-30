import type { Metadata } from "next";
import { ProceduresView } from "@/components/procedures/procedures-view";

export const metadata: Metadata = {
  title: "الوثائق وشروط ومتطلبات الاستقدام | مكتب كفاءة للإستقدام",
  alternates: {
    canonical: "/requirements",
  },
  description:
    "قائمة الوثائق والمستندات الرسمية المطلوبة لاستقدام العمالة المنزلية للسعوديين والمقيمين، وشروط القدرة المالية المعتمدة في منصة مساند.",
  keywords: [
    "شروط الاستقدام",
    "وثائق استقدام العمالة",
    "متطلبات مساند",
    "تعريف الراتب للاستقدام",
    "كفاءة للاستقدام",
  ],
  openGraph: {
    title: "الوثائق وشروط ومتطلبات الاستقدام | كفاءة",
    description: "قائمة المستندات والاشتراطات الرسمية المعتمدة لاستقدام الكوادر المنزلية عبر منصة مساند.",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
  },
};

export default function RequirementsPage() {
  return <ProceduresView initialTab="requirements" />;
}
