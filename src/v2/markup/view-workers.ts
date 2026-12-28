/** Page body: workers. */
const html = `<div class="wrap page-top">
    <div class="crumbs"><a href="/">الرئيسية</a><span>/</span><span>كتالوج السير الذاتية</span></div>
    <span class="eyebrow" style="margin-top:10px"><i></i>كوادر منزلية معتمدة ومفحوصة طبيًا</span>
    <h1>كتالوج السير الذاتية المتاحة للاستقدام الفوري</h1>
    <p>شاهد فيديو المقابلة والمهارات، واحجز عاملتك بضمان 90 يومًا وتوثيق فوري عبر مساند.</p>
  </div>
  <div class="wrap cat-layout">
    <aside class="side" id="side">
      <h3>تصفية السير <button id="resetF">مسح الكل</button></h3>
      <div class="sg"><b>دولة الاستقدام</b><div id="sNat"></div></div>
      <div class="sg"><b>المهنة</b><div id="sJob"></div></div>
      <div class="sg"><b>الديانة</b><div class="seg" data-f="rel"><button class="on" data-v="">الكل</button><button data-v="مسلمة">مسلمة</button><button data-v="غير مسلمة">غير مسلمة</button></div></div>
      <div class="sg"><b>الخبرة السابقة</b><div class="seg" data-f="exp"><button class="on" data-v="">الكل</button><button data-v="1">ذات خبرة</button><button data-v="0">جديدة</button></div></div>
      <div class="sg"><b>الفئة العمرية</b><div class="seg" data-f="age"><button class="on" data-v="">الكل</button><button data-v="21-29">21–29</button><button data-v="30-39">30–39</button><button data-v="40-99">+40</button></div></div>
      <div class="sg"><b>الحالة الاجتماعية</b><div class="seg" data-f="mar"><button class="on" data-v="">الكل</button><button data-v="عزباء">عزباء</button><button data-v="متزوجة">متزوجة</button><button data-v="مطلقة">مطلقة</button><button data-v="أرملة">أرملة</button></div></div>
      <div class="help"><b>تحتاج مساعدة في الاختيار؟</b>مستشارنا يقترح لك أنسب سيرة لاحتياج أسرتك.<br><a href="/contact" style="color:var(--teal);font-weight:600">استشارة فورية ←</a></div>
    </aside>
    <div>
      <div class="cat-top">
        <div class="fq-search"><svg><use href="#i-search"/></svg><input id="cvQ" placeholder="كود السيرة، الاسم، المهارة..."></div>
        <select id="cvSort"><option value="feat">المميزة أولًا</option><option value="new">الأحدث إضافة</option><option value="pa">السعر: من الأقل</option><option value="pd">السعر: من الأعلى</option><option value="age">الأصغر عمرًا</option></select>
        <button class="chipf fbtn" id="openF"><svg width="18" height="18"><use href="#i-filter"/></svg>فلاتر</button>
        <div class="chips" id="natChips" style="width:100%"></div>
        <span class="cnt" id="count"></span>
      </div>
      <div class="cvgrid cat-grid" id="allGrid"></div>
      <div class="cat-trust">
        <div class="pc" data-rv><span class="pi"><svg><use href="#i-shield"/></svg></span><h3>ضمان 90 يومًا</h3><p>استبدال أو استرداد وفق لائحة الوزارة.</p></div>
        <div class="pc" data-rv><span class="pi"><svg><use href="#i-doc"/></svg></span><h3>عقود إلكترونية</h3><p>التعاقد والسداد عبر مساند فقط.</p></div>
        <div class="pc" data-rv><span class="pi"><svg><use href="#i-med"/></svg></span><h3>فحوصات Wafid</h3><p>معتمدة من مجلس الصحة الخليجي.</p></div>
        <div class="pc" data-rv><span class="pi"><svg><use href="#i-chat"/></svg></span><h3>مستشار متابعة</h3><p>معك خطوة بخطوة حتى الاستلام.</p></div>
      </div>
    </div>
  </div>
  <section class="sec journey qv-zone wk-journey">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow dark"><i></i>بعد ما تختار السيرة</span><h2 class="h2x">من الحجز لباب بيتك، بخمس مراحل واضحة</h2></div><p>كل مرحلة موثّقة في مساند، وتتابعها برقم التأشيرة أو العقد، ومستشارك يحدّثك على واتساب.</p></div>
      <div class="jline jin wk-jline">
        <div class="jrail"><i style="transform:none"></i></div>
        <div class="jst on" data-qv="step:0"><span class="jd"><svg><use href="#i-doc"/></svg></span><small>1–2 يوم عمل</small><h3>إصدار التأشيرة</h3><p>عبر مساند وسداد 2,000 ريال.</p></div>
        <div class="jst on" data-qv="step:1"><span class="jd"><svg><use href="#i-search"/></svg></span><small>فوري</small><h3>اختيار السيرة</h3><p>مع فيديو المقابلة والمهارات.</p></div>
        <div class="jst on" data-qv="step:2"><span class="jd"><svg><use href="#i-shield"/></svg></span><small>خلال 24 ساعة</small><h3>توثيق العقد</h3><p>عقد موحّد ومبلغك محجوز في مساند.</p></div>
        <div class="jst on" data-qv="step:3"><span class="jd"><svg><use href="#i-med"/></svg></span><small>20–40 يوم</small><h3>الفحص والسفارة</h3><p>فحص Wafid وختم التأشيرة.</p></div>
        <div class="jst on" data-qv="step:4"><span class="jd"><svg><use href="#i-plane"/></svg></span><small>يوم الوصول</small><h3>الاستقبال والضمان</h3><p>استلام بمحضر رسمي وبدء 90 يومًا.</p></div>
      </div>
      <div class="jcta"><a class="btn light" href="/procedures">تفاصيل الإجراءات <svg class="ar"><use href="#i-arrow"/></svg></a><a class="btn ghost" style="color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)" href="/track">تتبّع طلب قائم</a></div>
    </div>
  </section>
  <section class="sec qv-zone wk-rev">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">آراء عملائنا</span><h2 class="h2x">أسر اختارت عاملتها من كفاءة</h2></div>
      <div class="gsum2"><div class="gl"><span class="gg">G</span><div><b class="num" data-grate>4.4</b><span class="stars">★★★★☆</span></div><small>تقييم كفاءة على خرائط Google</small></div><div class="acts"><a class="btn sm" href="https://maps.google.com/?cid=7474591436681583481" target="_blank" rel="noopener">كل التقييمات</a></div></div></div>
      <div class="wk-rv rv-live" hidden id="wkRev"></div>
    </div>
  </section>
  <section class="sec wk-faq" style="padding-top:0">
    <div class="wrap faq">
      <div><span class="eyebrow">قبل ما تحجز</span><h2 class="h2x" style="font-size:clamp(28px,4vw,44px)">أسئلة تتكرر عن اختيار السيرة</h2><p style="color:var(--mute);margin:12px 0 22px">ما لقيت إجابتك؟ مستشارنا يرد عليك على واتساب أو الهاتف.</p><a class="btn ghost" href="/contact">تواصل مع مستشار</a></div>
      <div class="faqbox" data-faq="workers"></div>
    </div>
  </section>`;

export default html;
