/* מעדניית שם טוב — לוגיקת האתר (דו-לשוני he/en). אין צורך לגעת כאן לעדכוני תוכן (ראו content.js / ?admin). */
(function(){
"use strict";
var LS_CART="shemtov_cart_v1", LS_OVR="shemtov_override_v1";

/* ---- שפה פעילה (מהמנוע i18n-a11y) ---- */
function curLang(){ return (window.I18N && I18N.lang) || "he"; }
var cur = curLang();

/* ---- טעינת תוכן + שכבת עריכה מאזור הניהול ---- */
function loadSite(){ return JSON.parse(JSON.stringify((window.SITE&&window.SITE[cur])||window.SITE.he)); }
var S = loadSite();
var OVR = {};
try{ OVR = JSON.parse(localStorage.getItem(LS_OVR)||"{}") || {}; }catch(e){ OVR={}; }
applyOverride();
function clean(obj){ var r={}; for(var k in obj){ if(obj[k]!=null && obj[k]!=="") r[k]=obj[k]; } return r; }
function applyOverride(){ mergeOverride(OVR); }
function mergeOverride(o){
  if(!o) return;
  if(o.business) Object.assign(S.business, clean(o.business));
  if(o.delivery) Object.assign(S.delivery, clean(o.delivery));
  if(o.value)    Object.assign(S.value, clean(o.value));
  if(o.tracking) Object.assign(S.tracking, clean(o.tracking));
  if(o.items){
    S.menu.forEach(function(sec){ sec.items.forEach(function(it){
      var d=o.items[it.id]; if(d){
        if(d.name!=null && d.name!=="") it.name=d.name;
        if(d.price!=null && d.price!=="") it.price=+d.price;
        if(d.sold!=null) it.sold=!!d.sold;
        if(d.imgUrl!=null && d.imgUrl!=="") it.imgUrl=d.imgUrl;
      }
    });});
  }
}

/* ---- עזרים ---- */
var $=function(s,c){return (c||document).querySelector(s);};
var ce=function(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;};
function U(){ return S.ui||{}; }
function t(k){ var v=U()[k]; return v==null?"":v; }
function fill(str,obj){ return String(str==null?"":str).replace(/\{(\w+)\}/g,function(m,k){ return (obj&&obj[k]!=null)?obj[k]:m; }); }
function fmt(n){ var v=(Number.isInteger(n)? n : (Math.round(n*10)/10)); return (cur==="en") ? ("₪"+v.toLocaleString("en-US")) : (v.toLocaleString("he-IL")+" ₪"); }
function allItems(){ var a=[]; S.menu.forEach(function(s){a=a.concat(s.items);}); return a; }
function findItem(id){ return allItems().filter(function(i){return i.id===id;})[0]; }
function imgSrc(slug){ return "https://shemtov-deli.netlify.app/assets/menu/"+slug+".jpg"; }
function itemImg(it){ return it.imgUrl ? it.imgUrl : (it.img ? imgSrc(it.img) : null); }

/* ---- מיתוג דינמי ---- */
(function brand(){
  var b=S.brand, r=document.documentElement.style;
  r.setProperty("--indigo",b.indigo); r.setProperty("--cream",b.cream);
  r.setProperty("--red",b.red); r.setProperty("--gold",b.gold); r.setProperty("--teal",b.teal);
  if(b.ink) r.setProperty("--ink",b.ink);
  if(b.fontHead) r.setProperty("--font-head",b.fontHead);
  if(b.fontBody) r.setProperty("--font-body",b.fontBody);
})();

/* ---- עגלה ---- */
var cart=[];
try{ cart=JSON.parse(localStorage.getItem(LS_CART)||"[]")||[]; }catch(e){ cart=[]; }
function saveCart(){ localStorage.setItem(LS_CART, JSON.stringify(cart)); }
function cartQty(id){ var c=cart.filter(function(x){return x.id===id;})[0]; return c?c.qty:0; }
function subtotal(){ return cart.reduce(function(s,x){return s+x.price*x.qty;},0); }
function cartCount(){ return cart.reduce(function(s,x){return s+x.qty;},0); }
function addItem(id,q){
  q=q||1; var it=findItem(id); if(!it||it.sold) return;
  var c=cart.filter(function(x){return x.id===id;})[0];
  if(c) c.qty+=q; else cart.push({id:id,name:it.name,price:it.price,unit:it.unit||"",img:itemImg(it),qty:q});
  if(c&&c.qty<=0) cart=cart.filter(function(x){return x.id!==id;});
  saveCart(); renderAll(); track("AddToCart",{content_name:it.name,value:it.price});
}
/* מעדכן שם/יחידה/מחיר/תמונה של פריטים בעגלה לפי השפה והתוכן הנוכחיים */
function refreshCart(){
  cart.forEach(function(c){
    if(c.id==="pkg-shabbat"){ var m=S.shabbatMeal; if(m){ c.name=m.title; c.unit=m.unit||""; c.price=m.price; if(m.img) c.img=m.img; } return; }
    var it=findItem(c.id); if(!it) return;
    c.name=it.name; c.unit=it.unit||""; c.price=it.price; var im=itemImg(it); if(im) c.img=im;
  });
  saveCart();
}
function setQty(id,q){ var c=cart.filter(function(x){return x.id===id;})[0]; if(!c){ if(q>0)addItem(id,q); return;}
  c.qty=q; if(c.qty<=0) cart=cart.filter(function(x){return x.id!==id;}); saveCart(); renderAll(); }

/* ---- חלוקה לפי יום: שבת / אמצע שבוע ---- */
var occ = localStorage.getItem("shemtov_occ")||"shabbat";   /* shabbat | week */
var activeCat = "all";
function occOf(id){
  if((S.occShabbat||[]).indexOf(id)>=0) return "shabbat";
  if((S.occWeek||[]).indexOf(id)>=0) return "week";
  return "both";
}
function setOcc(o){
  occ=o; try{ localStorage.setItem("shemtov_occ",o); }catch(e){}
  document.querySelectorAll(".occ-toggle button").forEach(function(x){ x.classList.toggle("on",x.dataset.occ===o); });
  setOccNote(); applyMenuFilter();
}

/* ---- מצב משלוח/איסוף ---- */
var mode = localStorage.getItem("shemtov_mode")||"pickup";
function setMode(m){ mode=m; localStorage.setItem("shemtov_mode",m);
  $("#mPickup").classList.toggle("on",m==="pickup");
  $("#mDelivery").classList.toggle("on",m==="delivery");
  renderModeMeta(); renderCart();
}
function deliveryFee(zone){
  if(mode!=="delivery") return 0;
  if(zone && S.delivery.zonesFar.indexOf(zone)>=0) return S.delivery.feeFar;
  return S.delivery.feeNear;
}
function renderModeMeta(){
  var d=S.delivery, el=$("#modeMeta"); if(!el) return;
  if(mode==="pickup"){ el.textContent=fill(t("modePickupMeta"),{addr:S.business.address}); }
  else{ el.innerHTML=t("deliveryWord")+" "+fmt(d.feeNear)+" ("+d.zonesNear.join(", ")+") · "+fmt(d.feeFar)+" ("+d.zonesFar.join(", ")+") · "+t("minOrderWord")+" "+fmt(d.minOrder); }
}

/* ---- בורר שעות: תרגום תוויות היום לכפתור ---- */

/* ---- קודי מעקב ---- */
function track(ev,params){
  try{ if(window.fbq) fbq("track",ev,params||{}); }catch(e){}
  try{ if(window.ttq) ttq.track(ev,params||{}); }catch(e){}
}
(function initPixels(){
  var t2=S.tracking||{};
  if(t2.metaPixelId){
    !function(f,b,e,v,n,tt,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];tt=b.createElement(e);tt.async=!0;
    tt.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(tt,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    fbq("init",t2.metaPixelId); fbq("track","PageView");
  }
  if(t2.tiktokPixelId){
    !function(w,d,t3){w.TiktokAnalyticsObject=t3;var ttq=w[t3]=w[t3]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
    ttq.setAndDefer=function(t4,e){t4[e]=function(){t4.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
    for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
    ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=n;var o=d.createElement("script");o.async=!0;o.src=n+"?sdkid="+e;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
    ttq.load(t2.tiktokPixelId);ttq.page()}(window,document,"ttq");
  }
})();

/* ---- הצגת ראש/פוטר/יתרון ---- */
function waLink(text){ return "https://wa.me/"+S.business.whatsapp+(text?("?text="+encodeURIComponent(text)):""); }
function renderStatic(){
  try{ if(t("docTitle")) document.title=t("docTitle"); }catch(e){}
  var h1=$("#heroH1"); if(h1) h1.innerHTML=t("heroH1");
  var band=$("#heroBand"); if(band) band.textContent=t("heroBand");
  $("#heroSub").textContent = t("heroSub");
  var star='<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" style="fill:var(--gold)"><path d="M12 2.5l2.7 4.6 5.2 1-3.6 3.8.7 5.2-5-2.3-5 2.3.7-5.2L4.1 8.1l5.2-1z"/></svg>';
  $("#heroKashrut").innerHTML = star+" "+S.business.kashrut;
  var fw=$("#fabWa"); if(fw) fw.href = waLink(t("waHero"));
  var chk='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
  var tr=U().trust||[];
  $("#heroTrust").innerHTML =
    '<span>'+chk+' '+(tr[0]||"")+'</span>'+
    '<span>'+chk+' '+(tr[1]||"")+'</span>'+
    '<span>'+chk+' '+(tr[2]||"")+'</span>';
  var v=S.value;
  $("#valueStrip").innerHTML =
    '<span class="pill">'+t("valuePill")+'</span>'+
    '<span class="pill">'+v.clubTitle+'</span>';
  $("#footRow").innerHTML =
    '<a href="tel:'+S.business.phone+'">'+S.business.phone+' ('+S.business.phoneExt+')</a>'+
    '<a href="'+waLink("")+'">'+t("waWord")+' '+S.business.whatsappDisplay+'</a>'+
    '<a href="mailto:'+S.business.email+'">'+S.business.email+'</a>'+
    '<a href="'+S.business.instagram+'" target="_blank" rel="noopener">'+t("instaWord")+'</a>'+
    '<a href="'+S.business.facebook+'" target="_blank" rel="noopener">'+t("fbWord")+'</a>'+
    (S.googleReview?'<a href="'+S.googleReview+'" target="_blank" rel="noopener">'+t("googleRate")+'</a>':"");
  $("#footCopy").textContent = (S.business.priceNote?S.business.priceNote+"  ·  ":"")+"© "+new Date().getFullYear()+" "+S.business.name+" · "+S.business.address+" · "+S.business.kashrut;
}
function renderDeadline(){
  var el=$("#deadline"); if(!el) return;
  el.innerHTML='<span class="dot"></span> '+fill(t("deadline"),{last:S.delivery.fridayLastDelivery});
}
function renderBundle(){
  var b=S.shabbatBundle, wrap=$("#bundleWrap"); if(!b||!wrap) return;
  var items=(b.items||[]).map(findItem).filter(Boolean);
  if(!items.length){ wrap.innerHTML=""; return; }
  var total=items.reduce(function(s,it){return s+it.price;},0);
  wrap.innerHTML=
    '<div class="bundle">'+
      '<div class="bg" style="background-image:url('+b.img+')"></div><div class="sc"></div>'+
      '<div class="in">'+
        '<span class="rib">'+t("bundleRib")+'</span>'+
        '<h3>'+b.title+'</h3>'+
        '<p>'+b.desc+'</p>'+
        '<div class="brow">'+
          '<span class="bprice">'+fmt(total)+' <small>· '+items.length+' '+t("itemsWord")+'</small></span>'+
          '<button class="btn btn-gold" id="bundleAdd">'+t("bundleAdd")+'</button>'+
        '</div>'+
      '</div>'+
    '</div>';
  $("#bundleAdd").onclick=addBundle;
}
function addBundle(){
  (S.shabbatBundle&&S.shabbatBundle.items||[]).forEach(function(id){ var it=findItem(id); if(it&&!it.sold) addItem(id,1); });
  openDrawer();
}
/* ---- ארוחת שבת הכל כלול ---- */
function renderMeal(){
  var m=S.shabbatMeal, w=$("#mealWrap"); if(!m||!w){ if(w) w.innerHTML=""; return; }
  var inc=(m.includes||[]).map(function(x){return '<li>'+x+'</li>';}).join('');
  w.innerHTML=
    '<div class="meal">'+
      '<div class="bg" style="background-image:url('+(m.img||'')+')"></div><div class="sc"></div>'+
      '<div class="in">'+
        '<span class="rib">'+t("mealRib")+'</span>'+
        '<h3>'+m.title+'</h3>'+
        (m.sub?'<p class="meal-sub">'+m.sub+'</p>':'')+
        '<ul class="meal-inc">'+inc+'</ul>'+
        '<div class="meal-foot">'+
          '<div class="meal-price">'+fmt(m.price)+' <small>'+(m.unit||"")+'</small>'+
            (m.summary?'<span class="meal-summary">'+m.summary+'</span>':'')+'</div>'+
          '<div class="meal-buy">'+
            '<div class="meal-qty"><button type="button" id="mealMinus" aria-label="'+t("mealMinus")+'">–</button>'+
              '<span id="mealN">'+(m.minDiners||2)+'</span>'+
              '<button type="button" id="mealPlus" aria-label="'+t("mealPlus")+'">+</button></div>'+
            '<button class="btn btn-gold" id="mealAdd">'+t("mealAdd")+'</button>'+
          '</div>'+
        '</div>'+
        (m.note?'<div class="meal-note">'+m.note+'</div>':'')+
      '</div>'+
    '</div>';
  var min=(m.minDiners||1), n=(m.minDiners||2), nel=$("#mealN");
  $("#mealMinus").onclick=function(){ n=Math.max(min,n-1); nel.textContent=n; };
  $("#mealPlus").onclick=function(){ n=n+1; nel.textContent=n; };
  $("#mealAdd").onclick=function(){ addMeal(n); };
}
function addMeal(q){
  var m=S.shabbatMeal; if(!m) return; q=q||(m.minDiners||1);
  var id="pkg-shabbat", c=cart.filter(function(x){return x.id===id;})[0];
  if(c) c.qty+=q; else cart.push({id:id,name:m.title,price:m.price,unit:(m.unit||""),img:(m.img||null),qty:q});
  saveCart(); renderAll(); openDrawer(); track("AddToCart",{content_name:m.title,value:m.price});
}
function renderBestsellers(){
  var wrap=$("#bestWrap"); if(!wrap) return;
  var pops=allItems().filter(function(it){return it.pop && !it.sold;}).slice(0,10);
  if(!pops.length){ wrap.innerHTML=""; return; }
  var h='<div class="rail-h"><h2>'+t("bestTitle")+'</h2><span>'+t("bestSub")+'</span></div><div class="rail">';
  pops.forEach(function(it){
    h+='<div class="rc" data-id="'+it.id+'"><div class="rcimg rc-open">'+
       (itemImg(it)?'<img src="'+itemImg(it)+'" alt="'+it.name+'" loading="lazy">':'<div class="rcph"><span class="ph-mark">'+t("phMark")+'</span><span class="ph-name">'+it.name+'</span></div>')+
       '<span class="rcbadge">'+t("recommended")+'</span></div>'+
       '<div class="rcb"><div class="rcn rc-open">'+it.name+'</div>'+
       '<div class="rcr"><span class="rcp">'+fmt(it.price)+'</span>'+
       '<button class="add" data-id="'+it.id+'" aria-label="'+fill(t("addAria"),{name:it.name})+'">+</button></div></div></div>';
  });
  h+='</div>';
  wrap.innerHTML=h;
  wrap.querySelectorAll(".add").forEach(function(btn){ btn.onclick=function(){ addItem(btn.dataset.id,1); }; });
  wrap.querySelectorAll(".rc").forEach(function(rc){ rc.querySelectorAll(".rc-open").forEach(function(el){ el.onclick=function(){ openProduct(rc.dataset.id); }; }); });
}
function renderOrderbar(){
  var ob=$("#orderbar"); if(!ob) return;
  var cnt=cartCount();
  ob.hidden = cnt<=0;
  document.body.classList.toggle("has-cart",cnt>0);
  var oc=$("#obCount"); if(oc) oc.textContent=cnt;
  var ot=$("#obTotal"); if(ot) ot.textContent=fmt(subtotal());
}
function renderAbout(){
  var w=$("#aboutWrap"); if(!w) return;
  var a=S.about||{}, p=S.photos||{}, b=S.business;
  var maps="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(b.address);
  var h='';
  if(a.title){
    h+='<div class="band"><div class="bg" style="background-image:url('+(p.about||'')+')"></div><div class="sc"></div>'+
       '<div class="in"><h3>'+a.title+'</h3>'+(a.soul?'<p class="soul">'+a.soul+'</p>':'')+'<p>'+(a.text||'')+'</p>'+
       (a.offers&&a.offers.length?'<ul class="offers">'+a.offers.map(function(o){return '<li>'+o+'</li>';}).join('')+'</ul>':'')+
       '</div></div>';
  }
  h+='<div class="band band-visit"><div class="bg" style="background-image:url('+(p.store||'')+')"></div><div class="sc"></div>'+
     '<div class="in"><h3>'+(a.visitTitle||'')+'</h3><p>'+(a.visitText||'')+'</p>'+
     '<div class="bcontact">'+
       '<a class="btn btn-gold btn-sm" href="'+maps+'" target="_blank" rel="noopener">'+t("navStore")+'</a>'+
       '<a class="btn btn-ghost btn-sm" href="'+waLink(t("waVisit"))+'">'+t("waWord")+'</a>'+
     '</div>'+
     '<div class="baddr">'+b.address+' · '+b.phone+'</div>'+
     '</div></div>';
  w.innerHTML=h;
}

/* ---- השירותים שלנו (שבת · אירועים · עסקיות) ---- */
function renderServices(){
  var w=$("#servicesWrap"); var list=S.services; if(!w||!list||!list.length) return;
  var h='<div class="sec-head reveal"><div class="eyebrow">'+t("servicesEyebrow")+'</div><h2>'+t("servicesTitle")+'</h2><div class="swash"></div></div>';
  h+='<div class="services">';
  list.forEach(function(s){
    var href=(s.href&&s.href.indexOf("wa:")===0)?waLink(s.href.slice(3)):(s.href||"#menu");
    var ext=href.indexOf("http")===0?' target="_blank" rel="noopener"':'';
    h+='<article class="service reveal">'+
         '<div class="svc-img"><img src="'+s.img+'" alt="'+s.title+'" loading="lazy"></div>'+
         '<div class="svc-body"><h3>'+s.title+'</h3><p>'+s.text+'</p>'+
         (s.cta?'<a class="btn btn-gold btn-sm" href="'+href+'"'+ext+'>'+s.cta+'</a>':'')+
         '</div></article>';
  });
  h+='</div>';
  w.innerHTML=h;
}

/* ---- למה אנחנו ---- */
function renderWhy(){
  var w=$("#whyWrap"); var list=S.whyus; if(!w||!list||!list.length) return;
  var star='<svg class="why-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.7 4.6 5.2 1-3.6 3.8.7 5.2-5-2.3-5 2.3.7-5.2L4.1 8.1l5.2-1z"/></svg>';
  var h='<div class="sec-head reveal"><div class="eyebrow">'+t("whyEyebrow")+'</div><h2>'+t("whyTitle")+'</h2><div class="swash"></div></div>';
  h+='<div class="why-grid">';
  list.forEach(function(x){ h+='<div class="why-card reveal">'+star+'<h3>'+x.t+'</h3><p>'+x.d+'</p></div>'; });
  h+='</div>';
  w.innerHTML=h;
}

/* ---- גלריה + לייטבוקס ---- */
var GAL=[], lbIdx=0;
function renderGallery(){
  var w=$("#galleryWrap"); if(!w||!S.gallery||!S.gallery.length) return;
  GAL=S.gallery.slice();
  var h='<div class="sec-head reveal"><div class="eyebrow">'+t("galleryEyebrow")+'</div><h2>'+t("galleryTitle")+'</h2><div class="swash"></div></div>';
  h+='<div class="gallery">';
  GAL.forEach(function(src,i){ h+='<button class="gitem reveal" data-i="'+i+'"><img src="'+src+'" alt="'+t("galleryAlt")+'" loading="lazy"></button>'; });
  h+='</div>';
  w.innerHTML=h;
  w.querySelectorAll(".gitem").forEach(function(b){ b.onclick=function(){ openLightbox(+b.dataset.i); }; });
}
function openLightbox(i){ lbIdx=i; var lb=$("#lightbox"); if(!lb)return; $("#lbImg").src=GAL[i]; lb.classList.add("on"); lb.setAttribute("aria-hidden","false"); }
function closeLightbox(){ var lb=$("#lightbox"); if(!lb)return; lb.classList.remove("on"); lb.setAttribute("aria-hidden","true"); }
function lbStep(d){ if(!GAL.length)return; lbIdx=(lbIdx+d+GAL.length)%GAL.length; $("#lbImg").src=GAL[lbIdx]; }

/* ---- ביקורות גוגל (מתחלפות) ---- */
function renderReviews(){
  var w=$("#reviewsWrap"); var r=S.reviews; if(!w||!r||!r.list||!r.list.length) return;
  var stars="★★★★★";
  var h='<div class="reviews-box reveal">';
  h+='<div class="rv-head"><span class="rv-num">'+r.rating+'</span><span class="rv-stars">'+stars+'</span>'+
     '<span class="rv-count">'+r.count+' '+t("reviewsCount")+'</span></div>';
  h+='<div class="rv-track">';
  r.list.forEach(function(rev,i){ h+='<figure class="rv-card'+(i===0?" on":"")+'"><div class="rv-5">'+stars+'</div>'+
     '<blockquote>'+rev.text+'</blockquote><figcaption>— '+rev.name+'</figcaption></figure>'; });
  h+='</div>';
  if(r.list.length>1){ h+='<div class="rv-dots">'; r.list.forEach(function(_,i){ h+='<button class="rv-dot'+(i===0?" on":"")+'" data-i="'+i+'" aria-label="'+fill(t("reviewAria"),{n:i+1})+'"></button>'; }); h+='</div>'; }
  h+='<a class="btn btn-gold btn-sm" href="'+r.url+'" target="_blank" rel="noopener">'+t("reviewsCta")+'</a>';
  h+='</div>';
  w.innerHTML=h;
  if(r.list.length>1){
    var cards=w.querySelectorAll(".rv-card"), dots=w.querySelectorAll(".rv-dot"), ci=0;
    function show(n){ ci=(n+cards.length)%cards.length; cards.forEach(function(c,i){c.classList.toggle("on",i===ci);}); dots.forEach(function(d,i){d.classList.toggle("on",i===ci);}); }
    function restart(){ clearInterval(window.__rvT); window.__rvT=setInterval(function(){ show(ci+1); },5500); }
    dots.forEach(function(d){ d.onclick=function(){ show(+d.dataset.i); restart(); }; });
    restart();
  }
}

/* ---- מועדון לקוחות ---- */
function renderClub(){
  var w=$("#clubWrap"); var c=S.club; if(!w||!c) return;
  var cards=c.cards||[];
  var h='';
  if(c.heading) h+='<div class="club-head reveal"><h2>'+c.heading+'</h2></div>';
  h+='<div class="club-cards">';
  cards.forEach(function(card){
    var isWa = card.kind==="wa";
    var href = card.joinUrl ? card.joinUrl : (card.wa ? waLink(card.wa) : "#");
    h+='<div class="club-card '+(isWa?"cc-wa":"cc-loyalty")+' reveal">'+
         '<div class="cc-rib">'+(card.sub||"")+'</div>'+
         '<h3>'+card.title+'</h3>'+
         '<ul class="club-points">'+(card.points||[]).map(function(p){return '<li>'+p+'</li>';}).join('')+'</ul>'+
         '<a class="btn '+(isWa?"btn-wa":"btn-gold")+' cc-btn" href="'+href+'" target="_blank" rel="noopener">'+(card.cta||"")+'</a>'+
       '</div>';
  });
  h+='</div>';
  w.innerHTML=h;
}

/* ---- מפה וניווט ---- */
function renderMap(){
  var w=$("#mapWrap"); var m=S.map, b=S.business; if(!w||!m) return;
  var embed="https://www.google.com/maps?q="+m.lat+","+m.lng+"&z=16&hl="+cur+"&output=embed";
  var h='<div class="map-box reveal"><div class="map-info"><div class="eyebrow">'+t("mapEyebrow")+'</div>'+
        '<h2>'+t("mapTitle")+'</h2><div class="map-addr">'+b.address+'</div>';
  if(m.hoursNote) h+='<div class="map-hours">'+m.hoursNote+'</div>';
  h+='<div class="map-cta"><a class="btn btn-indigo btn-sm" href="'+m.waze+'" target="_blank" rel="noopener">'+t("wazeBtn")+'</a>'+
     '<a class="btn btn-sm map-g" href="'+m.gmaps+'" target="_blank" rel="noopener">'+t("gmapsBtn")+'</a></div></div>';
  h+='<div class="map-frame"><iframe src="'+embed+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="'+t("mapTitle")+'"></iframe></div>';
  h+='</div>';
  w.innerHTML=h;
}

/* ---- קטגוריות + תפריט ---- */
function renderMenu(){
  var cats=$("#cats"); cats.innerHTML="";
  var all=ce("button",null,t("catAll")); all.dataset.cat="all"; cats.appendChild(all);
  S.menu.forEach(function(sec){ var b=ce("button",null,sec.title); b.dataset.cat=sec.id; cats.appendChild(b); });
  cats.querySelectorAll("button").forEach(function(b){
    if(b.dataset.cat===activeCat) b.classList.add("on");
    b.onclick=function(){
      cats.querySelectorAll("button").forEach(function(x){x.classList.remove("on");}); b.classList.add("on");
      filterCat(b.dataset.cat);
    };
  });

  var main=$("#menu"); main.innerHTML="";
  main.appendChild(buildOccBar());
  S.menu.forEach(function(sec){
    var secEl=ce("section","menu-sec reveal"); secEl.id="sec-"+sec.id; secEl.dataset.cat=sec.id;
    secEl.appendChild(ce("h2",null,sec.title));
    secEl.appendChild(ce("div","swash"));
    var grid=ce("div","grid");
    sec.items.forEach(function(it){ var c=card(it); c.dataset.occ=occOf(it.id); grid.appendChild(c); });
    secEl.appendChild(grid); main.appendChild(secEl);
  });
  applyMenuFilter();
  observeReveal();
}
/* בורר היום בראש התפריט: לכבוד שבת / ימים א׳-ד׳ */
function buildOccBar(){
  var bar=ce("div","occ-bar reveal");
  var lead=ce("div","occ-lead");
  lead.appendChild(ce("span","occ-eyebrow",t("occEyebrow")));
  lead.appendChild(ce("h2","occ-title",t("occTitle")));
  bar.appendChild(lead);
  var tg=ce("div","occ-toggle");
  [["shabbat",t("occShabbatLabel")],["week",t("occWeekLabel")]].forEach(function(o){
    var b=ce("button",null,o[1]); b.dataset.occ=o[0];
    if(o[0]===occ) b.classList.add("on");
    b.onclick=function(){ setOcc(o[0]); };
    tg.appendChild(b);
  });
  bar.appendChild(tg);
  var note=ce("div","occ-note"); note.id="occNote"; bar.appendChild(note);
  setOccNote(note);
  return bar;
}
function setOccNote(el){
  var n=el&&el.id?el:$("#occNote"); if(!n) return;
  n.textContent = (occ==="shabbat") ? t("occNoteShabbat") : t("occNoteWeek");
}
function filterCat(cat){
  activeCat=cat; applyMenuFilter();
  if(cat!=="all"){ var ts=$("#sec-"+cat); if(ts) window.scrollTo({top:ts.offsetTop-150,behavior:"smooth"}); }
}
/* סינון משולב: יום (שבת/אמצע שבוע) + קטגוריה */
function applyMenuFilter(){
  document.querySelectorAll(".menu-sec").forEach(function(s){
    var catOk=(activeCat==="all"||s.dataset.cat===activeCat);
    var any=false;
    s.querySelectorAll(".card").forEach(function(c){
      var co=c.dataset.occ||"both";
      var occOk=(occ==="shabbat") ? (co!=="week") : (co!=="shabbat");
      c.style.display=occOk?"":"none";
      if(occOk) any=true;
    });
    s.style.display=(catOk&&any)?"":"none";
  });
}
function card(it){
  var el=ce("div","card clickable"+(it.sold?" sold":""));
  var thumb=ce("div","thumb");
  var _iu=itemImg(it); if(_iu){ var im=ce("img"); im.src=_iu; im.alt=it.name; im.loading="lazy"; thumb.appendChild(im); }
  else{ var ph=ce("div","ph"); ph.appendChild(ce("span","ph-mark",t("phMark"))); ph.appendChild(ce("span","ph-name",it.name||"")); thumb.appendChild(ph); }
  if(it.pop) thumb.appendChild(ce("span","pop",t("recommended")));
  if(it.tag) thumb.appendChild(ce("span","tag",it.tag));
  thumb.onclick=function(){ openProduct(it.id); };
  el.appendChild(thumb);
  var body=ce("div","body");
  var nm=ce("div","name",it.name); nm.onclick=function(){ openProduct(it.id); }; body.appendChild(nm);
  if(it.unit) body.appendChild(ce("div","unit",it.unit));
  if(it.desc) body.appendChild(ce("div","desc",it.desc));
  var row=ce("div","row");
  row.appendChild(ce("div","price",fmt(it.price)));
  row.appendChild(ctrl(it));
  body.appendChild(row); el.appendChild(body);
  return el;
}
function ctrl(it){
  if(it.sold){ var s=ce("span","unit",t("sold")); return s; }
  var q=cartQty(it.id);
  if(q<=0){ var add=ce("button","add","+"); add.setAttribute("aria-label",fill(t("addAria"),{name:it.name})); add.onclick=function(){addItem(it.id,1);}; return add; }
  var w=ce("div","qty");
  var minus=ce("button",null,"–"); minus.onclick=function(){setQty(it.id,cartQty(it.id)-1);};
  var plus=ce("button",null,"+"); plus.onclick=function(){setQty(it.id,cartQty(it.id)+1);};
  w.appendChild(minus); w.appendChild(ce("span","n",q)); w.appendChild(plus);
  return w;
}

/* ---- עגלה: נאב + מגירה ---- */
function renderCart(){
  refreshCart();
  var cnt=cartCount();
  $("#navTotal").textContent=fmt(subtotal());
  var nc=$("#navCount"); nc.textContent=cnt; nc.hidden=cnt<=0;
  renderOrderbar(); renderFab();
  var box=$("#cartItems"); box.innerHTML="";
  if(!cart.length){ box.appendChild(ce("div","empty",t("cartEmpty"))); $("#cartFooter").innerHTML=""; return; }
  cart.forEach(function(x){
    var ci=ce("div","ci");
    if(x.img){ var im=ce("img"); im.src=x.img; im.alt=x.name; ci.appendChild(im); }
    else ci.appendChild(ce("div","ciph",x.name.charAt(0)));
    var b=ce("div","ci-b");
    b.appendChild(ce("div","ci-n",x.name));
    b.appendChild(ce("div","ci-p",fmt(x.price)+(x.unit?" · "+x.unit:"")));
    ci.appendChild(b);
    var w=ce("div","qty");
    var minus=ce("button",null,"–"); minus.onclick=function(){setQty(x.id,x.qty-1);};
    var plus=ce("button",null,"+"); plus.onclick=function(){setQty(x.id,x.qty+1);};
    w.appendChild(minus); w.appendChild(ce("span","n",x.qty)); w.appendChild(plus);
    ci.appendChild(w); box.appendChild(ci);
  });
  box.appendChild(upsellBlock());
  renderFooter();
}
function upsellBlock(){
  var wrap=ce("div","upsell");
  var ids=(S.upsell||[]).filter(function(id){return cartQty(id)<=0 && findItem(id);});
  if(!ids.length) return ce("div");
  wrap.appendChild(ce("div","ut",t("upsellTitle")));
  var row=ce("div","upsell-row");
  ids.slice(0,6).forEach(function(id){
    var it=findItem(id); var up=ce("div","up");
    var _iu=itemImg(it); if(_iu){ var im=ce("img"); im.src=_iu; im.alt=it.name; up.appendChild(im); }
    else up.appendChild(ce("div","uph",it.name.charAt(0)));
    up.appendChild(ce("div","un",it.name));
    var a=ce("button","ua",t("upsellAdd")+fmt(it.price)); a.onclick=function(){addItem(id,1);};
    up.appendChild(a); row.appendChild(up);
  });
  wrap.appendChild(row); return wrap;
}
function renderFooter(){
  var d=S.delivery, sub=subtotal(), fee=deliveryFee(null), f=$("#cartFooter"); f.innerHTML="";
  if(mode==="delivery"){
    var goal=d.minOrder, pct=Math.max(5,Math.min(100,Math.round(sub/goal*100))), done=sub>=goal;
    var pr=ce("div","progress"+(done?" done":""));
    var txt=done ? t("progressDone") : fill(t("progressLeft"),{amt:fmt(goal-sub),min:fmt(goal)});
    pr.innerHTML='<div class="pt">'+txt+'</div><div class="bar"><div class="fill" style="width:'+pct+'%"></div></div>';
    f.appendChild(pr);
  }
  var s1=ce("div","sum"); s1.innerHTML="<span>"+t("sumSubtotal")+"</span><span>"+fmt(sub)+"</span>"; f.appendChild(s1);
  if(mode==="delivery"){ var s2=ce("div","sum"); s2.innerHTML="<span>"+t("sumDelivery")+"</span><span>"+fmt(fee)+"</span>"; f.appendChild(s2); }
  var st=ce("div","sum total"); st.innerHTML="<span>"+t("sumTotal")+"</span><span>"+fmt(sub+(mode==="delivery"?fee:0))+"</span>"; f.appendChild(st);
  var go=ce("button","btn btn-primary",t("checkoutGo"));
  var block = (mode==="delivery" && sub<d.minOrder) || sub<=0;
  if(block){ go.style.opacity=.5; go.disabled=true; }
  go.onclick=openCheckout; f.appendChild(go);
}

/* ---- פתיחה/סגירה של מגירה ומודאל ---- */
function openDrawer(){ $("#drawer").classList.add("on"); $("#overlay").classList.add("on"); renderCart(); }
function closeDrawer(){ $("#drawer").classList.remove("on"); $("#overlay").classList.remove("on"); }
function openModal(){ $("#modal").classList.add("on"); }
function closeModal(){ $("#modal").classList.remove("on"); }

/* ---- צ'ק-אאוט ---- */
function openCheckout(){
  track("InitiateCheckout",{value:subtotal()});
  var d=S.delivery, sheet=$("#sheet");
  var dayOpts = Object.keys(mode==="delivery"?d.slotsDelivery:d.slotsPickup);
  var html="";
  html+='<h3>'+t("coTitle")+'</h3>';
  html+='<p style="color:var(--muted);font-size:13.5px;margin-bottom:6px">'+(mode==="delivery"?t("deliveryWord"):t("pickupWord"))+' · '+fmt(subtotal()+ (mode==="delivery"?deliveryFee(null):0))+'</p>';
  html+='<div class="field"><label>'+t("coName")+'</label><input id="coName" placeholder="'+t("coNamePh")+'"></div>';
  html+='<div class="field"><label>'+t("coPhone")+'</label><input id="coPhone" type="tel" inputmode="tel" placeholder="'+t("coPhonePh")+'"></div>';
  if(mode==="delivery"){
    html+='<div class="field"><label>'+t("coZone")+'</label><div class="chips" id="coZones"></div>'+
      '<div class="hint">'+d.farNote+'</div></div>';
    html+='<div class="field"><label>'+t("coAddr")+'</label><input id="coAddr" placeholder="'+t("coAddrPh")+'"></div>';
  }
  html+='<div class="field"><label>'+t("coDay")+'</label><div class="chips" id="coDays"></div></div>';
  html+='<div class="field"><label>'+t("coTime")+'</label><div class="chips" id="coSlots"></div></div>';
  html+='<div class="field"><label>'+t("coNotes")+'</label><textarea id="coNotes" rows="2" placeholder="'+t("coNotesPh")+'"></textarea></div>';
  html+='<div class="pay-note">'+t("payNote")+'</div>';
  html+='<button class="btn btn-primary" id="coSend" style="width:100%">'+t("coSend")+'</button>';
  html+='<button class="btn btn-sm" id="coMail" style="width:100%;margin-top:8px;background:var(--cream-2);color:var(--indigo)">'+t("coMail")+'</button>';
  html+='<button class="btn btn-sm" id="coBack" style="width:100%;margin-top:6px;color:var(--muted)">'+t("coBack")+'</button>';
  sheet.innerHTML=html; openModal();

  var sel={zone:null,day:dayOpts[0]||null,slot:null};
  if(mode==="delivery"){
    var zb=$("#coZones"); d.zonesNear.concat(d.zonesFar).forEach(function(z){
      var b=ce("button",null,z); b.onclick=function(){ sel.zone=z; zb.querySelectorAll("button").forEach(function(x){x.classList.remove("on");}); b.classList.add("on"); };
      zb.appendChild(b);
    });
  }
  var slotsMap = mode==="delivery"?d.slotsDelivery:d.slotsPickup;
  var daysEl=$("#coDays");
  dayOpts.forEach(function(day,i){
    var b=ce("button",null,day); if(i===0)b.classList.add("on");
    b.onclick=function(){ sel.day=day; sel.slot=null; daysEl.querySelectorAll("button").forEach(function(x){x.classList.remove("on");}); b.classList.add("on"); renderSlots(); };
    daysEl.appendChild(b);
  });
  function renderSlots(){
    var se=$("#coSlots"); se.innerHTML="";
    (slotsMap[sel.day]||[]).forEach(function(tm){
      var b=ce("button",null,tm); b.onclick=function(){ sel.slot=tm; se.querySelectorAll("button").forEach(function(x){x.classList.remove("on");}); b.classList.add("on"); };
      se.appendChild(b);
    });
  }
  renderSlots();
  $("#coBack").onclick=closeModal;
  $("#coSend").onclick=function(){ submitOrder(sel,"wa"); };
  $("#coMail").onclick=function(){ submitOrder(sel,"mail"); };
}
function orderText(sel){
  var d=S.delivery, lines=[];
  lines.push(t("ordNew"));
  lines.push((mode==="delivery")?t("ordDelivery"):t("ordPickup"));
  var name=($("#coName")||{}).value||"", phone=($("#coPhone")||{}).value||"";
  lines.push(t("ordName")+name);
  lines.push(t("ordPhone")+phone);
  if(mode==="delivery"){ lines.push(t("ordZone")+(sel.zone||"—")); lines.push(t("ordAddr")+((($("#coAddr")||{}).value)||"—")); }
  lines.push(t("ordDay")+(sel.day||"—")+t("ordTime")+(sel.slot||"—"));
  lines.push("");
  lines.push(t("ordItems"));
  cart.forEach(function(x){ lines.push("• "+x.qty+" × "+x.name+(x.unit?" ("+x.unit+")":"")+" — "+fmt(x.price*x.qty)); });
  lines.push("");
  var sub=subtotal(), fee=(mode==="delivery")?deliveryFee(sel.zone):0;
  lines.push(t("ordSub")+fmt(sub));
  if(mode==="delivery") lines.push(t("ordShip")+fmt(fee)+(sel.zone&&d.zonesFar.indexOf(sel.zone)>=0?t("ordFarConfirm"):""));
  lines.push(fill(t("ordTotal"),{t:fmt(sub+fee)}));
  var notes=($("#coNotes")||{}).value||""; if(notes) { lines.push(""); lines.push(t("ordNotes")+notes); }
  var src=new URLSearchParams(location.search).get("utm_source"); if(src) lines.push(fill(t("ordSource"),{s:src}));
  return lines.join("\n");
}
function validate(sel){
  var name=($("#coName")||{}).value||"", phone=($("#coPhone")||{}).value||"";
  if(!name.trim()||phone.replace(/\D/g,"").length<9){ alert(t("valNamePhone")); return false; }
  if(!sel.day||!sel.slot){ alert(t("valDayTime")); return false; }
  if(mode==="delivery"&&!sel.zone){ alert(t("valZone")); return false; }
  if(mode==="delivery"&&!(($("#coAddr")||{}).value||"").trim()){ alert(t("valAddr")); return false; }
  return true;
}
function submitOrder(sel,how){
  if(!validate(sel)) return;
  var fee=(mode==="delivery")?deliveryFee(sel.zone):0;
  track("Purchase",{value:subtotal()+fee,currency:"ILS",num_items:cartCount()});
  var txt=orderText(sel);
  if(how==="mail"){
    var subj=fill(t("mailSubject"),{name:(($("#coName")||{}).value||"")});
    location.href="mailto:"+S.business.email+"?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(txt);
  } else {
    window.open(waLink(txt),"_blank");
  }
}

/* ---- חשיפה בגלילה ---- */
function observeReveal(){
  if(!("IntersectionObserver" in window)){ document.querySelectorAll(".reveal").forEach(function(e){e.classList.add("in");}); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }); },{threshold:.08});
  document.querySelectorAll(".reveal").forEach(function(e){io.observe(e);});
}

/* ---- אירועים ---- */
function renderAll(){ document.querySelectorAll(".card").forEach(function(c){c.remove();}); renderMenu(); renderCart(); }
function bind(){
  $("#cartBtn").onclick=openDrawer;
  $("#drawerClose").onclick=closeDrawer;
  $("#overlay").onclick=function(){ closeDrawer(); };
  $("#mPickup").onclick=function(){setMode("pickup");};
  $("#mDelivery").onclick=function(){setMode("delivery");};
  var ob=$("#obBtn"); if(ob) ob.onclick=openDrawer;
  var bc=$("#bundleCta"); if(bc) bc.onclick=addBundle;

  /* החלפת עיצוב */
  var tt=$("#themeToggle"); if(tt) tt.onclick=toggleDesign;

  /* בוט (קוד מורשת — הבוט החי הוא ההטמעה החיצונית) */
  var bf=$("#botFab"); if(bf) bf.onclick=botToggle;
  var bcl=$("#botClose"); if(bcl) bcl.onclick=botClose;
  var bpk=$("#botPeek"); if(bpk) bpk.onclick=botOpen;
  var bform=$("#botForm"); if(bform) bform.onsubmit=function(e){ e.preventDefault(); botUser(($("#botText")||{}).value); };

  /* כפתורים צפים */
  var fo=$("#fabOrder"); if(fo) fo.onclick=function(){ if(cartCount()>0) openDrawer(); else goTo("#menu"); };

  /* חלון מוצר */
  var pm=$("#pmodal"); if(pm){ pm.onclick=function(e){ if(e.target===pm) closeProduct(); }; }
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"){ if($("#pmodal")&&$("#pmodal").classList.contains("on")) closeProduct(); if($("#bot")&&$("#bot").getAttribute("data-open")==="true") botClose(); }
  });

  /* הצצת הבוט נעלמת בגלילה */
  var peekHidden=false;
  window.addEventListener("scroll",function(){ if(!peekHidden){ peekHidden=true; var p=$("#botPeek"); if(p&&$("#bot")&&$("#bot").getAttribute("data-open")!=="true") setTimeout(function(){ p.classList.add("fade"); },4000); } },{passive:true});

  var lb=$("#lightbox");
  if(lb){
    $("#lbClose").onclick=closeLightbox;
    $("#lbPrev").onclick=function(){ lbStep(-1); };
    $("#lbNext").onclick=function(){ lbStep(1); };
    lb.onclick=function(e){ if(e.target===lb) closeLightbox(); };
    document.addEventListener("keydown",function(e){
      if(!lb.classList.contains("on")) return;
      if(e.key==="Escape") closeLightbox();
      else if(e.key==="ArrowLeft") lbStep(1);
      else if(e.key==="ArrowRight") lbStep(-1);
    });
  }
}

