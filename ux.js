/* Friendlier UI layer: icons in nav, simpler Home, clearer status, share/copy rate buttons, helpful messages. Overrides only; no data logic changed. */
(function(){
var ICON={home:"\u{1F3E0}",pages:"\u{1F4D6}",lists:"\u{1F4CB}",old:"\u{1F552}",cmp:"\u21C4",compare:"\u21C4",accounts:"\u{1F465}",activity:"\u{1F4DD}",settings:"\u2699\uFE0F"};
var _ni=navItems,_sp=statusPill,_hv=homeView,_sr=showResults;
navItems=function(){return _ni().filter(function(n){return !(isViewer()&&n[0]==="activity")}).map(function(n){var ic=ICON[n[0]]||"\u2022";return [n[0],'<span class="ic">'+ic+'</span><span class="lb">'+n[1]+'</span>']})};
statusPill=function(){var s=_sp(),t=s.t||"";
  if(/^Live/.test(t))s.t="\u25CF Live";
  else if(/Not live/.test(t))s.t="\u21BB Tap to refresh";
  else if(/^Offline/.test(t))s.t="Offline - changes not saved";
  return s};
function isViewer(){try{return !isAdmin()&&role()==="viewer"}catch(e){return false}}
function greet(){var h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
function tile(ic,t,sub,fn){return '<button class="qt" onclick="'+fn+'"><span class="qi">'+ic+'</span><b>'+t+'</b><small>'+sub+'</small></button>'}
homeView=function(){
  var h=_hv(),nm=esc(S.me.full_name||S.me.username);
  h=h.replace(/<h2>Welcome,[\s\S]*?<\/h2>/,'');
  h=h.replace(/<div class="bar" style="margin-top:12px">[\s\S]*?<\/div>/,'');
  var hero='<div class="hero"><div class="hi">'+greet()+', '+nm+' \u{1F44B}</div>'
   +'<form class="hs" onsubmit="return uxHomeSearch(event)"><input id="hq" type="search" placeholder="\u{1F50D} Search a code, e.g. 22100J" autocomplete="off"><button class="btn" type="submit">Search</button></form></div>'
   +'<div class="qts">'+tile("\u{1F4D6}","Price List","Browse all pages","go(\'pages\')")
   +(isAdmin()?tile("\u{1F4CB}","Price lists","Wholesale / Retail","go(\'lists\')")+tile("\u{1F552}","Old rates","Compare earlier","go(\'old\')"):(isViewer()?tile("\u2699\uFE0F","Settings","My account","go(\'settings\')"):tile("\u{1F4DD}","My activity","What I changed","go(\'activity\')")))
   +'</div>';
  return hero+h;
};
window.uxHomeSearch=function(e){e.preventDefault();var v=(document.getElementById("hq")||{}).value||"";S.q=v;go("pages");setTimeout(function(){var q=document.getElementById("q");if(q){q.value=S.q;if(S.q)try{pvSearch(S.q)}catch(x){}}},0);return false};
function rowText(r){var m=(r.querySelector(".m")||{}).textContent||"",rt=(r.querySelector(".rate")||{}).textContent||"",ch=[].map.call(r.querySelectorAll(".chip"),function(c){return c.textContent}).filter(function(c){return !/^Page /.test(c)}).join(", ");
  return m+" - "+rt+(ch?" ("+ch+")":"")}
window.uxShare=function(btn,how){var r=btn.closest(".res");if(!r)return;var t=rowText(r);
  if(how==="wa"){window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank");return}
  var done=function(){toast("Copied: "+t)};
  try{navigator.clipboard.writeText(t).then(done,function(){toast(t)})}catch(e){toast(t)}};
showResults=function(){_sr.apply(this,arguments);
  var m=document.getElementById("msg");
  if(m&&/^No match found/.test(m.textContent))m.textContent="No match found - check the spelling or try a shorter code";
  document.querySelectorAll("#out .res").forEach(function(r){
    if(r.querySelector(".shr"))return;var d=document.createElement("div");d.className="shr";
    d.innerHTML='<button class="btn sec sm" onclick="uxShare(this,\'wa\')">\u{1F4AC} WhatsApp</button><button class="btn sec sm" onclick="uxShare(this,\'cp\')">\u{1F4CB} Copy</button>';
    (r.lastElementChild||r).appendChild(d)});
};

/* ---- Keyboard shortcuts (PC), Tally-style ---- */
function typing(t){return t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.id!=="q"&&t.id!=="hq"}
function focusSearch(){go("pages");setTimeout(function(){var q=document.getElementById("q");if(q){q.focus();q.select()}},30)}
function hl(d){var rs=[].slice.call(document.querySelectorAll("#out .res"));if(!rs.length)return;var i=rs.findIndex(function(r){return r.classList.contains("kbsel")});
  if(i>=0)rs[i].classList.remove("kbsel");i=Math.max(0,Math.min(rs.length-1,i<0?(d>0?0:rs.length-1):i+d));rs[i].classList.add("kbsel");rs[i].scrollIntoView({block:"center",behavior:"smooth"})}
var KEYS=[["F2","Search","s"],["Alt+H","Home","home"],["Alt+P","Price List","pages"],["Alt+L","Price lists","lists","a"],["Alt+O","Old rates","old","a"],["Alt+A","Accounts","accounts","a"],["Alt+Y","Activity","activity","n"],["Alt+E","Edit mode","e","ed"],["Esc","Clear / Back","x"]];
function allowed(k){return k[3]==="n"?!isViewer():!k[3]||(k[3]==="a"?isAdmin():canEditRaw())}
function canEditRaw(){try{return isAdmin()||role()==="editor"}catch(e){return false}}
function drawBar(){var b=document.getElementById("kbbar");if(!S.me){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="kbbar";document.body.appendChild(b)}
  b.innerHTML=KEYS.filter(allowed).map(function(k){return '<span><kbd>'+k[0]+'</kbd> '+k[1]+'</span>'}).join("")}
document.addEventListener("keydown",function(e){
  if(!S||!S.me)return;var k=e.key,t=e.target;
  var md=document.querySelector(".modal .box,#modal .box");
  if(k==="Escape"){var q=document.getElementById("q");if(md)return;if(q&&S.q){pvClear();e.preventDefault()}else if(S.tab!=="home"&&!typing(t)){go("home");e.preventDefault()}return}
  if(typing(t)||md)return;
  var inQ=t&&t.id==="q";
  if(k==="F2"||(k==="/"&&!inQ)||((e.ctrlKey||e.metaKey)&&k.toLowerCase()==="k")){e.preventDefault();focusSearch();return}
  if(e.altKey){var m={h:"home",p:"pages",l:"lists",o:"old",a:"accounts",y:"activity"}[k.toLowerCase()];
    if(m){var ok=KEYS.filter(function(x){return x[2]===m})[0];if(ok&&allowed(ok)){e.preventDefault();go(m)}return}
    if(k.toLowerCase()==="e"&&canEditRaw()){e.preventDefault();if(S.tab!=="pages")go("pages");toggleEM()}return}
  if(S.tab==="pages"&&document.querySelector("#out .res")){
    if(k==="ArrowDown"){e.preventDefault();if(inQ)t.blur();hl(1)}
    else if(k==="ArrowUp"){e.preventDefault();if(inQ)t.blur();hl(-1)}
    else if(k==="Enter"){var r=document.querySelector("#out .res.kbsel");if(r){e.preventDefault();var b=r.querySelector(".shr .btn:last-child");if(b)b.click()}}
  }
});
var _r2=render;render=function(){_r2.apply(this,arguments);try{document.body.classList.toggle("vw",isViewer())}catch(e){}drawBar()};

/* ---- Silent auto-refresh every 30 min (skips when you are busy) ---- */
var AR=30*60*1000,lastAR=Date.now();
function busy(){var a=document.activeElement;
  return !S.me||S.em||S.pend>0||document.querySelector("#modal .box,.modal .box")||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.value)}
async function autoRefresh(){
  if(document.visibilityState!=="visible"||busy()||!navigator.onLine)return;
  try{lastAR=Date.now();await loadAll();if(!busy())render()}catch(e){}}
setInterval(function(){if(Date.now()-lastAR>=AR)autoRefresh()},60000);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&Date.now()-lastAR>=AR)autoRefresh()});

