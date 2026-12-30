/* eslint-disable */
// Behaviour of the v2 public design: rendering, filters, popups, forms and motion.
// Data comes from the dashboard through `data`; writes go through `api` (server actions).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const escDeep=v=>typeof v==='string'?v.replace(/[&<>"']/g,c=>ESC[c]):Array.isArray(v)?v.map(escDeep):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,escDeep(x)])):v;
const raw=v=>{const t=document.createElement('textarea');t.innerHTML=v;return t.value};

export function start(data,api,words){
/* Arabic is the source language; words holds the English wording and is absent on the Arabic site.
   Filter values, form values and notes that reach the office stay Arabic (marked @ar). */
const EN=!!words,T=s=>EN?words[s]??s:s&&s.replace(/#\w+$/,''),SEP=EN?', ':`${T('،')} `;
/* messages written by the server */
const srv=(m,fallback)=>EN?words[m]??fallback:m||fallback;
/* the server renders only the current page; the others wait in templates */
$$('template[data-view]').forEach(t=>t.replaceWith(t.content));

const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasG=true;
gsap.registerPlugin(ScrollTrigger);
let lenis=null;
if(!RM){lenis=new Lenis({lerp:.09,smoothWheel:true,prevent:n=>!!(n.closest&&n.closest('[data-lenis-prevent],.qv,.modal,.sheet,.vmodal,#mnav'))});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
/* everything below comes from the dashboard; strings are escaped once here because they are placed in markup */
const D=escDeep(data);
const S=D.settings,WA='https://api.whatsapp.com/send?phone='+S.whatsapp;
const NAT=D.countries,W=D.workers,FLAG={};
NAT.forEach(n=>FLAG[n.c]=n.flag);W.forEach(w=>{if(!FLAG[w.c])FLAG[w.c]=w.flag});
const JOBS=["عاملة منزلية","مربية أطفال","طباخة منزلية","رعاية كبار سن"],REL=["مسلمة","غير مسلمة"]; /* @ar filter values */
const JOBKEY={domestic_worker:JOBS[0],nanny:JOBS[1],cook:JOBS[2],elderly_care:JOBS[3]};
const NOPHOTO='/workers/no-photo.svg';
D.jobs.forEach(j=>{JOBKEY[j.id]=j.name;if(W.some(w=>w.open&&w.job===j.name))JOBS.push(j.name)});
const fl=(w,c='')=>w.flag?`<img${c&&` class="${c}"`} src="${w.flag}" alt="">`:'';
const money=n=>n>0?fmt(n)+` ${T('ر.س')}`:T('تواصل معنا');
const g=(w,f,m)=>w.man?m:f;
const age=w=>w.age?`<div><b class="num">${w.age}</b>${T('سنة')}</div>`:'';
const exper=w=>w.exp===null?'':`<div><b class="num">${w.exp?(w.yrs||'✓'):g(w,T('جديدة'),T('جديد'))}</b>${w.exp?(w.yrs?T('سنوات خبرة'):g(w,T('لديها خبرة'),T('لديه خبرة'))):T('بدون خبرة سابقة')}</div>`;
const photo=w=>w.photo||NOPHOTO;
const LV={none:[T('لا تجيد'),0],basic:[T('مبتدئ'),.35],good:[T('جيد'),.7],fluent:[T('طلاقة'),1]};
const FAQ=[
 {c:T('المدد والأسعار'),q:T('كم تستغرق مدة وصول العاملة بعد توثيق العقد؟'),a:T('تتراوح المدة النظامية بين 30 و60 يومًا كحد أقصى حسب الدولة وإجراءات السفارة والتفويض، ونتابع مع وكلائنا المعتمدين لتسريع التأشيرة وحجز الطيران.')},
 {c:T('العقود والضمان'),q:T('ما فترة الضمان الرسمية وما الحالات التي يشملها؟'),a:T('90 يومًا من تاريخ التسليم، وتشمل رفض العمل دون سبب مشروع، والهروب، وعدم اللياقة الطبية، وعدم مطابقة المهارات المتفق عليها. ويتم الاستبدال دون رسوم إضافية أو إعادة المبلغ وفق اللائحة.')},
 {c:T('منصة مساند'),q:T('هل يتم توثيق العقد ودفع الرسوم عبر مساند رسميًا؟'),a:T('نعم، تتم جميع العقود والمدفوعات عبر منصة مساند الحكومية بالبطاقات الرسمية (مدى، فيزا، ماستركارد)، ويبقى المبلغ في الحساب الضامن حتى الاستلام.')},
 {c:T('اختيار العمالة'),q:T('هل يمكنني طلب مقابلة مرئية أو تحديد مواصفات معيّنة؟'),a:T('نعم، يمكنك طلب مقابلة مرئية أو إرسال المواصفات المطلوبة ليرشّح لك مستشارنا السير المناسبة.')},
 {c:T('اختيار العمالة'),q:T('ما الدول والمهن المتاحة حاليًا؟'),a:NAT.map(n=>n.n).join(SEP)+T('. المهن: عاملة منزلية، مربية أطفال، طباخة منزلية، ورعاية كبار السن.')},
 {c:T('العقود والضمان'),q:T('ماذا يحدث إذا تأخر وصول العاملة عن المدة المتفق عليها؟'),a:T('يحق لك وفق عقد مساند المطالبة بالتعويض أو إلغاء العقد واسترداد المبلغ، ويطلعك مستشارك على أسباب التأخير أولًا بأول.')},
 {c:T('المدد والأسعار'),q:T('هل تشمل التكلفة الاستقبال في المطار والتأمين الصحي؟'),a:T('نعم، الاستقبال في المطار والتوصيل إلى باب المنزل مشمولان، والتأمين الطبي محدد في العقد الموحّد.')},
 {c:T('منصة مساند'),q:T('كم تبلغ رسوم التأشيرة الحكومية وكيف تُسدَّد؟'),a:T('2,000 ريال غير مستردة بعد استخدام التأشيرة، تُسدد عبر سداد من تطبيق البنك تحت المدفوعات الحكومية.')},
 {c:T('منصة مساند'),q:T('هل يُطلب تحويل أي مبالغ إلى حسابات شخصية؟'),a:T('لا. تتم جميع الدفعات عبر مساند فقط، ولا تطلب كفاءة أي تحويل إلى حساب شخصي.')}
];
const FAQC=[
 {q:T('هل يلزم حجز موعد مسبق لزيارة المقر؟'),a:T('لا يلزم، المقر مفتوح خلال أوقات العمل، ونفضّل التواصل المسبق لتجهيز السير المناسبة لك.')},
 {q:T('هل يمكنني إكمال جميع الإجراءات إلكترونيًا دون زيارة المقر؟'),a:T('نعم، يتم الحجز والتعاقد والسداد إلكترونيًا عبر الموقع ومساند.')},
 {q:T('ما قنوات التواصل الرسمية المعتمدة؟'),a:`${T('الهاتف الموحّد')} `+S.phone+`${T('، وواتساب')} `+S.whatsappLocal+`${T('، والبريد')} `+S.email+` ${T('فقط.')}`}
];
/* a CV can belong to a country that is switched off in the dashboard, so fall back to the CV's own figures */
const natOf=c=>NAT.find(x=>x.c===c)||(w=>w&&{c,n:w.nat,pm:w.price,pn:w.price,s:w.salary,d:w.days,sk:''})(W.find(w=>w.c===c));
const from=n=>Math.min(n.pm,n.pn);
const fmt=n=>n.toLocaleString('en-US');
const arr='<svg width="18" height="18"><use href="#i-arrow"/></svg>';


/* strip */
(function(){const r1=NAT.map(n=>`<span class="sp" data-qv="nat:${n.c}"><img src="${FLAG[n.c]}" alt="">${n.n}<small class="num">${T('من')} ${fmt(from(n))} ${T('ر.س')}</small></span>`).join('');
const pr=[['i-shield',T('ضمان 90 يومًا')],['i-doc',T('عقود موثّقة في مساند')],['i-med',T('فحص وافد معتمد')],['i-plane',T('استقبال في المطار')],['i-chat',T('مستشار خاص لطلبك')],['i-lock',T('دفع آمن عبر مساند فقط')]];
const r2=pr.map(p=>`<span class="sp t"><svg><use href="#${p[0]}"/></svg>${p[1]}</span>`).join('');
$('#mq1').innerHTML=r1+r1+r1+r1})();

document.querySelectorAll('.f-col .f-t').forEach(t=>t.addEventListener('click',()=>t.parentNode.classList.toggle('open')));
/* reviews: rendered only when real Google reviews are connected */
let REV=[];
const RC=['#207281','#d8a656','#0a2c3d','#3a8f6b'];
const stars=n=>'★★★★★'.slice(0,Math.round(n))+'☆☆☆☆☆'.slice(0,5-Math.round(n));
const rvCard=(r,i)=>`<div class="rv" data-qv="rev:${i}"><div class="hd"><div class="who"><span class="av" style="background:${RC[i%4]}">${r.name[0]}</span><span><b>${r.name}</b><small>${r.when}</small></span></div><span class="g">G</span></div><span class="stars">${stars(r.rating)}</span><p>${r.text}</p></div>`;
fetch('/api/google-reviews').then(r=>r.json()).then(j=>{
  if(typeof j.rating==='number')$$('[data-grate]').forEach(e=>{e.textContent=j.rating.toFixed(1);const s=e.parentNode.querySelector('.stars');if(s)s.textContent=stars(j.rating)});
  REV=escDeep((j.reviews||[]).filter(r=>r.text&&r.authorName).map(r=>({name:r.authorName,when:r.relativeTimeDescription||'Google',text:r.text,rating:r.rating||5})));
  if(!REV.length)return;
  ['#wkRev','#wkRev2','#wkRev3'].forEach(q=>{$(q).innerHTML=REV.slice(0,6).map(rvCard).join('')});
  [0,1,2].forEach(k=>{const own=REV.map((r,i)=>[r,i]).filter((_,i)=>i%3===k);const use=own.length?own:REV.map((r,i)=>[r,i]);const h=use.map(([r,i])=>rvCard(r,i)).join('');$('#rc'+(k+1)).innerHTML=h+h+h+h});
  $$('.rv-live').forEach(e=>e.hidden=false);ScrollTrigger.refresh();
}).catch(()=>{});
/* nat cards */
/* link to the catalogue; same query names as the classic site so ads and bookmarks keep working */
const wl=o=>{const q=new URLSearchParams(o).toString();return '/workers'+(q?'?'+q:'')};
const ncard=n=>`<a class="ncard${n.f?' feat':''}" data-rv data-qv="nat:${n.c}" href="${wl({nationality:n.id})}">${n.f?`<span class="badge">${T('الأكثر طلبًا')}</span>`:n.b?`<span class="badge">${n.b}</span>`:''}<div class="top"><img class="flag" src="${FLAG[n.c]}" alt=""><div><h3>${n.n}</h3><span class="tag">${n.sk}</span></div></div><div class="price"><b class="num" data-m="${n.pm}" data-n="${n.pn}">${fmt(n.pm)}</b><small>${T('ر.س تكلفة الاستقدام · مسلمة')}</small></div><span class="vat">${T('شامل ضريبة القيمة المضافة')}</span><div class="meta"><div><b class="num"><span class="ltr">${n.d}</span> ${T('يوم')}</b>${T('مدة الوصول')}</div><div><b class="num">${fmt(n.s)} ${T('ر.س')}</b>${T('الراتب الشهري')}</div></div><span class="go">${T('تصفّح سير')} ${n.n}<span>${arr}</span></span></a>`;
$('#natGrid').innerHTML=NAT.map(ncard).join('');$('#natGrid2').innerHTML=NAT.map(ncard).join('');
['#natGrid','#natGrid2'].forEach(sel=>{const g=$(sel);if(!g)return;const cards=[...g.querySelectorAll('.ncard')];const def=cards.find(c=>c.classList.contains('feat'));const set=c=>cards.forEach(x=>x.classList.toggle('feat',x===c));cards.forEach(c=>{c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')set(c)});c.addEventListener('focusin',()=>set(c));c.addEventListener('touchstart',()=>set(c),{passive:true})});g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&def)set(def)});g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget)&&def)set(def)})});
$$('.relsw').forEach(sw=>sw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sw.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));sw.nextElementSibling.querySelectorAll('.price small').forEach(sm=>sm.textContent=`${T('ر.س تكلفة الاستقدام ·')} `+b.textContent);
  sw.nextElementSibling.querySelectorAll('.price b').forEach(x=>x.textContent=fmt(+x.dataset[b.dataset.r]));
  const grid=sw.nextElementSibling;if(hasG&&!RM)gsap.fromTo(grid.querySelectorAll('.price b'),{y:-14,opacity:0},{y:0,opacity:1,stagger:.04,duration:.5,ease:'expo.out'})}));

/* CV card */
const card=w=>{const n=natOf(w.c);return `<article class="cv" data-rv data-qv="cv:${w.id}" data-go="/workers/${w.id}"><div class="cv-top">${fl(w,'bf')}<span class="id num">${w.code}</span><span class="av-ok">${T('متاحة')}</span></div><div class="cv-av"><img src="${photo(w)}" alt="${w.nm}" loading="lazy">${fl(w,'fl')}</div><div class="cv-bd"><h4>${w.nm}</h4><span class="job">${n.n} · ${w.jobT}</span><div class="cv-facts">${age(w)}${exper(w)}${w.salary?`<div><b class="num">${fmt(w.salary)}</b>${T('الراتب')}</div>`:''}</div><div class="tags">${w.relT?`<span>${w.relT}</span>`:''}${w.marT?`<span>${w.marT}</span>`:''}${w.exp?`<span>${T('خبرة سابقة')}</span>`:''}</div><div class="cv-ft"><a class="btn sm" href="/workers/${w.id}">${T('عرض السيرة')}</a></div></div></article>`};
const openCV=W.filter(w=>w.open);
$('#featGrid').innerHTML=openCV.slice().sort((a,b)=>b.feat-a.feat).slice(0,4).map(card).join('');
if(!openCV.length)$('#feat').hidden=true;
if(D.total){$('#cntLive').dataset.count=D.total;$('#cntLiveL').textContent=T('سيرة متاحة للحجز الآن');const t=$('#cvTotal');t.textContent=fmt(D.total);t.hidden=false}
else $('#cntLive').dataset.count=NAT.length;

/* catalog */
const F={nat:'ALL',job:'',rel:'',exp:'',age:'',mar:'',q:'',sort:'feat'};
function buildSide(host){
  const cnt=c=>openCV.filter(w=>c==='ALL'||w.c===c).length;
  host.querySelector('[data-s="nat"]').innerHTML=`<div class="ro${F.nat==='ALL'?' on':''}" data-k="nat" data-v="ALL"><span>${T('جميع الدول')}</span><small>${openCV.length}</small></div>`+NAT.map(n=>`<div class="ro${F.nat===n.c?' on':''}" data-k="nat" data-v="${n.c}"><span><img src="${FLAG[n.c]}" alt="">${n.n}</span><small>${cnt(n.c)}</small></div>`).join('');
  host.querySelector('[data-s="job"]').innerHTML=`<div class="ro${!F.job?' on':''}" data-k="job" data-v=""><span>${T('جميع المهن')}</span><small>${openCV.length}</small></div>`+JOBS.map(j=>`<div class="ro${F.job===j?' on':''}" data-k="job" data-v="${j}"><span>${T(j)}</span><small>${openCV.filter(w=>w.job===j).length}</small></div>`).join('');
  host.querySelectorAll('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.classList.toggle('on',(F[s.dataset.f]||'')===b.dataset.v)));
}
$('#sNat').dataset.s='nat';$('#sJob').dataset.s='job';
$('#sheetBody').innerHTML=$('#side').innerHTML.replace(/<h3>[\s\S]*?<\/h3>/,'').replace(/id="sNat"/,'').replace(/id="sJob"/,'').replace(/<div class="help">[\s\S]*<\/div>\s*$/,'');
function onFilterClick(e){const r=e.target.closest('.ro');if(r){F[r.dataset.k]=r.dataset.v;renderCat();return}const b=e.target.closest('.seg button');if(b){F[b.parentNode.dataset.f]=b.dataset.v;renderCat()}}
$('#side').addEventListener('click',onFilterClick);$('#sheet').addEventListener('click',onFilterClick);
$('#resetF').onclick=()=>{Object.assign(F,{nat:'ALL',job:'',rel:'',exp:'',age:'',mar:'',q:''});$('#cvQ').value='';renderCat()};
$('#cvQ').addEventListener('input',e=>{F.q=e.target.value.trim();renderCat()});
$('#cvSort').addEventListener('change',e=>{F.sort=e.target.value;renderCat()});
function renderCat(){
  let list=openCV.filter(w=>(F.nat==='ALL'||w.c===F.nat)&&(!F.job||w.job===F.job)&&(!F.rel||w.rel===F.rel)&&(F.exp===''||String(w.exp)===F.exp)&&(!F.mar||w.mar===F.mar)&&(!F.age||(w.age>=+F.age.split('-')[0]&&w.age<=+F.age.split('-')[1]))&&(!F.q||(w.code+w.nm+w.more.join(' ')+Object.keys(w.sk).filter(k=>w.sk[k]).join(' ')+w.jobT+w.en_).toLowerCase().includes(F.q.toLowerCase())));
  const S={feat:(a,b)=>b.feat-a.feat,new:(a,b)=>b.t-a.t,pa:(a,b)=>a.price-b.price,pd:(a,b)=>b.price-a.price,age:(a,b)=>a.age-b.age};
  list.sort(S[F.sort]);
    $('#count').textContent=openCV.length?`${list.length} ${T('من أصل')} ${openCV.length} ${T('سيرة متاحة')}`:T('نعمل على إضافة سير جديدة، اطلب ترشيحك الآن');
  let h=list.map(card).join('');
  h+=`<div class="ask" data-rv><span class="eyebrow">${list.length?T('لم تجد السيرة المناسبة؟'):T('لا توجد سير مطابقة حاليًا')}</span><h4>${list.length?T('أخبرنا باحتياجك ونرشّح لك الأنسب'):T('نبحث لك عن سير مطابقة')}</h4><p>${T('أرسل المواصفات المطلوبة، ويتواصل معك مستشار كفاءة بالسير المناسبة.')}</p>${D.linked?`<button class="btn sm" data-ask="recruitment">${T('أرسل طلبًا خاصًا')} ${arr}</button>`:`<a class="btn sm" href="/contact">${T('اطلب ترشيح')} ${arr}</a>`}${list.length||!openCV.length?'':`<button class="btn sm ghost" data-reset>${T('إظهار كل السير')}</button>`}</div>`;
  $('#allGrid').innerHTML=h;
  $('#natChips').innerHTML=`<button class="chipf${F.nat==='ALL'?' on':''}" data-n="ALL">${T('جميع الدول')}</button>`+NAT.map(x=>`<button class="chipf${F.nat===x.c?' on':''}" data-n="${x.c}"><img src="${FLAG[x.c]}" alt="">${x.n}</button>`).join('');
  buildSide($('#side'));buildSide($('#sheet'));
  if(hasG&&!RM)gsap.fromTo('#allGrid>*',{opacity:0,y:24},{opacity:1,y:0,stagger:.05,duration:.6,ease:'expo.out',overwrite:true});else $$('#allGrid [data-rv]').forEach(e=>{e.style.opacity=1;e.style.transform='none'});
}
$('#natChips').addEventListener('click',e=>{const b=e.target.closest('.chipf');if(!b)return;F.nat=b.dataset.n;renderCat()});
$('#sheet').insertAdjacentHTML('afterbegin','');
$('#sheetBody').querySelectorAll('[data-s]').forEach(()=>{});
(function(){const sb=$('#sheetBody');const d=sb.querySelectorAll('.sg>div');if(d[0])d[0].dataset.s='nat';if(d[1])d[1].dataset.s='job'})();
const scrim=$('#scrim'),sheet=$('#sheet');
const openSheet=o=>{scrim.classList.toggle('on',o);sheet.classList.toggle('on',o)};
$('#openF').onclick=()=>openSheet(true);$('#applyF').onclick=()=>openSheet(false);

/* profile */
let curW=null;
function renderProfile(id){
  const w=W.find(x=>x.id===id||x.code===id);if(!w)return false;const n=natOf(w.c);curW=w;
  $('#pcrumb').textContent=w.code;
  const sk=Object.entries(w.sk).filter(x=>!w.langs||x[1]).concat(w.more.map(x=>[x,1])).map(([k,v])=>`<span class="${v?'y':'n'}"><i>${v?'✓':'–'}</i>${k}</span>`).join('');
  const lang=w.langs?w.langs.map(l=>`<div><span>${l}</span></div>`).join(''):[[T('العربية'),w.ar],[T('الإنجليزية'),w.en]].map(([l,v])=>`<div><span>${l}</span><span class="bar"><i data-v="${LV[v][1]}"></i></span><small style="color:var(--mute)">${LV[v][0]}</small></div>`).join('');
  const hist=w.hist.length?w.hist.map(h=>`<div class="exp-row"><span class="y num">${h[2]||'—'}<small>${T('سنوات')}</small></span><div><b>${h[1]}</b><br><small style="color:var(--mute)">${h[0]}</small></div></div>`).join(''):w.expText?'':w.exp===null?'':w.exp?`<p style="color:var(--mute)">${g(w,T('لديها'),T('لديه'))} ${T('خبرة سابقة')}${w.yrs?` (${w.yrs} ${T('سنوات)')}`:''}${T('، والتفاصيل عند المستشار.')}</p>`:`<p style="color:var(--mute)">${T('لا توجد خبرة عمل سابقة مسجّلة في السيرة.')}</p>`;
  const expBlk=hist+(w.expText?`<p style="color:var(--mute);white-space:pre-line">${w.expText}</p>`:'');
  const kv=[[T('الحالة الاجتماعية'),w.marT],[T('عدد الأطفال'),w.kids===null?'':String(w.kids)],[T('المؤهل الدراسي'),w.edu],[T('المدينة'),w.city],[T('الطول'),w.h?w.h+` ${T('سم')}`:''],[T('الوزن'),w.wt?w.wt+` ${T('كجم')}`:'']].filter(x=>x[1]).map(x=>`<div><span>${x[0]}</span><span class="num">${x[1]}</span></div>`).join('');
  const blk=(t,c,b)=>b?`<div class="blk"><h3>${t}</h3>${c?`<div class="${c}">${b}</div>`:b}</div>`:'';
  $('#prof').innerHTML=`
  <div class="gal"><div class="main"><img id="gMain" src="${photo(w)}" alt="${w.nm}">${w.video?`<button class="play"><i><svg width="16" height="16"><use href="#i-play"/></svg></i>${T('فيديو المقابلة')}</button>`:''}</div>
    <div class="thumbs"><button class="on" data-th="a"><img src="${photo(w)}" alt="${T('الصورة الشخصية')}"></button>${w.full&&w.full!==w.photo?`<button data-th="b"><img src="${w.full}" alt="${T('صورة كاملة')}"></button>`:''}${w.video?`<button data-th="v"><img src="${photo(w)}" alt="${T('فيديو المقابلة')}"><span class="vtag"><svg width="22" height="22"><use href="#i-play"/></svg></span></button>`:''}<button data-th="p"><span class="ptag">${T('صورة الجواز')}<br>${T('عند الحجز')}</span></button></div></div>
  <div class="pinfo">
    <span class="eyebrow"><i></i>${w.open?g(w,T('متاحة'),T('متاح'))+` ${T('للاستقدام الفوري')}`:g(w,T('محجوزة'),T('محجوز'))+` ${T('حاليًا')}`}</span>
    <h1 style="margin-top:12px">${w.nm}</h1>
    <div class="sub">${fl(w)}${n.n} · ${w.jobT} · <span class="num ltr">${w.code}</span></div>
    <div class="facts">${age(w)}${exper(w)}${w.relT?`<div><b>${w.relT}</b>${T('الديانة')}</div>`:''}<div><b class="num"><span class="ltr">${w.days||n.d}</span></b>${T('يومًا للوصول')}</div></div>
    ${blk(T('البيانات الشخصية'),'kv',kv)}
    ${blk(T('المهارات'),'ck-list',sk)}
    ${blk(T('اللغات'),'lang-lv',lang)}
    ${blk(T('الخبرات السابقة'),'',expBlk)}
    <div class="blk cost"><h3>${T('التكلفة')}</h3>
      <div class="row"><span>${T('تكلفة الاستقدام (شامل الضريبة)')}</span><span class="num">${money(w.price)}</span></div>
      <div class="row"><span>${T('توثيق العقد في مساند')}</span><span>${T('مشمول')}</span></div>
      <div class="row"><span>${T('الاستقبال في المطار')}</span><span>${T('مشمول')}</span></div>
      <div class="row"><span>${T('الراتب الشهري بعد الوصول')}</span><span class="num">${money(w.salary)}</span></div>
      <div class="tot"><span>${T('تُدفع عبر مساند')}</span><b class="num">${money(w.price)}</b></div>
      <p class="inst">${T('تُسدَّد رسوم التأشيرة الحكومية (2,000 ر.س) بشكل منفصل عبر نظام سداد.')}</p>
    </div>
    <div class="warn" style="margin-bottom:16px"><svg><use href="#i-alert"/></svg><span>${T('تتم جميع المدفوعات عبر منصة مساند فقط، ولا تطلب كفاءة أي تحويل إلى حساب شخصي.')}</span></div>
    <div class="sticky-book"><div><small>${n.n} ${T('· ضمان 90 يومًا')}</small><b class="num">${money(w.price)}</b></div>${w.open?`<button class="btn light" id="bookBtn">${T('احجز السيرة')} ${arr}</button>`:`<a class="btn light" href="/workers">${T('السير المتاحة')} ${arr}</a>`}</div>
  </div>`;
  $('#mini').innerHTML=`<img src="${photo(w)}" alt=""><div><b>${w.nm}</b><small>${n.n} · ${w.jobT} · <span class="num">${w.code}</span></small></div>`;
  const bb=$('#bookBtn');if(bb)bb.onclick=openModal;
  const tb=$$('.thumbs button');
  tb.forEach(b=>b.onclick=()=>{const k=b.dataset.th;
    if(k==='v')return openVideo(w);
    if(k==='p')return toast(T('صورة الجواز لا تُعرض للعموم، ويمكنك الاطلاع عليها بعد الحجز'));
    tb.forEach(x=>x.classList.toggle('on',x===b));$('#gMain').src=k==='b'?w.full:photo(w)});
  const pl=$('.gal .play');if(pl)pl.onclick=()=>openVideo(w);
  setTimeout(()=>$$('.lang-lv .bar i').forEach(i=>i.style.transform=`scaleX(${i.dataset.v})`),500);
  return true;
}

/* modal */
const modal=$('#modal');let step=1;
function setStep(s){step=s;modal.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',+p.dataset.p===s));modal.querySelectorAll('.stepper i').forEach((i,k)=>i.classList.toggle('on',k<s))}
function openModal(){setStep(1);$('#bkErr').textContent='';modal.classList.add('on');scrim.classList.add('on');lenis&&lenis.stop()}
function closeModal(){modal.classList.remove('on');scrim.classList.remove('on');lenis&&lenis.start()}
modal.addEventListener('click',e=>{
  if(e.target===modal)return closeModal();
  if(!e.target.closest('[data-next]'))return;
  if(step===1){const a=fieldErr($('#bkName'),$('#bkName').value.trim().length<3?T('يُرجى كتابة الاسم الكامل'):''),b=fieldErr($('#bkPhone'),phoneOk($('#bkPhone').value)?'':T('يُرجى إدخال رقم جوال سعودي صحيح يبدأ بـ 05'));if(a&&b)setStep(2);return}
  if(step===2)sendBooking();
});
async function sendBooking(){
  const visa=digits($('#bkVisa').value),err=$('#bkErr'),btn=$('#bkSend');
  if(!fieldErr($('#bkVisa'),visa&&!/^19\d{8}$/.test(visa)?T('يتكوّن رقم التأشيرة من 10 أرقام ويبدأ بـ 19'):''))return;
  if(!$('#bkOk').checked){err.textContent=T('يُرجى الموافقة على استخدام بياناتك للتواصل معك');return}
  err.textContent='';btn.disabled=true;btn.textContent=T('جارٍ الحجز...');
  const has=$('#bkHas').selectedIndex===0;
  try{
    const r=await api.book({workerCvId:curW.id,clientName:$('#bkName').value.trim(),clientPhone:digits($('#bkPhone').value),visaNumber:visa,clientCity:$('#bkCity').value,consent:true,notes:has?'لدى العميل تأشيرة جاهزة':'يحتاج مساعدة في إصدار التأشيرة'});
    if(!r.success){err.textContent=srv(r.error,T('تعذّر إتمام الحجز، يُرجى المحاولة مرة أخرى.'));return}
    $('#bkCode').textContent=r.trackingCode;curW.open=0;const k=openCV.indexOf(curW);if(k>-1)openCV.splice(k,1);
    setStep(3);
  }catch(e){err.textContent=T('تعذّر الاتصال. يُرجى التحقق من الإنترنت والمحاولة مرة أخرى، أو مراسلتنا عبر واتساب.')}
  finally{btn.disabled=false;btn.textContent=T('تأكيد الحجز')}
}
$('#closeM').onclick=closeModal;$('#doneM').onclick=()=>{closeModal();go('/track')};
scrim.onclick=()=>{openSheet(false);closeModal();closeRq();closeQV();closeVideo()};

/* FAQ boxes */
function faqBox(host,items,withTools){
  const cats=[T('جميع الأسئلة'),...new Set(items.map(i=>i.c).filter(Boolean))];
  host.innerHTML=(withTools?`<div class="fq-tools"><div class="fq-search"><svg><use href="#i-search"/></svg><input placeholder="${T('ابحث في الأسئلة الشائعة...')}"></div></div><div class="fq-cats">${cats.map((c,i)=>`<button class="chipf${i?'':' on'}" data-c="${c}">${c}</button>`).join('')}</div>`:'')+
  items.map((it,i)=>`<div class="qa${i===0?' open':''}" data-c="${it.c||''}"><button><span><span class="n num">${String(i+1).padStart(2,'0')}</span>${it.q}</span><i></i></button><div class="ans"><div><p>${it.a}</p></div></div></div>`).join('');
  let cat=T('جميع الأسئلة'),q='';
  const apply=()=>host.querySelectorAll('.qa').forEach(x=>{const ok=(cat===T('جميع الأسئلة')||x.dataset.c===cat)&&(!q||x.textContent.includes(q));x.classList.toggle('hid',!ok)});
  host.addEventListener('click',e=>{const c=e.target.closest('.fq-cats .chipf');if(c){cat=c.dataset.c;host.querySelectorAll('.fq-cats .chipf').forEach(b=>b.classList.toggle('on',b===c));apply();return}
    const b=e.target.closest('.qa>button');if(!b)return;const it=b.parentNode,o=it.classList.contains('open');host.querySelectorAll('.qa').forEach(x=>x.classList.remove('open'));if(!o)it.classList.add('open');setTimeout(()=>hasG&&ScrollTrigger.refresh(),520)});
  const inp=host.querySelector('.fq-search input');if(inp)inp.addEventListener('input',e=>{q=e.target.value.trim();apply()});
}
faqBox($('[data-faq="home"]'),FAQ.slice(0,7),true);
faqBox($('[data-faq="proc"]'),FAQ,true);
faqBox($('[data-faq="contact"]'),FAQC,false);
faqBox($('[data-faq="profile"]'),FAQ.slice(0,6),false);
faqBox($('[data-faq="workers"]'),[0,1,3,5,6,2].map(i=>FAQ[i]),false);

/* packages */
function renderPk(){$('#pkBody').innerHTML=NAT.map(n=>`<tr><td><img src="${FLAG[n.c]}" alt="">${n.n}</td><td data-l="${T('تكلفة الاستقدام')}"><span class="pr num">${fmt(n.pm)}</span> <small style="color:var(--mute)">${T('ر.س')}${n.pm!==n.pn?` ${T('مسلمة')}<br><span class="num">${fmt(n.pn)}</span> ${T('ر.س غير مسلمة')}`:''}</small></td><td class="num" data-l="${T('الراتب الشهري')}">${fmt(n.s)} ${T('ر.س')}</td><td class="num" data-l="${T('مدة الوصول')}"><span class="ltr">${n.d}</span> ${T('يوم')}</td><td style="color:var(--mute)" data-l="${T('أبرز المهارات')}">${n.sk}</td><td><a class="btn sm ghost" href="${wl({nationality:n.id})}">${T('عرض السير')}</a></td></tr>`).join('')}
const cNat=$('#cNat');cNat.innerHTML=NAT.map(n=>`<option value="${n.c}">${n.n}</option>`).join('');
function calc(){if(!NAT.length)return;const n=natOf(cNat.value),v=$('#cVisa').checked?2000:0;
 const set=(id,val)=>{const el=document.getElementById(id),o={v:+(el.dataset.v||0)};el.dataset.v=val;if(hasG&&!RM)gsap.to(o,{v:val,duration:.6,ease:'power2.out',onUpdate:()=>el.textContent=fmt(Math.round(o.v))+` ${T('ر.س')}`});else el.textContent=fmt(val)+` ${T('ر.س')}`};
 set('cR1',n.pm);set('cR2',n.s*12);set('cR3',v);set('cTot',n.pm+n.s*12+v);$('#cGo').href=wl({nationality:n.id})}
cNat.onchange=calc;$('#cVisa').onchange=calc;


/* ===== quick-view popups (home) ===== */
const STEPS=[
 {t:T('إصدار التأشيرة عبر مساند'),d:T('خلال يومي عمل'),p:T('تسجيل الدخول إلى مساند عبر النفاذ الوطني، وسداد 2,000 ريال عبر نظام سداد، ثم تحديد المهنة ودولة الاستقدام.'),l:[T('حساب نشط في أبشر'),T('سداد 2,000 ريال عبر سداد'),T('تعريف بالراتب أو كشف حساب')],ic:'i-doc'},
 {t:T('اختيار السيرة ومعاينة المقابلة'),d:T('فوري'),p:T('تصفّح الكتالوج واطّلع على مهارات العاملة وخبراتها ولغتها، واحجز السيرة المناسبة فورًا.'),l:[T('مقابلة مرئية عند توفرها'),T('فحص طبي ومهني أولي'),T('شفافية في الراتب والتكلفة')],ic:'i-search'},
 {t:T('توثيق العقد الإلكتروني'),d:T('خلال 24 ساعة'),p:T('ربط التأشيرة بمكتب كفاءة وتوقيع العقد الموحّد، وقيمة الاستقدام تبقى في حساب مساند الضامن.'),l:[T('عقد حكومي ملزم للطرفين'),T('المبلغ محجوز في مساند'),T('الدفع بالبطاقات الرسمية')],ic:'i-shield'},
 {t:T('الفحص الطبي وإجراءات السفارة'),d:T('20–40 يومًا'),p:T('فحص شامل في مراكز وافد، وشهادة الخلو من السوابق، وختم التأشيرة من السفارة السعودية.'),l:[T('فحص معتمد من مجلس الصحة الخليجي'),T('صحيفة الحالة الجنائية'),T('ختم التأشيرة الرسمي')],ic:'i-med'},
 {t:T('الطيران والاستقبال وبدء الضمان'),d:T('يوم الوصول'),p:T('نوافيك برقم الرحلة وموعدها، ونستقبل العاملة ونسلّمها رسميًا مع بدء ضمان 90 يومًا.'),l:[T('إشعار برقم الرحلة وموعدها'),T('محضر استلام معتمد من مساند'),T('سريان الضمان 90 يومًا')],ic:'i-plane'}];
const ADV={
 musaned:{ic:'i-doc',t:T('عقود مساند 100%'),p:T('كل عقودنا نظامية وموثّقة إلكترونيًا عبر منصة مساند بإشراف وزارة الموارد البشرية، والمبلغ يبقى في الحساب الضامن حتى الاستلام.'),l:[T('عقد موحّد لمدة سنتين'),T('حماية حقوق الطرفين'),T('الدفع عبر مساند فقط')],go:['/procedures',T('حماية مساند والضمان')]},
 wafid:{ic:'i-med',t:T('فحص وافد معتمد'),p:T('تخضع جميع العاملات لفحص طبي شامل في مراكز وافد المعتمدة من مجلس الصحة الخليجي قبل إصدار التأشيرة.'),l:[T('فحوصات مخبرية شاملة'),T('شهادة الخلو من السوابق'),T('نتيجة موثّقة إلكترونيًا')],go:['/procedures',T('مراحل الاستقدام')]},
 guarantee:{ic:'i-shield',t:T('ضمان 90 يومًا'),p:T('ضمان استبدال أو استرداد رسمي يبدأ من يوم تسليم العاملة، ويشمل رفض العمل والهروب وعدم اللياقة الطبية وعدم مطابقة المهارات.'),l:[T('استبدال دون رسوم إضافية'),T('أو استرداد وفق اللائحة'),T('مكتوب في عقد مساند')],go:['/procedures',T('شروط الضمان')]},
 airport:{ic:'i-plane',t:T('استقبال في المطار'),p:T('فريقنا الميداني يستقبل العاملة فور هبوطها، وينهي إجراءات الدخول، ويوصلها بأمان إلى باب منزلك.'),l:[T('إشعار برقم الرحلة وموعدها'),T('استقبال وإنهاء الإجراءات'),T('توصيل إلى المنزل')],go:['/procedures',T('مرحلة الوصول')]},
 advisor:{ic:'i-chat',t:T('مستشار خاص لطلبك'),p:T('مستشار واحد يتابع طلبك شخصيًا من لحظة التقديم حتى الاستلام، ويوافيك بتحديثات منتظمة عبر واتساب.'),l:[T('رد خلال 15 دقيقة'),T('تحديث مع كل مرحلة'),T('متابعة بعد الوصول')],go:['/contact',T('تواصل مع مستشار')]},
 pay:{ic:'i-lock',t:T('دفع آمن عبر مساند'),p:T('تتم جميع الدفعات عبر منصة مساند الحكومية بمدى أو فيزا أو ماستركارد، ولا تطلب كفاءة أي تحويل إلى حساب شخصي.'),l:[T('حساب ضامن حكومي'),T('لا يُصرف قبل الاستلام'),T('بطاقات بنكية رسمية')],go:['/procedures',T('حقوقك في مساند')]},
 speed:{ic:'i-bolt',t:T('سرعة الإنجاز'),p:T('شراكات موثوقة مع أفضل وكالات الإرسال الدولية تضمن سرعة إنهاء التأشيرة وحجز الطيران دون تأخير.'),l:[T('98.7% التزام بمدد الوصول'),T('متابعة يومية مع الوكالات'),T('إشعار عند كل مرحلة')],go:['/track',T('تتبّع طلبك')]}};
const GOV={musaned:[T('منصة مساند'),`${T('المنصة الحكومية لاستقدام العمالة المنزلية، وفيها يتم إصدار التأشيرة وتوثيق العقد والدفع الإلكتروني. كفاءة مسجّلة فيها برقم')} `+S.license+'.'],
 hr:[T('وزارة الموارد البشرية والتنمية الاجتماعية'),T('الجهة المرخّصة لنشاط الاستقدام، وتحدد ضوابط القدرة المالية والعقد الموحّد وفترة التجربة.')],
 mofa:[T('وزارة الخارجية'),T('تتولى تصديق التأشيرة وتفويضها عبر السفارات السعودية في دول الاستقدام.')],
 absher:[T('منصة أبشر'),T('الربط والتوثيق الحكومي، والدخول إلى مساند عبر النفاذ الوطني الموحّد.')]};
const GL=new Proxy({},{get:(o,k)=>{const i=document.querySelector(`.gv[data-qv="gov:${k}"] img`);return i?i.src:''}});
const ul=a=>`<ul class="qv-l">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
function qvHTML(type,key){
  if(type==='nat'){const n=natOf(key),ws=openCV.filter(w=>w.c===key);
    return `<div class="qv-hd"><img class="qv-flag" src="${FLAG[n.c]}" alt=""><div><span class="eyebrow">${T('باقة')} ${n.n}</span><h3>${n.n}</h3><p>${n.sk}</p></div></div>
    <div class="qv-g3"><div><b class="num">${fmt(n.pm)}</b>${T('ر.س مسلمة')}</div><div><b class="num">${fmt(n.pn)}</b>${T('ر.س غير مسلمة')}</div><div><b class="num">${fmt(n.s)}</b>${T('ر.س راتب شهري')}</div></div>
    <div class="qv-row"><span><svg><use href="#i-clock"/></svg>${T('مدة الوصول')} <b class="num ltr">${n.d}</b> ${T('يومًا')}</span><span><svg><use href="#i-check"/></svg>${T('شامل الضريبة ورسوم مساند')}</span></div>
    ${ws.length?`<h4>${T('سير متاحة الآن من')} ${n.n}</h4><div class="qv-cvs">${ws.slice(0,3).map(w=>`<a href="/workers/${w.id}" class="qv-cv"><img src="${photo(w)}" alt=""><span><b>${w.nm}</b><small>${w.jobT}${w.age?` · ${w.age} ${T('سنة')}`:''}</small></span></a>`).join('')}</div>`:`<p class="qv-note">${T('لا توجد سير متاحة من')} ${n.n} ${T('حاليًا، ويسعدنا أن نرشّح لك المناسب فور توفره.')}</p>`}
    <div class="qv-acts"><a class="btn" href="${wl({nationality:n.id})}">${T('تصفّح سير')} ${n.n} ${arr}</a><a class="btn ghost" href="/packages">${T('قارن كل الباقات')}</a></div>`}
  if(type==='staff')return `<div class="qv-hd"><span class="qv-ic"><svg><use href="#i-wa"/></svg></span><div><h3>${T('مع من تود التواصل؟')}</h3><p>${T('اختر الموظف لتبدأ محادثة واتساب معه.')}</p></div></div><div class="staff">${D.staff.map(p=>`<div><a class="w" data-direct="1" href="https://api.whatsapp.com/send?phone=${p.wa}${key?'&text='+encodeURIComponent(key):''}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg><span><b>${p.name}</b><small>${p.role}</small></span><span class="num ltr">${p.shown}</span></a><a href="tel:${p.phone.replace(/\s+/g,'')}" aria-label="${T('اتصال بـ')} ${p.name}"><svg><use href="#i-phone"/></svg></a></div>`).join('')}</div>`;
  if(type==='rent'){const w=D.rentals[+key],txt=`${T('السلام عليكم، أود الاستفسار عن تأجير (')}${raw(w.nm)}${T(') بالكود [')}${raw(w.code)}${T('] من جنسية (')}${raw(w.nat)}).`;
    return `<div class="qv-cvhd"><img src="${w.full||photo(w)}" alt=""><div><span class="eyebrow"><i></i>${w.open?g(w,T('متاحة'),T('متاح'))+` ${T('للتأجير')}`:g(w,T('محجوزة'),T('محجوز'))+` ${T('حاليًا')}`}</span><h3>${w.nm}</h3><p>${w.nat} · ${w.jobT} · <span class="num ltr">${w.code}</span></p></div></div>${w.video?`<video src="${w.video}" controls playsinline preload="metadata" style="width:100%;max-height:50vh;border-radius:16px;background:#000;margin:12px 0"></video>`:''}
    <div class="qv-g3">${age(w)}${exper(w)}${w.relT?`<div><b>${w.relT}</b>${T('الديانة')}</div>`:''}</div>${w.langs&&w.langs.length?`<h4>${T('اللغات')}</h4><p class="qv-p">${w.langs.join(SEP)}</p>`:''}${w.all.length?`<h4>${T('المهارات')}</h4><div class="tags" style="justify-content:flex-start">${w.all.map(x=>`<span>${x}</span>`).join('')}</div>`:''}${w.about?`<h4>${T('نبذة')}</h4><p class="qv-p" style="white-space:pre-line">${w.about}</p>`:''}
    <div class="qv-acts">${w.open?`<button class="btn" data-ask="rental" data-w="${key}">${T('طلب تأجير')} ${arr}</button>`:''}<a class="btn ghost" href="${WA}&text=${encodeURIComponent(txt)}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>${T('استفسار واتساب')}</a></div>`}
  if(type==='cv'){const w=W.find(x=>x.id==key),n=natOf(w.c);
    return `<div class="qv-cvhd"><img src="${photo(w)}" alt=""><div><span class="eyebrow"><i></i>${g(w,T('متاحة'),T('متاح'))} ${T('الآن')}</span><h3>${w.nm}</h3><p>${w.flag?`<img src="${w.flag}" alt="" style="width:22px;height:15px;border-radius:3px;display:inline;vertical-align:middle"> `:''}${n.n} · ${w.jobT} · <span class="num ltr">${w.code}</span></p></div></div>
    <div class="qv-g3">${age(w)}${exper(w)}${w.relT?`<div><b>${w.relT}</b>${T('الديانة')}</div>`:''}</div>
    <h4>${T('المهارات')}</h4><div class="tags" style="justify-content:flex-start">${Object.entries(w.sk).filter(x=>x[1]).map(x=>x[0]).concat(w.more).map(x=>`<span>${x}</span>`).join('')}</div>
    <div class="qv-row"><span>${T('تكلفة الاستقدام')} <b class="num">${money(w.price)}</b></span><span>${T('الراتب')} <b class="num">${money(w.salary)}</b></span></div>
    <div class="qv-acts"><a class="btn" href="/workers/${w.id}">${T('السيرة الكاملة')} ${arr}</a><a class="btn ghost" href="${wl({nationality:n.id||w.c})}">${T('سير مشابهة')}</a></div>`}
  if(type==='step'){const s=STEPS[+key];
    return `<div class="qv-hd"><span class="qv-ic"><svg><use href="#${s.ic}"/></svg></span><div><span class="eyebrow">${T('المرحلة')} ${+key+1} ${T('من 5 ·')} ${s.d}</span><h3>${s.t}</h3></div></div><p class="qv-p">${s.p}</p>${ul(s.l)}
    <div class="qv-steps">${STEPS.map((x,i)=>`<button data-qv="step:${i}" class="${i==key?'on':''}">${i+1}</button>`).join('')}</div>
    <div class="qv-acts"><a class="btn" href="/procedures">${T('دليل الإجراءات الكامل')} ${arr}</a><a class="btn ghost" href="/track">${T('تتبّع طلبك')}</a></div>`}
  if(type==='adv'){const a=ADV[key];
    return `<div class="qv-hd"><span class="qv-ic"><svg><use href="#${a.ic}"/></svg></span><div><span class="eyebrow">${T('لماذا كفاءة')}</span><h3>${a.t}</h3></div></div><p class="qv-p">${a.p}</p>${ul(a.l)}
    <div class="qv-acts"><a class="btn" href="${a.go[0]}">${a.go[1]} ${arr}</a><a class="btn ghost" href="/about">${T('عن كفاءة')}</a></div>`}
  if(type==='gov'){const g=GOV[key];
    return `<div class="qv-hd"><span class="glogo" style="width:110px;height:74px;flex:none"><img src="${GL[key]}" alt=""></span><div><span class="eyebrow">${T('جهة رسمية')}</span><h3>${g[0]}</h3></div></div><p class="qv-p">${g[1]}</p>
    <div class="qv-acts"><a class="btn" href="/procedures">${T('كيف نتعامل مع الجهات الرسمية')} ${arr}</a><a class="btn ghost" href="https://musaned.com.sa" target="_blank" rel="noopener">${T('بوابة مساند')}</a></div>`}
  if(type==='rev'){const r=REV[+key];
    return `<div class="qv-hd"><span class="qv-ic" style="background:#eef3fd;color:#4285f4;font-family:Arial;font-weight:700;font-size:22px">G</span><div><span class="eyebrow">${T('مراجعة Google')}</span><h3>${r.name}</h3><p>${r.when}</p></div></div><span class="stars" style="font-size:20px">${stars(r.rating)}</span><p class="qv-p" style="font-family:var(--fd);font-size:19px;color:var(--ink)">“${r.text}”</p>
    <div class="qv-acts"><a class="btn" href="https://maps.app.goo.gl/AjhkFhWeRcC5NFck9" target="_blank" rel="noopener">${T('كل التقييمات على Google')} ${arr}</a></div>`}
  return '';
}
const qv=$('#qv'),qvBody=$('#qvBody');
function openQV(t,k){qvBody.innerHTML=qvHTML(t,k);qv.classList.add('on');scrim.classList.add('on');lenis&&lenis.stop();
  if(hasG&&!RM)gsap.fromTo('#qvBody>*',{y:16,opacity:0},{y:0,opacity:1,stagger:.05,duration:.5,ease:'expo.out'})}
function closeQV(){qv.classList.remove('on');if(!modal.classList.contains('on'))scrim.classList.remove('on');lenis&&lenis.start()}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-qv]');
  if(el&&(el.closest('#v-home')||el.closest('.qv-zone')||el.closest('#qv'))&&!e.target.closest('.cv .btn')){
    e.preventDefault();e.stopPropagation();const [t,k]=el.dataset.qv.split(':');openQV(t,k);return}
},true);
qv.addEventListener('click',e=>{if(e.target===qv||e.target.closest('#qvX'))closeQV();else if(e.target.closest('a'))closeQV()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeQV()});


/* hero finder: custom dropdowns with flags/icons */
const DD={nat:[['',T('جميع الدول'),'i-globe']].concat(NAT.map(n=>[n.c,n.n,null,FLAG[n.c]])),
 job:[['',T('جميع المهن'),'i-grid'],[JOBS[0],T(JOBS[0]),'i-home2'],[JOBS[1],T(JOBS[1]),'i-baby'],[JOBS[2],T(JOBS[2]),'i-pot'],[JOBS[3],T(JOBS[3]),'i-elder']],
 rel:[['',T('الكل'),'i-users'],[REL[0],T(REL[0]),'i-moon'],[REL[1],T(REL[1]),'i-heart']]};
const ddIcon=o=>o[3]?`<img class="dd-flag" src="${o[3]}" alt="">`:`<span class="dd-ic"><svg><use href="#${o[2]}"/></svg></span>`;
const FV={n:'',job:'',rel:''};
$$('#heroFinder .dd').forEach(dd=>{const key=dd.querySelector('.dd-menu').dataset.opts,k=dd.dataset.k,opts=DD[key];
  const setV=v=>{FV[k]=v;const o=opts.find(x=>x[0]===v)||opts[0];dd.querySelector('.dd-val').innerHTML=ddIcon(o)+`<b>${o[1]}</b>`;dd.querySelectorAll('.dd-op').forEach(b=>b.classList.toggle('on',b.dataset.v===v))};
  dd.querySelector('.dd-menu').innerHTML=opts.map(o=>`<button type="button" class="dd-op" role="option" data-v="${o[0]}">${ddIcon(o)}<span>${o[1]}</span>${key==='nat'&&o[0]?`<small class="num">${T('من')} ${fmt(from(natOf(o[0])))}</small>`:''}</button>`).join('');
  setV('');
  dd.querySelector('.dd-btn').addEventListener('click',e=>{e.stopPropagation();const open=!dd.classList.contains('open');$$('#heroFinder .dd').forEach(x=>x.classList.remove('open'));dd.classList.toggle('open',open);
    if(open&&hasG&&!RM)gsap.fromTo(dd.querySelectorAll('.dd-op'),{y:8,opacity:0},{y:0,opacity:1,stagger:.03,duration:.35,ease:'power3.out'})});
  dd.querySelector('.dd-menu').addEventListener('click',e=>{const b=e.target.closest('.dd-op');if(!b)return;e.stopPropagation();setV(b.dataset.v);dd.classList.remove('open')});
});
document.addEventListener('click',e=>{if(!e.target.closest('#heroFinder .dd'))$$('#heroFinder .dd').forEach(x=>x.classList.remove('open'))});
$('#heroFinder').addEventListener('submit',e=>{e.preventDefault();const q={};if(FV.n)q.nationality=natOf(FV.n).id;if(FV.job)q.profession=Object.keys(JOBKEY).find(k=>JOBKEY[k]===FV.job);if(FV.rel)q.religion=FV.rel===REL[0]?'muslim':'non_muslim';go(wl(q))});
/* EN */
$$('[data-lang]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();document.cookie='NEXT_LOCALE='+(EN?'ar':'en')+'; Max-Age=31536000; Path=/; SameSite=Lax';try{localStorage.setItem('NEXT_LOCALE',EN?'ar':'en')}catch(e){}location.reload()}));
/* validation helpers */
const digits=v=>v.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/[^\d+]/g,'');
const phoneOk=v=>/^05\d{8}$/.test(digits(v));
function fieldErr(inp,msg){const lab=inp.closest('.in-f');lab&&lab.classList.toggle('bad',!!msg);let er=lab&&lab.querySelector('.err');if(lab&&!er){er=document.createElement('small');er.className='err';lab.appendChild(er)}if(er)er.textContent=msg||'';if(msg&&hasG&&!RM)gsap.fromTo(inp,{x:-6},{x:0,duration:.4,ease:'elastic.out(1,.3)'});return !msg}
function validateForm(f){let ok=true;f.querySelectorAll('input[required],textarea[required]').forEach(i=>{const v=i.value.trim();let m='';if(!v)m=T('هذا الحقل مطلوب');else if(i.inputMode==='tel'&&!phoneOk(v))m=T('يُرجى إدخال رقم جوال سعودي صحيح يبدأ بـ 05');if(!fieldErr(i,m))ok=false});return ok}
document.addEventListener('input',e=>{const lab=e.target.closest('.in-f.bad');if(lab)fieldErr(e.target,'')});
/* video modal */
const vm=$('#vmodal');
function openVideo(w){$('#vPoster').src=photo(w);$('#vHost').innerHTML=`<video src="${w.video}" poster="${photo(w)}" controls autoplay playsinline></video>`;$('#vCap').textContent=`${T('فيديو مقابلة')} `+raw(w.nm);vm.classList.add('on');scrim.classList.add('on');lenis&&lenis.stop()}
function closeVideo(){$('#vHost').innerHTML='';vm.classList.remove('on');if(!modal.classList.contains('on')&&!qv.classList.contains('on'))scrim.classList.remove('on');lenis&&lenis.start()}
vm.addEventListener('click',e=>{if(e.target===vm||e.target.closest('#vX'))closeVideo()});
addEventListener('keydown',e=>{if(e.key==='Escape'){closeVideo();closeModal();closeRq()}});

/* procedures: readiness + finance */
const rdBoxes=$$('#readyList input');
function ready(){const k=rdBoxes.filter(b=>b.checked).length,p=Math.round(k/rdBoxes.length*100);$('#rdRing').style.strokeDashoffset=440-440*p/100;$('#rdRing').style.stroke=p===100?'var(--ok)':'var(--teal)';
 const t=$('#rdPct'),o={v:parseInt(t.textContent)||0};if(hasG&&!RM)gsap.to(o,{v:p,duration:.6,onUpdate:()=>t.textContent=Math.round(o.v)+'%'});else t.textContent=p+'%';
 $('#rdMsg').textContent=p===100?T('مستنداتك مكتملة، يمكنك الحجز الآن.'):p?T('بعض المستندات غير مكتملة، ويسعدنا مساعدتك في استكمالها.'):T('ابدأ بتحديد المستندات المتوفرة');$('#rdGo').style.display=p===100?'inline-flex':'none'}
rdBoxes.forEach(b=>b.onchange=ready);
const FIN={who:'sa',by:'sal'};
const RULES={sa:{sal:[[15000,3],[10000,2],[5000,1]],bal:[[90000,3],[60000,2],[35000,1]]},ex:{sal:[[15000,2],[10000,1]],bal:[[60000,2],[35000,1]]}};
function fin(){const r=$('#fRange');const v=+r.value;$('#fVal').textContent=fmt(v)+` ${T('ر.س')}`;
 const rule=RULES[FIN.who][FIN.by];let c=0;for(const [m,k] of rule){if(v>=m){c=k;break}}
 const min=rule[rule.length-1][0];
 $('#fCnt').textContent=c;$('#fLbl').textContent=c?`${T('مؤهل لـ')} ${c===1?T('تأشيرة واحدة'):c===2?T('تأشيرتين'):T('3 تأشيرات')}`:`${T('الحد الأدنى')} ${FIN.by==='sal'?T('للراتب'):T('للرصيد')} ${fmt(min)} ${T('ريال')}`;
 if(hasG&&!RM)gsap.fromTo('#fCnt',{scale:.6,opacity:.3},{scale:1,opacity:1,duration:.4,ease:'back.out(2)'})}
function setRange(){const r=$('#fRange');if(FIN.by==='sal'){r.min=3000;r.max=30000;r.step=500;r.value=FIN.who==='sa'?8000:12000}else{r.min=20000;r.max=200000;r.step=5000;r.value=50000}fin()}
$('#fRange').oninput=fin;
['fWho','fBy'].forEach(id=>$('#'+id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#'+id+' button').forEach(x=>x.classList.toggle('on',x===b));FIN[id==='fWho'?'who':'by']=b.dataset.v;setRange()}));
setRange();
/* procedures scroll-spy tabs */
function goSec(id){const t=document.getElementById(id);if(!t)return;lenis?lenis.scrollTo(t,{offset:0,duration:1.1}):t.scrollIntoView({behavior:'smooth'})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-sec]');if(!a)return;e.preventDefault();goSec(a.dataset.sec)});

/* track: same lookup and owner check as the dashboard data */
const TR={converted:[T('تم تحويل الحجز إلى عقد'),T('لمتابعة المراحل، ابحث برقم التأشيرة أو رقم عقد مساند.')],cancelled:[T('الحجز غير نشط'),T('يُرجى التواصل مع المكتب لمتابعة هذا الرقم.')],contract_unavailable:[T('تعذّر العثور على العقد المرتبط'),T('تواصل مع المكتب للتحقق من رقم الحجز والعقد.')],pending:[T('الحجز قيد المتابعة'),T('تم استلام الحجز، وسيتواصل معك مستشارك لإكمال العقد.')]};
const TE={invalid_or_short_query:T('يُرجى إدخال رقم صحيح من 5 خانات على الأقل.'),not_found:T('لم نعثر على طلب بهذا الرقم. يُرجى التحقق منه أو التواصل معنا.'),verification_failed:T('البيانات غير مطابقة لصاحب الطلب.'),rate_limited:T('تجاوزت عدد المحاولات المسموح. يُرجى المحاولة بعد 15 دقيقة.'),server_error:T('تعذّر الاستعلام الآن. يُرجى المحاولة بعد قليل.')};
const waBtn=`<a class="btn ghost" style="width:100%" href="${WA}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>${T('تواصل مع فريق المتابعة')}</a>`;
const stagesHTML=a=>`<div class="vt">${a.map(x=>`<div class="e ${x.status==='completed'?'d':x.status==='current'?'c':''}"><b>${T(x.titleAr)}</b><small>${x.completedDate||(x.status==='completed'?T('تمت'):x.status==='current'?T('المرحلة الحالية'):T('لاحقًا'))}</small></div>`).join('')}</div>`;
let trkQ='';
function showTrack(h){const r=$('#trkRes');r.innerHTML=h;r.classList.remove('on');void r.offsetWidth;r.classList.add('on');if(!RM&&r.querySelector('.e'))gsap.from('#trkRes .e',{opacity:0,y:14,stagger:.1,duration:.6,delay:.2,ease:'expo.out'});setTimeout(()=>{lenis?lenis.scrollTo(r,{offset:-120}):r.scrollIntoView()},100)}
const msgHTML=(t,p,code)=>`<div class="trk-msg">${code?`<span class="num ltr">${code}</span>`:''}<h3>${t}</h3><p>${p}</p></div>${waBtn}`;
async function lookup(q,verify){
  let r;try{r=escDeep(await api.track(q,verify))}catch(e){r={success:false,error:'server_error'}}
  if(!r.success){const m=TE[r.error]||TE.server_error;if(verify){$('#tvErr').textContent=m;return}return showTrack(msgHTML(T('لا توجد نتيجة'),m))}
  if(r.askPhoneFor)return showTrack(`<div class="trk-msg"><span class="num ltr">${r.askPhoneFor}</span><h3>${T('تأكيد صاحب الطلب')}</h3></div><form class="trk-verify" id="tvForm"><label class="in-f"><span>${T('آخر 4 أرقام من الجوال المسجّل في الطلب')}</span><input class="num" id="tvIn" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1234"></label><button class="btn">${T('عرض الحالة')}</button><span class="form-err" id="tvErr" role="alert"></span></form>${waBtn}`);
  if(r.saned){const o=r.saned,dt=o.arrivalDate||o.expectedArrival,st={done:'completed',current:'current',todo:'upcoming'};
    if(!o.steps.length)return showTrack(msgHTML(T(o.label),o.status==='cancelled'?T('يُرجى التواصل مع المكتب لمتابعة هذا الرقم.'):T('سيتواصل معك مستشارك لإكمال العقد.'),o.number));
    return showTrack(`<div class="hd"><div><b style="font-family:var(--fd);font-size:19px">${T(o.label)}</b><br><small class="num ltr" style="color:var(--mute)">${o.number}</small></div></div>${stagesHTML(o.steps.map(x=>({titleAr:x.label,status:st[x.state]})))}${dt?`<div class="kv"><div><span>${o.arrivalDate?T('تاريخ الوصول'):T('الوصول المتوقع')}</span><span class="num ltr">${dt}</span></div></div>`:''}${waBtn}`)}
  if(r.booking){const c=TR[r.booking.status]||TR.pending;return showTrack(msgHTML(c[0],c[1],r.booking.trackingCode))}
  if(r.summary)return showTrack(`<div class="hd"><div><b style="font-family:var(--fd);font-size:19px">${T(r.summary.stageTitleAr)}</b><br><small style="color:var(--mute)">${T('عقد')} ${r.summary.contractMonthYear||''}</small></div><span class="eyebrow"><i></i>${T('المرحلة')} ${r.summary.stageNumber} ${T('من#of')} ${r.summary.totalStages}</span></div>${stagesHTML(r.summary.stages)}<form class="trk-verify" id="tvForm"><p>${T('لعرض بيانات العاملة وموعد الوصول، يُرجى تأكيد أنك صاحب الطلب.')}</p><label class="in-f"><span>${T('رقم الجوال أو الهوية المسجّل في العقد')}</span><input id="tvIn" inputmode="numeric" autocomplete="off"></label><button class="btn">${T('عرض التفاصيل')}</button><span class="form-err" id="tvErr" role="alert"></span></form>${waBtn}`);
  const o=r.data,cur=o.steps.find(x=>x.status==='current')||o.steps[o.steps.length-1];
  showTrack(`<div class="hd"><div style="display:flex;gap:12px;align-items:center"><img src="${o.workerPhotoUrl||NOPHOTO}" alt=""><div><b style="font-family:var(--fd);font-size:19px">${EN&&o.workerNameEn||o.workerNameAr}</b><br><small style="color:var(--mute)">${T(o.workerNationalityAr)} · <span class="num ltr">${o.workerReferenceCode}</span></small></div></div><span class="eyebrow"><i></i>${T('المرحلة')} ${cur.stepNumber} ${T('من#of')} ${o.steps.length}</span></div>${stagesHTML(o.steps)}<div class="kv"><div><span>${T('الوصول المتوقع')}</span><span>${o.estimatedArrivalDate||'—'}</span></div><div><span>${T('مطار الوصول')}</span><span>${T(o.arrivalAirportAr)||'—'}</span></div>${o.flightNumber?`<div><span>${T('رقم الرحلة')}</span><span class="num ltr">${o.flightNumber}</span></div>`:''}</div>${waBtn}`)
}
$('#trkForm').addEventListener('submit',async e=>{e.preventDefault();const inp=$('#trkQ'),b=e.currentTarget.querySelector('button');trkQ=inp.value.trim();if(trkQ.length<5){toast(T('يُرجى إدخال رقم التأشيرة أو العقد أو الحجز'));inp.focus();return}b.disabled=true;await lookup(trkQ);b.disabled=false});
$('#trkRes').addEventListener('submit',async e=>{if(e.target.id!=='tvForm')return;e.preventDefault();const v=$('#tvIn').value.trim(),b=e.target.querySelector('button');if(!v)return;b.disabled=true;await lookup(trkQ,v);b.disabled=false});
/* forms */
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2800)};

/* ===== rental workers and special requests (office system) ===== */
const rq=$('#rqModal');let rqFor=null;
function openRq(type,w){rqFor={type,w};const f=$('#rqForm');f.reset();$('#rqErr').textContent='';f.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad'));
  $('#rqT').textContent=w?T('طلب تأجير'):T('طلب خاص');$('#rqP').textContent=w?`${raw(w.nm)} · ${raw(w.nat)} · ${raw(w.jobT)}`:T('حدّد المواصفات المطلوبة، وسنتواصل معك عند توفر المناسب.');
  $('#rqNL').textContent=w?T('ملاحظات'):T('مواصفات أخرى');$('#rqSpec').hidden=!!w;$('#rqRent').hidden=type!=='rental';
  $('#rqDate').min=new Date().toLocaleDateString('en-CA');
  f.classList.add('on');$('#rqDone').classList.remove('on');rq.classList.add('on');scrim.classList.add('on');lenis&&lenis.stop()}
function closeRq(){if(!rq.classList.contains('on'))return;rq.classList.remove('on');scrim.classList.remove('on');lenis&&lenis.start()}
if(D.linked){
  const opt=(k,any)=>(any?`<option value="">${T('دون تحديد')}</option>`:'')+D.request[k].map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('');
  $('#rqSpec').innerHTML=[['nationality',T('الجنسية')],['profession',T('المهنة')],['age',T('العمر')],['religion',T('الديانة')],['experience',T('الخبرة')]].map(([k,t],i)=>`<label class="in-f${i===4?' rq-w':''}"><span>${t}</span><select data-rq="${k}">${opt(k,1)}</select></label>`).join('');
  $('#rqPer').innerHTML=opt('rentalPeriod');
  const rcard=(w,i)=>`<article class="cv" data-rv data-rent="${i}"><div class="cv-top">${fl(w,'bf')}<span class="id num">${w.code}</span><span class="av-ok${w.open?'':' held'}">${w.open?g(w,T('متاحة'),T('متاح')):g(w,T('محجوزة'),T('محجوز'))}</span></div><div class="cv-av"><img src="${photo(w)}" alt="${w.nm}" loading="lazy">${fl(w,'fl')}</div><div class="cv-bd"><h4>${w.nm}</h4><span class="job">${w.nat} · ${w.jobT}</span><div class="cv-facts">${age(w)}${exper(w)}</div><div class="tags">${w.relT?`<span>${w.relT}</span>`:''}${w.marT?`<span>${w.marT}</span>`:''}</div><div class="cv-ft"><button class="btn sm">${w.open?T('عرض وطلب تأجير'):T('عرض السيرة')}</button></div></div></article>`;
  const n=D.rentals.length;
  $('#rentGrid').innerHTML=D.rentals.map(rcard).join('')+`<div class="ask" data-rv><span class="eyebrow">${n?T('لم تجد السيرة المناسبة؟'):T('لا توجد عاملات متاحات للتأجير حاليًا')}</span><h4>${n?T('أرسل المواصفات المطلوبة'):T('أرسل لنا ما تحتاجه')}</h4><p>${T('سنتواصل معك عند توفر المناسب.')}</p><button class="btn sm" data-ask="rental">${T('أرسل طلبًا خاصًا')} ${arr}</button></div>`;
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-ask]');if(a){closeQV();return openRq(a.dataset.ask,a.dataset.w?D.rentals[+a.dataset.w]:null)}
  const c=e.target.closest('[data-rent]');if(c)openQV('rent',c.dataset.rent);
});
$('#rqX').onclick=closeRq;$('#rqEnd').onclick=closeRq;rq.addEventListener('click',e=>{if(e.target===rq)closeRq()});
$('#rqForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,err=$('#rqErr'),btn=$('#rqSend');err.textContent='';
  if(!validateForm(f))return;if(!$('#rqOk').checked){err.textContent=T('يُرجى الموافقة على استخدام بياناتك للتواصل معك');return}
  const {type,w}=rqFor,g=k=>w?'':f.querySelector(`[data-rq="${k}"]`).value;
  btn.disabled=true;btn.textContent=T('جارٍ الإرسال...');
  try{const r=await api.request({type,cvCode:w?w.code:null,nationality:g('nationality'),profession:g('profession'),religion:g('religion'),age:g('age'),experience:g('experience'),
      rentalStart:type==='rental'?$('#rqDate').value:'',rentalPeriod:type==='rental'?$('#rqPer').value:'',rentalQuantity:type==='rental'?$('#rqQty').value:'',
      name:$('#rqName').value.trim(),phone:$('#rqPhone').value,city:$('#rqCity').value.trim(),notes:$('#rqNotes').value.trim(),consent:true});
    if(!r.success){err.textContent=srv(r.error,T('تعذّر الإرسال، يُرجى المحاولة مرة أخرى.'));return}
    $('#rqCode').textContent=r.reference;f.classList.remove('on');$('#rqDone').classList.add('on')}
  catch(x){err.textContent=T('تعذّر الاتصال. يُرجى التحقق من الإنترنت أو مراسلتنا عبر واتساب.')}
  finally{btn.disabled=false;btn.textContent=T('إرسال الطلب')}});