/* ===== גלילה חלקה עם קיזוז לכותרות הדביקות ===== */
function stickyOffset(){
  var n=$(".nav"), q=$(".quicknav");
  var h=(n?n.offsetHeight:0)+(q&&q.offsetParent!==null?q.offsetHeight:0);
  return h+10;
}
function goTo(sel){
  var ta=(sel&&sel.charAt(0)==="#")?document.getElementById(sel.slice(1)):$(sel);
  if(!ta){ return; }
  var y=ta.getBoundingClientRect().top+window.pageYOffset-stickyOffset();
  window.scrollTo({top:Math.max(0,y),behavior:"smooth"});
}

/* ===== באנר מבצעים מתחלף ===== */
var promoTimer=null, promoIdx=0;
function promoGo(go){
  if(go==="shabbat"){ setOcc("shabbat"); goTo("#menu"); }
  else if(go==="club"){ goTo("#clubWrap"); }
  else if(go==="events"){ location.href="events/"; }
  else { goTo("#menu"); }
}
function renderPromos(){
  var w=$("#promoWrap"); var list=(S.promos||[]);
  if(!w) return;
  if(promoTimer){ clearInterval(promoTimer); promoTimer=null; }
  if(!list.length){ w.innerHTML=""; return; }
  promoIdx=0;
  var h='<div class="promo-track">';
  list.forEach(function(p,i){
    h+='<div class="promo-slide'+(i===0?' on':'')+'" data-i="'+i+'"'+(p.img?' style="background-image:url('+p.img+')"':'')+'>'+
         '<div class="promo-scrim"></div>'+
         '<div class="promo-in">'+
           '<div class="promo-eyebrow">'+t("promoEyebrow")+'</div>'+
           '<h3 class="promo-title">'+p.title+'</h3>'+
           (p.sub?'<div class="promo-sub">'+p.sub+'</div>':'')+
           '<button class="btn btn-gold promo-cta" data-go="'+(p.go||'menu')+'">'+(p.cta||t("promoCta"))+'</button>'+
         '</div>'+
       '</div>';
  });
  h+='</div>';
  if(list.length>1){
    h+='<div class="promo-dots">';
    list.forEach(function(p,i){ h+='<button class="promo-dot'+(i===0?' on':'')+'" data-i="'+i+'" aria-label="'+(cur==="en"?("Deal "+(i+1)):("מבצע "+(i+1)))+'"></button>'; });
    h+='</div>';
  }
  w.innerHTML=h;
  w.querySelectorAll(".promo-cta").forEach(function(b){ b.onclick=function(){ promoGo(b.dataset.go); }; });
  function show(i){
    promoIdx=(i+list.length)%list.length;
    w.querySelectorAll(".promo-slide").forEach(function(s){ s.classList.toggle("on",(+s.dataset.i)===promoIdx); });
    w.querySelectorAll(".promo-dot").forEach(function(d){ d.classList.toggle("on",(+d.dataset.i)===promoIdx); });
  }
  function restart(){ if(promoTimer){ clearInterval(promoTimer); } if(list.length>1){ promoTimer=setInterval(function(){ show(promoIdx+1); },5000); } }
  w.querySelectorAll(".promo-dot").forEach(function(d){ d.onclick=function(){ show(+d.dataset.i); restart(); }; });
  restart();
  w.onmouseenter=function(){ if(promoTimer){ clearInterval(promoTimer); promoTimer=null; } };
  w.onmouseleave=restart;
}

