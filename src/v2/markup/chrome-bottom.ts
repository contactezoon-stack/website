/** Footer, popups, filters sheet and booking modal. */
const html = `<div class="toast" id="toast"></div>
<div class="vmodal" id="vmodal" data-lenis-prevent><div class="vbox"><button class="icon-btn qv-x" id="vX" aria-label="إغلاق"><svg><use href="#i-x"/></svg></button><div class="vscreen"><img id="vPoster" alt=""><div id="vHost"></div></div><p id="vCap"></p></div></div>
<div class="qv" id="qv" data-lenis-prevent role="dialog" aria-modal="true"><div class="qv-box"><button class="icon-btn qv-x" id="qvX" aria-label="إغلاق"><svg><use href="#i-x"/></svg></button><div id="qvBody"></div></div></div>
<footer class="ftr">
  <div class="wrap">
    <div class="f-help">
      <div><b>هل تحتاج إلى مساعدة في الاختيار أو التأشيرة؟</b><span>مستشارو كفاءة في خدمتك خلال 15 دقيقة في أوقات العمل.</span></div>
      <div class="acts"><a class="btn light" href="https://api.whatsapp.com/send?phone=966532986666" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>واتساب</a><a class="btn ghost f-ghost" href="tel:0163637171"><svg><use href="#i-phone"/></svg><span class="ltr">016 363 7171</span></a></div>
    </div>
    <div class="f-main">
      <div class="f-brand">
        <a href="/" class="brand"><span class="lg"><svg><use href="#logo"/></svg></span><span><b>شركة كفاءة للاستقدام</b><small>KAFAA RECRUITMENT COMPANY</small></span></a>
        <p>مرخّصة من وزارة الموارد البشرية والتنمية الاجتماعية برقم 4027836، لاستقدام العمالة المنزلية المعتمدة بأعلى معايير الشفافية وسرعة الإنجاز.</p>
        <div class="lic-line"><span><svg><use href="#i-shield"/></svg>مساند 4027836</span><span><svg><use href="#i-doc"/></svg>س.ت 1131317540</span></div>
        <div class="soc"><a href="https://twitter.com/kafaa_rec" target="_blank" rel="noopener" aria-label="X"><svg><use href="#i-x2"/></svg></a><a href="https://instagram.com/kafaa_rec" target="_blank" rel="noopener" aria-label="Instagram"><svg><use href="#i-ig"/></svg></a><a href="https://tiktok.com/@kafaa_rec" target="_blank" rel="noopener" aria-label="TikTok"><svg><use href="#i-tt"/></svg></a><a href="https://snapchat.com/add/kafaa_rec" target="_blank" rel="noopener" aria-label="Snapchat"><svg><use href="#i-sc"/></svg></a></div>
      </div>
      <div class="f-col"><button class="f-t" type="button">الوصول السريع</button><div class="f-b"><a href="/workers">اختيار العمالة</a><a href="/rental" data-saned>عاملات التأجير</a><a href="/packages">باقات الاستقدام</a><a href="/track">تتبّع حالة الطلب</a><a href="/procedures#p2">الوثائق والمتطلبات</a><a href="/procedures#p5">الأسئلة الشائعة</a><a href="/about">عن كفاءة</a><a href="/offer">صفحة العرض</a></div></div>
      <div class="f-col"><button class="f-t" type="button">سياسات الخدمة</button><div class="f-b"><ul class="pol"><li>تأشيرة عمل رسمية فقط</li><li>عقود موثّقة عبر مساند</li><li>فحص طبي معتمد وافد</li><li>ضمان استبدال 90 يومًا</li></ul><a href="/privacy">سياسة الخصوصية</a><a href="/terms">الشروط والأحكام</a></div></div>
      <div class="f-contact">
        <h4>التواصل والمقر</h4>
        <a class="fc" href="https://maps.app.goo.gl/AjhkFhWeRcC5NFck9" target="_blank" rel="noopener"><span class="fi"><svg><use href="#i-pin"/></svg></span><span>شارع زامل العبدالله السليم، عنيزة، القصيم</span></a>
        <a class="fc" href="mailto:info@kafaa-recruitment.com"><span class="fi"><svg><use href="#i-mail"/></svg></span><span>info@kafaa-recruitment.com</span></a>
        <div class="fc"><span class="fi"><svg><use href="#i-clock"/></svg></span><span>السبت – الخميس: 9 ص – 1 م<br>و 4 م – 9 م<br><small>الجمعة إجازة</small></span></div>
      </div>
    </div>
    <div class="bot"><span>© 2026 شركة كفاءة للاستقدام</span><span>ترخيص مساند رقم <b class="num">4027836</b> · تحت إشراف وزارة الموارد البشرية</span></div>
  </div>
</footer>
<a class="wa-float" href="https://api.whatsapp.com/send?phone=966532986666" target="_blank" rel="noopener" aria-label="واتساب"><svg><use href="#i-wa"/></svg></a>
<div class="scrim" id="scrim"></div>
<div class="sheet" id="sheet" data-lenis-prevent>
  <div class="grab"></div>
  <h3>تصفية السير</h3>
  <div id="sheetBody"></div>
  <button class="btn" style="width:100%;margin-top:10px" id="applyF">اعرض النتائج</button>
</div>
<div class="modal" id="modal" data-lenis-prevent><div class="box">
  <button class="icon-btn x" id="closeM" aria-label="إغلاق"><svg><use href="#i-x"/></svg></button>
  <div class="stepper"><i class="on"></i><i></i><i></i></div>
  <div class="pane on" data-p="1">
    <h3>احجز السيرة باسمك</h3><p>تُحجز السيرة باسمك لمدة 24 ساعة لإكمال التأشيرة وتوثيق العقد في مساند.</p>
    <div class="mini" id="mini"></div>
    <label class="in-f"><span>الاسم الكامل *</span><input id="bkName" placeholder="مثال: عبدالله المنصور"><small class="err"></small></label>
    <label class="in-f"><span>الجوال (مع الواتساب) *</span><input id="bkPhone" placeholder="05XXXXXXXX" inputmode="tel" maxlength="10"><small class="err"></small></label>
    <button class="btn" style="width:100%" data-next>التالي <svg class="ar"><use href="#i-arrow"/></svg></button>
  </div>
  <div class="pane" data-p="2">
    <h3>جاهزية التأشيرة</h3><p>لربط طلبك بمنصة مساند مباشرة.</p>
    <label class="in-f"><span>هل لديك تأشيرة عمالة منزلية؟</span><select id="bkHas"><option>نعم، لدي تأشيرة</option><option>لا، أحتاج إلى مساعدة في إصدارها</option></select></label>
    <label class="in-f"><span>رقم التأشيرة (إن وُجد)</span><input class="num" id="bkVisa" inputmode="numeric" maxlength="10" placeholder="19XXXXXXXX"><small class="err"></small></label>
    <label class="in-f"><span>المدينة</span><select id="bkCity"><option>عنيزة / القصيم</option><option>بريدة</option><option>الرياض</option><option>جدة</option><option>الدمام</option><option>مدينة أخرى</option></select></label>
    <label class="consent-f"><input type="checkbox" id="bkOk"><span>أوافق على استخدام بياناتي للتواصل معي بخصوص هذا الطلب، حسب <a href="/privacy" target="_blank">سياسة الخصوصية</a></span></label>
    <p class="form-err" id="bkErr" role="alert"></p>
    <button class="btn" style="width:100%" data-next id="bkSend">تأكيد الحجز</button>
  </div>
  <div class="pane center" data-p="3">
    <svg class="okmark" viewBox="0 0 86 86"><circle cx="43" cy="43" r="38"/><path d="M26 44l11 11 23-24"/></svg>
    <h3>تم حجز السيرة باسمك</h3><p>رقم الحجز <b class="num ltr" id="bkCode"></b></p>
    <ol class="nextsteps"><li>يتواصل معك مستشارك عبر واتساب في أوقات العمل</li><li>يصلك العقد الموحّد عبر مساند للتوقيع والسداد</li><li>تتابع كل مرحلة من صفحة التتبّع برقم الحجز</li></ol>
    <button class="btn" style="width:100%" id="doneM">حسنًا</button>
  </div>
</div></div>
<div class="modal" id="rqModal" data-lenis-prevent><div class="box">
  <button class="icon-btn x" id="rqX" aria-label="إغلاق"><svg><use href="#i-x"/></svg></button>
  <form class="pane on" id="rqForm" novalidate>
    <h3 id="rqT"></h3><p id="rqP"></p>
    <div class="rq-g" id="rqSpec"></div>
    <div class="rq-g" id="rqRent"><label class="in-f"><span>مدة التأجير</span><input class="num" id="rqQty" inputmode="numeric" maxlength="4" placeholder="مثال: 2"></label><label class="in-f"><span>الوحدة</span><select id="rqPer"></select></label><label class="in-f rq-w"><span>تاريخ البداية</span><input type="date" id="rqDate"></label></div>
    <label class="in-f"><span id="rqNL"></span><textarea id="rqNotes" rows="3" maxlength="700"></textarea></label>
    <div class="rq-g"><label class="in-f"><span>الاسم *</span><input id="rqName" required maxlength="80" autocomplete="name"></label><label class="in-f"><span>الجوال *</span><input id="rqPhone" required inputmode="tel" maxlength="16" autocomplete="tel" placeholder="05XXXXXXXX"></label><label class="in-f rq-w"><span>المدينة</span><input id="rqCity" maxlength="60"></label></div>
    <label class="consent-f"><input type="checkbox" id="rqOk"><span>أوافق على استخدام بياناتي للتواصل معي بخصوص هذا الطلب، حسب <a href="/privacy" target="_blank">سياسة الخصوصية</a></span></label>
    <p class="form-err" id="rqErr" role="alert"></p>
    <button class="btn" style="width:100%" id="rqSend">إرسال الطلب</button>
  </form>
  <div class="pane center" id="rqDone">
    <svg class="okmark" viewBox="0 0 86 86"><circle cx="43" cy="43" r="38"/><path d="M26 44l11 11 23-24"/></svg>
    <h3>تم استلام طلبك</h3><p>رقم الطلب <b class="num ltr" id="rqCode"></b><br>سيتواصل معك أحد موظفينا على جوالك. يُرجى الاحتفاظ بالرقم للمتابعة.</p>
    <button class="btn" style="width:100%" id="rqEnd">حسنًا</button>
  </div>
</div></div>`;

export default html;
