import type { Metadata } from "next";
import { ContactView } from "@/components/contact-view";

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
  openGraph: {
    title: "تواصل معنا | مكتب كفاءة للإستقدام",
    description:
      "تواصل مع فريق خدمة العملاء والمبيعات بمكتب كفاءة للإستقدام. أرقام التواصل المباشرة وخريطة الموقع.",
  },
};

export default function ContactPage() {
  return <ContactView />;
}