/* ===== סרגל ניווט מהיר ===== */
function renderQuicknav(){
  var w=$("#quicknav"); if(!w) return;
  var links=(U().quicknav||[]);
  w.innerHTML="";
  links.forEach(function(l){
    var label=l[0], target=l[1];
    var b=ce("button","qn-chip",label);
    b.onclick=function(){ if(target && target.charAt(0)==="#"){ goTo(target); } else { location.href=target; } };
    w.appendChild(b);
  });
}

/* ===== כפתורי פתיחה (הזמנה / מועדון / ניווט) ===== */
function renderHeroCtas(){
  var w=$("#heroCtas"); if(!w) return;
  w.innerHTML=
    '<button class="btn btn-gold hero-order" id="heroOrder">'+t("heroOrder")+'</button>'+
    '<div class="hero-sub-cta">'+
      '<button class="btn btn-ghost btn-sm" id="heroClub">'+t("heroClub")+'</button>'+
      '<button class="btn btn-ghost btn-sm" id="heroNav">'+t("heroNav")+'</button>'+
      '<button class="btn btn-ghost btn-sm" id="heroAbout">'+t("heroAbout")+'</button>'+
    '</div>';
  $("#heroOrder").onclick=function(){ goTo("#menu"); };
  $("#heroClub").onclick=function(){ goTo("#clubWrap"); };
  $("#heroNav").onclick=function(){ goTo("#mapWrap"); };
  $("#heroAbout").onclick=function(){ goTo("#aboutWrap"); };
}

