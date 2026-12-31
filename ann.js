/* Home-page announcements (container arrived, new material...). Everyone sees them; only admins post/edit/delete. */
(function(){
var TAGS={
 "Container arrived":{ic:"\uD83D\uDEA2",c:"#e8590c",bg:"#fff4e6"},
 "New arrival":{ic:"\u2728",c:"#2b8a3e",bg:"#ebfbee"},
 "Price change":{ic:"\uD83D\uDCB0",c:"#c92a2a",bg:"#fff5f5"},
 "Notice":{ic:"\uD83D\uDCCC",c:"#1971c2",bg:"#e7f5ff"}
};
var SHOW=5;
S.ann=null;S.annTag=S.annTag||"Container arrived";S.annDraft=S.annDraft||"";S.annAll=false;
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
      (a.created_by_name?'<div class="by">Posted by '+esc(a.created_by_name)+"</div>":"")+
      (isAdmin()?'<div class="ad"><button onclick="annEdit(\''+a.id+'\')">&#9998; Edit</button><button onclick="annDel(\''+a.id+'\')">&#128465; Delete</button></div>':"")+"</div>"
  }).join("")+(S.ann.length>SHOW?'<button class="annmore" onclick="annMore()">'+(S.annAll?"Show fewer":"Show older ("+(S.ann.length-SHOW)+")")+"</button>":""):'<div class="annempty"><div class="big">&#128236;</div>No announcements yet.<br>News like "container arrived" will show here.</div>')
}
function chips(){
  return Object.keys(TAGS).map(function(k){var t=T(k);return'<button type="button" style="--ac:'+t.c+'" class="'+(S.annTag===k?"on":"")+'" onclick="annTagSet(this.getAttribute(\'data-t\'))" data-t="'+k+'">'+t.ic+" "+k+"</button>"}).join("")
}
function box(){
  var form=isAdmin()?'<div class="annc"><div class="chips" id="annChips">'+chips()+'</div>'+
    '<textarea id="annTxt" rows="3" maxlength="2000" oninput="annInp(this)" placeholder="e.g. Container arrived: 6 inch PU wheels, available from tomorrow">'+esc(S.annDraft)+'</textarea>'+
    '<div class="row"><span class="n" id="annN">'+S.annDraft.length+'/2000</span><button class="post" id="annGo" onclick="annPost()">&#128226; Post</button></div></div>':"";
  return'<div class="annw" id="annBox"><div class="annh"><span class="ico">&#128226;</span><b>Announcements</b><span class="cnt" id="annCnt"></span></div><div class="annb">'+form+'<div id="annList"></div></div></div>'
}
var _hv=homeView;
homeView=function(){return _hv()+box()};
var _r=render;
render=function(){_r();if(S.tab==="home"&&document.getElementById("annBox")){if(S.ann===null)load();else draw()}};
window.annTagSet=function(t){S.annTag=t;var c=document.getElementById("annChips");if(c)c.innerHTML=chips()};
window.annInp=function(el){S.annDraft=el.value;var n=document.getElementById("annN");if(n)n.textContent=el.value.length+"/2000"};
window.annMore=function(){S.annAll=!S.annAll;draw()};
window.annPost=async function(){
  var t=document.getElementById("annTxt"),b=document.getElementById("annGo");
  var body=(t.value||"").trim();if(!body){toast("Type the message first");return}
  b.disabled=true;
  try{
    var r=await sb.from("announcements").insert({tag:S.annTag||"Notice",body:body,created_by_name:S.me.full_name||S.me.username}).select().single();
    if(r.error)throw r.error;
    S.ann=[r.data].concat(S.ann||[]);S.annErr="";S.annDraft="";t.value="";annInp(t);draw();toast("Posted")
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
