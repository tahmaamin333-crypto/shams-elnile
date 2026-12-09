var FORM='https://script.google.com/macros/s/AKfycbx278OjIN86hqEsf5VQKZEYnmzR_diowD6TLsgbaK6A3Q3LTC0LqWzqkdyNPZa_eFKm/exec';
var WAN='201111201009';
var GOVS=["القاهرة","الجيزة","الإسكندرية","الدقهلية","البحر الأحمر","البحيرة","الفيوم","الغربية","الإسماعيلية","المنوفية","المنيا","القليوبية","الوادي الجديد","السويس","أسوان","أسيوط","بني سويف","بورسعيد","دمياط","الشرقية","جنوب سيناء","كفر الشيخ","مطروح","الأقصر","قنا","شمال سيناء","سوهاج"];
var KIND={home:'منزل',farm:'مزرعة',factory:'مصنع',shop:'محل تجاري'};
var KIND_AR={home:'بيت',farm:'مزرعة/بئر',factory:'مصنع',shop:'محل'};
var RATE={home:1.7,farm:2.55,factory:2.65,shop:2.65};
function $(i){return document.getElementById(i)}
function normPhone(p){p=(p||'').replace(/[\u0660-\u0669]/g,function(d){return d.charCodeAt(0)-1632}).replace(/\D/g,'');if(p.indexOf('0020')==0)p='0'+p.slice(4);else if(p.indexOf('20')==0&&p.length==12)p='0'+p.slice(2);return p}
function okPhone(p){return /^01[0125]\d{8}$/.test(p)}
function billBucket(b){if(b<200)return 'أقل من 200';if(b<=500)return '200 - 500';if(b<=1000)return '500 - 1000';if(b<=2000)return '1000 - 2000';if(b<=5000)return '2000 - 5000';return 'أكثر من 5000'}
function post(d){
  var fd=new URLSearchParams();
  for(var k in d){if(d[k]!==''&&d[k]!=null)fd.append(k,d[k])}
  return fetch(FORM,{method:'POST',body:fd.toString(),headers:{'Content-Type':'application/x-www-form-urlencoded'}}).then(function(r){
    return r.json().then(function(j){
      if(!r.ok||!j||j.ok!==true)throw new Error('bad_response');
      return j;
    });
  });
}
function track(n){try{if(window.gtag)gtag('event',n);if(window.plausible)plausible(n)}catch(e){}}
function sendLead(btn){
  var box=btn.closest('.lead'),q=function(n){return box.querySelector('[name='+n+']').value.trim()};
  var err=box.querySelector('.err'),ok=box.querySelector('.ok');err.textContent='';ok.style.display='none';
  var name=q('name'),phone=normPhone(q('phone')),gov=q('gov'),note=q('note');
  if(name.length<2){err.textContent='اكتب اسمك.';return}
  if(!okPhone(phone)){err.textContent='اكتب رقم موبايل صحيح (11 رقم يبدأ بـ 01).';return}
  if(!gov){err.textContent='اختار المحافظة.';return}
  var kind=box.getAttribute('data-kind');
  var typeMap={'home-page':'مش متأكد','homes':'منزل','farms':'مزرعة','factories':'مصنع','shops':'محل تجاري'};
  var d={name:name,phone:phone,city:gov,message:'[طلب من الموقع - '+kind+' - '+(typeMap[kind]||'مش متأكد')+'] '+note,page:location.pathname};
  btn.disabled=true;
  post(d).then(function(){
    track('lead_'+kind);
    ok.textContent='وصل طلبك. هنتواصل معاك قريب.';ok.style.display='block';
    var t=box.getAttribute('data-wa')+'\nالاسم: '+name+'\nالمحافظة: '+gov+(note?'\nملاحظة: '+note:'');
    window.open('https://wa.me/'+WAN+'?text='+encodeURIComponent(t),'_blank');
  }).catch(function(){err.textContent='حصلت مشكلة في الإرسال. كلمنا واتساب أو اتصل على 01111201009.'}).finally(function(){btn.disabled=false});
}
var LAST=null;
function calc(){
  var e=$('cerr');e.textContent='';
  var type=$('ctype').value,bill=parseFloat($('bill').value),out=parseFloat($('outage').value)||0,rate=parseFloat($('crate').value);
  if(!(bill>=50)){e.textContent='اكتب فاتورتك الشهرية بالجنيه.';return}
  if(!(rate>0))rate=RATE[type];
  var kwh=bill/rate,kw=Math.max(1,Math.ceil(kwh*0.8/125*2)/2);
  var lo=kw*12000,hi=kw*18000,save=0.8*bill;
  var pLo=lo/(save*12),pHi=hi/(save*12);
  function f(n){return Math.round(n).toLocaleString('en-US')}
  $('rKwh').textContent='حوالي '+f(kwh)+' كيلووات.ساعة/شهر';
  $('rKw').textContent='حوالي '+kw+' كيلووات';
  $('rCost').textContent=f(Math.round(lo/1000)*1000)+' إلى '+f(Math.round(hi/1000)*1000)+' جنيه';
  $('rSave').textContent='حوالي '+f(save)+' جنيه';
  $('rPay').textContent=pLo.toFixed(1)+' إلى '+pHi.toFixed(1)+' سنة';
  var w=$('rWarn');if(w){if(bill<300||pHi>10){w.style.display='block';w.textContent='ملحوظة: مع الفاتورة الصغيرة فترة الاسترداد بتطلع طويلة والتقدير ده بيبقى أقل دقة. المعاينة هي اللي بتحدد الرقم الحقيقي.'}else w.style.display='none'}
  var o=$('rOutage');
  if(out>=1){o.style.display='block';o.textContent='بما إنك بتتعرض لانقطاع '+out+' ساعة يومياً: النظام المتصل بالشبكة بيقفل وقت الانقطاع. لو محتاج كهرباء وقت الانقطاع هتحتاج نظام هجين ببطاريات، وتكلفته أعلى من النطاق ده، وبنحددها بعد المعاينة.'}else o.style.display='none';
  $('res').style.display='block';
  LAST={type:type,bill:bill,kw:kw,kwh:Math.round(kwh),out:out,lo:Math.round(lo/1000)*1000,hi:Math.round(hi/1000)*1000};
  track('calc_'+type);
  updWa();
}
function summary(){
  if(!LAST)return '';
  return 'حاسبة الموقع: '+KIND_AR[LAST.type]+'، فاتورة '+LAST.bill+' جنيه، استهلاك تقريبي '+LAST.kwh+' ك.و.س، محطة تقريبية '+LAST.kw+' ك.و'+(LAST.out?'، انقطاع '+LAST.out+' ساعة/يوم':'')+' (تقدير فقط)';
}
function updWa(){
  var a=$('calcWa');if(!a)return;
  var t='عايز عرض سعر مظبوط للطاقة الشمسية.\n'+summary();
  a.href='https://wa.me/'+WAN+'?text='+encodeURIComponent(t);a.style.display='inline-block';
}
function sendCalc(){
  var err=$('err'),ok=$('okMsg');err.textContent='';ok.style.display='none';
  if(!LAST){err.textContent='اضغط احسب الأول.';return}
  var name=$('cname').value.trim(),phone=normPhone($('cphone').value);
  if(name.length<2){err.textContent='اكتب اسمك.';return}
  if(!okPhone(phone)){err.textContent='اكتب رقم موبايل صحيح (11 رقم يبدأ بـ 01).';return}
  var d={779687963:name,1868202012:phone,966196098:$('cgov').value,86141184:KIND[LAST.type],5744295:billBucket(LAST.bill),
    1091993166:'[طلب من الحاسبة] '+summary()+'. '+$('cnote').value.trim()};
  post(d).then(function(){track('calc_lead');ok.textContent='وصل طلبك. هنتواصل معاك قريب.';ok.style.display='block'})
   .catch(function(){err.textContent='حصلت مشكلة في الإرسال. كلمنا واتساب.'});
}
(function(){
  var g=$('cgov');
  if(g){g.innerHTML=GOVS.map(function(x){return '<option>'+x+'</option>'}).join('');
    var m=/[?&]type=(home|farm|factory|shop)/.exec(location.search);if(m)$('ctype').value=m[1];
    $('crateL').style.display='block';
    ['ctype','bill','outage','crate'].forEach(function(i){$(i).addEventListener('change',function(){$('res').style.display='none';LAST=null})});}
  var r=$('revList');
  if(r){fetch('reviews.json').then(function(x){return x.json()}).then(function(a){
    if(!a||!a.length)return;
    r.innerHTML=a.map(function(v){var d=document.createElement('div');d.className='card';
      var p=document.createElement('p');p.textContent='"'+v.text+'"';var b=document.createElement('b');b.textContent=v.name+(v.place?' - '+v.place:'');
      d.appendChild(p);d.appendChild(b);return d.outerHTML}).join('');
    $('reviews').style.display='block'}).catch(function(){})}
})();

(function(){
  try{
    var F='https://www.facebook.com/profile.php?id=61589992235888';
    var fl=document.querySelector('footer .fl');
    if(fl&&!fl.querySelector('a[href*="facebook.com"]')){
      var a=document.createElement('a');a.href=F;a.target='_blank';a.rel='noopener';a.textContent='صفحتنا على فيسبوك';
      fl.appendChild(document.createTextNode(' · '));fl.appendChild(a);
    }
  }catch(e){}
})();

(function(){
  try{
    var nav=document.querySelector('header.top .nav');
    if(nav&&!nav.querySelector('a[href*="calculator.html"]')){
      var a=document.createElement('a');a.href='calculator.html';a.textContent='الحاسبة';
      if(/calculator\.html$/.test(location.pathname))a.className='on';
      nav.appendChild(a);
    }
  }catch(e){}
})();