/* ===== חלון פירוט מוצר ===== */
function openProduct(id){
  var it=findItem(id); if(!it) return;
  track("ViewContent",{content_name:it.name,value:it.price});
  var sheet=$("#pmSheet"); var _iu=itemImg(it);
  var media = _iu
    ? '<div class="pm-img"><img src="'+_iu+'" alt="'+it.name+'"></div>'
    : '<div class="pm-img pm-ph"><span class="ph-mark">'+t("phMark")+'</span><span class="ph-name">'+it.name+'</span></div>';
  var badges='';
  if(it.pop) badges+='<span class="pm-badge pm-pop">'+t("recommended")+'</span>';
  if(it.tag) badges+='<span class="pm-badge pm-tag">'+it.tag+'</span>';
  var h=
    '<button class="pm-close" id="pmClose" aria-label="'+((S.a11y&&S.a11y.menu&&S.a11y.menu.close)||"×")+'">×</button>'+
    media+
    '<div class="pm-body">'+
      (badges?'<div class="pm-badges">'+badges+'</div>':'')+
      '<h3>'+it.name+'</h3>'+
      (it.unit?'<div class="pm-unit">'+it.unit+'</div>':'')+
      (it.desc?'<p class="pm-desc">'+it.desc+'</p>':'<p class="pm-desc">'+t("pmDefaultDesc")+'</p>')+
      '<div class="pm-kosher">'+t("pmKosher")+'</div>'+
      '<div class="pm-foot">'+
        '<span class="pm-price">'+fmt(it.price)+'</span>'+
        '<div class="pm-act" id="pmAct"></div>'+
      '</div>'+
    '</div>';
  sheet.innerHTML=h;
  renderPmAct(it);
  $("#pmClose").onclick=closeProduct;
  var pm=$("#pmodal"); pm.classList.add("on"); pm.setAttribute("aria-hidden","false");
}
function renderPmAct(it){
  var box=$("#pmAct"); if(!box) return; box.innerHTML="";
  if(it.sold){ box.appendChild(ce("span","pm-sold",t("soldStock"))); return; }
  var q=cartQty(it.id);
  if(q<=0){
    var add=ce("button","btn btn-primary pm-add",t("pmAdd"));
    add.onclick=function(){ addItem(it.id,1); renderPmAct(it); };
    box.appendChild(add); return;
  }
  var w=ce("div","qty pm-qty");
  var minus=ce("button",null,"–"); minus.onclick=function(){ setQty(it.id,cartQty(it.id)-1); renderPmAct(it); };
  var plus=ce("button",null,"+"); plus.onclick=function(){ setQty(it.id,cartQty(it.id)+1); renderPmAct(it); };
  w.appendChild(minus); w.appendChild(ce("span","n",q)); w.appendChild(plus);
  box.appendChild(w);
  var goCart=ce("button","btn btn-gold btn-sm pm-tocart",t("pmToCart")); goCart.onclick=function(){ closeProduct(); openDrawer(); };
  box.appendChild(goCart);
}
function closeProduct(){ var pm=$("#pmodal"); if(!pm)return; pm.classList.remove("on"); pm.setAttribute("aria-hidden","true"); }

