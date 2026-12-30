import { getLang } from "@/v2/lang";

export default async function DesignV2NotFound() {
  const en = (await getLang()) === "en";
  return (
    <main className="nf">
      <h1 className="h2x">{en ? "Page not found" : "الصفحة غير موجودة"}</h1>
      <p>{en ? "This worker may already have been recruited, or the link is incorrect." : "ربما تم استقدام هذه العاملة، أو أن الرابط غير صحيح."}</p>
      {/* full page load on purpose: the design script starts with the page */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="btn" href="/workers">{en ? "Browse available CVs" : "تصفّح السير المتاحة"}</a>
    </main>
  );
}
