/** Page body: packages. */
const html = `<div class="wrap page-top">
    <div class="crumbs"><a href="/">الرئيسية</a><span>/</span><span>باقات الاستقدام المعتمدة</span></div>
    <h1>باقات ودول الاستقدام المعتمدة والأسعار الرسمية</h1>
    <p>باقات استقدام العمالة المنزلية من كل الدول المعتمدة، بأسعار رسمية موثّقة عبر مساند وضمان 90 يومًا.</p>
    <div class="pk-hero-trust"><span class="pill"><svg><use href="#i-shield"/></svg>ضمان 90 يومًا معتمد</span><span class="pill"><svg><use href="#i-doc"/></svg>عقود مساند 100%</span><span class="pill"><svg><use href="#i-check"/></svg>أسعار رسمية شاملة الضريبة</span></div>
  </div>
  <div class="wrap" style="padding-bottom:100px">
    <div class="relsw" id="relSw2"><button class="on" data-r="m">مسلمة</button><button data-r="n">غير مسلمة</button></div>
    <div class="ngrid" id="natGrid2"></div>
    <div class="sec-head" style="margin-top:70px"><div><span class="eyebrow">جدول المقارنة الشامل</span><h2 class="h2x" data-split>مقارنة تفصيلية بين باقات الدول</h2></div><p>جميع الأسعار شاملة الضريبة ورسوم منصة مساند الرسمية.</p></div>
    <div class="ptable pk-table" data-rv><table><thead><tr><th>دولة الاستقدام</th><th>تكلفة الاستقدام</th><th>الراتب الشهري</th><th>مدة الوصول</th><th>أبرز المهارات</th><th></th></tr></thead><tbody id="pkBody"></tbody></table></div>
    <div class="calc" data-rv>
      <div><h3>احسب تكلفة السنة الأولى</h3><p>اختر الجنسية واطّلع على إجمالي الاستقدام مع رواتب 12 شهرًا.</p>
        <select id="cNat"></select>
        <label style="display:block;color:#cfe3e6;font-size:14px">رسوم التأشيرة الحكومية (2,000 ر.س) <input type="checkbox" id="cVisa" checked style="accent-color:var(--sand);vertical-align:middle"></label>
      </div>
      <div class="res">
        <div class="row"><span>تكلفة الاستقدام</span><span class="num" id="cR1"></span></div>
        <div class="row"><span>رواتب 12 شهرًا</span><span class="num" id="cR2"></span></div>
        <div class="row"><span>رسوم التأشيرة عبر سداد</span><span class="num" id="cR3"></span></div>
        <small style="color:#a9c8cd;display:block;margin-top:14px">الإجمالي التقريبي للسنة الأولى</small><div class="big num" id="cTot"></div>
        <a class="btn light" style="width:100%;margin-top:14px" href="/workers" id="cGo">تصفّح السير المتاحة</a>
      </div>
    </div>
    <div class="consult" data-rv><div><h3>هل تحتاج إلى استشارة لاختيار الباقة الأنسب؟</h3><p>مستشارو كفاءة يساعدونك في المقارنة بين الجنسيات وفق ميزانيتك واحتياج أسرتك.</p></div><div class="acts"><a class="btn" href="/contact">استشارة مجانية</a><a class="btn ghost" href="/workers">كتالوج السير</a></div></div>
  </div>`;

export default html;
