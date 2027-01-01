/* PDF for client: same look as the original Movers and Lifter price list pages */
(function(){
var _pv=pagesView;
pagesView=function(){
  return _pv().replace('<button class="btn sec" onclick="expM()">Export</button>','<button class="btn" onclick="pdfM()">&#128196; PDF</button><button class="btn sec" onclick="expM()">Export</button>');
};
var DEF_TITLE="MOVERS AND LIFTERS PRICE LIST";
function lsGet(){try{return localStorage.getItem("pdfTitle")||DEF_TITLE}catch(e){return DEF_TITLE}}
function lsSet(v){try{localStorage.setItem("pdfTitle",v)}catch(e){}}
function ls(src,ok){return new Promise(function(res,rej){if(ok())return res();var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=function(){rej(new Error("Could not load the PDF library (internet needed)"))};document.head.appendChild(s)})}
function libs(){
  return ls("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",function(){return window.jspdf&&window.jspdf.jsPDF}).then(function(){
    return ls("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js",function(){return window.jspdf.jsPDF.API.autoTable});
  });
}
function clean(s){return String(s==null?"":s).replace(/[^\x20-\x7E\u00A0-\u00FF]/g,"?")}
function parsePages(txt,avail){
  txt=String(txt||"").trim().toLowerCase();
  if(txt==="all")return avail.slice();
  var out={};
  txt.split(/[,\s]+/).forEach(function(t){
    if(!t)return;
    var m=t.match(/^(\d+)\s*-\s*(\d+)$/);
    if(m){var a=+m[1],b=+m[2];if(a>b){var x=a;a=b;b=x}avail.forEach(function(p){if(p>=a&&p<=b)out[p]=1})}
    else if(/^\d+$/.test(t)&&avail.indexOf(+t)>=0)out[+t]=1;
  });
  return Object.keys(out).map(Number).sort(function(a,b){return a-b});
}
window.pdfM=function(){
  var pg=pages();
  $("#modal").innerHTML='<div class="modal"><div class="box"><h2>PDF for client</h2>'
   +'<label>Which pages?</label><input id="pd_pg" value="'+(S.page||"")+'" placeholder="e.g. 5   or   5,8-10   or   all" oninput="pdfCount()">'
   +'<div class="bar" style="margin-top:6px"><button class="btn sec sm" onclick="pdfSet(\'cur\')">This page</button><button class="btn sec sm" onclick="pdfSet(\'all\')">All pages</button></div>'
   +'<div class="small" id="pd_n"></div>'
   +'<label>Heading on the PDF</label><input id="pd_t" value="'+esc(lsGet())+'">'
   +'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pd_rate" checked style="width:auto"> Show rates</label>'
   +'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pd_sep" style="width:auto"> Separate PDF file for each page</label>'
   +'<div class="small">Pages available: '+esc(pg.length?pg.join(", "):"none")+'</div>'
   +'<div class="small" id="pd_st"></div><div id="pd_out"></div>'
   +'<div class="acts"><button class="btn" id="pd_go" onclick="pdfGo()">Create PDF</button><button class="btn sec" onclick="closeM()">Close</button></div></div></div>';
  pdfCount();
};
window.pdfSet=function(k){$("#pd_pg").value=k==="all"?"all":String(S.page||"");pdfCount()};
window.pdfCount=function(){
  var a=parsePages($("#pd_pg").value,pages());
  $("#pd_n").textContent=a.length?a.length+" page(s): "+(a.length>12?a.slice(0,12).join(", ")+" ...":a.join(", ")):"No valid page chosen";
};
function blobToData(b){return new Promise(function(res,rej){var f=new FileReader;f.onload=function(){res(f.result)};f.onerror=rej;f.readAsDataURL(b)})}
function toJpeg(dataUrl){
  return new Promise(function(res){
    var im=new Image;
    im.onload=function(){
      var k=Math.min(1,500/Math.max(im.width,im.height)),c=document.createElement("canvas");
      c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
      var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      res({d:c.toDataURL("image/jpeg",.85),w:c.width,h:c.height});
    };
    im.onerror=function(){res(null)};
    im.src=dataUrl;
  });
}
window.PDFX={fetchImg:async function(path){
  var u=S.imgs[path];
  if(!u){var r=await sb.storage.from("product-images").createSignedUrls([path],600);u=r.data&&r.data[0]&&r.data[0].signedUrl;if(u)S.imgs[path]=u}
  if(!u)return null;
  var resp=await fetch(u);if(!resp.ok)return null;
  return toJpeg(await blobToData(await resp.blob()));
}};
async function loadImgs(paths,onp){
  var out={},i=0,done=0;
  async function worker(){
    while(i<paths.length){
      var p=paths[i++];
      try{out[p]=await window.PDFX.fetchImg(p)}catch(e){out[p]=null}
      done++;onp(done,paths.length);
    }
  }
  var w=[];for(var k=0;k<5;k++)w.push(worker());
  await Promise.all(w);
  return out;
}
function drawPage(doc,pn,opt,imgs,logo){
  var rows=S.products.filter(function(p){return p.page===pn}),cats=[];
  rows.forEach(function(r){if(cats.indexOf(r.category)<0)cats.push(r.category)});
  var BLUE=[0,0,190],RED=[220,0,0],rate=opt.rate;
  var nc=rate?6:5;
  var colHead=["MODEL NO","SIZE","PCS/CTN","CAP"];if(rate)colHead.push("RATE");colHead.push("IMAGE");
  var hs={textColor:RED,fontStyle:"bold",halign:"center",fontSize:8.5};
  var body=[];
  cats.forEach(function(c,ci){
    body.push([{content:clean(c)||" ",colSpan:nc,styles:{textColor:RED,fontStyle:"bold",halign:"center",fontSize:9,minCellHeight:8}}]);
    if(ci===0)body.push(colHead.map(function(h){return{content:h,styles:hs}}));
    var rs=rows.filter(function(r){return r.category===c});
    rs.forEach(function(r,k){
      var cell=function(t,extra){return{content:clean(t),styles:Object.assign({textColor:BLUE,fontStyle:"bold",halign:"center"},extra||{})}};
      var row=[cell(r.model),cell(r.size),cell(r.ctn==null?"":r.ctn+" NOS"),cell(r.cap_kg==null?"":r.cap_kg+"KGS")];
      if(rate)row.push(cell(r.rate==null?"":Number(r.rate).toFixed(2)));
      if(k===0||rs[k-1].image_path!==r.image_path){
        var span=1;while(k+span<rs.length&&rs[k+span].image_path===r.image_path)span++;
        row.push({content:"",rowSpan:span,img:r.image_path||null});
      }
      body.push(row);
    });
  });
  var cw=rate?[46,28,19,19,18,40]:[52,32,22,22,42];
  var colStyles={};cw.forEach(function(w,i){colStyles[i]={cellWidth:w}});
  var titleRow=[{content:"",logo:true,styles:{minCellHeight:19}},{content:clean(opt.title),colSpan:nc-2,styles:{textColor:RED,fontStyle:"bold",halign:"center",valign:"middle",fontSize:11}},{content:"PAGE NO."+pn,styles:{textColor:RED,fontStyle:"bold",halign:"center",valign:"middle",fontSize:9}}];
  doc.autoTable({
    head:[titleRow],body:body,startY:16,margin:{top:16,left:20,right:20,bottom:12},theme:"grid",tableWidth:cw.reduce(function(a,b){return a+b},0),
    styles:{font:"helvetica",fontSize:8.5,cellPadding:1.6,valign:"middle",lineColor:[0,0,0],lineWidth:.25,minCellHeight:12,textColor:BLUE},
    headStyles:{fillColor:[255,255,255],lineColor:[0,0,0],lineWidth:.25},
    bodyStyles:{fillColor:[255,255,255]},columnStyles:colStyles,
    didDrawCell:function(d){
      var raw=d.cell.raw;if(!raw||typeof raw!=="object")return;
      var im=null;
      if(raw.logo)im=logo;else if(raw.img)im=imgs[raw.img];
      if(!im)return;
      var pad=1.2,w=d.cell.width-2*pad,h=d.cell.height-2*pad,k=Math.min(w/im.w,h/im.h),iw=im.w*k,ih=im.h*k;
      doc.addImage(im.d,"JPEG",d.cell.x+pad+(w-iw)/2,d.cell.y+pad+(h-ih)/2,iw,ih);
    }
  });
}
async function buildDoc(pagesArr,opt,imgs,logo){
  var J=window.jspdf.jsPDF,doc=new J({unit:"mm",format:"a4",orientation:"portrait"});
  pagesArr.forEach(function(pn,i){if(i>0)doc.addPage();drawPage(doc,pn,opt,imgs,logo)});
  return doc.output("blob");
}
function nameFor(a){return "G-Star-Price-List-"+(a.length===1?"Page-"+a[0]:"Pages-"+a[0]+"-to-"+a[a.length-1])+".pdf"}
window.pdfGo=async function(){
  var st=$("#pd_st"),out=$("#pd_out"),btn=$("#pd_go");
  var a=parsePages($("#pd_pg").value,pages());
  if(!a.length){st.textContent="Choose at least one page that exists.";return}
  var opt={rate:$("#pd_rate").checked,title:$("#pd_t").value.trim()||DEF_TITLE},sep=$("#pd_sep").checked;
  lsSet(opt.title);
  btn.disabled=true;out.innerHTML="";st.textContent="Loading PDF tools...";
  try{
    await libs();
    var paths=[];
    S.products.forEach(function(p){if(a.indexOf(p.page)>=0&&p.image_path&&paths.indexOf(p.image_path)<0)paths.push(p.image_path)});
    var imgs=await loadImgs(paths,function(d,n){st.textContent="Loading photos "+d+" of "+n+"..."});
    var logo=await toJpeg(LOGO);
    var files=[];
    if(sep){
      for(var i=0;i<a.length;i++){st.textContent="Making PDF "+(i+1)+" of "+a.length+"...";files.push({name:nameFor([a[i]]),blob:await buildDoc([a[i]],opt,imgs,logo)})}
    }else{
      st.textContent="Making PDF ("+a.length+" page"+(a.length>1?"s":"")+")...";
      files.push({name:nameFor(a),blob:await buildDoc(a,opt,imgs,logo)});
    }
    S.pdfOut=files;
    var missing=paths.filter(function(p){return !imgs[p]}).length;
    st.textContent="Ready."+(missing?" "+missing+" photo(s) could not be loaded and are blank.":"");
    var h="";
    files.forEach(function(f,i){
      h+='<div class="card" style="margin-top:8px"><b>'+esc(f.name)+'</b> <span class="small">'+Math.round(f.blob.size/1024)+' KB</span><div class="acts" style="margin-top:6px"><button class="btn sm" onclick="pdfShare('+i+')">Share / Send</button><button class="btn sec sm" onclick="pdfSave('+i+')">Download</button></div></div>';
    });
    if(files.length>1)h+='<div class="acts"><button class="btn" onclick="pdfShare(-1)">Share all</button></div>';
    out.innerHTML=h;
  }catch(e){st.textContent="Could not make the PDF: "+(e.message||e)}
  btn.disabled=false;
};
window.pdfSave=function(i){
  var f=S.pdfOut[i],u=URL.createObjectURL(f.blob),a=document.createElement("a");
  a.href=u;a.download=f.name;document.body.appendChild(a);a.click();
  setTimeout(function(){a.remove();URL.revokeObjectURL(u)},4000);
};
window.pdfShare=async function(i){
  var list=i<0?S.pdfOut:[S.pdfOut[i]];
  var files=list.map(function(f){return new File([f.blob],f.name,{type:"application/pdf"})});
  try{
    if(navigator.canShare&&navigator.canShare({files:files})){await navigator.share({files:files,title:list[0].name});return}
  }catch(e){if(e&&e.name==="AbortError")return}
  toast("Sharing is not supported here - saving to your phone instead.");
  list.forEach(function(f,k){window.pdfSave(i<0?k:i)});
};
})();
