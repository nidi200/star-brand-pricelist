/* Tolerant import: reads every sheet once, lists each problem, imports what is usable */
(function(){
var MAP={page:"page",pageno:"page",pagenumber:"page",pg:"page",category:"category",cat:"category",group:"category",model:"model",modelno:"model",modelnumber:"model",modelcode:"model",code:"model",itemcode:"model",item:"model",article:"model",partno:"model",type:"type",size:"size",carton:"ctn",cartonqty:"ctn",cartonqtynos:"ctn",ctn:"ctn",ctnqty:"ctn",qty:"ctn",capacity:"cap_kg",capacitykg:"cap_kg",capkg:"cap_kg",cap:"cap_kg",loadcapacity:"cap_kg",rate:"rate",price:"rate",mrp:"rate",wholesalerate:"rate",wsrate:"rate",details:"details",detail:"details",description:"details",note:"note",checknote:"note",notes:"note",remark:"note",remarks:"note"};
function key(h){return MAP[String(h==null?"":h).toLowerCase().replace(/[^a-z]/g,"")]}
function num(v){if(v==null||v==="")return{v:null};if(typeof v==="number")return isFinite(v)?{v:v}:{bad:1};var s=String(v).replace(/[₹,]/g,"").replace(/rs\.?/ig,"").trim();if(s===""||s==="-")return{v:null};var n=Number(s);return isNaN(n)?{bad:1}:{v:n}}
function txt(v){return v==null?"":String(v).trim()}
function lowIsHelper(s){return /^[=#]/.test(s)||s.indexOf("#N/A")===0||s.indexOf("#REF")===0||s.indexOf("#VALUE")===0}
/* turn raw rows (array of {k:value}) into clean rows + issue list */
function build(raw,src,images,hasPageCol,sheetPage){
  var rows=[],issues=[];
  raw.forEach(function(it){
    var o=it.o,rn=it.n,model=txt(o.model);
    var any=Object.keys(o).some(function(k){return k!=="img"&&txt(o[k])!==""});
    if(!any)return;
    if(!model){issues.push({lv:"skip",src:src,row:rn,m:"",t:"No model code - row skipped"+(txt(o.category)?" (category: "+txt(o.category)+")":"")});return}
    if(lowIsHelper(model)){issues.push({lv:"skip",src:src,row:rn,m:model,t:"Looks like a formula or helper cell - skipped"});return}
    var pg=num(o.page),w=[];
    var page=pg.v;
    if(pg.bad||page!=null&&(page<1||page>1000||Math.floor(page)!==page)){w.push("Page '"+txt(o.page)+"' is not valid");page=null}
    if(page==null&&sheetPage)page=sheetPage;
    var ct=num(o.ctn),cp=num(o.cap_kg!=null?o.cap_kg:o.cap),rt=num(o.rate);
    function chk(r,label){if(r.bad){w.push(label+" '"+txt(label==="Rate"?o.rate:label==="Carton"?o.ctn:(o.cap_kg!=null?o.cap_kg:o.cap))+"' is not a number - left blank");return null}if(r.v!=null&&r.v<0){w.push(label+" is negative - left blank");return null}return r.v}
    var c=chk(ct,"Carton"),k=chk(cp,"Capacity"),r=chk(rt,"Rate");
    if(rt.v==null&&!rt.bad)w.push("No rate (price) - imported with blank rate");
    var row={page:page,category:txt(o.category!=null?o.category:o.cat),model:model,type:txt(o.type),size:txt(o.size),ctn:c,cap_kg:k,rate:r,details:txt(o.details!=null?o.details:o.det),note:txt(o.note),img:o.img||null,_src:src,_n:rn};
    rows.push(row);
    w.forEach(function(t){issues.push({lv:t.indexOf("No rate")===0?"info":"warn",src:src,row:rn,m:model,t:t})});
    if(page==null)issues.push({lv:"nopage",src:src,row:rn,m:model,t:"No page number"});
  });
  return{rows:rows,issues:issues};
}
function findHeader(aoa){
  var best=null;
  for(var i=0;i<Math.min(aoa.length,25);i++){
    var m={},cnt=0,hasModel=false;
    (aoa[i]||[]).forEach(function(h,c){var k=key(h);if(k&&m[k]===undefined){m[k]=c;cnt++;if(k==="model")hasModel=true}});
    if(hasModel&&cnt>=2&&(!best||cnt>best.cnt))best={i:i,m:m,cnt:cnt};
  }
  return best;
}
function fromAoa(aoa,src,sheetPage){
  var h=findHeader(aoa);if(!h)return null;
  var raw=[];
  for(var r=h.i+1;r<aoa.length;r++){
    var o={};Object.keys(h.m).forEach(function(k){o[k]=aoa[r][h.m[k]]});
    raw.push({o:o,n:r+1});
  }
  return build(raw,src,null,h.m.page!==undefined,h.m.page===undefined?sheetPage:null);
}
function csvRows(t){return csvParse(t)}
function sheetPageFrom(name){var m=String(name).match(/(\d{1,3})\s*$/)||String(name).match(/^\s*(?:page|pg|p)?\s*[-_.]?\s*(\d{1,3})\b/i);return m?Number(m[1]):null}
function show(){
  var out=$("#i_out"),im=S.imp,rows=im.rows,iss=im.issues,sheets=im.sheets||[];
  var nop=rows.filter(function(r){return r.page==null}).length;
  var ok=rows.length-nop;
  var pg={};rows.forEach(function(r){if(r.page!=null)pg[r.page]=1});
  var pl=Object.keys(pg).map(Number).sort(function(a,b){return a-b});
  var skipped=iss.filter(function(x){return x.lv==="skip"}).length;
  var warn=iss.filter(function(x){return x.lv==="warn"}).length;
  var norate=iss.filter(function(x){return x.lv==="info"}).length;
  var h='<div class="card"><b>'+ok+'</b> items ready to import'+(pl.length?" on page(s) "+esc(pl.join(", ")):"")+(im.images?", "+Object.keys(im.images).length+" photos":"");
  if(sheets.length)h+='<div class="small" style="margin-top:6px">'+sheets.map(function(s){return esc(s)}).join("<br>")+'</div>';
  h+='<div class="small" style="margin-top:6px">'+(norate?norate+" without a rate (will import with blank rate). ":"")+(warn?warn+" with a bad number (number left blank). ":"")+(skipped?skipped+" rows skipped (no model). ":"")+(nop?nop+" rows have no page number.":"")+'</div>';
  if(nop){
    h+='<div class="err" style="margin-top:8px">'+nop+' row(s) have no page number. Type the page number for them:<div style="display:flex;gap:8px;margin-top:6px"><input id="i_pgn" type="number" min="1" max="1000" placeholder="Page no." style="width:110px"><button class="btn sec" onclick="impSetPage()">Use this page</button></div></div>';
  }
  var list=iss.slice(0,60);
  if(list.length){
    h+='<details style="margin-top:10px"'+(skipped||warn?" open":"")+'><summary><b>What I found ('+iss.length+')</b></summary><div class="small" style="max-height:220px;overflow:auto;margin-top:6px">';
    list.forEach(function(x){
      var ic=x.lv==="skip"?"⛔":x.lv==="info"?"ℹ️":"⚠️";
      h+=ic+" "+esc(x.src)+" row "+x.row+(x.m?" ("+esc(x.m)+")":"")+": "+esc(x.t)+"<br>";
    });
    var more=iss.length-list.length;
    if(more>0)h+="...and "+more+" more.";
    h+='</div></details>';
  }
  h+='<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="i_rep" checked style="width:auto"> Replace items already on these pages</label><div class="small">Unchecked: the rows are added next to existing ones.</div><div class="acts"><button class="btn" id="i_go" '+(ok&&!nop?"":"disabled")+' onclick="impGo2()">Publish '+ok+' items to cloud</button></div>'+(nop&&ok?'<div class="small">Set a page number for the rows above, or Publish will stay off.</div>':"")+'</div>';
  out.innerHTML=h;
}
window.impSetPage=function(){var v=Number($("#i_pgn").value);if(!(v>=1&&v<=1000&&Math.floor(v)===v)){alert("Type a page number from 1 to 1000");return}
  S.imp.rows.forEach(function(r){if(r.page==null)r.page=v});
  S.imp.issues=S.imp.issues.filter(function(x){return x.lv!=="nopage"});show()};
window.impGo2=function(){S.imp.rows=S.imp.rows.filter(function(r){return r.page!=null});return impGo()};
impRead=async function(el){
  var f=el.files[0];if(!f)return;
  var out=$("#i_out");out.innerHTML="Reading...";
  try{
    var n=f.name.toLowerCase(),rows=[],issues=[],images=null,sheets=[];
    if(n.endsWith(".json")){
      var j=JSON.parse(await f.text()),arr=Array.isArray(j)?j:(j.rows||j.items||j.data||j.products);
      if(!arr||!arr.length)throw new Error("No rows found in this JSON file");
      images=(!Array.isArray(j)&&j.images)||null;
      var raw=arr.map(function(o,i){var k={};Object.keys(o).forEach(function(h){var m=key(h);if(m&&k[m]===undefined)k[m]=o[h]});if(o.img&&images&&images[o.img])k.img=o.img;else if(o.img&&images)issues.push({lv:"warn",src:"JSON",row:i+1,m:txt(o.model),t:"Photo '"+o.img+"' not found in file - no photo"});return{o:k,n:i+1}});
      var b=build(raw,"JSON");rows=b.rows;issues=issues.concat(b.issues);sheets.push("JSON file: "+arr.length+" rows");
    }else if(n.endsWith(".csv")){
      var a=csvRows(await f.text()),r1=fromAoa(a,"CSV");
      if(!r1)throw new Error("Could not find a header row with a Model column. First row should be like: Page, Category, Model, Type, Size, Carton, Capacity, Rate");
      rows=r1.rows;issues=r1.issues;sheets.push("CSV: "+rows.length+" rows");
    }else{
      await lib("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");
      var wb=XLSX.read(await f.arrayBuffer());
      wb.SheetNames.forEach(function(sn){
        var aoa=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:"",raw:true});
        var r2=fromAoa(aoa,sn,sheetPageFrom(sn));
        if(!r2){sheets.push("Sheet '"+sn+"': no Model column found - ignored");return}
        rows=rows.concat(r2.rows);issues=issues.concat(r2.issues);
        sheets.push("Sheet '"+sn+"': "+r2.rows.length+" items read");
      });
      if(!rows.length)throw new Error("No sheet has a Model column. Each sheet needs a header row such as: Page, Category, Model No., Type, Size, Carton qty, Capacity, Rate.");
    }
    if(!rows.length)throw new Error("No usable rows found");
    S.imp={rows:rows,images:images,issues:issues,sheets:sheets};
    show();
  }catch(e){out.innerHTML='<div class="err">Could not read this file: '+esc(e.message||e)+"</div>"}
  el.value="";
};
})();
