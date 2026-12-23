/* ============================================================
   מנוע דו-לשוני + נגישות — משותף לכל אתרי שם טוב (drop-in).
   דורש: window.SITE = { he:{...}, en:{...} }, כש-each כולל ui + a11y.
   טוען אחרי content.js ולפני script.js של האתר.
   חושף window.I18N = { lang, setLang(l), onChange(fn), other() }.
   מזריק: דילוג-לתוכן, כפתור שפה, כפתור+תפריט נגישות, הצהרת נגישות, ומקלדת/Esc.
   ============================================================ */
(function(){
"use strict";
var LS_LANG="shemtov-lang", LS_A11Y="shemtov-a11y";
var cbs=[];
var cur=(function(){ try{var v=localStorage.getItem(LS_LANG); if(v==="he"||v==="en") return v;}catch(e){} return document.documentElement.getAttribute("lang")==="en"?"en":"he"; })();
var A=(function(){ try{return JSON.parse(localStorage.getItem(LS_A11Y))||{};}catch(e){return {};} })();
if(typeof A.text!=="number") A.text=0;

function S(){ return (window.SITE&&window.SITE[cur])||{}; }
function UI(){ return S().ui||{}; }
function AX(){ return S().a11y||{}; }
function BIZ(){ return S().business||{}; }
function esc(t){ return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

function themeButton(){ return document.getElementById("themeBtn")||document.getElementById("themeToggle")||document.querySelector(".theme-toggle,.theme-btn"); }

function applyLangAttrs(){
  document.documentElement.setAttribute("lang", cur);
  document.documentElement.setAttribute("dir", UI().dir || (cur==="he"?"rtl":"ltr"));
}
function applyA11y(){
  var h=document.documentElement;
  h.classList.toggle("a11y-contrast", !!A.contrast);
  h.classList.toggle("a11y-links", !!A.links);
  h.classList.toggle("a11y-readable", !!A.readable);
  h.classList.toggle("a11y-nomotion", !!A.nomotion);
  var step=Math.max(-2, Math.min(5, A.text||0));
  h.style.zoom = step ? String(1 + step*0.1) : "";
}
function saveA11y(){ try{localStorage.setItem(LS_A11Y, JSON.stringify(A));}catch(e){} applyA11y(); syncMenuStates(); }

/* ---------- בניית ממשק ---------- */
var elMenu, elStmt, elStmtOv, elA11yBtn, elLangBtn;
function mk(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }

var ICON_ACCESS='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="12" cy="3.6" r="2"/><path d="M21 7.5c0 .7-.5 1.2-1.2 1.3l-4.3.6v3.2l1.9 6.1c.2.7-.2 1.4-.9 1.6-.7.2-1.4-.2-1.6-.9L12.8 15h-1.6l-2.1 5.5c-.2.7-.9 1.1-1.6.9-.7-.2-1.1-.9-.9-1.6l1.9-6.1V9.4l-4.3-.6C3.5 8.7 3 8.2 3 7.5c0-.8.7-1.4 1.5-1.3l5 .7c.7.1 1.4.1 2 .1s1.3 0 2-.1l5-.7c.8-.1 1.5.5 1.5 1.3z"/></svg>';

function buildUI(){
  if(document.getElementById("a11yBtn")) return; /* כבר נבנה */

  /* דילוג לתוכן */
  var skip=mk("a","a11y-skip"); skip.id="a11ySkip"; skip.href="#main"; document.body.insertBefore(skip, document.body.firstChild);

  /* כפתורי נאב: נגישות + שפה, לפני כפתור העיצוב */
  var theme=themeButton();
  var host = theme ? theme.parentNode : (document.querySelector(".nav .wrap")||document.querySelector("nav"));
  elA11yBtn=mk("button","a11y-btn"); elA11yBtn.id="a11yBtn"; elA11yBtn.type="button"; elA11yBtn.innerHTML=ICON_ACCESS; elA11yBtn.setAttribute("aria-haspopup","true"); elA11yBtn.setAttribute("aria-expanded","false");
  elLangBtn=mk("button","lang-btn"); elLangBtn.id="langBtn"; elLangBtn.type="button";
  if(host){
    if(theme){ host.insertBefore(elLangBtn, theme); host.insertBefore(elA11yBtn, elLangBtn); }
    else { host.appendChild(elA11yBtn); host.appendChild(elLangBtn); }
  }
  elLangBtn.addEventListener("click", function(){ setLang(cur==="he"?"en":"he"); });
  elA11yBtn.addEventListener("click", function(e){ e.stopPropagation(); toggleMenu(); });

  /* תפריט נגישות */
  elMenu=mk("div","a11y-menu"); elMenu.id="a11yMenu"; elMenu.setAttribute("role","dialog"); elMenu.setAttribute("aria-modal","false"); elMenu.hidden=true;
  document.body.appendChild(elMenu);

  /* הצהרת נגישות */
  elStmtOv=mk("div","a11y-stmt-ov"); elStmtOv.id="a11yStmtOv"; elStmtOv.hidden=true;
  elStmt=mk("div","a11y-stmt"); elStmt.id="a11yStmt"; elStmt.setAttribute("role","dialog"); elStmt.setAttribute("aria-modal","true");
  elStmtOv.appendChild(elStmt); document.body.appendChild(elStmtOv);
  elStmtOv.addEventListener("click", function(e){ if(e.target===elStmtOv) closeStmt(); });

  /* סגירת תפריט בלחיצה בחוץ */
  document.addEventListener("click", function(e){ if(elMenu && !elMenu.hidden && !elMenu.contains(e.target) && e.target!==elA11yBtn && !elA11yBtn.contains(e.target)) closeMenu(); });
  /* מקלדת */
  document.addEventListener("keydown", function(e){
    if(e.key==="Escape"||e.key==="Esc"){
      if(elStmtOv && !elStmtOv.hidden){ closeStmt(); return; }
      if(elMenu && !elMenu.hidden){ closeMenu(); return; }
    }
  });
  refreshLabels();
}

function menuBtn(key,label,pressed){ return '<button type="button" class="a11y-opt'+(pressed?" on":"")+'" data-k="'+key+'" aria-pressed="'+(pressed?"true":"false")+'">'+esc(label)+'</button>'; }
function refreshLabels(){
  var a=AX(), m=a.menu||{}, ui=UI();
  if(elLangBtn){ elLangBtn.textContent=a.langShort||"EN"; elLangBtn.setAttribute("aria-label", a.langLabel||"Switch language"); elLangBtn.title=a.langLabel||""; }
  if(elA11yBtn){ elA11yBtn.setAttribute("aria-label", a.openLabel||"Accessibility"); elA11yBtn.title=a.openLabel||""; }
  var tb=themeButton(); if(tb && a.themeLabel){ tb.setAttribute("aria-label", a.themeLabel); tb.setAttribute("title", a.themeLabel); }
  var sk=document.getElementById("a11ySkip"); if(sk) sk.textContent=a.skip||"Skip to content";
  if(elMenu){
    elMenu.innerHTML=
      '<div class="a11y-menu-head"><b>'+esc(m.title||"")+'</b><button type="button" class="a11y-menu-x" data-act="close" aria-label="'+esc(m.close||"Close")+'">×</button></div>'+
      '<div class="a11y-menu-grid">'+
        menuBtn("bigger", m.bigger||"A+", false)+
        menuBtn("smaller", m.smaller||"A-", false)+
        menuBtn("contrast", m.contrast||"Contrast", !!A.contrast)+
        menuBtn("links", m.links||"Links", !!A.links)+
        menuBtn("readable", m.readable||"Readable font", !!A.readable)+
        menuBtn("nomotion", m.stopMotion||"Stop motion", !!A.nomotion)+
      '</div>'+
      '<div class="a11y-menu-foot">'+
        '<button type="button" class="a11y-reset" data-act="reset">'+esc(m.reset||"Reset")+'</button>'+
        '<button type="button" class="a11y-stmt-link" data-act="stmt">'+esc(m.statement||"Accessibility statement")+'</button>'+
      '</div>';
    elMenu.querySelectorAll("[data-k],[data-act]").forEach(function(b){
      b.addEventListener("click", function(){
        var k=b.getAttribute("data-k"), act=b.getAttribute("data-act");
        if(act==="close"){ closeMenu(); return; }
        if(act==="reset"){ A={text:0}; saveA11y(); return; }
        if(act==="stmt"){ closeMenu(); openStmt(); return; }
        if(k==="bigger"){ A.text=Math.min(5,(A.text||0)+1); }
        else if(k==="smaller"){ A.text=Math.max(-2,(A.text||0)-1); }
        else { A[k]=!A[k]; }
        saveA11y();
      });
    });
  }
  buildStmt();
}
function buildStmt(){
  if(!elStmt) return;
  var a=AX(), st=a.statement||{}, b=BIZ();
  var body=(st.body||[]).map(function(p){ return "<p>"+esc(p)+"</p>"; }).join("");
  var waHref="https://wa.me/"+(b.whatsapp||"");
  elStmt.innerHTML=
    '<button type="button" class="a11y-stmt-x" data-act="close" aria-label="'+esc((a.menu&&a.menu.close)||"Close")+'">×</button>'+
    '<h2>'+esc(st.title||"")+'</h2>'+
    '<div class="a11y-stmt-date">'+esc(st.updated||"")+'</div>'+
    '<div class="a11y-stmt-body">'+body+'</div>'+
    '<div class="a11y-stmt-contact"><b>'+esc(st.coordinatorTitle||"")+'</b>'+
      '<p>'+esc(st.coordinatorNote||"")+'</p>'+
      '<div class="a11y-stmt-links">'+
        (b.phone?'<a href="tel:'+esc(b.phone)+'">'+esc(st.phoneLabel||"Phone")+": "+esc(b.phone)+'</a>':'')+
        (b.whatsapp?'<a href="'+waHref+'" target="_blank" rel="noopener">'+esc(st.waLabel||"WhatsApp")+": "+esc(b.whatsappDisplay||b.whatsapp)+'</a>':'')+
      '</div>'+
    '</div>';
  elStmt.querySelectorAll('[data-act="close"]').forEach(function(x){ x.addEventListener("click", closeStmt); });
}
function syncMenuStates(){
  if(!elMenu) return;
  elMenu.querySelectorAll("[data-k]").forEach(function(b){
    var k=b.getAttribute("data-k"); var on=(k==="bigger"||k==="smaller")?false:!!A[k];
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on?"true":"false");
  });
}

function toggleMenu(){ if(elMenu.hidden) openMenu(); else closeMenu(); }
function openMenu(){ elMenu.hidden=false; elA11yBtn.setAttribute("aria-expanded","true"); var f=elMenu.querySelector("button"); if(f) setTimeout(function(){f.focus();},30); }
function closeMenu(){ elMenu.hidden=true; elA11yBtn.setAttribute("aria-expanded","false"); }
function openStmt(){ buildStmt(); elStmtOv.hidden=false; var f=elStmt.querySelector("h2"); if(f){ f.setAttribute("tabindex","-1"); setTimeout(function(){f.focus();},30);} }
function closeStmt(){ elStmtOv.hidden=true; if(elA11yBtn) elA11yBtn.focus(); }

/* ---------- API ---------- */
function setLang(l){
  if((l!=="he"&&l!=="en")||l===cur) return;
  cur=l; try{localStorage.setItem(LS_LANG,cur);}catch(e){}
  applyLangAttrs(); refreshLabels(); syncMenuStates();
  cbs.forEach(function(f){ try{f(cur);}catch(e){} });
}
window.I18N={
  get lang(){ return cur; },
  other:function(){ return cur==="he"?"en":"he"; },
  setLang:setLang,
  onChange:function(f){ if(typeof f==="function") cbs.push(f); },
  openStatement:function(){ openStmt(); }
};

/* ---------- אתחול ---------- */
applyLangAttrs(); applyA11y();
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", buildUI); else buildUI();
})();
