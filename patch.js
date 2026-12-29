/* Excel-style add row: an empty row at the end of each category on the Pages grid */
(function(){
var _pv=pagesView;
var SEP='<tr><td colspan="8" class="ch">';
var FIELDS=[["model","New model","sk"],["rate","Rate","rt"],["size","Size",""],["ctn","Ctn",""],["cap_kg","Cap kg",""],["type","Type",""]];
function draftRow(i,withCat){
  var h='<tr class="dr">';
  if(withCat)h+='<td colspan="8" class="ch" style="background:#e6f4ea"><input data-d="'+i+'" data-f="category" placeholder="+ New category heading (optional)" onkeydown="draftKey(event,\''+i+'\')" style="text-align:center;color:#1d7a3a"></td></tr><tr class="dr">';
  FIELDS.forEach(function(f){
    var num=f[0]==="rate"||f[0]==="ctn"||f[0]==="cap_kg";
    h+='<td class="'+f[2]+'" style="background:#f3faf5"><input data-d="'+i+'" data-f="'+f[0]+'" '+(num?'inputmode="decimal" ':'')+'placeholder="'+f[1]+'" onkeydown="draftKey(event,\''+i+'\')"></td>';
  });
  h+='<td style="background:#f3faf5"></td><td style="background:#f3faf5"><button class="x" style="color:#1d7a3a" title="Add this row" onclick="addDraft(\''+i+'\')">&#10003;</button></td></tr>';
  return h;
}
pagesView=function(){
  var h=_pv();
  if(!canEdit()||S.page==null)return h;
  if(h.indexOf(SEP)<0)return h;
  var rows=S.products.filter(function(p){return p.page===S.page}),cats=[];
  rows.forEach(function(r){if(cats.indexOf(r.category)<0)cats.push(r.category)});
  var parts=h.split(SEP);
  if(parts.length-1!==cats.length)return h;
  var out=parts[0];
  for(var k=1;k<parts.length;k++){
    var p=parts[k],end=k===parts.length-1?p.indexOf('</table>'):p.length;
    if(end<0)return h;
    out+=SEP+p.slice(0,end)+draftRow(String(k-1),false)+p.slice(end);
  }
  out=out.replace('</table>',draftRow("n",true)+'</table>');
  S.draftCats=cats;
  return out;
};
window.draftKey=function(e,i){
  if(e.key!=="Enter")return;
  e.preventDefault();
  var inputs=[].slice.call(document.querySelectorAll('input[data-d="'+i+'"]')),k=inputs.indexOf(e.target);
  var m=document.querySelector('input[data-d="'+i+'"][data-f="model"]');
  if(m&&m.value.trim()&&(k===inputs.length-1))addDraft(i);
  else if(k<inputs.length-1){inputs[k+1].focus();inputs[k+1].select&&inputs[k+1].select()}
};
window.addDraft=async function(i){
  var g=function(f){var el=document.querySelector('input[data-d="'+i+'"][data-f="'+f+'"]');return el?el.value.trim():""};
  var model=g("model");
  if(!model){toast("Type the Model No. first.");var m=document.querySelector('input[data-d="'+i+'"][data-f="model"]');m&&m.focus();return}
  var cat=i==="n"?g("category"):(S.draftCats||[])[Number(i)];
  if(cat==null||(i==="n"&&!cat)){
    var last=S.products.filter(function(x){return x.page===S.page}).pop();
    cat=last?last.category:"";
  }
  var nums={rate:null,ctn:null,cap_kg:null};
  for(var f in nums){
    var s=g(f).replace(/,/g,"");
    if(s===""){nums[f]=null;continue}
    var n=Number(s);
    if(isNaN(n)||n<0){toast("Rate, carton and capacity must be numbers (0 or more).");return}
    nums[f]=n;
  }
  var patch={list_id:S.listId,page:S.page,category:cat,model:model,rate:nums.rate,size:g("size"),ctn:nums.ctn,cap_kg:nums.cap_kg,type:g("type"),details:"",note:""};
  var r=await rpcSave(patch,null);
  if(r&&r.ok){
    S.page=r.product.page;
    render();
    toast("Added (confirmed by server)");
    setTimeout(function(){var m=document.querySelector('input[data-d="'+i+'"][data-f="model"]');m&&m.focus()},50);
  }else{
    alert("Not added: "+((r&&r.error)==="forbidden"?"you do not have permission to edit.":(r&&r.error)==="offline"?"no internet.":(r&&r.error)||"error"));
  }
};
})();

/* Branding: G Star */
(function(){
var NEW="G Star";
function rb(s){return String(s).replace(/Star Brand/g,NEW)}
document.title=NEW+" Price List";
var _lv=loginView,_sv=setupView,_r=render;
loginView=function(){return rb(_lv())};
setupView=function(){return rb(_sv())};
render=function(){
  _r();
  var b=document.querySelector(".brand");
  if(b)for(var i=0;i<b.childNodes.length;i++){var n=b.childNodes[i];if(n.nodeType===3)n.nodeValue=rb(n.nodeValue)}
};
})();
