var FORM='https://script.google.com/macros/s/AKfycbx278OjIN86hqEsf5VQKZEYnmzR_diowD6TLsgbaK6A3Q3LTC0LqWzqkdyNPZa_eFKm/exec';
var WAN='201111201009';
function $(i){return document.getElementById(i)}
function normPhone(p){p=(p||'').replace(/[\u0660-\u0669]/g,function(d){return d.charCodeAt(0)-1632}).replace(/\D/g,'');if(p.indexOf('0020')==0)p='0'+p.slice(4);else if(p.indexOf('20')==0&&p.length==12)p='0'+p.slice(2);return p}
function okPhone(p){return /^01[0125]\d{8}$/.test(p)}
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
(function(){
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