/* ---- Credit line ---- */
var CR='Created by <b>Nidil Nepal</b><br>&copy; All rights reserved by <b>Movers and Lifters</b>';
function credit(){
  try{
    var sd=document.querySelector(".side");if(sd&&!sd.querySelector(".credit")){var d=document.createElement("div");d.className="credit side-c";d.innerHTML=CR;sd.appendChild(d)}
    var ct=document.querySelector(".content");if(ct&&!ct.querySelector(".credit")){var e=document.createElement("div");e.className="credit foot-c";e.innerHTML=CR;ct.appendChild(e)}
    var c=document.querySelector(".center");if(c&&!c.querySelector(".credit")){var f=document.createElement("div");f.className="credit login-c";f.innerHTML=CR;c.appendChild(f)}
  }catch(x){}}
var _r3=render;render=function(){_r3.apply(this,arguments);credit()};
var _sl=showLogin;showLogin=async function(){var r=await _sl.apply(this,arguments);credit();return r};
credit();

/* ---- Images: re-sign expired links, retry broken photos ---- */
var IMGT={};
var _fi=fillImages;
fillImages=function(){var now=Date.now();
  Object.keys(S.imgs||{}).forEach(function(p){if(!IMGT[p])IMGT[p]=now;else if(now-IMGT[p]>9*3600*1000){delete S.imgs[p];delete IMGT[p]}});
  return _fi.apply(this,arguments)};
