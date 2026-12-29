/* ============================================================
   מעדניית שם טוב — שכבת ענן + ממשק ניהול
   - צפייה חיה: כל צופה מחובר רואה עדכוני מלאי/מחירים/תמונות אחרונים.
   - ניהול: בעלים ועורכים בלבד רואים כפתור "ניהול" ויכולים לעדכן.
   נשען על יכולות הפלטפורמה (db, user, assets). עובד רק באתר המפורסם.
   ============================================================ */
(function(){
"use strict";
var API = window.__SHEMTOV;
if(!API || !(window.claude && typeof window.claude.use === "function")) return;

var db=null, user=null, assets=null, canEdit=false;
var LIVE = { settings:null, items:{} };
var pendingImg = {};   // id -> url שהועלה בממשק, עד לשמירה
var ITEM_IDS = [];

/* ---------- עזרים ---------- */
function el(id){ return document.getElementById(id); }
function v(id){ var e=el(id); return e ? e.value.trim() : ""; }
function num(id){ var x=parseFloat(v(id)); return isNaN(x) ? null : x; }
function chk(id){ var e=el(id); return !!(e && e.checked); }
function pristineItem(id){
  var r=null; window.SITE.menu.forEach(function(s){ s.items.forEach(function(it){ if(it.id===id) r=it; }); });
  return r;
}

/* ---------- החלת הנתונים החיים על האתר ---------- */
function pushLive(){
  var s = LIVE.settings || {};
  API.applyCloud({
    business: s.business, delivery: s.delivery, value: s.value, tracking: s.tracking,
    items: LIVE.items
  });
}

/* ---------- צפייה חיה (לכל צופה מחובר) ---------- */
function initLive(){
  Promise.resolve(window.claude.use("db")).then(function(d){
    db = d; if(!db) return;
    try{
      db.doc("settings/main").onSnapshot(function(snap){
        LIVE.settings = (snap && snap.exists) ? snap.data() : null; pushLive();
      }, function(){});
      db.collection("items").onSnapshot(function(qs){
        var m={}; if(qs && qs.docs) qs.docs.forEach(function(dd){ m[dd.id]=dd.data(); });
        LIVE.items = m; pushLive();
      }, function(){});
    }catch(e){}
  }).catch(function(){});
}

/* ---------- ניהול (בעלים/עורכים בלבד) ---------- */
function initAdmin(){
  Promise.resolve(window.claude.use("user")).then(function(u){
    user = u; if(!user || !user.canEdit) return;
    Promise.resolve(user.canEdit()).then(function(ok){
      canEdit = (ok === true); if(!canEdit) return;
      Promise.resolve(window.claude.use("assets")).then(function(a){ assets=a; }).catch(function(){});
      injectStyle(); addFab();
    }).catch(function(){});
  }).catch(function(){});
}

function addFab(){
  if(el("adminFab")) return;
  var b=document.createElement("button");
  b.id="adminFab"; b.type="button"; b.textContent="⚙ ניהול";
  b.onclick=openAdmin;
  document.body.appendChild(b);
}

/* ---------- מסך הניהול ---------- */
function openAdmin(){
  if(el("adminWrap")){ el("adminWrap").style.display="flex"; return; }
  var S = API.S, b=S.business, d=S.delivery;
  var wrap=document.createElement("div"); wrap.id="adminWrap";
  var panel=document.createElement("div"); panel.className="ap"; wrap.appendChild(panel);

  panel.appendChild(h("div","ap-top",
    '<h2>אזור ניהול · שם טוב</h2>'+
    '<p>כאן מעדכנים מלאי, מחירים, תמונות ופרטים. השינויים נשמרים בענן ומופיעים לכולם מיד.</p>'));

  /* פרטי העסק ומשלוח */
  var biz=h("div","ap-sec","<h3>פרטי העסק ומשלוח</h3>");
  biz.appendChild(field("וואטסאפ להזמנות (עם 972)","a_wa",b.whatsapp));
  biz.appendChild(field("וואטסאפ לתצוגה","a_wad",b.whatsappDisplay));
  biz.appendChild(field("טלפון","a_ph",b.phone));
  biz.appendChild(field("כתובת","a_addr",b.address));
  biz.appendChild(field("מייל","a_mail",b.email));
  var r3=h("div","ap-r3");
  r3.appendChild(field("מינימום הזמנה ₪","a_min",d.minOrder,"number"));
  r3.appendChild(field("משלוח קרוב ₪","a_fn",d.feeNear,"number"));
  r3.appendChild(field("משלוח רחוק ₪","a_ff",d.feeFar,"number"));
  biz.appendChild(r3);
  biz.appendChild(field("הטבת מועדון","a_club",(S.value&&S.value.clubBenefit)||""));
  var r2=h("div","ap-r2");
  r2.appendChild(field("Meta Pixel ID","a_meta",(S.tracking&&S.tracking.metaPixelId)||""));
  r2.appendChild(field("TikTok Pixel ID","a_tt",(S.tracking&&S.tracking.tiktokPixelId)||""));
  biz.appendChild(r2);
  panel.appendChild(biz);

  /* מלאי · מחירים · תמונות */
  var inv=h("div","ap-sec","<h3>מלאי · מחירים · תמונות</h3>"+
    '<p class="ap-hint">סמנו "אזל" כדי להסתיר מנה מההזמנות · שנו מחיר או שם · העלו תמונה חדשה למנה.</p>');
  ITEM_IDS=[];
  S.menu.forEach(function(sec){
    inv.appendChild(h("div","ap-cat",esc(sec.title)));
    sec.items.forEach(function(it){ inv.appendChild(itemRow(it)); ITEM_IDS.push(it.id); });
  });
  panel.appendChild(inv);

  /* סרגל פעולות */
  var bar=document.createElement("div"); bar.className="ap-bar";
  var save=document.createElement("button"); save.className="ap-save"; save.textContent="שמירה ופרסום";
  save.onclick=function(){ doSave(save); };
  var st=document.createElement("span"); st.id="ap_status"; st.className="ap-status";
  var cls=document.createElement("button"); cls.className="ap-close"; cls.textContent="סגירה";
  cls.onclick=function(){ wrap.style.display="none"; };
  bar.appendChild(save); bar.appendChild(st); bar.appendChild(cls);
  panel.appendChild(bar);

  document.body.appendChild(wrap);
}

function itemRow(it){
  var row=document.createElement("div"); row.className="ap-item"+(it.sold?" sold":"");
  /* תמונה */
  var cur = (LIVE.items[it.id] && LIVE.items[it.id].imgUrl) || (it.imgUrl || (it.img ? API.imgSrc(it.img) : ""));
  var th=document.createElement("label"); th.className="ap-th"+(cur?" has":"");
  if(cur) th.style.backgroundImage="url("+cur+")";
  var cam=document.createElement("span"); cam.className="ap-cam"; cam.textContent="📷"; th.appendChild(cam);
  var file=document.createElement("input"); file.type="file"; file.accept="image/*"; file.style.display="none";
  file.onchange=function(){ onPhoto(it.id,file,th); };
  th.appendChild(file);
  row.appendChild(th);
  /* שם + מחיר */
  var mid=document.createElement("div"); mid.className="ap-mid";
  var nin=inp("n_"+it.id,it.name,"text"); nin.className="ap-name"; mid.appendChild(nin);
  var pwrap=document.createElement("div"); pwrap.className="ap-pw";
  var pin=inp("p_"+it.id,it.price,"number"); pin.step="0.1"; pin.className="ap-price"; pwrap.appendChild(pin);
  pwrap.appendChild(h("span","ap-cur","₪"));
  mid.appendChild(pwrap);
  row.appendChild(mid);
  /* אזל */
  var sold=document.createElement("label"); sold.className="ap-sold";
  var s=document.createElement("input"); s.type="checkbox"; s.id="s_"+it.id; s.checked=!!it.sold;
  sold.appendChild(s); sold.appendChild(document.createTextNode("אזל"));
  row.appendChild(sold);
  return row;
}

function onPhoto(id,file,th){
  var f=file.files && file.files[0]; if(!f) return;
  if(!assets){ status("העלאת תמונות אינה זמינה כרגע"); return; }
  status("מעלה תמונה…");
  Promise.resolve(assets.upload(f)).then(function(res){
    pendingImg[id]=res.url;
    th.style.backgroundImage="url("+res.url+")"; th.classList.add("has");
    status("התמונה הועלתה — לחצו שמירה כדי לפרסם");
  }).catch(function(e){ status("שגיאה בהעלאה: "+(e&&e.message||e)); });
}

function doSave(btn){
  btn.disabled=true; status("שומר…");
  var run = Promise.resolve(db || window.claude.use("db")).then(function(d){
    db=d; if(!db) throw new Error("אין חיבור לענן");
    /* הגדרות */
    var settings={
      business:{ whatsapp:v("a_wa"), whatsappDisplay:v("a_wad"), phone:v("a_ph"), address:v("a_addr"), email:v("a_mail") },
      delivery:{ minOrder:num("a_min"), feeNear:num("a_fn"), feeFar:num("a_ff") },
      value:{ clubBenefit:v("a_club") },
      tracking:{ metaPixelId:v("a_meta"), tiktokPixelId:v("a_tt") }
    };
    var chain = db.doc("settings/main").set(settings);
    /* מנות — בזו אחר זו, רק מה שהשתנה */
    ITEM_IDS.forEach(function(id){
      chain = chain.then(function(){
        var p=pristineItem(id); if(!p) return;
        var name=v("n_"+id), price=num("p_"+id), sold=chk("s_"+id);
        var img = pendingImg[id] || (LIVE.items[id] && LIVE.items[id].imgUrl) || "";
        var row={};
        if(name && name!==p.name) row.name=name;
        if(price!=null && price!==p.price) row.price=price;
        if(sold) row.sold=true;
        if(img) row.imgUrl=img;
        if(Object.keys(row).length){ return db.doc("items/"+id).set(row); }
        if(LIVE.items[id]){ return db.doc("items/"+id).delete(); }  // חזרה לברירת מחדל
      });
    });
    return chain;
  });
  run.then(function(){
    pendingImg={}; status("✓ נשמר! העדכונים חיים עכשיו באתר.");
    btn.disabled=false;
  }).catch(function(e){
    status("שגיאה בשמירה: "+(e&&e.message||e)); btn.disabled=false;
  });
}

function status(t){ var e=el("ap_status"); if(e) e.textContent=t; }

/* ---------- בוני DOM ---------- */
function h(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }
function inp(id,val,type){ var e=document.createElement("input"); e.id=id; e.type=type||"text"; e.value=(val==null?"":val); return e; }
function field(label,id,val,type){
  var w=document.createElement("div"); w.className="ap-f";
  var l=document.createElement("label"); l.textContent=label; l.setAttribute("for",id);
  w.appendChild(l); w.appendChild(inp(id,val,type)); return w;
}
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];}); }

