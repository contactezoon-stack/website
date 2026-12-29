/** Page body: track. */
const html = `<div class="wrap page-top">
    <div class="crumbs"><a href="/">الرئيسية</a><span>/</span><span>تتبّع الطلبات</span></div>
  </div>
  <div class="wrap" style="padding-bottom:100px">
    <div class="trk-hero" data-rv>
      <svg class="mk" viewBox="16 -1 63 70" style="position:absolute;inset-inline-start:-40px;bottom:-60px;width:280px;opacity:.07;color:#fff"><use href="#logo"/></svg>
      <span class="eyebrow dark"><i></i>تحديث فوري لحالة الطلب</span>
      <h1 style="margin-top:12px">تتبّع حالة طلب الاستقدام</h1>
      <p>أدخل رقم تتبّع الحجز أو رقم التأشيرة أو رقم عقد مساند.</p>
      <form class="trk-bar" id="trkForm"><input class="num" id="trkQ" autocomplete="off" aria-label="رقم التتبع" placeholder="رقم الحجز أو التأشيرة أو عقد مساند"><button class="btn"><svg><use href="#i-search"/></svg>تتبّع</button></form>
    </div>
    <div class="trk trk-v" style="margin-top:24px;padding-bottom:0">
      <div class="trk-res" id="trkRes" aria-live="polite"></div>
      <div>
        <div class="trk-3" style="margin-top:0">
          <div class="pc" data-rv><span class="pi"><svg><use href="#i-search"/></svg></span><h3>1. أدخل الرقم</h3><p>رقم تتبّع الحجز أو التأشيرة أو عقد مساند.</p></div>
          <div class="pc" data-rv><span class="pi"><svg><use href="#i-bolt"/></svg></span><h3>2. استعلام مباشر</h3><p>تظهر لك حالة الطلب من سجلاتنا مباشرة.</p></div>
          <div class="pc" data-rv><span class="pi"><svg><use href="#i-plane"/></svg></span><h3>3. تابع المراحل الخمس</h3><p>العقد والوكالة والفحص والتأشيرة والوصول.</p></div>
        </div>
        <p class="note">لديك استفسار عاجل؟ اتصل بالهاتف الموحّد <a class="ltr" href="tel:0163637171" style="color:var(--teal);font-weight:600">016 363 7171</a></p>
      </div>
    </div>
  </div>`;

export default html;
