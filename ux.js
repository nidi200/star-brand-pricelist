/* Friendlier UI layer: icons in nav, simpler Home, clearer status, share/copy rate buttons, helpful messages. Overrides only; no data logic changed. */
(function(){
var ICON={home:"\u{1F3E0}",pages:"\u{1F4D6}",lists:"\u{1F4CB}",old:"\u{1F552}",cmp:"\u21C4",compare:"\u21C4",accounts:"\u{1F465}",activity:"\u{1F4DD}",settings:"\u2699\uFE0F"};
var _ni=navItems,_sp=statusPill,_hv=homeView,_sr=showResults;
navItems=function(){return _ni().map(function(n){var ic=ICON[n[0]]||"\u2022";return [n[0],'<span class="ic">'+ic+'</span><span class="lb">'+n[1]+'</span>']})};
statusPill=function(){var s=_sp(),t=s.t||"";
  if(/^Live/.test(t))s.t="\u25CF Live";
  else if(/Not live/.test(t))s.t="\u21BB Tap to refresh";
  else if(/^Offline/.test(t))s.t="Offline - changes not saved";
  return s};
function greet(){var h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
function tile(ic,t,sub,fn){return '<button class="qt" onclick="'+fn+'"><span class="qi">'+ic+'</span><b>'+t+'</b><small>'+sub+'</small></button>'}
homeView=function(){
  var h=_hv(),nm=esc(S.me.full_name||S.me.username);
  h=h.replace(/<h2>Welcome,[\s\S]*?<\/h2>/,'');
  h=h.replace(/<div class="bar" style="margin-top:12px">[\s\S]*?<\/div>/,'');
  var hero='<div class="hero"><div class="hi">'+greet()+', '+nm+' \u{1F44B}</div>'
   +'<form class="hs" onsubmit="return uxHomeSearch(event)"><input id="hq" type="search" placeholder="\u{1F50D} Search a code, e.g. 22100J" autocomplete="off"><button class="btn" type="submit">Search</button></form></div>'
   +'<div class="qts">'+tile("\u{1F4D6}","Price List","Browse all pages","go(\'pages\')")
   +(isAdmin()?tile("\u{1F4CB}","Price lists","Wholesale / Retail","go(\'lists\')")+tile("\u{1F552}","Old rates","Compare earlier","go(\'old\')"):tile("\u{1F4DD}","My activity","What I changed","go(\'activity\')"))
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
})();
