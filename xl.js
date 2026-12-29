/* In-app Excel import WITH photos: one sheet = one page; reads header rows, categories, rates and the pictures beside each item */
(function(){
var oldRead=impRead;
function ld(src,test){return new Promise(function(res,rej){if(test())return res();var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=function(){rej(new Error("Could not load a helper library (internet needed)"))};document.head.appendChild(s)})}
function S_(v){return v==null?"":String(v).replace(/\s+/g," ").trim()}
function title(t){return t.toLowerCase().replace(/(^|[^a-z])([a-z])/g,function(m,a,b){return a+b.toUpperCase()})}
function hmap(cells){
  var m={_x:{}},desc=null;
  cells.forEach(function(v,i){
    var t=S_(v).toLowerCase();if(!t)return;
    if(t.indexOf("model")>=0||t.indexOf("material")===0){if(m.model===undefined)m.model=i}
    else if(t.indexOf("new rate")>=0)m.rate_new=i;
    else if(/^(rate|price|cash)/.test(t))m.rate=i;
    else if(t==="des"||t==="description"){m.details=i;if(desc===null)desc=i}
    else if(t.indexOf("size")===0){if(m.size===undefined)m.size=i}
    else if(/^(pcs|ctn|crtn|carton|qty)/.test(t)){if(m.ctn===undefined)m.ctn=i}
    else if(t.indexOf("cap")===0){if(m.cap===undefined)m.cap=i}
    else if(/^(image|picture)/.test(t))m.image=i;
    else m._x[i]=S_(v);
  });
  if(m.model===undefined&&desc===0){m.model=0;delete m.details}
  return m;
}
function num(v,re){
  if(typeof v==="number")return isFinite(v)?[v,null]:[null,String(v)];
  var t=S_(v);if(t==="")return[null,null];
  var mm=re.exec(t);if(mm)return[parseFloat(mm[1]),null];
  var n=Number(t);if(!isNaN(n)&&/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t))return[n,null];
  return[null,t];
}
var RC=/^(\d+(?:\.\d+)?)\s*(?:NOS|NO|PCS|SET|PC)?\b/i,RP=/^(\d+(?:\.\d+)?)\s*(?:KGS?|KG)?\b/i,RR=/^(\d+(?:\.\d+)?)$/;
var DEF={model:0,size:1,ctn:2,cap:3,rate:4,image:5};
function parseSheet(aoa,name){
  var out={page:null,rows:[],issues:[],prods:[]};
  if(aoa.length<3)return out;
  for(var r0=0;r0<Math.min(6,aoa.length);r0++)(aoa[r0]||[]).forEach(function(c){var m=/PAGE\s*NO\.?\s*:?\s*(\d+)/i.exec(S_(c));if(m)out.page=parseInt(m[1],10)});
  if(out.page==null){var m2=/(\d+)/.exec(name);if(m2)out.page=parseInt(m2[1],10)}
  if(out.page==null){out.issues.push({lv:"skip",src:name,row:"-",m:"",t:"No page number found in this sheet - ignored"});return out}
  var page=out.page,hm=Object.assign({},DEF),cat="";
  if(page===41)hm={model:1,rate:3,_x:{}};
  for(var r=1;r<=aoa.length;r++){
    var row=aoa[r-1]||[],cells=[];
    for(var c=0;c<12;c++)cells.push(row[c]===undefined?null:row[c]);
    var txt=cells.map(S_);
    if(!txt.some(function(x){return x}))continue;
    var nf=txt.filter(function(x){return x}).length;
    var ishead=/^(\(?\s*b?\s*model|material)/i.test(txt[0])||txt[1].toLowerCase().indexOf("model")===0||(txt.some(function(x){return /^(new )?(rate|price)\b/i.test(x)})&&txt.some(function(x){return /^(cap|size|pcs|ctn|crtn|carton|picture|image)/i.test(x)}));
    if(ishead&&nf>=2){hm=hmap(cells);continue}
    var joined=txt.join(" ").toUpperCase();
    if((joined.indexOf("MOVERS")>=0&&joined.indexOf("LIFTER")>=0)||(/^.*PAGE\s*NO.*$/.test(joined)&&nf<=3))continue;
    var filled=[];txt.forEach(function(x,i){if(x)filled.push(i)});
    var mi=hm.model!==undefined?hm.model:0;
    if(filled.length===1&&(filled[0]===0||filled[0]===1)&&/[A-Za-z]/.test(txt[filled[0]])){cat=txt[filled[0]];continue}
    if(filled.length===1&&filled[0]>5)continue;
    var model=mi<txt.length?txt[mi]:"";
    if(!model){
      var hv=Object.keys(hm).filter(function(k){return typeof hm[k]==="number"}).map(function(k){return hm[k]});
      for(var j=0;j<2;j++){if(txt[j]&&/[A-Za-z0-9]/.test(txt[j])&&!(hv.indexOf(j)>=0&&j!==mi)){model=txt[j];break}}
      if(!model&&txt[1]&&/[A-Za-z]{2}/.test(txt[1]))model=txt[1];
    }
    if(!model){
      var first8=txt.slice(0,8).filter(function(x){return x});
      if(filled.length===1||first8.every(function(x){return /^(?:\d+\s*NOS|0(?:\.0)?|\.)$/i.test(x)}))continue;
      if(first8.length)out.issues.push({lv:"skip",src:name,row:r,m:"",t:"Row has data but no model code - skipped: "+txt.slice(0,7).join(" | ")});
      continue;
    }
    var hx=(page===47&&(r===19||r===20||r===21))?{model:0,size:1,ctn:2,cap:3,rate:4,_x:{}}:hm;
    var g=function(k){return hx[k]!==undefined&&hx[k]<cells.length?cells[hx[k]]:null};
    var size=S_(g("size")),det=S_(g("details"));
    var xs=[];Object.keys(hm._x||{}).map(Number).sort(function(a,b){return a-b}).forEach(function(j){if(j<cells.length&&S_(cells[j])&&j!==hm.model)xs.push(title(hm._x[j])+": "+S_(cells[j]))});
    if(xs.length)det=(det?det+"; ":"")+xs.join("; ");
    var a=num(g("ctn"),RC),b=num(g("cap"),RP),d=num(g("rate"),RR);
    var ctn=a[0],cerr=a[1],cap=b[0],perr=b[1],rate=d[0],rerr=d[1],notes=[];
    if(hx.rate_new!==undefined){var nr=num(cells[hx.rate_new],RR)[0];
      if(nr!=null){if(rate!=null&&rate!==nr)notes.push("Old rate "+rate);rate=nr}}
    var ctxt=S_(g("ctn"));
    if(cerr)notes.push("Carton: "+cerr);
    else if(ctxt&&!/NOS|NO\b|PCS|^\d+$/i.test(ctxt))notes.push("Carton: "+ctxt);
    if(perr)notes.push("Capacity: "+perr);
    if(rerr)notes.push("Rate: "+rerr);
    if(rate!=null&&rate<=0){rate=null;out.issues.push({lv:"info",src:name,row:r,m:model,t:"Rate is 0 in Excel - imported with blank rate"})}
    else if(rate==null&&!rerr)out.issues.push({lv:"info",src:name,row:r,m:model,t:"No rate in Excel - imported with blank rate"});
    var o={page:page,category:cat,model:model,type:"",size:size,ctn:ctn,cap_kg:cap,rate:rate,details:det,note:notes.join("; "),img:null,_src:name,_n:r};
    out.rows.push(o);
  }
  return out;
}
function dirOf(p){return p.replace(/[^\/]*$/,"")}
function resolve(base,rel){
  if(rel.charAt(0)==="/")return rel.slice(1);
  var parts=dirOf(base).split("/").filter(Boolean);
  rel.split("/").forEach(function(x){if(x==="..")parts.pop();else if(x!=="."&&x!=="")parts.push(x)});
  return parts.join("/");
}
function xml(t){return new DOMParser().parseFromString(t,"application/xml")}
function rels(txt){var m={};Array.prototype.forEach.call(xml(txt).getElementsByTagName("Relationship"),function(e){m[e.getAttribute("Id")]={t:e.getAttribute("Target"),y:e.getAttribute("Type")}});return m}
function ln(el,name){return el.getElementsByTagNameNS("*",name)}
/* returns {sheetName:[{row,off,col,media}]} using the workbook structure */
async function pictures(zip,names){
  var res={};
  var wbx=xml(await zip.file("xl/workbook.xml").async("string"));
  var wbr=rels(await zip.file("xl/_rels/workbook.xml.rels").async("string"));
  var sheets=ln(wbx,"sheet");
  for(var i=0;i<sheets.length;i++){
    var sh=sheets[i],nm=sh.getAttribute("name"),rid=sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id")||sh.getAttribute("r:id");
    var rel=wbr[rid];if(!rel)continue;
    var sp=resolve("xl/workbook.xml",rel.t),rp=dirOf(sp)+"_rels/"+sp.split("/").pop()+".rels";
    if(!zip.file(rp))continue;
    var sr=rels(await zip.file(rp).async("string")),dr=null;
    Object.keys(sr).forEach(function(k){if(/\/drawing$/.test(sr[k].y))dr=sr[k]});
    if(!dr)continue;
    var dp=resolve(sp,dr.t),drp=dirOf(dp)+"_rels/"+dp.split("/").pop()+".rels";
    if(!zip.file(dp)||!zip.file(drp))continue;
    var dx=xml(await zip.file(dp).async("string")),drr=rels(await zip.file(drp).async("string")),list=[];
    ["twoCellAnchor","oneCellAnchor"].forEach(function(tag){
      Array.prototype.forEach.call(ln(dx,tag),function(an){
        var f=ln(an,"from")[0],pic=ln(an,"pic")[0];if(!f||!pic)return;
        var blip=ln(pic,"blip")[0];if(!blip)return;
        var id=blip.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","embed")||blip.getAttribute("r:embed");
        var rr=drr[id];if(!rr)return;
        var col=parseInt(ln(f,"col")[0].textContent,10),row=parseInt(ln(f,"row")[0].textContent,10),ro=ln(f,"rowOff")[0];
        list.push({col:col,row:row+1,off:ro?parseInt(ro.textContent,10):0,media:resolve(dp,rr.t)});
      });
    });
    res[nm]=list;
  }
  return res;
}
async function sha16(buf){var h=await crypto.subtle.digest("SHA-1",buf);return Array.prototype.map.call(new Uint8Array(h),function(b){return("0"+b.toString(16)).slice(-2)}).join("").slice(0,16)}
async function small(buf,type){
  var bmp=await createImageBitmap(new Blob([buf],{type:type}));
  var sc=Math.min(1,520/Math.max(bmp.width,bmp.height)),w=Math.max(1,Math.round(bmp.width*sc)),h=Math.max(1,Math.round(bmp.height*sc));
  var cv=document.createElement("canvas");cv.width=w;cv.height=h;var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,w,h);cx.drawImage(bmp,0,0,w,h);
  if(bmp.close)bmp.close();
  return cv.toDataURL("image/jpeg",0.72);
}
function mime(p){return/\.png$/i.test(p)?"image/png":/\.gif$/i.test(p)?"image/gif":/\.jpe?g$/i.test(p)?"image/jpeg":/\.bmp$/i.test(p)?"image/bmp":/\.webp$/i.test(p)?"image/webp":"application/octet-stream"}
function tok(m){return m.toUpperCase().replace(/[ \-]/g,"").slice(0,6)}
async function linkFromOtherLists(rows){
  var ids=(S.lists||[]).map(function(l){return l.id}).filter(function(i){return i!==S.listId}),all=[];
  for(var k=0;k<ids.length;k++){
    for(var from=0;;from+=1000){
      var r=await sb.from("products").select("page,model,image_path").eq("list_id",ids[k]).not("image_path","is",null).range(from,from+999);
      if(r.error||!r.data)break;all=all.concat(r.data);if(r.data.length<1000)break;
    }
  }
  var ex={},tk={};
  all.forEach(function(p){ex[p.page+"|"+String(p.model).toUpperCase()]=p.image_path;var t=p.page+"|"+tok(String(p.model));if(!tk[t])tk[t]=p.image_path});
  var n=0;
  rows.forEach(function(r){if(r.img)return;var p=ex[r.page+"|"+r.model.toUpperCase()]||tk[r.page+"|"+tok(r.model)];if(p){r.img="path:"+p;n++}});
  try{var u=JSON.parse(localStorage.getItem("upm")||"{}");rows.forEach(function(r){if(r.img&&r.img.indexOf("path:")===0)u[r.img]=r.img.slice(5)});localStorage.setItem("upm",JSON.stringify(u))}catch(e){}
  return n;
}
window.impReadXl=async function(f,out){
  function say(t){out.innerHTML=t}
  say("Loading helpers...");
  await ld("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js",function(){return window.XLSX});
  await ld("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",function(){return window.JSZip});
  say("Opening Excel file ("+Math.round(f.size/1e5)/10+" MB)...");
  var buf=await f.arrayBuffer();
  var wb=XLSX.read(buf,{type:"array"});
  var rows=[],issues=[],sheets=[],byName={};
  wb.SheetNames.forEach(function(sn){
    var ws=wb.Sheets[sn];if(!ws["!ref"]){return}
    var rg=XLSX.utils.decode_range(ws["!ref"]);rg.s.r=0;rg.s.c=0;ws["!ref"]=XLSX.utils.encode_range(rg);
    var aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:null,raw:true,blankrows:true});
    var p=parseSheet(aoa,sn);
    issues=issues.concat(p.issues);
    if(p.rows.length){rows=rows.concat(p.rows);byName[sn]=p;sheets.push("Sheet '"+sn+"' = page "+p.page+": "+p.rows.length+" items")}
    else if(p.page!=null)sheets.push("Sheet '"+sn+"': no items found")
  });
  if(!rows.length)throw new Error("No items found. Each sheet should be one page with a header row (Model, Size, Carton, Capacity, Rate) and a 'PAGE NO' cell or a page number in the sheet name.");
  var images={},nimg=0;
  try{
    say("Looking for photos...");
    var zip=await JSZip.loadAsync(buf),pics=await pictures(zip);
    var names=Object.keys(byName),total=0;
    names.forEach(function(n){total+=(pics[n]||[]).length});
    var done=0,cache={},uniq={};
    for(var ni=0;ni<names.length;ni++){
      var nm=names[ni],p=byName[nm],A=(pics[nm]||[]).filter(function(t){return t.col>=4&&t.col<=12});
      if(!A.length)continue;
      var prods=p.rows,first=prods[0]._n;
      A.sort(function(a,b){return a.row-b.row||a.off-b.off});
      A=A.filter(function(t){return t.row>=first-1});
      var seen={},B=[];A.forEach(function(t){if(seen[t.row])return;seen[t.row]=1;B.push(t)});
      for(var k=0;k<B.length;k++){
        var t=B[k],hh=cache[t.media];
        if(!hh){
          done++;if(done%5===0)say("Reading photos "+done+" of "+A.length+" (sheet "+(ni+1)+"/"+names.length+")...");
          var fl=zip.file(t.media);if(!fl)continue;
          var bytes=await fl.async("arraybuffer");
          hh=await sha16(bytes);cache[t.media]=hh;
          if(!images[hh]){try{images[hh]=await small(bytes,mime(t.media));nimg++}catch(e){hh=null;cache[t.media]=null;issues.push({lv:"note",src:nm,row:t.row,m:"",t:"A photo could not be read (unsupported picture type) - skipped"})}}
        }
        if(!hh)continue;
        var end=k+1<B.length?B[k+1].row-1:t.row+12;
        prods.forEach(function(r){if(r._n>=t.row&&r._n<=end)r.img=hh});
      }
    }
  }catch(e){issues.push({lv:"note",src:"Photos",row:"-",m:"",t:"Photos could not be read ("+(e.message||e)+") - importing rows without photos"})}
  rows=rows.filter(function(r){return/[A-Za-z0-9]{2}/.test(r.model)&&r.model.charAt(0)!=="="});
  if(!nimg&&S.lists&&S.lists.length>1){
    say("No photos in this file - looking for matching photos in your other price list...");
    try{var n=await linkFromOtherLists(rows);sheets.push(n?"Photos: "+n+" items matched to photos already stored in your other price list":"Photos: none found in your other price list")}catch(e){}
  }
  var used={};rows.forEach(function(r){if(r.img&&images[r.img])used[r.img]=images[r.img]});
  S.imp={rows:rows,images:nimg?used:null,issues:issues,sheets:sheets.slice(0,80)};
  if(nimg)sheets.unshift(Object.keys(used).length+" different photos found");
  S.imp.sheets=sheets.slice(0,80);
  impShow();
};
impRead=async function(el){
  var f=el.files[0];if(!f)return;
  var n=f.name.toLowerCase();
  if(/\.xlsx$/.test(n)||/\.xlsm$/.test(n)){
    var out=$("#i_out");out.innerHTML="Reading...";
    try{await window.impReadXl(f,out)}catch(e){out.innerHTML='<div class="err">Could not read this file: '+esc(e.message||e)+"</div>"}
    el.value="";return;
  }
  return oldRead(el);
};
window._xlParse=parseSheet;
})();
