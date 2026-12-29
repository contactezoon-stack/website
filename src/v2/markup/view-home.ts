/** Page body: home. */
const html = `<section class="banner" id="banner">
    <div class="bn-bg"><div class="bn-pics" id="bnBg"><img src="/v2/img/hero.jpg" alt="" id="bnImg" fetchpriority="high"></div></div>
    <div class="wrap bn-in">
      <span class="eyebrow light hero-in"><i></i>مرخّص من وزارة الموارد البشرية · مساند 4027836</span>
      <h1 id="h1">عاملتك المناسبة، <br>تصل إليك <em>أسرع</em></h1>
      <p class="lead hero-in">سير ذاتية موثوقة، وأسعار رسمية شاملة الضريبة، وعقد موثّق في مساند بضمان 90 يومًا.</p>
      <form class="finder hero-in" id="heroFinder">
        <div class="fld dd" data-k="n"><label>الجنسية</label><button type="button" class="dd-btn" aria-haspopup="listbox"><span class="dd-val"></span></button><div class="dd-menu" role="listbox" data-opts="nat"></div></div>
        <div class="fld dd" data-k="job"><label>المهنة</label><button type="button" class="dd-btn" aria-haspopup="listbox"><span class="dd-val"></span></button><div class="dd-menu" role="listbox" data-opts="job"></div></div>
        <div class="fld dd" data-k="rel"><label>الديانة</label><button type="button" class="dd-btn" aria-haspopup="listbox"><span class="dd-val"></span></button><div class="dd-menu" role="listbox" data-opts="rel"></div></div>
        <button class="btn" type="submit"><svg><use href="#i-search"/></svg>اعرض السير</button>
      </form>
      <div class="bn-chips hero-in"><span><svg><use href="#i-shield"/></svg>ضمان 90 يومًا</span><span><svg><use href="#i-doc"/></svg>عقود مساند 100%</span><span><svg><use href="#i-med"/></svg>فحص وافد معتمد</span></div>
    </div>
    <div class="wrap counters hero-in">
      <div><b class="num" dir="ltr" style="text-align:right"><span data-count="1850">0</span>+</b><span>عقد استقدام موثّق</span></div>
      <div><b class="num" id="cntLive" data-count="6">0</b><span id="cntLiveL">دول استقدام معتمدة</span></div>
      <div><b class="num" data-count="90">0</b><span>يومًا لضمان الاستبدال أو الاسترداد</span></div>
      <div><b class="num" data-count="4.4" data-dec="1">0</b><span>تقييم Google</span></div>
    </div>
    <span class="scroll-cue"></span>
  </section>
  <section class="strip" aria-label="الجنسيات المتاحة">
    <div class="strip-row"><div class="strip-track" id="mq1"></div></div>
  </section>
  <section class="quad-wrap"><div class="wrap"><div class="quad">
    <div class="qd" data-rv data-qv="adv:airport"><span class="qi"><svg><use href="#i-plane"/></svg></span><div><b>استقبال في المطار</b><small>نستقبلها ونوصلها إلى باب منزلك</small></div></div>
    <div class="qd" data-rv data-qv="adv:advisor"><span class="qi"><svg><use href="#i-chat"/></svg></span><div><b>مستشار خاص لطلبك</b><small>تحديثات عبر واتساب حتى الاستلام</small></div></div>
    <div class="qd" data-rv data-qv="adv:pay"><span class="qi"><svg><use href="#i-lock"/></svg></span><div><b>دفع آمن عبر مساند</b><small>لا تحويل إلى أي حساب شخصي</small></div></div>
    <div class="qd" data-rv data-qv="adv:wafid"><span class="qi"><svg><use href="#i-med"/></svg></span><div><b>فحص وافد معتمد</b><small>من مجلس الصحة الخليجي</small></div></div>
  </div></div></section>
  <section class="sec" id="nat">
    <div class="wrap">
      <div class="sec-head">
        <div><span class="eyebrow">الدول والباقات الرسمية</span><h2 class="h2x" data-split>باقات استقدام العمالة المنزلية المعتمدة</h2></div>
        <p data-rv>أسعار نظامية معتمدة عبر مساند، شاملة ضريبة القيمة المضافة، دون أي مبالغ إضافية أو رسوم خفية.</p>
      </div>
      <div class="relsw" data-rv id="relSw"><button class="on" data-r="m">مسلمة</button><button data-r="n">غير مسلمة</button></div>
      <div class="ngrid" id="natGrid"></div>
      <div class="more-cv" data-rv><div><b>هل ترغب في تصفّح جميع السير الذاتية المتاحة؟</b><span>سير متكاملة توضّح الخبرات والمهارات لتختار باطمئنان.</span></div><div style="display:flex;align-items:center;gap:20px"><span class="num-big num" id="cvTotal" hidden></span><a class="btn light" href="/workers">تصفّح الآن <svg class="ar"><use href="#i-arrow"/></svg></a></div></div>
      <p class="note">* جميع الأسعار قابلة للتحديث وفق اشتراطات منصة مساند.</p>
    </div>
  </section>
  <section class="sec" style="padding-top:0" id="feat">
    <div class="wrap">
      <div class="sec-head">
        <div><span class="eyebrow">عاملات متاحات للاستقدام الفوري</span><h2 class="h2x" data-split>سير ذاتية جاهزة للحجز</h2></div>
        <a class="btn ghost" href="/workers" data-rv>كتالوج السير الذاتية <svg class="ar"><use href="#i-arrow"/></svg></a>
      </div>
      <div class="cvgrid" id="featGrid"></div>
    </div>
  </section>
  <section class="sec journey" id="journey">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow dark"><i></i>رحلة الاستقدام</span><h2 class="h2x" data-split>من التأشيرة إلى باب منزلك في خمس مراحل واضحة</h2></div><p>تابع كل مرحلة برقم التأشيرة أو عقد مساند، ويوافيك مستشارك بالمستجدات عبر واتساب.</p></div>
      <div class="jline" id="jline">
        <div class="jrail"><i id="jfill"></i></div>
        <div class="jst" data-qv="step:0"><span class="jd"><svg><use href="#i-doc"/></svg></span><small>خلال يومي عمل</small><h3>إصدار التأشيرة</h3><p>عبر مساند، برسوم 2,000 ريال.</p></div>
        <div class="jst" data-qv="step:1"><span class="jd"><svg><use href="#i-search"/></svg></span><small>فوري</small><h3>اختيار السيرة</h3><p>بعد الاطلاع على الخبرات والمهارات.</p></div>
        <div class="jst" data-qv="step:2"><span class="jd"><svg><use href="#i-shield"/></svg></span><small>خلال 24 ساعة</small><h3>توثيق العقد</h3><p>عقد موحّد، والمبلغ محفوظ لدى مساند.</p></div>
        <div class="jst" data-qv="step:3"><span class="jd"><svg><use href="#i-med"/></svg></span><small>20–40 يومًا</small><h3>الفحص والسفارة</h3><p>فحص وافد وختم التأشيرة.</p></div>
        <div class="jst" data-qv="step:4"><span class="jd"><svg><use href="#i-plane"/></svg></span><small>يوم الوصول</small><h3>الاستقبال والضمان</h3><p>تسليم بمحضر رسمي وبدء ضمان 90 يومًا.</p></div>
      </div>
      <div class="jcta"><a class="btn light" href="/procedures">تفاصيل الإجراءات <svg class="ar"><use href="#i-arrow"/></svg></a><a class="btn ghost" style="color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)" href="/track">تتبّع طلبك</a></div>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">لماذا كفاءة</span><h2 class="h2x" data-split>ست مزايا تمنحك راحة البال</h2></div><p data-rv>كل ميزة هنا مكتوبة في العقد أو موثّقة في مساند.</p></div>
      <div class="promise">
        <div class="pr-img" data-rv id="prImg"><img src="/v2/img/home.jpg" alt="" data-par><div class="t"><b>راحة لمنزلك وطمأنينة لأسرتك</b><span>كوادر مدرّبة تراعي خصوصية الأسرة السعودية.</span></div></div>
        <div class="pgrid">
          <div class="pc" data-rv data-qv="adv:musaned"><span class="pi"><svg><use href="#i-doc"/></svg></span><h3>عقود مساند 100%</h3><p>نظامية وموثّقة إلكترونيًا بإشراف الوزارة.</p></div>
          <div class="pc" data-rv data-qv="adv:wafid"><span class="pi"><svg><use href="#i-med"/></svg></span><h3>فحص وافد</h3><p>فحص طبي خليجي معتمد قبل التأشيرة.</p></div>
          <div class="pc" data-rv data-qv="adv:guarantee"><span class="pi"><svg><use href="#i-shield"/></svg></span><h3>ضمان 90 يومًا</h3><p>استبدال أو استرداد من تاريخ الوصول.</p></div>
          <div class="pc" data-rv data-qv="adv:airport"><span class="pi"><svg><use href="#i-plane"/></svg></span><h3>استقبال في المطار</h3><p>نستقبلها ونوصلها بأمان إلى باب منزلك.</p></div>
          <div class="pc" data-rv data-qv="adv:advisor"><span class="pi"><svg><use href="#i-chat"/></svg></span><h3>مستشار لطلبك</h3><p>تحديثات منتظمة عبر واتساب حتى الاستلام.</p></div>
          <div class="pc" data-rv data-qv="adv:speed"><span class="pi"><svg><use href="#i-bolt"/></svg></span><h3>سرعة الإنجاز</h3><p>شراكات موثوقة مع أفضل وكالات الإرسال.</p></div>
        </div>
      </div>
    </div>
  </section>
  <section class="sec" style="padding-top:0">
    <div class="wrap">
      <div class="center-head"><span class="eyebrow">تحت إشراف الجهات الرسمية</span><h2 class="h2x" data-split>معتمدون ومرخّصون رسميًا</h2><p data-rv>نقدّم خدمات الاستقدام وفق أعلى المعايير الرسمية في المملكة.</p></div>
      <div class="gov-grid">
        <div class="gv" data-rv data-qv="gov:musaned"><span class="glogo"><img src="/v2/img/musaned.png" alt="منصة مساند"></span><span><b>منصة مساند</b><small>توثيق العقود والدفع الإلكتروني</small></span></div>
        <div class="gv" data-rv data-qv="gov:hr"><span class="glogo"><img src="/v2/img/hrsd.png" alt="وزارة الموارد البشرية"></span><span><b>وزارة الموارد البشرية</b><small>ترخيص واعتماد نشاط الاستقدام</small></span></div>
        <div class="gv" data-rv data-qv="gov:mofa"><span class="glogo"><img src="/v2/img/mofa.png" alt="وزارة الخارجية"></span><span><b>وزارة الخارجية</b><small>تصديق وتفويض التأشيرات</small></span></div>
        <div class="gv" data-rv data-qv="gov:absher"><span class="glogo"><img src="/v2/img/absher.png" alt="منصة أبشر"></span><span><b>منصة أبشر</b><small>الربط والتوثيق الحكومي</small></span></div>
      </div>
    </div>
  </section>
  <section class="sec" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">آراء عملائنا</span><h2 class="h2x" data-split>تقييم كفاءة على Google</h2></div></div>
      <div class="gsum2" data-rv><div class="gl"><span class="gg">G</span><div><b class="num" data-grate>4.4</b><span class="stars">★★★★☆</span></div><small>تقييم كفاءة على خرائط Google</small></div><div class="acts"><a class="btn sm" href="https://maps.app.goo.gl/AjhkFhWeRcC5NFck9" target="_blank" rel="noopener">كل التقييمات</a><a class="btn sm ghost" href="https://maps.app.goo.gl/AjhkFhWeRcC5NFck9" target="_blank" rel="noopener">أضف تقييمك</a></div></div>
    </div>
    <div class="wrap rv-live" hidden><div class="rv-wall" id="rvWall"><div class="rv-col"><div class="rv-v" id="rc1"></div></div><div class="rv-col up"><div class="rv-v" id="rc2"></div></div><div class="rv-col"><div class="rv-v" id="rc3"></div></div></div></div>
  </section>
  <section class="sec" id="faq" style="padding-top:0">
    <div class="wrap faq">
      <div><span class="eyebrow">الأسئلة الشائعة</span><h2 class="h2x" data-split style="font-size:clamp(28px,4vw,46px)">كل ما تريد معرفته عن الاستقدام</h2><p style="color:var(--mute);margin:12px 0 22px" data-rv>لم تجد إجابة لسؤالك؟ مستشارونا جاهزون لخدمتك عبر واتساب أو الهاتف.</p><a class="btn ghost" href="/contact">تواصل مع مستشار</a></div>
      <div class="faqbox" data-faq="home"></div>
    </div>
  </section>
  <section class="sec" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">تواصل مباشر</span><h2 class="h2x" data-split>يسعدنا استقبالك في عنيزة أو تواصلك معنا أينما كنت</h2></div></div>
      <div class="visit">
        <div class="vc" data-rv><span class="ic" style="background:var(--teal-l);color:var(--teal)"><svg><use href="#i-pin"/></svg></span><h4>مقر كفاءة</h4><p>شارع زامل العبدالله السليم، عنيزة، منطقة القصيم</p><a class="btn sm ghost" style="margin-top:12px" href="https://maps.app.goo.gl/AjhkFhWeRcC5NFck9" target="_blank" rel="noopener">افتح في خرائط Google</a></div>
        <div class="vc" data-rv><span class="ic" style="background:var(--sand-l);color:#8a5d14"><svg><use href="#i-clock"/></svg></span><h4>أوقات العمل</h4><div class="hours"><div><span>الفترة الصباحية</span><span>9 ص – 1 م</span></div><div><span>الفترة المسائية</span><span>4 م – 9 م</span></div><div><span>السبت – الخميس · الجمعة إجازة</span></div></div></div>
        <div class="vc" data-rv><span class="ic" style="background:#e7f3ec;color:#1f7a4c"><svg><use href="#i-phone"/></svg></span><h4>الهاتف الموحّد</h4><p class="ltr" style="font-family:var(--fd);font-size:22px;color:var(--ink)">016 363 7171</p><p>واتساب: <span class="ltr">053 298 6666</span></p><a class="btn sm" style="margin-top:12px" href="tel:0163637171">اتصال مباشر</a></div>
      </div>
    </div>
  </section>
  <section style="padding-bottom:90px">
    <div class="wrap"><div class="cta" data-rv>
      <svg class="mk" viewBox="16 -1 63 70" style="color:#fff"><use href="#logo"/></svg>
      <div><h2>هل أنت مستعد لاختيار العاملة الأنسب لأسرتك؟</h2><p>تصفّح السير المتاحة الآن، وابدأ التعاقد الرسمي في دقائق.</p></div>
      <div class="acts"><a class="btn light" href="/workers">استعراض السير الذاتية <svg class="ar"><use href="#i-arrow"/></svg></a><a class="btn ghost" style="color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4)" href="/contact">استشارة مجانية</a></div>
    </div></div>
  </section>`;

export default html;
