/** Page body: offer. */
const html = `<div class="wrap page-top" style="padding-bottom:100px">
    <div class="crumbs"><a href="/">الرئيسية</a><span>/</span><span>صفحة عرض الإعلانات</span></div>
    <div class="offer-hero" style="margin-top:16px">
      <div>
        <span class="eyebrow"><i></i>عرض الاستقدام بضمان 90 يومًا</span>
        <h1 style="margin-top:14px">استقدم عاملتك المؤهلة بضمان شامل وإجراءات رقمية موثّقة</h1>
        <p style="font-size:17px">من الفلبين وإندونيسيا وكينيا وأوغندا وإثيوبيا وسريلانكا، مع فحص طبي وتدريب وتوثيق عقد إلكتروني 100% عبر مساند.</p>
        <div class="of-feats">
          <div data-rv><span class="ic"><svg><use href="#i-shield"/></svg></span><span><b>ضمان 90 يومًا</b><small>استبدال أو استرجاع نظامي</small></span></div>
          <div data-rv><span class="ic"><svg><use href="#i-doc"/></svg></span><span><b>عقود مساند 100%</b><small>توثيق رسمي وحماية لحقوقك</small></span></div>
          <div data-rv><span class="ic"><svg><use href="#i-med"/></svg></span><span><b>فحص وتأهيل طبي</b><small>كشف سريري وتدريب منزلي</small></span></div>
          <div data-rv><span class="ic"><svg><use href="#i-plane"/></svg></span><span><b>سرعة في الوصول</b><small>متابعة يومية حتى المطار</small></span></div>
        </div>
      </div>
      <form class="cform of-form" id="oForm" novalidate>
        <h3 style="font-size:22px;margin-bottom:4px">سجّل طلبك واحجز العرض</h3><p style="color:var(--mute);margin-bottom:16px">استشارة مجانية، ونرد عليك خلال دقائق.</p>
        <div class="two"><label class="in-f"><span>الاسم الكامل *</span><input id="ofName" required></label><label class="in-f"><span>الجوال (واتساب) *</span><input id="ofPhone" inputmode="tel" placeholder="05XXXXXXXX" required></label></div>
        <div class="two"><label class="in-f"><span>الجنسية المطلوبة</span><select id="ofNat"></select></label><label class="in-f"><span>المهنة</span><select id="ofJob"><option>عاملة منزلية</option><option>مربية أطفال</option><option>طباخة منزلية</option><option>رعاية كبار السن</option></select></label></div>
        <label class="in-f"><span>المدينة</span><select id="ofCity"><option>عنيزة / القصيم</option><option>بريدة</option><option>الرياض</option><option>جدة</option><option>الدمام</option><option>مكة المكرمة</option><option>المدينة المنورة</option><option>الخبر</option><option>أبها</option><option>حائل</option><option>تبوك</option></select></label>
        <label class="in-f"><span>ملاحظات (اختياري)</span><textarea id="ofNotes" maxlength="400" style="min-height:80px"></textarea></label>
        <p class="form-err" id="ofErr" role="alert"></p><button class="btn" style="width:100%">إرسال الطلب وحجز العرض</button>
      </form>
    </div>
    <div class="stats4" data-rv><div><b class="num">+1000</b><span>عقد موثّق بنجاح</span></div><div><b class="num">90</b><span>يوم ضمان شامل</span></div><div><b class="num">98.7%</b><span>التزام بمدد الوصول</span></div><div><b class="num">4.4</b><span>تقييم Google</span></div></div>
  </div>`;

export default html;
