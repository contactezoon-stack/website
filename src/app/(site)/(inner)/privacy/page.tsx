import type { Metadata } from "next";
import { PrivacyView } from "@/components/legal/privacy-view";

export const metadata: Metadata = {
  title: "سياسة الخصوصية وسرية المعلومات | شركة كفاءة للإستقدام",
  alternates: {
    canonical: "/privacy",
  },
  description:
    "سياسة الخصوصية وسرية المعلومات لشركة كفاءة للإستقدام - ترخيص مساند رقم 4027836. التزام تام بحماية البيانات الشخصية وفق نظام PDPL السعودي.",
  keywords: [
    "سياسة الخصوصية كفاءة",
    "سرية المعلومات",
    "حماية البيانات الشخصية",
    "شركة كفاءة للإستقدام",
    "ترخيص مساند 4027836",
  ],
  openGraph: {
    title: "سياسة الخصوصية وسرية المعلومات | شركة كفاءة للإستقدام",
    description:
      "التزام تام بحماية وسرية بيانات عملائنا وفق الأنظمة السعودية المعتمدة ومنصة مساند.",
  },
};

export default function PrivacyPage() {
  return <PrivacyView />;
}