/* office WhatsApp links let the customer pick a member of staff first, like the classic site */
if(D.staff.length)document.addEventListener('click',e=>{const a=e.target.closest('a[href*="api.whatsapp.com"]');
  if(!a||a.dataset.direct||e.button||e.ctrlKey||e.metaKey)return;const u=new URL(a.href);if(u.searchParams.get('phone')!==raw(S.whatsapp))return;
  e.preventDefault();openQV('staff',u.searchParams.get('text')||'')});

/* ===== contact page interactions ===== */
(function(){
  const INT=[
    {t:T('طلب استقدام جديد'),ph:T('مثال: أرغب في عاملة منزلية من الفلبين لديها خبرة في رعاية الأطفال'),sg:[T('عاملة منزلية'),T('مربية أطفال'),T('طباخة'),T('رعاية كبار السن'),T('لدي تأشيرة جاهزة')]},
    {t:T('الأسعار والباقات المتاحة'),ph:T('مثال: كم تكلفة الاستقدام من كينيا ومدة الوصول؟'),sg:[T('الأقل تكلفة'),T('الأسرع وصولًا'),T('هل السعر شامل الضريبة؟'),T('طرق الدفع')]},
    {t:T('متابعة عقد استقدام حالي'),ph:T('مثال: ما حالة طلبي؟ وما موعد الوصول المتوقع؟'),sg:[T('موعد الوصول'),T('حالة التأشيرة'),T('تغيير المطار'),T('تحديث بيانات')]},
    {t:T('اقتراح أو ملاحظة'),ph:T('شاركنا ملاحظتك، وسنرد عليك في أقرب وقت'),sg:[T('ملاحظة على الخدمة'),T('شكر للفريق'),T('اقتراح تحسين')]}];
  const typ=$('#cfType'),msg=$('#cfMsg'),cnt=$('#cfCnt'),sug=$('#cfSugg'),refW=$('#cfRefW'),step=$('#cfStep');
  if(!typ)return;
  let via='';
  function waText(){const n=$('#cfName').value.trim(),r=$('#cfRef').value.trim();return `${T('السلام عليكم،')} ${n?(`${T('معك')} `+n+`${T('،')} `):''}${T('أرغب في:')} ${typ.options[typ.selectedIndex].text}${r?(` ${T('| رقم الطلب:')} `+r):''}${msg.value.trim()?('\n'+msg.value.trim()):''}`}
  function waLink(){return WA+'&text='+encodeURIComponent(waText())}
  function setIntent(k){k=+k;const it=INT[k];typ.selectedIndex=k;step.textContent=it.t;msg.placeholder=it.ph;refW.hidden=k!==2;
    $$('#ctIntent button').forEach(b=>b.classList.toggle('on',+b.dataset.i===k));
    sug.innerHTML=it.sg.map(x=>`<button type="button">${x}</button>`).join('');
    $('#ctWa').href=waLink();}
  $$('#ctIntent button').forEach(b=>b.addEventListener('click',()=>{setIntent(b.dataset.i);if(innerWidth<900){const f=$('#cForm');lenis?lenis.scrollTo(f,{offset:-90}):f.scrollIntoView({behavior:'smooth'})}}));
  typ.addEventListener('change',()=>setIntent(typ.selectedIndex));
  sug.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=msg.value.trim();msg.value=(v?v+SEP:'')+b.textContent;msg.dispatchEvent(new Event('input'));b.classList.add('used')});
  msg.addEventListener('input',()=>{cnt.textContent=msg.value.length+'/400';cnt.classList.toggle('hi',msg.value.length>360);$('#ctWa').href=waLink()});
  ['#cfName','#cfRef'].forEach(x=>$(x).addEventListener('input',()=>$('#ctWa').href=waLink()));
  $$('#cfVia button').forEach(b=>b.addEventListener('click',()=>{via=b.dataset.v;$$('#cfVia button').forEach(x=>x.classList.toggle('on',x===b))}));
  $('#cfWa').addEventListener('click',()=>window.open(waLink(),'_blank','noopener'));
  $$('#v-contact .cp').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.cp)}catch(e){}b.classList.add('ok');setTimeout(()=>b.classList.remove('ok'),1400);toast(T('تم النسخ ✓'))}));
  setIntent(0);
  /* live open status (Riyadh time) */
  const DAYS=[T('الأحد'),T('الإثنين'),T('الثلاثاء'),T('الأربعاء'),T('الخميس'),T('الجمعة'),T('السبت')];
  const SL=[[9*60,13*60],[16*60,21*60]];
  function now(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const g=k=>p.find(x=>x.type===k).value;const wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday'));return {d:wd,m:(+g('hour')%24)*60+(+g('minute'))}}
  const fmt=m=>{const h=Math.floor(m/60),mm=m%60;const hh=((h+11)%12)+1;return `${hh}${mm?':'+String(mm).padStart(2,'0'):''} ${h<12?T('ص'):T('م')}`};
  const dur=m=>m>=60?`${Math.floor(m/60)} ${T('س')}${m%60?` ${T('و')}`+(m%60)+` ${T('د')}`:''}`:`${m} ${T('د')}`;
  function status(){const {d,m}=now();const live=$('#ctLive');if(!live)return;
    let open=false,txt='',sub='';
    if(d!==5){for(const [a,b] of SL){if(m>=a&&m<b){open=true;sub=`${T('يغلق بعد')} ${dur(b-m)}`}}}
    if(!open){ // next opening
      for(let k=0;k<8;k++){const dd=(d+k)%7;if(dd===5)continue;const st=SL.map(x=>x[0]).find(a=>k>0||a>m);if(st!=null){const mins=k*1440+st-m;sub=k===0?`${T('يفتح بعد')} ${dur(mins)}`:(k===1?`${T('يفتح غدًا')} ${fmt(st)}`:`${T('يفتح')} ${DAYS[dd]} ${fmt(st)}`);break}}
    }
    live.classList.toggle('open',open);live.querySelector('b').textContent=open?T('مفتوح الآن'):T('مغلق الآن');live.querySelector('small').textContent=sub;
    const wk=$('#ctWeek');if(wk&&!wk.dataset.done){wk.dataset.done=1;const order=[6,0,1,2,3,4,5];wk.innerHTML=`<div class="ct-days">${order.map(x=>`<span class="${x===d?'today':''}${x===5?' off':''}">${DAYS[x]}${x===d?`<i>${T('اليوم')}</i>`:''}</span>`).join('')}</div><div class="ct-hrs"><div><small>${T('الفترة الصباحية')}</small><b>${T('9 ص – 1 م')}</b></div><div><small>${T('الفترة المسائية')}</small><b>${T('4 م – 9 م')}</b></div><div class="off"><small>${T('الجمعة')}</small><b>${T('إجازة')}</b></div></div>`}
  }
  status();setInterval(status,60000);
})();
async function sendLead(btn,errEl,input){
  const label=btn.innerHTML;errEl.textContent='';btn.disabled=true;btn.textContent=T('جارٍ الإرسال...');
  try{const r=await api.lead(input);if(r.success)return r;errEl.textContent=srv(r.error,T('تعذّر الإرسال، يُرجى المحاولة مرة أخرى.'))}
  catch(e){errEl.textContent=T('تعذّر الاتصال. يُرجى التحقق من الإنترنت أو مراسلتنا عبر واتساب.')}
  finally{btn.disabled=false;btn.innerHTML=label}
  return null;
}
$('#cForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;if(!validateForm(f))return;
  const name=$('#cfName').value.trim(),v=$('#cfVia .on').dataset.v,ref=$('#cfRef').value.trim();
  const r=await sendLead(f.querySelector('[type=submit]'),$('#cfErr'),{fullName:name,phone:digits($('#cfPhone').value),campaignSlug:'contact-page',notes:`[نوع الطلب: ${$('#cfType').value}] [التواصل: ${v}]${ref?` [رقم الطلب: ${ref}]`:''} ${$('#cfMsg').value.trim()}`});
  if(!r)return;
  f.classList.add('sent');f.insertAdjacentHTML('beforeend',`<div class="cf-done"><span class="ok"><svg><use href="#i-check"/></svg></span><h3>${T('تم استلام طلبك،')} ${escDeep(name.split(' ')[0])}</h3><p>${T('رقم المتابعة')} <b class="num ltr">${escDeep(r.trackingCode)}</b><br>${T('سيتواصل معك مستشارك عبر')} ${T(v+'#by')} ${T('في أوقات العمل.')}</p><button type="button" class="btn ghost sm" id="cfAgain">${T('إرسال طلب آخر')}</button></div>`);
  $('#cfAgain').onclick=()=>{f.reset();f.classList.remove('sent');f.querySelector('.cf-done').remove();$('#cfCnt').textContent='0/400'}});
