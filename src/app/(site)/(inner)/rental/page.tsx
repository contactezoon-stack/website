import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RentalView } from "@/components/rental/rental-view";
import { sanedCvs, sanedLinked } from "@/lib/saned/client";
import { mapSanedCv } from "@/lib/saned/map";

export const metadata: Metadata = {
  title: "عاملات التأجير | شركة كفاءة للإستقدام",
  description: "عاملات متوفرات داخل المملكة للتأجير عن طريق شركة كفاءة للإستقدام. اطلع على السير الذاتية وأرسل طلبك.",
  alternates: { canonical: "/rental" },
};

/** The rental workers live in Saned only, so without the link there is no such page. */
export default async function RentalPage() {
  if (!sanedLinked()) notFound();
  const cvs = await sanedCvs("rental");
  return <RentalView workers={cvs.map((cv) => ({ worker: mapSanedCv(cv, []), skills: cv.skills, about: cv.about }))} />;
}
