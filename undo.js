/* Undo for edit mode: cell changes, pasted values, heading renames, added rows, deleted rows, photo changes */
(function(){
var MAX=60,stack=[],grp=0,curGrp=0,busy=false,FIELDS=["page","category","model","type","size","ctn","cap_kg","rate","details","note","image_path"];
function find(id){for(var i=0;i<S.products.length;i++)if(S.products[i].id===id)return S.products[i];return null}
function same(a,b){if(a==null||a==="")return b==null||b==="";if(b==null||b==="")return false;return String(a)===String(b)||(!isNaN(a)&&!isNaN(b)&&Number(a)===Number(b))}
function label(it){
  if(it.t==="add")return"added row "+(it.name||"");
  if(it.t==="del")return"deleted "+(it.p&&it.p.model||"item");
  var k=Object.keys(it.old)[0],nm={rate:"Rate",ctn:"Carton",cap_kg:"Capacity",size:"Size",model:"Model",category:"Heading",details:"Details",note:"Note",type:"Type",image_path:"Photo",page:"Page"}[k]||k;
  return nm+" of "+(it.name||"item")+(k!=="image_path"?" back to "+(it.old[k]==null||it.old[k]===""?"blank":it.old[k]):"");
}
function push(it){if(busy)return;it.g=curGrp||++grp;stack.push(it);if(stack.length>MAX)stack.shift();paint()}
function paint(){
  var b=document.getElementById("undoBtn");
  var show=S.em&&stack.length>0&&S.tab==="pages";
  if(!show){if(b)b.style.display="none";return}
  if(!b){
    b=document.createElement("button");b.id="undoBtn";b.className="btn";
    b.setAttribute("onclick","undoLast()");
    b.style.cssText="position:fixed;right:14px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:30;box-shadow:0 3px 10px rgba(0,0,0,.35);background:#c8281e;border-radius:24px;padding:12px 18px;font-size:15px;font-weight:bold";
    document.body.appendChild(b);
  }
  var gs={};stack.forEach(function(x){gs[x.g]=1});
  b.innerHTML="&#8630; Undo ("+Object.keys(gs).length+")";b.style.display="";
  if(window.innerWidth>=900)b.style.bottom="22px";else b.style.bottom="calc(76px + env(safe-area-inset-bottom))";
}
var _rs=rpcSave;
rpcSave=async function(patch,base){
  var p=patch&&patch.id?find(patch.id):null,old=null;
  if(p){old={};Object.keys(patch).forEach(function(k){if(k!=="id"&&FIELDS.indexOf(k)>=0&&!same(p[k],patch[k]))old[k]=p[k]})}
  var r=await _rs(patch,base);
  if(r&&r.ok&&r.product&&!busy){
    if(p&&old&&Object.keys(old).length){
      Object.keys(old).forEach(function(k){var o={};o[k]=old[k];push({t:"cell",id:p.id,old:o,name:p.model})});
    }else if(!p&&!(patch&&patch.id)){push({t:"add",id:r.product.id,name:r.product.model})}
  }
  return r;
};
var _cs=catSet;
catSet=async function(a,b,c){curGrp=++grp;try{return await _cs(a,b,c)}finally{curGrp=0}};
var _dr=delRow;
delRow=async function(id){
  var p=find(id),snap=p?JSON.parse(JSON.stringify(p)):null;
  await _dr(id);
  if(snap&&!find(id))push({t:"del",p:snap,name:snap.model});
};
window.undoLast=async function(){
  if(!stack.length||busy)return;
  var g=stack[stack.length-1].g,items=[];
  while(stack.length&&stack[stack.length-1].g===g)items.push(stack.pop());
  busy=true;var ok=0,fail=0,msg=label(items[0])+(items.length>1?" (+"+(items.length-1)+" more)":"");
  var b=document.getElementById("undoBtn");if(b)b.disabled=true;
  try{
    for(var i=0;i<items.length;i++){
      var it=items[i],r;
      if(it.t==="cell"){
        var cur=find(it.id);if(!cur){fail++;continue}
        r=await _rs(Object.assign({id:it.id},it.old),cur.version);
        if(r&&r.error==="conflict"&&r.current){r=await _rs(Object.assign({id:it.id},it.old),r.current.version)}
        r&&r.ok?ok++:fail++;
      }else if(it.t==="add"){
        var c2=find(it.id);if(!c2){ok++;continue}
        var d=await sb.rpc("delete_product",{pid:it.id,base:c2.version});
        if(!d.error&&d.data&&d.data.ok){S.products=S.products.filter(function(x){return x.id!==it.id});ok++}else fail++;
      }else if(it.t==="del"){
        var q={};FIELDS.forEach(function(k){q[k]=it.p[k]});q.list_id=it.p.list_id;
        r=await _rs(q,null);r&&r.ok?ok++:fail++;
      }
    }
  }catch(e){fail++}
  busy=false;
  render();
  toast(fail?"Could not undo everything ("+fail+" failed - maybe changed by someone else)":"Undone: "+msg);
  paint();
};
var _r2=render;
render=function(){_r2();paint()};
var _te=window.toggleEM;
window.toggleEM=function(){if(S.em)stack.length=0;_te();paint()};
document.addEventListener("keydown",function(e){
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&(e.key==="z"||e.key==="Z")){
    var a=document.activeElement;if(a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA"||a.tagName==="SELECT"))return;
    if(S.em&&stack.length){e.preventDefault();window.undoLast()}
  }
});
window.addEventListener("resize",paint);
})();