$('#ofNat').innerHTML=NAT.map(n=>`<option value="${n.ar}">${n.n}</option>`).join('');
$('#oForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;if(!validateForm(f))return;
  const r=await sendLead(f.querySelector('button.btn'),$('#ofErr'),{fullName:$('#ofName').value.trim(),phone:digits($('#ofPhone').value),targetNationality:$('#ofNat').value,profession:$('#ofJob').value,city:$('#ofCity').value,notes:$('#ofNotes').value.trim(),campaignSlug:'offer'});
  if(r){f.reset();toast(`${T('تم تسجيل طلبك · رقم المتابعة')} `+r.trackingCode)}});

/* ===================== MOTION ===================== */
const show=els=>els.forEach(e=>{e.style.opacity=1;e.style.transform='none'});

function splitWords(el){if(el.dataset.done)return;el.dataset.done=1;
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return}const w=document.createElement('span');w.className='w';w.style.cssText='display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.1em';w.innerHTML=`<span style="display:inline-block">${t}</span>`;f.appendChild(w)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(el)}

function sectionMotion(scope){
  const root=document.querySelector(scope);
  if(!hasG||RM){show(root.querySelectorAll('[data-rv]'));return}
  /* headings: word mask reveal */
  root.querySelectorAll('[data-split]').forEach(h=>{splitWords(h);gsap.fromTo(h.querySelectorAll('.w>span'),{yPercent:115,rotate:3},{yPercent:0,rotate:0,duration:1,ease:'expo.out',stagger:.05,scrollTrigger:{trigger:h,start:'top 88%',once:true}})});
  root.querySelectorAll('.eyebrow').forEach(e=>gsap.from(e,{y:14,opacity:0,duration:.8,ease:'expo.out',scrollTrigger:{trigger:e,start:'top 92%',once:true}}));
  /* cards/blocks batch */
  ScrollTrigger.batch(root.querySelectorAll('[data-rv]'),{start:'top 90%',once:true,onEnter:b=>gsap.fromTo(b,{opacity:0,y:40,scale:.98},{opacity:1,y:0,scale:1,duration:.9,ease:'expo.out',stagger:.07,overwrite:true})});
  /* image parallax */
  root.querySelectorAll('[data-par]').forEach(im=>gsap.fromTo(im,{yPercent:-6,scale:1.08},{yPercent:6,scale:1.08,ease:'none',scrollTrigger:{trigger:im.parentNode,start:'top bottom',end:'bottom top',scrub:true}}));
  /* image clip reveal */
  root.querySelectorAll('.pr-img img,.about-hero .img img,.gal .main img').forEach(im=>gsap.from(im,{scale:1.3,duration:1.6,ease:'expo.out',scrollTrigger:{trigger:im.parentNode,start:'top 85%',once:true}}));
  /* icon pop */
  root.querySelectorAll('.pi,.gi').forEach(i=>gsap.fromTo(i,{scale:.6,rotate:-12},{scale:1,rotate:0,duration:.8,ease:'back.out(2)',immediateRender:false,scrollTrigger:{trigger:i,start:'top 95%',once:true}}));
}

