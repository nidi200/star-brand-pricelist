/* photo upload cache so the same picture is stored once */
(function(){
function upCache(){try{return JSON.parse(localStorage.getItem("upm")||"{}")}catch(e){return{}}}
function upSave(m){try{localStorage.setItem("upm",JSON.stringify(m))}catch(e){}}
window.impGo2=async function(){
  var im=S.imp,out=$("#i_out"),rep=$("#i_rep").checked,rows=im.rows.filter(function(r){return r.page!=null});
  $("#i_go").disabled=true;
  out.insertAdjacentHTML("beforeend",'<div class="small" id="i_st">Starting...</div>');
  try{
    var cache=upCache(),map={},keys=[],miss=0;
    rows.forEach(function(r){if(r.img&&keys.indexOf(r.img)<0)keys.push(r.img)});
    for(var i=0;i<keys.length;i++){
      var k=keys[i];
      if(cache[k]){map[k]=cache[k];continue}
      if(!im.images||!/^data:/.test(im.images[k]||"")){miss++;continue}
      $("#i_st").textContent="Uploading new photos "+(i+1)+" of "+keys.length+"...";
      var b=await(await fetch(im.images[k])).blob();
      map[k]=await uploadBlob(b);cache[k]=map[k];upSave(cache)
    }
    var byPage={};rows.forEach(function(r){(byPage[r.page]=byPage[r.page]||[]).push(r)});
    var groups=[],cur=[];
    Object.keys(byPage).map(Number).sort(function(a,b){return a-b}).forEach(function(p){if(cur.length+byPage[p].length>1900&&cur.length){groups.push(cur);cur=[]}cur=cur.concat(byPage[p])});
    if(cur.length)groups.push(cur);
    for(var total=0,g=0;g<groups.length;g++){
      $("#i_st").textContent="Saving rows "+(g+1)+" of "+groups.length+"...";
      var payload=groups[g].map(function(r){return{page:r.page,category:r.category,model:r.model,type:r.type,size:r.size,ctn:r.ctn,cap_kg:r.cap_kg,rate:r.rate,details:r.details,note:r.note,image_path:r.img?(map[r.img]||null):null}});
      var rr=await sb.rpc("import_products",{p_list:S.listId,rows:payload,replace_pages:rep});
      if(rr.error||!rr.data.ok)throw new Error(rr.error?rr.error.message:rr.data.error);
      total+=rr.data.count
    }
    await loadAll();closeM();render();toast("Imported "+total+" items"+(miss?" ("+miss+" photos not found - import the Retail file first on this phone)":""))
  }catch(e){out.insertAdjacentHTML("beforeend",'<div class="err">Import stopped: '+esc(e.message||e)+" (items already saved are kept; run the import again to replace them).</div>");$("#i_go").disabled=false}
};
})();