/* ===== בוט שם טוב (קוד מורשת — לא פעיל כשאין #bot) ===== */
var BOT_OPENED=false;
function botAdd(who,html){
  var m=$("#botMsgs"); if(!m) return;
  var b=ce("div","bmsg bmsg-"+who, html);
  m.appendChild(b); m.scrollTop=m.scrollHeight;
}
function botQuickChips(){
  var q=$("#botQuick"); if(!q) return;
  var opts=U().botChips||[];
  q.innerHTML="";
  opts.forEach(function(tx){ var b=ce("button","bq",tx); b.onclick=function(){ botUser(tx); }; q.appendChild(b); });
}
function botOpen(){
  var bot=$("#bot"); if(!bot) return;
  bot.setAttribute("data-open","true");
  var peek=$("#botPeek"); if(peek) peek.style.display="none";
  if(!BOT_OPENED){
    BOT_OPENED=true;
    botAdd("bot",t("botGreet"));
    botQuickChips();
  }
}
function botClose(){ var bot=$("#bot"); if(bot) bot.setAttribute("data-open","false"); }
function botToggle(){ var bot=$("#bot"); if(!bot)return; (bot.getAttribute("data-open")==="true")?botClose():botOpen(); }
function botUser(text){
  text=(text||"").trim(); if(!text) return;
  botAdd("user",text);
  var tx=$("#botText"); if(tx) tx.value="";
  setTimeout(function(){ botAdd("bot",botAnswer(text)); },260);
}
function botAnswer(q){
  var s=q.toLowerCase(), b=S.business, d=S.delivery;
  var wa='<a href="'+waLink(t("botWaText"))+'" target="_blank" rel="noopener">'+t("waWord")+' '+b.whatsappDisplay+'</a>';
  function has(){ for(var i=0;i<arguments.length;i++){ if(s.indexOf(arguments[i])>=0) return true; } return false; }
  var hit=botFindDish(q);
  if(hit){ return fill(t("botDish"),{name:hit.name,price:fmt(hit.price)+(hit.unit?" · "+hit.unit:"")}); }
  if(has("מתי","שעות","ימים","פתוח","להזמין","when","time","hours","open"))
    return fill(t("botWhen"),{last:d.fridayLastDelivery,phone:b.phone});
  if(has("משלוח","אזור","עד הבית","delivery","area","ship"))
    return fill(t("botDelivery"),{near:d.zonesNear.join(", "),far:d.zonesFar.join(", "),feeNear:fmt(d.feeNear),feeFar:fmt(d.feeFar),min:fmt(d.minOrder)});
  if(has("כשר","בד","כשרות","מהדרין","חלק","kosher","kashrut","badatz"))
    return t("botKosher");
  if(has("איפה","כתובת","מיקום","להגיע","ניווט","חנות","waze","וייז","where","address","location","navigate"))
    return fill(t("botWhere"),{addr:b.address,phone:b.phone});
  if(has("מועדון","הטבה","הטבות","להצטרף","קבוצה","club","join","group","benefit"))
    return t("botClub");
  if(has("קייטרינג","אירוע","אירועים","ברית","בר מצווה","בת מצווה","עלייה לתורה","שבת חתן","catering","event","mitzvah"))
    return fill(t("botEvents"),{wa:wa,phone:b.phone});
  if(has("עסקי","עסקית","צהריים","ישיבה במקום","מסעדה","business","lunch","restaurant"))
    return fill(t("botBiz"),{wa:wa});
  if(has("תשלום","לשלם","אשראי","מזומן","סליקה","pay","payment","cash","card"))
    return t("botPay");
  if(has("טבעוני","פרווה","צמחוני","בלי בשר","vegan","parve","vegetarian"))
    return t("botVegan");
  if(has("תודה","יופי","מעולה","סבבה","אחלה","thank","thanks","great"))
    return t("botThanks");
  if(has("שלום","היי","הי ","בוקר טוב","ערב טוב","אהלן","hello","hi ","hey"))
    return t("botHello");
  return fill(t("botFallback"),{wa:wa});
}
function botFindDish(q){
  var words=q.replace(/[?.,!]/g," ").split(/\s+/).filter(function(w){return w.length>=3;});
  if(!words.length) return null;
  var items=allItems(), best=null, bestScore=0;
  items.forEach(function(it){
    var name=it.name||""; var score=0;
    words.forEach(function(w){ if(name.indexOf(w)>=0) score+=w.length; });
    if(score>bestScore){ bestScore=score; best=it; }
  });
  return bestScore>=3?best:null;
}

