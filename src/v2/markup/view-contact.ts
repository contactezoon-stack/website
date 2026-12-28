/** Page body: contact. */
const html = `<div class="wrap page-top ct-top">
    <div class="crumbs"><a href="/">الرئيسية</a><span>/</span><span>تواصل معنا</span></div>
    <div class="ct-hero">
      <div>
        <span class="ct-live" id="ctLive"><i></i><b>—</b><small></small></span>
        <h1>كلّمنا بالطريقة اللي تريحك</h1>
        <p>استشارة مجانية عن الباقات، أو متابعة عقدك في مساند. اختر احتياجك ونوجّهك للمختص مباشرة.</p>
      </div>
      <div class="ct-stats">
        <div><b class="num">15</b><span>دقيقة للرد في أوقات العمل</span></div>
        <div><b class="num">4.4</b><span>تقييم Google</span></div>
        <div><b class="num">+1,850</b><span>عقد موثّق</span></div>
      </div>
    </div>
    <div class="ct-intent" id="ctIntent" role="tablist" aria-label="نوع الطلب">
      <span class="lbl">وش تحتاج؟</span>
      <button class="on" data-i="0"><svg><use href="#i-users"/></svg>طلب استقدام جديد</button>
      <button data-i="1"><svg><use href="#i-card"/></svg>الأسعار والباقات</button>
      <button data-i="2"><svg><use href="#i-search"/></svg>متابعة عقد قائم</button>
      <button data-i="3"><svg><use href="#i-chat"/></svg>اقتراح أو ملاحظة</button>
    </div>
  </div>
  <div class="wrap ct">
    <div class="cmeth">
      <div class="cm cm-wa" data-rv><span class="ic" style="background:#e3f8ea;color:#1fa855"><svg><use href="#i-wa"/></svg></span><span class="cm-t"><b class="ltr">053 298 6666</b><small>واتساب المبيعات والاستشارات · استجابة فورية</small></span><span class="cm-acts"><a class="btn sm wa-go" id="ctWa" href="https://api.whatsapp.com/send?phone=966532986666" target="_blank" rel="noopener">راسلنا</a><button class="cp" data-cp="0532986666" aria-label="نسخ الرقم"><svg><use href="#i-doc"/></svg></button></span></div>
      <div class="cm" data-rv><span class="ic" style="background:var(--teal-l);color:var(--teal)"><svg><use href="#i-phone"/></svg></span><span class="cm-t"><b class="ltr">016 363 7171</b><small>الهاتف الموحّد للمكتب</small></span><span class="cm-acts"><a class="btn sm ghost" href="tel:0163637171">اتصل</a><button class="cp" data-cp="0163637171" aria-label="نسخ الرقم"><svg><use href="#i-doc"/></svg></button></span></div>
      <div class="cm" data-rv><span class="ic" style="background:var(--sand-l);color:#8a5d14"><svg><use href="#i-mail"/></svg></span><span class="cm-t"><b>info@kafaa-recruitment.com</b><small>البريد الإلكتروني</small></span><span class="cm-acts"><a class="btn sm ghost" href="mailto:info@kafaa-recruitment.com">راسل</a><button class="cp" data-cp="info@kafaa-recruitment.com" aria-label="نسخ البريد"><svg><use href="#i-doc"/></svg></button></span></div>
      <div class="blk ct-visit" data-rv style="margin:0">
        <div class="ct-vh"><span class="ic"><svg><use href="#i-pin"/></svg></span><div><h3>زيارة مقر كفاءة في عنيزة</h3><p>طريق زامل السليم، عنيزة، منطقة القصيم · مواقف متوفرة</p></div></div>
        <div class="ct-week" id="ctWeek"></div>
        <div class="map ct-map"><svg class="ct-mapbg" viewBox="0 0 400 220" preserveAspectRatio="none"><g stroke="#fff" stroke-width="6" fill="none" opacity=".8"><path d="M0 150 C100 120 160 180 400 110"/><path d="M120 0 C150 80 170 140 230 220"/><path d="M0 60 H400"/></g></svg><span class="pin"></span><iframe title="موقع كفاءة على الخريطة" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=%D9%83%D9%81%D8%A7%D8%A1%D8%A9%20%D9%84%D9%84%D8%A7%D8%B3%D8%AA%D9%82%D8%AF%D8%A7%D9%85%20%D8%B9%D9%86%D9%8A%D8%B2%D8%A9&z=15&output=embed"></iframe></div>
        <a class="btn sm ghost" style="margin-top:12px" href="https://maps.google.com/?cid=7474591436681583481" target="_blank" rel="noopener">الاتجاهات في خرائط Google <svg class="ar"><use href="#i-arrow"/></svg></a>
      </div>
    </div>
    <div>
      <form class="cform" data-rv id="cForm" novalidate>
        <div class="cf-hd"><div><h3>أرسل استفسارك</h3><p>رد خلال 15 دقيقة في أوقات العمل.</p></div><span class="cf-step" id="cfStep">طلب استقدام جديد</span></div>
        <label class="in-f"><span>نوع الطلب</span><select id="cfType"><option>طلب استقدام جديد</option><option>الأسعار والباقات المتاحة</option><option>متابعة عقد استقدام حالي</option><option>اقتراح أو ملاحظة</option></select></label>
        <div class="two"><label class="in-f"><span>الاسم الكامل *</span><input id="cfName" placeholder="مثال: عبدالله المنصور" required></label><label class="in-f"><span>الجوال (مع الواتساب) *</span><input id="cfPhone" placeholder="05XXXXXXXX" inputmode="tel" required></label></div>
        <label class="in-f cf-ref" id="cfRefW" hidden><span>رقم التأشيرة أو عقد مساند</span><input id="cfRef" placeholder="مثال: 1900000000" inputmode="numeric"></label>
        <div class="in-f"><span>وسيلة التواصل المفضّلة</span><div class="cf-seg" id="cfVia"><button type="button" class="on" data-v="واتساب"><svg><use href="#i-wa"/></svg>واتساب</button><button type="button" data-v="اتصال"><svg><use href="#i-phone"/></svg>اتصال</button></div></div>
        <label class="in-f"><span>تفاصيل الاستفسار * <em class="cf-cnt" id="cfCnt">0/400</em></span><textarea id="cfMsg" maxlength="400" placeholder="مثال: أبغى عاملة منزلية فلبينية بخبرة في رعاية الأطفال" required></textarea></label>
        <div class="cf-sugg" id="cfSugg"></div>
        <p class="form-err" id="cfErr" role="alert"></p>
        <div class="cf-btns"><button class="btn" type="submit">إرسال الاستفسار <svg class="ar"><use href="#i-arrow"/></svg></button><button class="btn ghost cf-wa" type="button" id="cfWa"><svg><use href="#i-wa"/></svg>أرسله على واتساب</button></div>
        <p class="cf-note"><svg><use href="#i-lock"/></svg>بياناتك تُستخدم للرد على طلبك فقط ولا تُشارك مع أي جهة.</p>
      </form>
    </div>
  </div>
  <section class="sec qv-zone wk-rev ct-rev" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">آراء عملائنا</span><h2 class="h2x">ناس كلّمونا قبلك</h2></div>
      <div class="gsum2"><div class="gl"><span class="gg">G</span><div><b class="num" data-grate>4.4</b><span class="stars">★★★★☆</span></div><small>تقييم كفاءة على خرائط Google</small></div><div class="acts"><a class="btn sm" href="https://maps.google.com/?cid=7474591436681583481" target="_blank" rel="noopener">كل التقييمات</a><a class="btn sm ghost" href="https://maps.google.com/?cid=7474591436681583481" target="_blank" rel="noopener">أضف تقييمك</a></div></div></div>
      <div class="wk-rv rv-live" hidden id="wkRev3"></div>
    </div>
  </section>
  <section class="wrap" style="padding-bottom:100px"><div class="faq"><div><span class="eyebrow">قبل التواصل</span><h2 class="h2x">إجابات سريعة تهمّك</h2><p style="color:var(--mute);margin:12px 0 0">ممكن تلقى جوابك هنا قبل ما تتصل.</p></div><div class="faqbox" data-faq="contact"></div></div></section>`;

export default html;
