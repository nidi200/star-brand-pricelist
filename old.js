/* Old rate lists: archived copies (made automatically before an import) live on their own sidebar page,
   not among the normal price-list chips. */
(function(){
S.arch=[];
function split(rows){
  S.arch=rows.filter(function(x){return x.is_archive}).sort(function(a,b){return new Date(b.created_at)-new Date(a.created_at)});
  S.lists=rows.filter(function(x){return !x.is_archive});
}
function viewing(){return (S.arch||[]).filter(function(a){return a.id===S.listId})[0]}
function dt(d){return fmt(d)}
var _cl=curList;
curList=function(){return _cl()||viewing()};
var _la=loadAll;
loadAll=async function(){
  await _la();
  split(S.lists);
  if(S.pick&&!S.arch.some(function(a){return a.id===S.pick})&&!S.lists.some(function(x){return x.id===S.pick}))S.pick=null;
  if(!viewing()&&!S.lists.some(function(x){return x.id===S.listId})){
    var c=S.lists.filter(function(x){return x.is_current})[0]||S.lists[0];
    if(c){S.listId=c.id;S.products=await fetchProducts(c.id)}
  }
};
onList=async function(){
  try{
    var l=await sb.from("price_lists").select("*").order("created_at");if(l.error)return;
    split(l.data);S.all=null;
    if(S.pick&&!S.lists.some(function(x){return x.id===S.pick})&&!viewing())S.pick=null;
    var c=S.lists.filter(function(x){return x.is_current})[0]||S.lists[0],want=S.pick||(c&&c.id)||null;
    if(want!==S.listId){S.listId=want;S.products=want?await fetchProducts(want):[];S.page=pages()[0]||null;if(!S.pick&&want)toast("The Admin switched the price list")}
    synced();softRender()
  }catch(e){}
};
var _ni=navItems;
navItems=function(){
  var n=_ni();
  if(isAdmin()){var i=n.findIndex(function(x){return x[0]==="pages"});n.splice(i+1,0,["old","Old rate lists"])}
  return n
};
/* old page */
function oldView(){
  var h='<h2>Old rate lists</h2><p class="small">Every time you import a new price list, the previous rates are saved here once. Open one to look at the old rates, or compare it with the current list to see old rate &rarr; new rate.</p>';
  if(!S.arch.length)return h+'<div class="card small">No old rate lists yet. The first one is saved automatically when you next import.</div>';
  S.arch.forEach(function(a){
    var f=String(a.name).split(" - before import ")[0],when=String(a.name).split(" - before import ")[1]||"";
    h+='<div class="card"><b>'+esc(f)+'</b> <span class="tag">old rates</span><div class="small">Saved '+esc(dt(a.created_at))+(when?" (before import of "+esc(when)+")":"")+'</div><div class="acts">'+
      '<button class="btn sm" onclick="oldOpen(\''+a.id+'\')">View</button>'+
      '<button class="btn sec sm" onclick="oldCmp(\''+a.id+'\')">Compare with current</button>'+
      '<button class="btn sec sm" onclick="oldRen(\''+a.id+'\')">Rename</button>'+
      '<button class="btn sec sm" onclick="oldDel(\''+a.id+'\')">Delete</button></div></div>'
  });
  return h
}
function liveOf(a){var f=String(a.name).split(" - before import ")[0];return S.lists.filter(function(x){return x.name===f})[0]||S.lists.filter(function(x){return x.id===S.listId})[0]||S.lists[0]}
window.oldOpen=async function(id){
  try{S.em=false;S.cmp=false;S.pick=id;S.listId=id;S.products=await fetchProducts(id);S.page=pages()[0]||null;S.q="";go("pages")}
  catch(e){toast("Could not load that list")}
};
window.oldBack=async function(){
  var c=S.lists.filter(function(x){return x.is_current})[0]||S.lists[0];if(!c)return;
  S.pick=c.id;S.listId=c.id;S.products=await fetchProducts(c.id);S.page=pages()[0]||null;render()
};
window.oldCmp=function(id){
  var a=S.arch.filter(function(x){return x.id===id})[0];if(!a)return;
  var lv=liveOf(a);S.csel=lv?[id,lv.id]:null;S.cmp=true;S.cq="";S.cpg="";S.cchg=false;go("pages")
};
window.oldRen=async function(id){
  var a=S.arch.filter(function(x){return x.id===id})[0];if(!a)return;
  var n=prompt("New name",a.name);if(!n)return;
  if(await listRpc("rename_price_list",{p_id:id,p_name:n})){await loadAll();render()}
};
window.oldDel=async function(id){
  var a=S.arch.filter(function(x){return x.id===id})[0];if(!a)return;
  if(!confirm('Delete the old rate list "'+a.name+'" for good?'))return;
  if(await listRpc("delete_price_list",{p_id:id})){if(S.listId===id)await oldBack();await loadAll();render()}
};
var _r=render;
render=function(){
  if(S.tab==="old"){
    if(!isAdmin()){S.tab="home";return _r()}
    var _lv=listsView;listsView=oldView;S.tab="lists";
    try{_r()}finally{S.tab="old";listsView=_lv}
    Array.prototype.forEach.call(document.querySelectorAll(".side button.n,.bnav button"),function(b){
      var o=b.getAttribute("onclick")||"";
      if(o.indexOf("go('old')")>=0)b.classList.add("on");else if(o.indexOf("go('lists')")>=0)b.classList.remove("on")
    });
    return
  }
  _r()
};
var _pv=pagesView;
pagesView=function(){
  var a=viewing(),pre="";
  if(a){S.em=false;pre='<div class="card" style="background:#ffe9e0;border-color:#e08a60"><b>OLD RATES &ndash; '+esc(a.name)+'</b><div class="small">Saved '+esc(dt(a.created_at))+'. View only.</div><div class="bar" style="margin-top:6px"><button class="btn sm" onclick="oldBack()">Back to current list</button><button class="btn sec sm" onclick="go(\'old\')">All old rate lists</button></div></div>'}
  return pre+_pv()
};
})();