/* ===== כפתורים צפים ===== */
function renderFab(){
  var o=$("#fabOrder"); if(o){ var cnt=cartCount(); o.classList.toggle("has",cnt>0); o.setAttribute("data-count",cnt); }
}

/* ===== עיצוב: מינימליסטי / כהה עם תמונות ===== */
var LS_DESIGN="shemtov_design_v1";
function currentDesign(){
  var p=new URLSearchParams(location.search).get("style");
  if(p==="dark"||p==="min") return p;
  try{ var v=localStorage.getItem(LS_DESIGN); if(v==="dark"||v==="min") return v; }catch(e){}
  return "min";
}
var FLOW_DARK=["promoWrap","valueSec","aboutWrap","whyWrap","reviewsWrap","servicesWrap","clubWrap","deadline","modeBar","catsBar","mealWrap","bundleWrap","bestWrap","menu","galleryWrap","mapWrap"];
var FLOW_MIN=FLOW_DARK.slice();
function reorderFlow(design){
  var flow=$("#flow"); if(!flow) return;
  var order=(design==="dark")?FLOW_DARK:FLOW_MIN;
  order.forEach(function(id){ var el=document.getElementById(id); if(el) flow.appendChild(el); });
}
function applyDesign(design){
  document.body.classList.toggle("theme-dark",design==="dark");
  var hp=$("#heroPhoto"); if(hp){ hp.style.backgroundImage=(design==="dark"&&S.photos&&S.photos.hero)?("url("+S.photos.hero+")"):""; }
  reorderFlow(design);
  try{ localStorage.setItem(LS_DESIGN,design); }catch(e){}
  var tl=$("#themeToggle .tt-label"); if(tl) tl.textContent=(design==="dark")?t("designToMin"):t("designToDark");
}
function toggleDesign(){
  var cuid=document.body.classList.contains("theme-dark")?"dark":"min";
  applyDesign(cuid==="dark"?"min":"dark");
}

