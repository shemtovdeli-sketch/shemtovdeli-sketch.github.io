/* אזור ניהול — נטען רק בכתובת שמסתיימת ב-?admin */
(function(){
var X=window.__SHEMTOV; if(!X) return;
var S=X.S, OVR=X.OVR, fmt=X.fmt;
var panel=document.createElement("div"); panel.id="adminPanel";
function val(id){var e=document.getElementById(id);return e?e.value:"";}
function num(id){var v=parseFloat(val(id));return isNaN(v)?null:v;}

var h='<div class="ap"><h2>אזור ניהול · שם טוב</h2>'+
 '<div class="sub">כאן משנים מחירים, שמות ופרטים — בלי לגעת בקוד. בסוף לוחצים "שמירה". '+
 'לשינוי קבוע (שרואים כולם) — ראו את קובץ ההסבר. "ייצוא" מוריד קובץ גיבוי.</div>';

h+='<h3>פרטי העסק</h3>';
h+='<label>וואטסאפ להזמנות (עם 972)</label><input id="a_wa" value="'+S.business.whatsapp+'">';
h+='<label>וואטסאפ לתצוגה</label><input id="a_wad" value="'+S.business.whatsappDisplay+'">';
h+='<label>טלפון</label><input id="a_ph" value="'+S.business.phone+'">';
h+='<label>כתובת</label><input id="a_addr" value="'+S.business.address+'">';
h+='<label>מייל</label><input id="a_mail" value="'+S.business.email+'">';
h+='<label>הטבת מועדון</label><input id="a_club" value="'+(S.value.clubBenefit||"")+'">';

h+='<h3>משלוח</h3><div class="r2">';
h+='<div><label>מינימום הזמנה</label><input id="a_min" type="number" value="'+S.delivery.minOrder+'"></div>';
h+='<div><label>משלוח קרוב</label><input id="a_fn" type="number" value="'+S.delivery.feeNear+'"></div>';
h+='<div><label>משלוח רחוק</label><input id="a_ff" type="number" value="'+S.delivery.feeFar+'"></div></div>';

h+='<h3>קודי מעקב לפרסום</h3>';
h+='<label>Meta Pixel ID</label><input id="a_meta" value="'+(S.tracking.metaPixelId||"")+'">';
h+='<label>TikTok Pixel ID</label><input id="a_tt" value="'+(S.tracking.tiktokPixelId||"")+'">';

h+='<h3>מחירים ומנות</h3>';
S.menu.forEach(function(sec){
  h+='<div class="catt">'+sec.title+'</div>';
  sec.items.forEach(function(it){
    h+='<div class="mi"><input id="n_'+it.id+'" value="'+it.name.replace(/"/g,"&quot;")+'">'+
       '<input id="p_'+it.id+'" type="number" step="0.1" value="'+it.price+'">'+
       '<label class="sold"><input id="s_'+it.id+'" type="checkbox" '+(it.sold?"checked":"")+'>אזל</label></div>';
  });
});

h+='<div class="bar"><button class="save">שמירה</button><button class="exp">ייצוא גיבוי</button><button class="cls">סגירה</button></div></div>';
panel.innerHTML=h; document.body.appendChild(panel);

panel.querySelector(".cls").onclick=function(){ history.replaceState(null,"",location.pathname); panel.remove(); };
panel.querySelector(".save").onclick=function(){
  var o={business:{},delivery:{},value:{},tracking:{},items:{}};
  o.business.whatsapp=val("a_wa"); o.business.whatsappDisplay=val("a_wad"); o.business.phone=val("a_ph");
  o.business.address=val("a_addr"); o.business.email=val("a_mail"); o.value.clubBenefit=val("a_club");
  o.delivery.minOrder=num("a_min"); o.delivery.feeNear=num("a_fn"); o.delivery.feeFar=num("a_ff");
  o.tracking.metaPixelId=val("a_meta"); o.tracking.tiktokPixelId=val("a_tt");
  X.allItems().forEach(function(it){
    o.items[it.id]={name:val("n_"+it.id),price:num("p_"+it.id),sold:document.getElementById("s_"+it.id).checked};
  });
  localStorage.setItem(X.LS_OVR, JSON.stringify(o));
  alert("נשמר! האתר יתרענן עם העדכונים."); location.reload();
};
panel.querySelector(".exp").onclick=function(){
  var data=localStorage.getItem(X.LS_OVR)||"{}";
  var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));
  a.download="shemtov-backup.json"; a.click();
};
})();