var RETRY={},rtm=null;
document.addEventListener("error",function(e){var t=e.target;if(!t||t.tagName!=="IMG"||!t.getAttribute("data-p"))return;
  var p=t.getAttribute("data-p");if(RETRY[p]&&Date.now()-RETRY[p]<60000)return;RETRY[p]=Date.now();
  delete S.imgs[p];delete IMGT[p];t.removeAttribute("src");clearTimeout(rtm);rtm=setTimeout(function(){try{fillImages()}catch(x){}},300)},true);

/* ---- Main admin: quick Add / Remove next to Edit in search results ---- */
function isMain(){try{return !!(S.me&&S.me.is_main)}catch(e){return false}}
window.uxAddLike=function(id){var p=(S.products||[]).filter(function(x){return x.id===id})[0];if(!p)return;
  editItem(null,p.page);
  var set=function(k,v){var el=document.getElementById(k);if(el&&v!=null)el.value=v};
  set("e_cat",p.category);set("e_size",p.size);set("e_type",p.type);set("e_ctn",p.ctn);set("e_cap",p.cap_kg);set("e_det",p.details);
  var m=document.getElementById("e_model");if(m)m.focus()};
var _sr2=showResults;
showResults=function(){_sr2.apply(this,arguments);if(!isMain())return;
  document.querySelectorAll("#out .res").forEach(function(r){
    if(r.querySelector(".uxq"))return;var b=r.querySelector('button[onclick^="editItem("]');if(!b)return;
    var m=/editItem\('([^']+)'/.exec(b.getAttribute("onclick"));if(!m)return;var id=m[1];
    var s=document.createElement("span");s.className="uxq";
    s.innerHTML=' <button class="btn sec sm" onclick="uxAddLike(\''+id+'\')">&#10133; Add similar</button> <button class="btn red sm" onclick="delRow(\''+id+'\')">&#128465; Remove</button>';
    b.parentNode.appendChild(s)})};
})();