/* ---- אתחול ---- */
function renderSite(){
  renderStatic(); renderQuicknav(); renderHeroCtas(); renderPromos(); renderDeadline(); renderMenu(); renderMeal(); renderBundle(); renderBestsellers(); renderServices(); renderAbout();
  renderWhy(); renderGallery(); renderReviews(); renderClub(); renderMap();
  renderCart(); renderOrderbar(); renderFab(); observeReveal();
  applyDesign(currentDesign());
  staticText();
}
/* טקסטים קבועים בעמוד (לא מהתוכן) — לפי השפה */
function staticText(){
  var en = cur==="en";
  function tx(sel, he, eng){ var e=document.querySelector(sel); if(e) e.textContent = en?eng:he; }
  function al(sel, he, eng){ var e=document.querySelector(sel); if(e) e.setAttribute("aria-label", en?eng:he); }
  tx("#mPickup","איסוף עצמי","Pickup");
  tx("#mDelivery","משלוח","Delivery");
  tx("#drawer header h3","העגלה שלי","My cart");
  al("#drawer","עגלת קניות","Shopping cart");
  al("#drawerClose","סגירה","Close");
  tx("#fabWa .fab-tip","וואטסאפ","WhatsApp"); al("#fabWa","וואטסאפ","WhatsApp");
  tx("#fabOrder .fab-tip","להזמנה","Order"); al("#fabOrder","להזמנה","Order");
  tx("#obBtn span:nth-child(2)","לצפייה בעגלה ולהזמנה","View cart & order");
  al("#cartBtn","פתיחת העגלה","Open cart");
  document.querySelectorAll("img.logo,img.hero-logo").forEach(function(i){ i.alt = en?"Shem Tov Deli":"מעדניית שם טוב"; });
  document.querySelectorAll("img.hero-badatz,img.badatz").forEach(function(i){ i.alt = en?"Badatz Yoreh De'ah · Rabbi Shlomo Machfoud":"בד״ץ יורה דעה · הרב שלמה מחפוד"; });
  al("#lbClose","סגירה","Close"); al("#lbPrev","הקודם","Previous"); al("#lbNext","הבא","Next");
}
renderSite(); setMode(mode); bind();

