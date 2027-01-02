/* Compare several price lists side by side (old, older, new): old rate -> new rate, with changes highlighted.
   Also: offer to save a copy of the list before an import replaces its rates. */
(function(){
var MAXC=4;
function short(n){return String(n).replace(/^\s*G\s*Star(\s*Price\s*List)?\s*/i,"")||String(n)}
function dshort(d){try{return new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"2-digit"})}catch(e){return""}}
function allL(){return S.lists.concat(S.arch||[])}
function fam(n){return String(n).split(" - before import ")[0]}
function sorted(){return allL().sort(function(a,b){var x=a.is_archive?0:1,y=b.is_archive?0:1;return x-y||new Date(a.created_at)-new Date(b.created_at)})}
function sel(){
  var all=sorted().map(function(l){return l.id});
  if(!S.csel){
    var cur=S.lists.filter(function(x){return x.id===S.listId})[0]||S.lists[0],f=cur?fam(cur.name):"";
    var same=sorted().filter(function(l){return fam(l.name)===f}).map(function(l){return l.id});
    S.csel=(same.length>=2?same:all).slice(-3)
  }
  S.csel=S.csel.filter(function(i){return all.indexOf(i)>=0});
  if(S.csel.length<2)S.csel=all.slice(-Math.min(3,all.length));
  return all.filter(function(i){return S.csel.indexOf(i)>=0})
}
function lbl(l){return short(l.name)}
function rt(v){return v==null||v===""?null:Number(v)}
window.cmpTog=function(id){
  var s=sel(),i=s.indexOf(id);
  if(i>=0){if(s.length<=2){toast("Keep at least 2 lists selected");return}s.splice(i,1)}
  else{if(s.length>=MAXC){toast("You can compare up to "+MAXC+" lists");return}s.push(id)}
  S.csel=s;cmpHead();cmpDraw()
};
function cmpHead(){
  var el=document.getElementById("cmpPick");if(!el)return;var s=sel();
  el.innerHTML=sorted().map(function(l){var on=s.indexOf(l.id)>=0;return'<button class="btn '+(on?"":"sec ")+'sm" style="margin:2px" onclick="cmpTog(\''+l.id+'\')">'+(on?"&#10003; ":"")+esc(lbl(l))+' <span style="opacity:.8;font-weight:normal">'+esc(dshort(l.created_at))+"</span></button>"}).join("")
}
var _pv=pagesView;
pagesView=function(){
  if(S.cmp&&S.lists.length>1){
    var chips=S.lists.map(function(l){var on=!S.cmp&&l.id===S.listId;return'<button class="btn '+(on?"":"sec ")+'sm" onclick="switchTo(\''+l.id+'\')">'+esc(lbl(l))+"</button>"}).join("");
    return'<div class="bar" style="flex-wrap:wrap">'+chips+'<button class="btn sm" onclick="switchTo(\'both\')">Compare lists</button></div>'+
      '<h2>Compare price lists</h2><div class="card"><div class="small" style="margin-bottom:4px">Tick 2 to '+MAXC+' lists (oldest first). The newest ticked list is the "new" one.</div><div id="cmpPick"></div>'+
      '<input id="cq" placeholder="Type a code, e.g. 22100J or swivel" autocomplete="off" oninput="S.cq=this.value;cmpDraw()" value="'+esc(S.cq||"")+'" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px;margin-top:8px">'+
      '<div class="bar" style="margin:8px 0 0"><select id="cp" onchange="S.cpg=this.value;cmpDraw()"><option value="">All pages</option></select>'+
      '<label style="display:flex;gap:6px;align-items:center;white-space:nowrap"><input type="checkbox" id="cch" style="width:auto" '+(S.cchg?"checked":"")+' onchange="S.cchg=this.checked;cmpDraw()"> Only changed</label>'+
      '<button class="btn sec sm" onclick="cmpCsv()">Download changes</button></div><div class="small" id="cmsg"></div></div><div id="cbox"></div>'
  }
  return _pv()
};
var _r=render;
render=function(){_r();if(S.tab==="pages"&&S.cmp&&S.lists.length>1)cmpHead();Array.prototype.forEach.call(document.querySelectorAll("button"),function(b){if(b.textContent==="Both lists")b.textContent="Compare lists"})};
function build(){
  var ids=sel(),map={},order=[],pgs={};
  ids.forEach(function(id){
    var seen={};
    (S.all[id]||[]).slice().sort(function(a,b){return(a.sort||0)-(b.sort||0)}).forEach(function(p){
      pgs[p.page]=1;
      var b=norm(p.model)+"|"+norm(p.size||""),n=seen[b]=(seen[b]||0)+1,k=b+"|"+n,e=map[k];
      if(!e){e=map[k]={p:p,r:{}};order.push(k)}
      e.r[id]=p
    })
  });
  order.forEach(function(k){
    var e=map[k],ids2=ids,st=[],first=null,last=null;
    e.p=e.r[ids2[ids2.length-1]]||e.r[ids2.filter(function(i){return e.r[i]}).pop()];
    var inNew=!!e.r[ids2[ids2.length-1]],prev=null,changed=false;
    ids2.forEach(function(i){var q=e.r[i];if(!q){if(prev!==null&&inNew===false){}return}});
    var present=ids2.filter(function(i){return e.r[i]});
    e.isNew=inNew&&present.length===1&&ids2.length>1;
    e.removed=!inNew;
    var rates=present.map(function(i){return rt(e.r[i].rate)});
    for(var j=1;j<rates.length;j++)if(rates[j]!==rates[j-1])changed=true;
    e.changed=changed||e.isNew||e.removed;
    e.rates=rates
  });
  return{ids:ids,map:map,order:order,pgs:pgs}
}
function diffTxt(oldv,newv){
  if(oldv==null||newv==null)return"";
  var d=newv-oldv;if(d===0)return"";
  var pc=oldv?" ("+(d>0?"+":"")+(d/oldv*100).toFixed(1)+"%)":"";
  return(d>0?"&#9650; +":"&#9660; ")+Math.abs(d).toFixed(2).replace(/\.00$/,"")+pc
}

