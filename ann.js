/* Home-page announcements (container arrived, new material...). Everyone sees them; only admins can post, edit or delete. */
(function(){
var TAGS=["Container arrived","New arrival","Price change","Notice"];
S.ann=null;
function dt(d){try{return new Date(d).toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}catch(e){return""}}
async function load(){
  try{var r=await sb.from("announcements").select("*").order("created_at",{ascending:false}).limit(50);if(r.error)throw r.error;S.ann=r.data}
  catch(e){S.ann=S.ann||[];S.annErr="Could not load announcements."}
  draw()
}
function draw(){
  var el=document.getElementById("annList");if(!el)return;
  if(S.ann===null){el.innerHTML='<div class="small">Loading...</div>';return}
  el.innerHTML=(S.annErr?'<div class="err">'+esc(S.annErr)+"</div>":"")+(S.ann.length?S.ann.map(function(a){
    return'<div style="border-top:1px solid #dde3f0;padding:8px 0"><span class="tag">'+esc(a.tag)+'</span> <span class="small">'+esc(dt(a.created_at))+(a.created_by_name?" &bull; "+esc(a.created_by_name):"")+'</span><div style="white-space:pre-wrap;margin:4px 0">'+esc(a.body)+'</div>'+(isAdmin()?'<div class="acts"><button class="btn sec sm" onclick="annEdit(\''+a.id+'\')">Edit</button><button class="btn sec sm" onclick="annDel(\''+a.id+'\')">Delete</button></div>':'')+'</div>'
  }).join(""):'<div class="small">No announcements yet.</div>')
}
function box(){
  var form=isAdmin()?'<div class="small" style="margin:4px 0">Post news such as a container arriving. All clients can see it.</div>'+
    '<select id="annTag">'+TAGS.map(function(t){return"<option>"+t+"</option>"}).join("")+'</select>'+
    '<textarea id="annTxt" rows="3" maxlength="2000" placeholder="e.g. Container arrived: 6 inch PU wheels, available from tomorrow" style="width:100%;margin-top:6px"></textarea>'+
    '<div class="acts"><button class="btn" id="annGo" onclick="annPost()">Post</button></div>':"";
  return'<div class="card" id="annBox"><b>Announcements</b>'+form+'<div id="annList"></div></div>'
}
var _hv=homeView;
homeView=function(){return _hv()+box()};
var _r=render;
render=function(){_r();if(S.tab==="home"&&document.getElementById("annBox")){if(S.ann===null)load();else draw()}};
window.annPost=async function(){
  var t=document.getElementById("annTxt"),g=document.getElementById("annTag"),b=document.getElementById("annGo");
  var body=(t.value||"").trim();if(!body){toast("Type the message first");return}
  b.disabled=true;
  try{
    var r=await sb.from("announcements").insert({tag:g.value,body:body,created_by_name:S.me.full_name||S.me.username}).select().single();
    if(r.error)throw r.error;
    S.ann=[r.data].concat(S.ann||[]);S.annErr="";t.value="";draw();toast("Posted")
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