/* ---- החלפת שפה (מהמנוע i18n-a11y) ---- */
if(window.I18N && I18N.onChange){
  I18N.onChange(function(){
    cur = I18N.lang;
    S = loadSite(); applyOverride();
    closeProduct(); closeModal(); closeDrawer(); closeLightbox();
    renderSite(); setMode(mode);
    document.querySelectorAll(".reveal").forEach(function(e){ e.classList.add("in"); });
  });
}

/* ---- API לשכבת הענן (cloud.js) ---- */
function applyCloud(o){
  S = loadSite();          // תוכן מקורי בשפה הפעילה
  applyOverride();         // שכבת גיבוי במכשיר (localStorage)
  mergeOverride(o);        // שכבת הענן (db)
  API.S = S;
  renderSite(); setMode(mode);
}
var API = { S:S, OVR:OVR, LS_OVR:LS_OVR, allItems:allItems, findItem:findItem,
            fmt:fmt, imgSrc:imgSrc, applyCloud:applyCloud, reload:function(){location.reload();} };
window.__SHEMTOV = API;

/* טעינת שכבת הענן (עובדת רק באתר המפורסם, לא בתצוגה מקומית) */
(function(){ var s=document.createElement("script"); s.src="cloud.js"; document.body.appendChild(s); })();

/* גיבוי: ניהול מקומי בכתובת ?admin כשאין חיבור לענן */
if(/[?&]admin/.test(location.search) && !(window.claude&&window.claude.use)){
  var as=document.createElement("script"); as.src="admin.js"; document.body.appendChild(as);
  var al=document.createElement("link"); al.rel="stylesheet"; al.href="admin.css"; document.head.appendChild(al);
}
})();
