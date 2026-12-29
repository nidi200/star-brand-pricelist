/* One Price List screen (search + pages), Edit mode toggle, no activity on Home */
(function(){
var _ce=canEdit,_pv=pagesView,_hv=homeView,_ni=navItems,_r=render,_sr=showResults;
S.em=false;
function em(fn){var o=canEdit;canEdit=function(){return _ce()&&!!S.em};try{return fn()}finally{canEdit=o}}
navItems=function(){return _ni().filter(function(n){return n[0]!=="search"}).map(function(n){return n[0]==="pages"?["pages","Price List"]:n})};
loadRecent=function(){};
homeView=function(){
  var h=_hv(),i=h.indexOf("<h3>");
  if(i>=0)h=h.slice(0,i);
  return h.replace(/<div class="bar" style="margin-top:12px">[\s\S]*?<\/div>/,'<div class="bar" style="margin-top:12px"><button class="btn" onclick="go(\'pages\')">Open price list</button></div>');
};
pagesView=function(){
  var grid=em(_pv).replace("<h2>Pages</h2>",""),ed=_ce();
  if(ed){
    var j=grid.indexOf("</div>");
    if(j>=0){
      var b=S.em?'<button class="btn red sm" onclick="toggleEM()">Done editing</button>':'<button class="btn sec sm" style="margin-left:auto;opacity:.8" onclick="toggleEM()">&#9998; Edit</button>';
      grid=S.em?grid.replace('<div class="bar">','<div class="bar">'+b):grid.slice(0,j)+b+grid.slice(j);
    }
  }
  var banner=(ed&&S.em)?'<div class="card" style="background:#fff3b0;border-color:#e0c200"><b>EDIT MODE ON</b><div class="small" style="color:#5a4a00">Tap a cell to change it. Every change is saved to the cloud at once. Tap <b>Done editing</b> when finished.</div></div>':'';
  var top='<div class="card" style="margin-bottom:10px"><input id="q" type="search" placeholder="&#128269; Search a code, e.g. 22100J or swivel" autocomplete="off" oninput="pvSearch(this.value)" value="'+esc(S.q)+'" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px"><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><div class="small" id="msg" style="flex:1"></div><button id="clr" class="btn sec sm" style="display:none" onclick="pvClear()">Clear</button></div></div>';
  return '<h2>Price List</h2>'+banner+top+'<div id="grid">'+grid+'</div><div id="out"></div>';
};
function applyQ(){
  var g=document.getElementById("grid"),o=document.getElementById("out"),m=document.getElementById("msg"),c=document.getElementById("clr");
  if(!g||!o)return;
  if(S.q.trim()){g.style.display="none";S.fp="";S.fc="";em(_sr);if(c)c.style.display=""}
  else{g.style.display="";o.innerHTML="";if(m)m.textContent="";if(c)c.style.display="none"}
}
window.toggleEM=function(){S.em=!S.em;window.scrollTo(0,0);render()};
window.pvSearch=function(v){S.q=v;applyQ()};
window.pvClear=function(){S.q="";var q=document.getElementById("q");if(q){q.value="";q.focus()}applyQ()};
render=function(){_r();if(S.tab==="pages")applyQ()};
})();