/* ---------- עיצוב הניהול ---------- */
function injectStyle(){
  if(el("adminStyle")) return;
  var css=''+
  '#adminFab{position:fixed;inset-block-end:18px;inset-inline-start:18px;z-index:1200;'+
  'background:var(--indigo,#2C2E6E);color:#fff;border:none;border-radius:999px;padding:12px 18px;'+
  'font:700 15px/1 var(--font-body,sans-serif);box-shadow:0 10px 26px -10px rgba(0,0,0,.5);cursor:pointer}'+
  '#adminFab:hover{background:#3a3890}'+
  '#adminWrap{position:fixed;inset:0;z-index:1300;background:rgba(20,22,40,.55);display:flex;'+
  'align-items:flex-start;justify-content:center;overflow-y:auto;padding:18px}'+
  '#adminWrap .ap{background:#F8F4E9;color:#20223F;width:min(680px,100%);border-radius:20px;'+
  'overflow:hidden;box-shadow:0 30px 70px -20px rgba(0,0,0,.6);margin:10px 0 90px}'+
  '.ap-top{background:var(--indigo,#2C2E6E);color:#fff;padding:18px 20px}'+
  '.ap-top h2{font:800 22px/1.1 var(--font-head,serif);margin:0 0 4px}'+
  '.ap-top p{font-size:14px;color:#e7e6f5;margin:0}'+
  '.ap-sec{padding:16px 18px;border-bottom:1px solid #EFE7D2}'+
  '.ap-sec h3{font:800 18px/1 var(--font-head,serif);color:var(--indigo,#2C2E6E);margin:0 0 10px}'+
  '.ap-hint,.ap-f label{font-size:13px;color:#5b5f78}'+
  '.ap-f{margin:0 0 10px}.ap-f label{display:block;font-weight:700;margin:0 0 4px}'+
  '.ap-f input{width:100%}'+
  '#adminWrap input{border:1.5px solid #EFE7D2;border-radius:12px;padding:10px 12px;font-size:15px;'+
  'background:#fff;color:#20223F;font-family:inherit}'+
  '#adminWrap input:focus{outline:2px solid var(--gold,#BE9A42);border-color:var(--gold,#BE9A42)}'+
  '.ap-r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
  '.ap-r3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}'+
  '.ap-cat{font:800 14px/1 var(--font-head,serif);color:var(--red,#C0552F);margin:14px 0 8px}'+
  '.ap-item{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #EFE7D2}'+
  '.ap-item.sold{opacity:.6}'+
  '.ap-th{width:54px;height:54px;flex:none;border-radius:12px;background:#2C2E6E center/cover no-repeat;'+
  'position:relative;cursor:pointer;display:flex;align-items:center;justify-content:center;overflow:hidden}'+
  '.ap-th .ap-cam{font-size:20px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}'+
  '.ap-th.has .ap-cam{opacity:0}.ap-th.has:hover .ap-cam{opacity:1}'+
  '.ap-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}'+
  '.ap-name{width:100%}'+
  '.ap-pw{position:relative;max-width:130px}'+
  '.ap-price{width:100%;padding-inline-end:26px}'+
  '.ap-cur{position:absolute;inset-inline-end:10px;top:50%;transform:translateY(-50%);color:#5b5f78;font-weight:700}'+
  '.ap-sold{flex:none;display:flex;align-items:center;gap:5px;font-size:13px;font-weight:700;color:#5b5f78;white-space:nowrap}'+
  '.ap-sold input{width:18px;height:18px}'+
  '.ap-bar{position:sticky;bottom:0;background:#fff;border-top:1px solid #EFE7D2;padding:12px 18px;'+
  'display:flex;align-items:center;gap:12px;flex-wrap:wrap}'+
  '.ap-save{background:var(--gold,#BE9A42);color:#2C2E6E;border:none;border-radius:12px;padding:12px 22px;'+
  'font:800 16px/1 var(--font-body,sans-serif);cursor:pointer}'+
  '.ap-save:disabled{opacity:.6;cursor:default}'+
  '.ap-close{background:none;border:1.5px solid #EFE7D2;border-radius:12px;padding:11px 18px;font-weight:700;cursor:pointer;color:#5b5f78}'+
  '.ap-status{font-size:14px;font-weight:700;color:var(--teal,#1E7E7E);flex:1;min-width:120px}';
  var st=document.createElement("style"); st.id="adminStyle"; st.textContent=css;
  document.head.appendChild(st);
}

/* ---------- הפעלה ---------- */
initLive();
initAdmin();
})();
