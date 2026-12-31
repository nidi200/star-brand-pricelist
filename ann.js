/* Home-page announcements (container arrived, new material...). Everyone sees them; only admins post/edit/delete. */
(function(){
var TAGS={
 "Container arrived":{ic:"\uD83D\uDEA2",c:"#e8590c",bg:"#fff4e6",tpl:"Container arrived. New stock is coming in. The items that arrived are listed below."},
 "New rates live":{ic:"\uD83D\uDCB0",c:"#c92a2a",bg:"#fff5f5",tpl:"New rates are live in the price list. Please check the updated items below."},
 "New arrival":{ic:"\u2728",c:"#2b8a3e",bg:"#ebfbee",tpl:"New items have been added to the price list."},
 "Notice":{ic:"\uD83D\uDCCC",c:"#1971c2",bg:"#e7f5ff",tpl:""},
 "Price change":{ic:"\uD83D\uDCB0",c:"#c92a2a",bg:"#fff5f5",tpl:"",hide:1}
};
var SHOW=5;
S.ann=null;S.annTag=S.annTag||"Container arrived";S.annItems=S.annItems||[];S.annOpen={};S.annPk=null;S.annDraft=S.annDraft||(TAGS[S.annTag]||{}).tpl||"";S.annAll=false;
(function(){
  var st=document.createElement("style");
  st.textContent=
  ".annw{margin:14px 0;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 4px 18px rgba(11,42,111,.14);border:1px solid #d9e2f5}"+
  ".annh{background:linear-gradient(120deg,#0b2a6f,#1d5fd1);color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}"+
  ".annh b{font-size:18px;letter-spacing:.2px}.annh .ico{font-size:24px;animation:annring 2.8s ease-in-out infinite;transform-origin:50% 0}"+
  ".annh .cnt{margin-left:auto;background:rgba(255,255,255,.2);border-radius:20px;padding:3px 10px;font-size:12px;white-space:nowrap}"+
  "@keyframes annring{0%,60%,100%{transform:rotate(0)}65%{transform:rotate(14deg)}75%{transform:rotate(-12deg)}85%{transform:rotate(8deg)}95%{transform:rotate(-4deg)}}"+
  ".annb{padding:12px 14px 14px}"+
  ".annit{position:relative;border-radius:12px;padding:11px 12px 11px 16px;margin:0 0 10px;border:1px solid rgba(0,0,0,.06);overflow:hidden}"+
  ".annit:before{content:'';position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--ac)}"+
  ".annit .top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-bottom:5px}"+
  ".annit .pill{font-size:12px;font-weight:bold;color:#fff;background:var(--ac);border-radius:20px;padding:3px 10px}"+
  ".annit .new{font-size:11px;font-weight:bold;color:#fff;background:#e03131;border-radius:6px;padding:2px 7px;animation:annpulse 1.6s infinite}"+
  "@keyframes annpulse{0%,100%{opacity:1}50%{opacity:.55}}"+
  ".annit .when{font-size:12px;color:#5c6577;margin-left:auto}"+
  ".annit .txt{white-space:pre-wrap;font-size:16px;line-height:1.4;color:#1a1a1a;overflow-wrap:anywhere}"+
  ".annit .by{font-size:12px;color:#6b7385;margin-top:5px}"+
  ".annit .ad{display:flex;gap:8px;margin-top:8px}"+
  ".annit .ad button{border:1px solid #c5cde0;background:#fff;border-radius:8px;padding:5px 12px;font-size:13px}"+
  ".annempty{text-align:center;padding:18px 8px;color:#5c6577}.annempty .big{font-size:34px}"+
  ".annmore{display:block;width:100%;border:0;background:#eef3ff;color:#0b2a6f;font-weight:bold;border-radius:10px;padding:10px;margin-top:2px}"+
  ".annc{background:#f4f7ff;border:1px dashed #9db4ea;border-radius:12px;padding:10px;margin-bottom:12px}"+
  ".annc .chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}"+
  ".annc .chips button{border:2px solid var(--ac);background:#fff;color:var(--ac);border-radius:20px;padding:5px 11px;font-size:13px;font-weight:bold}"+
  ".annc .chips button.on{background:var(--ac);color:#fff}"+
  ".annc textarea{width:100%;border:1px solid #b9c6e6;border-radius:10px;padding:9px;font:inherit;font-size:15px;resize:vertical}"+
  ".annc .row{display:flex;align-items:center;gap:10px;margin-top:6px}.annc .row .n{font-size:12px;color:#6b7385;margin-right:auto}"+
  ".annit .its{margin-top:8px;border-top:1px dashed rgba(0,0,0,.15);padding-top:6px}"+
  ".annit .ai{display:flex;gap:8px;align-items:baseline;padding:5px 2px;font-size:14px;border-bottom:1px solid rgba(0,0,0,.05);cursor:pointer}"+
  ".annit .ai .pg{font-size:11px;color:#fff;background:#5c6577;border-radius:5px;padding:1px 6px;white-space:nowrap}"+
  ".annit .ai .m{flex:1;min-width:0;overflow-wrap:anywhere}.annit .ai .r{white-space:nowrap;font-weight:bold}"+
  ".annit .ai small{font-weight:normal;color:#6b7385}.annit .ai .up{color:#c92a2a}.annit .ai .dn{color:#157a2f}.annit .ai .nw{color:#fff;background:#2b8a3e;border-radius:5px;padding:1px 6px;font-size:11px}"+
  ".annit .tg{background:none;border:0;color:#0b2a6f;font-weight:bold;padding:6px 0;font-size:13px}"+
  ".anns{margin-top:8px}.anns .sc{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #b9c6e6;border-radius:20px;padding:4px 6px 4px 10px;margin:0 6px 6px 0;font-size:12px;max-width:100%}"+
  ".anns .sc button{border:0;background:#e9edf8;border-radius:50%;width:22px;height:22px;line-height:20px;padding:0}"+
  ".annc .sec2{background:#fff;border:1px solid #c9d5f2;border-radius:10px;padding:6px 12px;font-size:13px;margin:4px 6px 0 0}"+
  ".annpk{background:#fff;border:1px solid #c9d5f2;border-radius:10px;padding:8px;margin-top:8px}"+
  ".annpk .pr{display:flex;gap:8px;align-items:flex-start;padding:6px 2px;border-bottom:1px solid #eef1f8;font-size:13px}.annpk .pr input{width:20px;height:20px;margin-top:1px}"+
  ".annpk .bar2{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px}.annpk select,.annc input.find{border:1px solid #b9c6e6;border-radius:8px;padding:7px;font:inherit;font-size:14px}"+
  ".annc input.find{width:100%;margin-top:8px}.annfound .pr{cursor:pointer}"+
  ".annc .post{background:#0b2a6f;color:#fff;border:0;border-radius:10px;padding:10px 22px;font-weight:bold;font-size:15px}";
  document.head.appendChild(st)
})();
function ago(d){
  var s=(Date.now()-new Date(d).getTime())/1000;
  if(s<60)return"just now";if(s<3600)return Math.floor(s/60)+" min ago";if(s<86400)return Math.floor(s/3600)+" hr ago";
  if(s<86400*7)return Math.floor(s/86400)+" day"+(s<172800?"":"s")+" ago";
  try{return new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})}catch(e){return""}
}
function full(d){try{return new Date(d).toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}catch(e){return""}}
function T(t){return TAGS[t]||TAGS["Notice"]}
async function load(){
  try{var r=await sb.from("announcements").select("*").order("created_at",{ascending:false}).limit(50);if(r.error)throw r.error;S.ann=r.data;S.annErr=""}
  catch(e){S.ann=S.ann||[];S.annErr="Could not load announcements."}
  draw()
}
function draw(){
  var el=document.getElementById("annList");if(!el)return;
  var cnt=document.getElementById("annCnt");
  if(S.ann===null){el.innerHTML='<div class="annempty">Loading...</div>';return}
  var fresh=S.ann.filter(function(a){return Date.now()-new Date(a.created_at).getTime()<172800000}).length;
  if(cnt)cnt.textContent=fresh?fresh+" new":S.ann.length+" total";
  var list=S.annAll?S.ann:S.ann.slice(0,SHOW);
  el.innerHTML=(S.annErr?'<div class="err">'+esc(S.annErr)+"</div>":"")+(S.ann.length?list.map(function(a){
    var t=T(a.tag),isNew=Date.now()-new Date(a.created_at).getTime()<172800000;
    return'<div class="annit" style="--ac:'+t.c+';background:'+t.bg+'"><div class="top"><span class="pill">'+t.ic+" "+esc(a.tag)+"</span>"+(isNew?'<span class="new">NEW</span>':"")+'<span class="when" title="'+esc(full(a.created_at))+'">'+esc(ago(a.created_at))+'</span></div><div class="txt">'+esc(a.body)+"</div>"+
      itemsHtml(a)+(a.created_by_name?'<div class="by">Posted by '+esc(a.created_by_name)+"</div>":"")+
      (isAdmin()?'<div class="ad"><button onclick="annEdit(\''+a.id+'\')">&#9998; Edit</button><button onclick="annDel(\''+a.id+'\')">&#128465; Delete</button></div>':"")+"</div>"
  }).join("")+(S.ann.length>SHOW?'<button class="annmore" onclick="annMore()">'+(S.annAll?"Show fewer":"Show older ("+(S.ann.length-SHOW)+")")+"</button>":""):'<div class="annempty"><div class="big">&#128236;</div>No announcements yet.<br>News like "container arrived" will show here.</div>')
}
function itemLine(a,i,it){
  var r=Number(it.rate),o=it.old==null||it.old===""?null:Number(it.old),d="";
  if(o===null)d='<span class="nw">NEW</span>';
  else if(r!==o)d='<small>was '+esc(money(o))+'</small> <span class="'+(r>o?"up":"dn")+'">'+(r>o?"&#9650;":"&#9660;")+"</span>";
  return'<div class="ai" onclick="annOpenItem(\''+a.id+'\','+i+')"><span class="pg">p.'+esc(it.page)+'</span><span class="m">'+esc(it.model)+(it.size?' <small>'+esc(it.size)+"</small>":"")+'</span><span class="r">'+esc(money(it.rate))+" "+d+"</span></div>"
}
function itemsHtml(a){
  var its=Array.isArray(a.items)?a.items:[];if(!its.length)return"";
  var open=S.annOpen[a.id],lim=open?its.length:4;
  return'<div class="its">'+its.slice(0,lim).map(function(it,i){return itemLine(a,i,it)}).join("")+(its.length>4?'<button class="tg" onclick="annTgl(\''+a.id+'\')">'+(open?"Show fewer items":"+ "+(its.length-4)+" more items")+"</button>":"")+"</div>"
}
function chips(){
  return Object.keys(TAGS).filter(function(k){return !TAGS[k].hide}).map(function(k){var t=T(k);return'<button type="button" style="--ac:'+t.c+'" class="'+(S.annTag===k?"on":"")+'" onclick="annTagSet(this.getAttribute(\'data-t\'))" data-t="'+k+'">'+t.ic+" "+k+"</button>"}).join("")
}
function box(){
  var form=isAdmin()?'<div class="annc"><div class="chips" id="annChips">'+chips()+'</div>'+
    '<textarea id="annTxt" rows="3" maxlength="2000" oninput="annInp(this)" placeholder="e.g. Container arrived: 6 inch PU wheels, available from tomorrow">'+esc(S.annDraft)+'</textarea>'+
    '<div class="anns" id="annSel">'+selHtml()+'</div>'+
    '<div><button type="button" class="sec2" onclick="annPick()">&#10133; Items I changed recently</button></div><div id="annPk"></div>'+
    '<input class="find" id="annFind" placeholder="&#128269; Search an item to add" autocomplete="off" oninput="annFind(this.value)"><div class="annfound annpk" id="annFound" style="display:none"></div>'+
    '<div class="row"><span class="n" id="annN">'+S.annDraft.length+'/2000</span><button class="post" id="annGo" onclick="annPost()">&#128226; Post</button></div></div>':"";
  return'<div class="annw" id="annBox"><div class="annh"><span class="ico">&#128226;</span><b>Announcements</b><span class="cnt" id="annCnt"></span></div><div class="annb">'+form+'<div id="annList"></div></div></div>'
}
var _hv=homeView;
homeView=function(){return _hv()+box()};
var _r=render;
render=function(){_r();if(S.tab==="home"&&document.getElementById("annBox")){if(S.ann===null)load();else draw()}};
window.annTagSet=function(t){
  S.annTag=t;var c=document.getElementById("annChips");if(c)c.innerHTML=chips();
  var tx=document.getElementById("annTxt"),tp=(TAGS[t]||{}).tpl||"";
  var isTpl=!tx||!tx.value.trim()||Object.keys(TAGS).some(function(k){return TAGS[k].tpl&&TAGS[k].tpl===tx.value.trim()});
  if(tx&&isTpl){tx.value=tp;annInp(tx)}
};
function selHtml(){
  return S.annItems.length?'<div class="small" style="margin-bottom:4px">Items in this post ('+S.annItems.length+'):</div>'+S.annItems.map(function(it,i){return'<span class="sc"><span>p.'+esc(it.page)+" "+esc(String(it.model).slice(0,34))+" "+esc(money(it.rate))+'</span><button type="button" onclick="annRm('+i+')">&times;</button></span>'}).join(""):""
}
function selDraw(){var e=document.getElementById("annSel");if(e)e.innerHTML=selHtml()}
function curListId(){
  if(S.annListId&&S.lists.some(function(l){return l.id===S.annListId}))return S.annListId;
  var c=S.lists.filter(function(l){return l.id===S.listId})[0]||S.lists.filter(function(l){return l.is_current})[0]||S.lists[0];return c?c.id:null
}
async function prodsOf(id){return id===S.listId&&!(S.arch||[]).some(function(a){return a.id===id})?S.products:await fetchProducts(id)}
window.annRm=function(i){S.annItems.splice(i,1);selDraw()};
function addItem(p,old){
  if(S.annItems.some(function(x){return x.pid===p.id}))return false;
  if(S.annItems.length>=100){toast("Maximum 100 items");return false}
  S.annItems.push({pid:p.id,model:p.model,page:p.page,size:p.size||"",rate:p.rate==null?null:Number(p.rate),old:old==null?null:Number(old)});return true
}
window.annPick=async function(){
  var el=document.getElementById("annPk");if(!el)return;
  if(S.annPk&&S.annPk.open){S.annPk=null;el.innerHTML="";return}
  S.annPk={open:true,days:3,rows:null,lid:curListId()};annPkLoad()
};
window.annPkSet=function(k,v){S.annPk[k]=k==="days"?Number(v):v;if(k==="lid")S.annListId=v;annPkLoad()};
async function annPkLoad(){
  var el=document.getElementById("annPk"),pk=S.annPk;if(!el||!pk)return;
  el.innerHTML='<div class="annpk small">Loading recent changes...</div>';
  try{
    var since=new Date(Date.now()-pk.days*86400000).toISOString();
    var r=await sb.from("audit_log").select("product_id,model,field,old_value,new_value,action,at").eq("list_id",pk.lid).in("action",["update","create"]).gte("at",since).order("at",{ascending:true}).limit(1000);
    if(r.error)throw r.error;
    var prods=await prodsOf(pk.lid),byId={};prods.forEach(function(p){byId[p.id]=p});
    var m={};
    r.data.forEach(function(x){
      if(!x.product_id||!byId[x.product_id])return;
      if(x.action==="create"){m[x.product_id]={old:null,isNew:true};return}
      if(x.field!=="rate")return;
      var e=m[x.product_id];if(!e)m[x.product_id]={old:x.old_value};
    });
    pk.rows=Object.keys(m).map(function(id){return{p:byId[id],old:m[id].old,isNew:m[id].isNew}}).sort(function(a,b){return a.p.page-b.p.page});
  }catch(e){pk.rows=[];pk.err="Could not read recent changes."}
  annPkDraw()
}
function annPkDraw(){
  var el=document.getElementById("annPk"),pk=S.annPk;if(!el||!pk)return;
  var opts=S.lists.map(function(l){return'<option value="'+l.id+'"'+(l.id===pk.lid?" selected":"")+">"+esc(l.name.replace(/^\s*G\s*Star\s*Price\s*List\s*/i,"")||l.name)+"</option>"}).join("");
  var rows=pk.rows||[];
  el.innerHTML='<div class="annpk"><div class="bar2"><select onchange="annPkSet(\'days\',this.value)"><option value="1"'+(pk.days===1?" selected":"")+'>Last 24 hours</option><option value="3"'+(pk.days===3?" selected":"")+'>Last 3 days</option><option value="7"'+(pk.days===7?" selected":"")+'>Last 7 days</option><option value="30"'+(pk.days===30?" selected":"")+'>Last 30 days</option></select>'+(S.lists.length>1?'<select onchange="annPkSet(\'lid\',this.value)">'+opts+"</select>":"")+
    '<button type="button" class="sec2" onclick="annPkAll(true)">All</button><button type="button" class="sec2" onclick="annPkAll(false)">None</button></div>'+
    (pk.err?'<div class="err">'+esc(pk.err)+"</div>":"")+
    (rows.length?'<div style="max-height:260px;overflow:auto">'+rows.map(function(x,i){var r=Number(x.p.rate),o=x.old==null||x.old===""?null:Number(x.old);
      return'<label class="pr"><input type="checkbox" class="pkc" data-i="'+i+'" checked><span style="flex:1;min-width:0;overflow-wrap:anywhere"><b>p.'+esc(x.p.page)+"</b> "+esc(x.p.model)+"<br><small>"+(o===null?"New item":esc(money(o))+" &rarr; ")+"</small> <b>"+esc(money(r))+"</b></span></label>"}).join("")+"</div>"+
      '<div class="acts" style="margin-top:8px"><button type="button" class="post" style="padding:8px 16px" onclick="annPkAdd()">Add selected to post</button></div>':'<div class="small">No rate changes or new items in this period.</div>')+"</div>"
}
window.annPkAll=function(v){Array.prototype.forEach.call(document.querySelectorAll(".pkc"),function(c){c.checked=v})};
window.annPkAdd=function(){
  var n=0;Array.prototype.forEach.call(document.querySelectorAll(".pkc"),function(c){
    if(!c.checked)return;var x=S.annPk.rows[Number(c.getAttribute("data-i"))];if(x&&addItem(x.p,x.old))n++});
  selDraw();toast(n+" item(s) added");
  var tx=document.getElementById("annTxt");
  if(n&&tx&&!tx.value.trim()){annTagSet(S.annTag)}
};
window.annFind=async function(v){
  var f=document.getElementById("annFound");if(!f)return;
  var t=String(v||"").trim().split(/\s+/).map(norm).filter(Boolean);
  if(!t.length){f.style.display="none";f.innerHTML="";return}
  var prods=await prodsOf(curListId());S.annFd=prods.filter(function(p){var h=norm([p.model,p.category,p.type,p.size].join(" "));return t.every(function(x){return h.indexOf(x)>=0})}).slice(0,10);
  f.style.display="";f.innerHTML=S.annFd.length?S.annFd.map(function(p,i){return'<div class="pr" onclick="annFdAdd('+i+')"><span style="flex:1;overflow-wrap:anywhere"><b>p.'+esc(p.page)+"</b> "+esc(p.model)+" <small>"+esc(p.size||"")+"</small></span><b>"+esc(money(p.rate))+"</b></div>"}).join(""):'<div class="small">No match.</div>'
};
window.annFdAdd=function(i){var p=S.annFd[i];if(p&&addItem(p,null)){selDraw();toast("Added")}};
window.annTgl=function(id){S.annOpen[id]=!S.annOpen[id];draw()};
window.annOpenItem=function(id,i){
  var a=(S.ann||[]).filter(function(x){return x.id===id})[0];if(!a||!a.items||!a.items[i])return;
  try{S.cmp=false;S.em=false;S.q=String(a.items[i].model);go("pages");if(typeof applyQ==="function")applyQ()}catch(e){}
};
window.annInp=function(el){S.annDraft=el.value;var n=document.getElementById("annN");if(n)n.textContent=el.value.length+"/2000"};
window.annMore=function(){S.annAll=!S.annAll;draw()};
window.annPost=async function(){
  var t=document.getElementById("annTxt"),b=document.getElementById("annGo");
  var body=(t.value||"").trim();if(!body){toast("Type the message first");return}
  b.disabled=true;
  try{
    var r=await sb.from("announcements").insert({tag:S.annTag||"Notice",body:body,created_by_name:S.me.full_name||S.me.username,items:S.annItems.map(function(x){return{pid:x.pid,model:x.model,page:x.page,size:x.size,rate:x.rate,old:x.old}})}).select().single();
    if(r.error)throw r.error;
    S.ann=[r.data].concat(S.ann||[]);S.annErr="";S.annDraft="";S.annItems=[];S.annPk=null;t.value="";annInp(t);selDraw();var pk=document.getElementById("annPk");if(pk)pk.innerHTML="";draw();toast("Posted")
  }catch(e){alert("Not posted: "+(e.message||e))}
  b.disabled=false
};
window.annEdit=async function(id){
  var a=(S.ann||[]).filter(function(x){return x.id===id})[0];if(!a)return;
  var n=prompt("Edit message",a.body);if(n===null)return;n=n.trim();if(!n)return;
  try{var r=await sb.from("announcements").update({body:n}).eq("id",id).select().single();if(r.error)throw r.error;a.body=r.data.body;draw()}
  catch(e){alert("Not saved: "+(e.message||e))}
};
window.annDel=async function(id){
  if(!confirm("Delete this announcement?"))return;
  try{var r=await sb.from("announcements").delete().eq("id",id);if(r.error)throw r.error;S.ann=S.ann.filter(function(x){return x.id!==id});draw()}
  catch(e){alert("Not deleted: "+(e.message||e))}
};
})();
