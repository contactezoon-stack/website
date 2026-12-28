export default function DesignV2NotFound() {
  return (
    <main className="nf">
      <h1 className="h2x">الصفحة غير موجودة</h1>
      <p>ممكن تكون العاملة تم استقدامها أو الرابط غير صحيح.</p>
      {/* full page load on purpose: the design script starts with the page */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="btn" href="/workers">تصفّح السير المتاحة</a>
    </main>
  );
}