/* hero photos uploaded in the dashboard cross-fade, with dots to move between them */
(function(){const im=S.hero,bg=$('#bnBg');if(!bg||im.length<2)return;
  im.slice(1).forEach(u=>bg.insertAdjacentHTML('beforeend',`<img class="bn-sl" src="${u}" alt="">`));
  $('.bn-in').insertAdjacentHTML('beforeend',`<div class="bn-dots hero-in">${im.map((_,i)=>`<button type="button" aria-label="${T('الصورة')} ${i+1}"${i?'':' class="on"'}></button>`).join('')}</div>`);
  const sl=$$('.bn-sl'),dt=$$('.bn-dots button');let k=0,t;
  const go=n=>{k=n%im.length;sl.forEach((x,i)=>x.classList.toggle('on',i===k-1));dt.forEach((x,i)=>x.classList.toggle('on',i===k))};
  const run=()=>{clearInterval(t);if(!RM)t=setInterval(()=>go(k+1),6000)};
  dt.forEach((d,i)=>d.addEventListener('click',()=>{go(i);run()}));run()})();

let homeInit=false;
function heroIntro(){
  splitWords($('#h1'));
  const tl=gsap.timeline({defaults:{ease:'expo.out'}});
  tl.fromTo('#bnImg',{scale:1.25},{scale:1,duration:2.2,ease:'power3.out'},0)
    .from('#h1 .w>span',{y:34,opacity:0,duration:1.1,stagger:.07},.15)
    .from('#h1 em',{'--u':0,duration:.8},'-=.5')
    .from('.hero-in',{y:26,opacity:0,duration:.9,stagger:.09},'-=1.1')
    .from('.hdr .in>*',{y:-20,opacity:0,duration:.8,stagger:.08},.1);
  $$('[data-count]').forEach(el=>{const to=+el.dataset.count,dec=+(el.dataset.dec||0),o={v:0};gsap.to(o,{v:to,duration:2,delay:1,ease:'power2.out',onUpdate:()=>el.textContent=dec?o.v.toFixed(dec):fmt(Math.round(o.v))})});
}
function initHome(){
  if(!hasG||RM){show($$('#v-home [data-rv]'));$$('[data-count]').forEach(el=>el.textContent=el.dataset.dec?(+el.dataset.count).toFixed(1):fmt(+el.dataset.count));$$('.jst').forEach(s=>s.classList.add('on'));$('#jline')&&$('#jline').classList.add('jin');return}
  if(!homeInit){homeInit=true;if(preDone)heroIntro();else window.__afterPre=heroIntro}
  /* banner scroll-out: content drifts, image zooms, banner rounds */
  gsap.to('#bnImg',{yPercent:10,scale:1.06,ease:'none',scrollTrigger:{trigger:'#banner',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.bn-in',{yPercent:-14,opacity:.2,ease:'none',scrollTrigger:{trigger:'#banner',start:'top top',end:'bottom top',scrub:true}});
  /* strip velocity skew */
  const sk=gsap.quickTo('.strip-track','skewX',{duration:.4,ease:'power3'});
  ScrollTrigger.create({trigger:'.strip',start:'top bottom',end:'bottom top',onUpdate:s=>sk(gsap.utils.clamp(-8,8,s.getVelocity()/-300))});
  /* nat cards: stagger rise + flag pop */
  gsap.from('#natGrid .flag',{scale:0,rotate:-25,duration:.7,ease:'back.out(2)',stagger:.06,scrollTrigger:{trigger:'#natGrid',start:'top 80%',once:true}});
  /* journey: dark card expands to full width */
  const mm=gsap.matchMedia();
  mm.add('(min-width:821px)',()=>{
    gsap.fromTo('#journey',{scale:.94,borderRadius:'48px'},{scale:1,borderRadius:'32px',ease:'none',scrollTrigger:{trigger:'#journey',start:'top 95%',end:'top 30%',scrub:true}});
    gsap.fromTo('#jfill',{scaleX:0},{scaleX:1,duration:1.4,ease:'power2.inOut',scrollTrigger:{trigger:'#jline',start:'top 80%',once:true}});
  });
  mm.add('(max-width:820px)',()=>{gsap.fromTo('#jfill',{scaleY:0},{scaleY:1,duration:1.6,ease:'power2.inOut',scrollTrigger:{trigger:'#jline',start:'top 80%',once:true}})});
  const js=$$('.jst');js.forEach(s=>s.classList.add('on'));function jOn(){}
  ScrollTrigger.create({trigger:'#jline',start:'top 85%',once:true,onEnter:()=>$('#jline').classList.add('jin')});
  /* cta: scale in */
  gsap.fromTo('#v-home .cta',{scale:.9,borderRadius:'60px'},{scale:1,borderRadius:'32px',ease:'none',scrollTrigger:{trigger:'#v-home .cta',start:'top bottom',end:'top 55%',scrub:true}});
  sectionMotion('#v-home');
}
function initProc(){
  if(!hasG)return;
  const secs=$$('.psec'),tabs=$$('#ptabs a');
  secs.forEach((s,i)=>ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',onToggle:t=>{if(t.isActive){tabs.forEach((a,k)=>a.classList.toggle('on',k===i));tabs[i].scrollIntoView({block:'nearest',inline:'center'})}}}));
  if(!RM)$$('.ts').forEach(t=>gsap.from(t.querySelector('.nn'),{y:24,opacity:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:t,start:'top 85%',once:true}}));
}

/* header */
const hdr=$('#hdr');let lastY=0;
function onScroll(y){if(document.body.classList.contains('menu'))return;hdr.classList.toggle('solid',y>30);const down=y>lastY&&y>220;hdr.classList.toggle('hide',down);document.body.classList.toggle('hdr-shown',!down);lastY=y}
if(lenis)lenis.on('scroll',e=>onScroll(e.scroll));else addEventListener('scroll',()=>onScroll(scrollY),{passive:true});
const burger=$('#burger');burger.onclick=()=>{const o=!document.body.classList.contains('menu');document.body.classList.toggle('menu',o);lenis&&(o?lenis.stop():lenis.start())};
const closeMenu=()=>{document.body.classList.remove('menu');lenis&&lenis.start()};
$('#mnav').addEventListener('click',e=>{if(e.target.closest('a')||e.target===e.currentTarget)closeMenu()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

/* ===== router with curtain transition ===== */
function killST(){if(hasG){ScrollTrigger.getAll().forEach(t=>{try{t.animation&&!t.vars.scrub&&t.animation.progress(1)}catch(e){}t.kill()});gsap.matchMediaRefresh&&0}}
const ROUTES=[...(D.linked?['rental']:[]),'packages','workers','procedures','track','about','contact','offer','privacy','terms'];
const TITLES=D.titles,POS={};let cur=null,popNav=false;
const here=()=>location.pathname+location.search+location.hash;
/* internal links stay in the page; anything unknown is a normal navigation */
const known=p=>p==='/'||ROUTES.includes(p.slice(1))||(p.startsWith('/workers/')&&W.some(w=>[w.id,w.code].includes(decodeURIComponent(p.slice(9)))));
function go(url){const u=new URL(url,location.origin);if(!known(u.pathname)){location.href=url;return}if(here()!==u.pathname+u.search+u.hash){POS[cur]=scrollY;history.pushState(null,'',u.pathname+u.search+u.hash)}closeMenu();route()}
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(e.target.closest('[data-reset]'))return $('#resetF').click();
  const a=e.target.closest('a[href]');
  if(a){const h=a.getAttribute('href');if(!h.startsWith('/')||a.target||a.dataset.sec)return;const u=new URL(h,location.origin);if(!known(u.pathname))return;e.preventDefault();go(h);return}
  const c=e.target.closest('[data-go]');if(c)go(c.dataset.go);
});
addEventListener('popstate',()=>{popNav=true;closeQV();closeModal();closeRq();closeMenu();route()});
const natParam=v=>{if(!v)return'ALL';const x=v.toLowerCase().trim();const n=NAT.find(n=>[n.c.toLowerCase(),n.id,n.en.toLowerCase(),n.ar].includes(x));return n?n.c:'ALL'};
const relParam=v=>v==='muslim'?REL[0]:v==='non_muslim'?REL[1]:'';
function render(){
  const key=here(),path=location.pathname,qs=new URLSearchParams(location.search),restoreY=popNav&&POS[key]!=null?POS[key]:0;popNav=false;cur=key;
  killST();
  $$('.view').forEach(v=>v.classList.remove('on'));
  document.body.classList.remove('view-profile');
  let v;
  if(path.startsWith('/workers/')&&renderProfile(decodeURIComponent(path.slice(9)))){v='profile';document.body.classList.add('view-profile')}
  else if(ROUTES.includes(path.slice(1)))v=path.slice(1);
  else v='home';
  if(v==='workers'){Object.assign(F,{nat:natParam(qs.get('nationality')||qs.get('country')),job:JOBKEY[qs.get('profession')]||'',rel:relParam(qs.get('religion')),exp:'',age:'',mar:'',q:qs.get('q')||qs.get('search')||''});$('#cvQ').value=F.q;renderCat()}
  if(v==='packages'){renderPk();calc()}
  $('#v-'+v).classList.add('on');
  $$('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===v||(v==='profile'&&a.dataset.nav==='workers')));
  document.body.classList.toggle('on-home',v==='home');
  if(lenis)lenis.scrollTo(0,{immediate:true});else scrollTo(0,0);
  if(restoreY>0)setTimeout(()=>{hasG&&ScrollTrigger.refresh();lenis&&lenis.resize();if(lenis)lenis.scrollTo(restoreY,{immediate:true,force:true});else scrollTo(0,restoreY)},120);
  document.title=v==='profile'?`${raw(curW.nm)} (${curW.code}${T(') | شركة كفاءة')}`:raw(TITLES[v]);
  hdr.classList.remove('hide');
  if(v==='home')initHome();
  else{
    sectionMotion('#v-'+v);
    if(hasG&&!RM){gsap.from('#v-'+v+' .page-top>*',{y:30,opacity:0,stagger:.07,duration:.9,ease:'expo.out',delay:.1});}
    if(v==='procedures')initProc();
    const sec=location.hash.slice(1);if(sec)setTimeout(()=>goSec(sec),350);
  }
  if(hasG)requestAnimationFrame(()=>ScrollTrigger.refresh());
}
let first=true;
function route(){
  if(first||!hasG||RM){first=false;render();return}
  gsap.to('main.view.on',{opacity:0,y:10,duration:.22,ease:'power2.in',onComplete:()=>{render();gsap.fromTo('main.view.on',{opacity:0,y:14},{opacity:1,y:0,duration:.45,ease:'power3.out',clearProps:'transform,opacity'})}});
}

/* ===== preloader ===== */
let preDone=false;
function runPre(){
  const pre=$('#pre');
  if(!pre){preDone=true;return}
  if(RM){pre.remove();preDone=true;return}
  const el=performance.now()-(window.__preT||0),wait=Math.max(0,2500-el);
  setTimeout(()=>{pre.classList.add('out');setTimeout(()=>{preDone=true;window.__afterPre&&window.__afterPre()},260);setTimeout(()=>pre.remove(),1100)},wait);
}
runPre();
route();
}