/* main admin only: edit / delete a product straight from a compare card */
function cq(l,q){
  if(!(S.me&&S.me.is_main)||(S.arch||[]).some(function(a){return a.id===l.id}))return"";
  return' <span class="cq" style="white-space:nowrap"><button class="btn sec sm" onclick="cmpEdit(\''+l.id+"','"+q.id+'\')">&#9998; Edit</button> <button class="btn red sm" onclick="cmpDel(\''+l.id+"','"+q.id+'\')">&#128465; Delete</button></span>'
}
var CTX=null;
function useList(lid){if(CTX)return;CTX={lid:lid,list:S.listId,prods:S.products,page:S.page};S.listId=lid;S.products=S.all[lid]||[]}
async function fin(){
  if(!CTX)return;var m=document.getElementById("modal");if(m&&m.innerHTML.trim())return;
  var c=CTX;CTX=null;
  try{S.all[c.lid]=await fetchProducts(c.lid)}catch(e){}
  S.listId=c.list;S.products=c.prods;S.page=c.page;cmpDraw()
}
window.cmpEdit=function(lid,pid){useList(lid);editItem(pid)};
window.cmpDel=async function(lid,pid){useList(lid);try{await delRow(pid)}finally{setTimeout(fin,50)}};
var _cm=closeM;closeM=function(){_cm.apply(this,arguments);setTimeout(fin,50)};
var _si=saveItem;saveItem=async function(){var r=await _si.apply(this,arguments);setTimeout(fin,300);return r};
window.cmpDraw=function(){
  var box=document.getElementById("cbox");if(!box||!S.all)return;
  var B=build(),ids=B.ids,lists=ids.map(function(i){return allL().filter(function(l){return l.id===i})[0]});
  var s=document.getElementById("cp"),pl=Object.keys(B.pgs).map(Number).sort(function(a,b){return a-b});
  if(s&&s.options.length!==pl.length+1){s.innerHTML='<option value="">All pages</option>'+pl.map(function(p){return'<option value="'+p+'"'+(String(p)===S.cpg?" selected":"")+">Page "+p+"</option>"}).join("")}
  var t=(S.cq||"").trim().split(/\s+/).map(norm).filter(Boolean),pf=S.cpg||"";
  var a=B.order.filter(function(k){var e=B.map[k],p=e.p;if(pf&&!Object.keys(e.r).some(function(i){return String(e.r[i].page)===pf}))return false;if(S.cchg&&!e.changed)return false;var h=norm([p.model,p.category,p.type,p.size,p.details].join(" "));return t.every(function(x){return h.indexOf(x)>=0})});
  S.cres=a.map(function(k){return B.map[k]});S.clists=lists;
  var up=0,dn=0,nw=0,rm=0;
  a.forEach(function(k){var e=B.map[k];if(e.isNew)nw++;else if(e.removed)rm++;else{var r=e.rates;var f=r[0],l=r[r.length-1];if(l!=null&&f!=null){if(l>f)up++;else if(l<f)dn++}}});
  var m=document.getElementById("cmsg");if(m)m.innerHTML=a.length?a.length+" item(s) &nbsp; <span style=\"color:#b00020\">&#9650; "+up+" up</span> &nbsp; <span style=\"color:#157a2f\">&#9660; "+dn+" down</span> &nbsp; "+nw+" new &nbsp; "+rm+" removed":"No match found";
  box.innerHTML=a.slice(0,80).map(function(k){
    var e=B.map[k],p=e.p,img=null;
    ids.slice().reverse().forEach(function(id){if(!img&&e.r[id]&&e.r[id].image_path)img=e.r[id].image_path});
    var prevv=null;
    var rows=lists.map(function(l,ix){
      var q=e.r[l.id],isLast=ix===lists.length-1;
      if(!q)return'<div class="small" style="opacity:.7">'+esc(lbl(l))+": not in this list</div>";
      var v=rt(q.rate),d=prevv!==null&&v!==null?diffTxt(prevv,v):"";
      var col=d?(v>prevv?"#b00020":"#157a2f"):"inherit";
      var line='<div style="'+(isLast?"font-weight:bold;font-size:17px;":"")+(isLast&&d?"background:#fff6cc;border-radius:6px;padding:2px 6px;margin:2px -6px;":"")+'"><span class="small" style="font-weight:normal">'+esc(lbl(l))+" "+esc(dshort(l.created_at))+":</span> Rs "+money(q.rate)+(d?' <span style="color:'+col+';font-size:13px">'+d+"</span>":"")+cq(l,q)+"</div>";
      if(v!==null)prevv=v;
      return line
    }).join("");
    var tag=e.isNew?'<span class="tag" style="background:#157a2f">NEW</span> ':e.removed?'<span class="tag off">REMOVED</span> ':"";
    return'<div class="res">'+imgTag(img)+'<div style="flex:1;min-width:0"><div class="m">'+tag+esc(p.model)+'</div><div class="rate" style="font-size:15px">'+rows+"</div><div>"+chip("Size: ",p.size)+chip("Carton: ",null!=p.ctn?p.ctn+" nos":"")+chip("Capacity: ",null!=p.cap_kg?p.cap_kg+" kg":"")+chip("Page ",p.page)+'</div><div class="small">'+esc(p.category)+"</div></div></div>"
  }).join("")+(a.length>80?'<div class="small" style="padding:10px">Showing first 80 of '+a.length+" - type a code, pick a page or tick Only changed to narrow down. Use Download changes for everything.</div>":"");
  fillImages()
};
window.cmpCsv=function(){
  if(!S.cres||!S.clists){toast("Nothing to download yet");return}
  var L=S.clists,rows=[["Page","Model","Size","Category"].concat(L.map(function(l){return lbl(l)+" "+dshort(l.created_at)})).concat(["Change (first to last)","Status"])];
  S.cres.forEach(function(e){
    var p=e.p,r=L.map(function(l){return e.r[l.id]?(e.r[l.id].rate==null?"":Number(e.r[l.id].rate)):""});
    var pr=r.filter(function(x){return x!==""}),d=pr.length>1?pr[pr.length-1]-pr[0]:"";
    rows.push([p.page,p.model,p.size,p.category].concat(r).concat([d,e.isNew?"NEW":e.removed?"REMOVED":e.changed?"CHANGED":""]))
  });
  var q=function(v){return'"'+String(v==null?"":v).replace(/"/g,'""')+'"'};
  var b=new Blob(["\uFEFF"+rows.map(function(r){return r.map(q).join(",")}).join("\r\n")],{type:"text/csv"}),a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download="rate-changes-"+new Date().toISOString().slice(0,10)+".csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)
};
/* ---- save ONE old-rate copy per import session (hidden from the list chips; shown on the "Old rate lists" page) ---- */
var _g=window.impGo2;
window.impGo2=async function(){
  if((S.arch||[]).some(function(a){return a.id===S.listId})){alert("You are viewing an OLD rate list. Switch to the current price list (Price List page) before importing.");return}
  if(typeof isAdmin==="function"&&isAdmin()){
    var l=S.lists.filter(function(x){return x.id===S.listId})[0];
    if(l){
      var now=Date.now(),recent=(S.arch||[]).some(function(a){return fam(a.name)===l.name&&now-new Date(a.created_at).getTime()<90*60000});
      S.snapAt=S.snapAt||{};
      if(!recent&&!(S.snapAt[l.id]&&now-S.snapAt[l.id]<90*60000)){
        var d=new Date(),nm=(l.name+" - before import "+d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})).slice(0,120),target=S.listId;
        S.pick=target;
        try{
          var r=await sb.rpc("create_price_list",{p_name:nm,p_copy:target,p_archive:true});
          if(r.error||!r.data.ok){alert("Could not save the old-rate copy: "+(r.error?r.error.message:r.data.error)+"\nThe import was not started.");return}
          S.snapAt[l.id]=now;S.listId=target;S.pick=target;S.all=null;toast("Old rates saved (Old rate lists page)");
          try{var q=await sb.from("price_lists").select("*").order("created_at");if(!q.error){S.arch=q.data.filter(function(x){return x.is_archive})}}catch(e){}
        }catch(e){alert("No internet - the old-rate copy was not saved and the import was not started.");return}
      }
    }
  }
  return _g()
};
})();
