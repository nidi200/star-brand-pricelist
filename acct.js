/* Multi price-list access: list chips + Both view, per-viewer lists, bulk client accounts */
(function(){
S.pick=null;S.cmp=false;S.all=null;S.aq="";S.alim=30;
function short(n){return String(n).replace(/^\s*G\s*Star(\s*Price\s*List)?\s*/i,"")||String(n)}
function boxes(pfx,sel){return S.lists.map(function(l){return'<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" data-lb="'+pfx+'" value="'+l.id+'"'+(sel.indexOf(l.id)>=0?" checked":"")+' style="width:auto"> '+esc(l.name)+"</label>"}).join("")}
function getLists(pfx){return Array.prototype.map.call(document.querySelectorAll('input[data-lb="'+pfx+'"]:checked'),function(x){return x.value})}
async function fn2(body){var s=(await sb.auth.getSession()).data.session,tok=s?s.access_token:CFG.key;try{var r=await fetch(CFG.url+"/functions/v1/admin-users",{method:"POST",headers:{"Content-Type":"application/json",apikey:CFG.key,Authorization:"Bearer "+tok},body:JSON.stringify(body)});var j=await r.json().catch(function(){return{}});return r.ok&&j.ok?j:{ok:false,error:j.error||"Server error "+r.status}}catch(e){return{ok:false,error:"No internet connection."}}}
function dl2(name,text){var b=new Blob(["\uFEFF"+text],{type:"text/csv"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function csvq(v){return'"'+String(v==null?"":v).replace(/"/g,'""')+'"'}
function lname(ids){return(ids||[]).map(function(i){var l=S.lists.filter(function(x){return x.id===i})[0];return l?short(l.name):null}).filter(Boolean).join(", ")}

/* ---------- keep the chosen list across refresh / realtime ---------- */
var _la=loadAll,_cl=cleanup,_pv=pagesView,_r=render;
loadAll=async function(){S.all=null;await _la();if(S.pick&&S.pick!==S.listId&&S.lists.some(function(x){return x.id===S.pick})){S.listId=S.pick;S.products=await fetchProducts(S.pick);var pg=pages();if(pg.indexOf(S.page)<0)S.page=pg[0]||null}};
cleanup=function(){S.pick=null;S.cmp=false;S.all=null;_cl()};
onList=async function(){try{var l=await sb.from("price_lists").select("*").order("created_at");if(l.error)return;S.lists=l.data;S.all=null;if(S.pick&&!S.lists.some(function(x){return x.id===S.pick}))S.pick=null;var c=S.lists.filter(function(x){return x.is_current})[0]||S.lists[0],want=S.pick||(c&&c.id)||null;if(want!==S.listId){S.listId=want;S.products=want?await fetchProducts(want):[];S.page=pages()[0]||null;if(!S.pick&&want)toast("The Admin switched the price list")}synced();softRender()}catch(e){}};

/* ---------- list chips + Both view on the Price List screen ---------- */
function chips(){
  if(S.lists.length<2)return"";
  var h='<div class="bar" style="flex-wrap:wrap">';
  S.lists.forEach(function(l){var on=!S.cmp&&l.id===S.listId;h+='<button class="btn '+(on?"":"sec ")+'sm" onclick="switchTo(\''+l.id+'\')">'+esc(short(l.name))+"</button>"});
  return h+'<button class="btn '+(S.cmp?"":"sec ")+'sm" onclick="switchTo(\'both\')">Both lists</button></div>'
}
window.switchTo=async function(id){
  if(id==="both"){S.cmp=true;render();return}
  S.cmp=false;S.pick=id;
  if(id!==S.listId){try{S.listId=id;S.products=await fetchProducts(id);S.page=pages()[0]||null}catch(e){bad("Could not load that list");return}}
  render();window.scrollTo(0,0)
};
pagesView=function(){
  if(S.cmp&&S.lists.length>1)return chips()+'<h2>Both price lists</h2><div class="card"><input id="cq" placeholder="Type a code, e.g. 22100J or swivel" autocomplete="off" oninput="S.cq=this.value;cmpDraw()" value="'+esc(S.cq||"")+'" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px"><div class="bar" style="margin:8px 0 0"><select id="cp" onchange="S.cpg=this.value;cmpDraw()"><option value="">All pages</option></select></div><div class="small" id="cmsg"></div></div><div id="cbox"></div>';
  return chips()+_pv()
};
render=function(){_r();if(S.tab==="pages"&&S.cmp&&S.lists.length>1)cmpShow()};
async function cmpShow(){
  var box=$("#cbox");if(!box)return;
  if(!S.all){box.innerHTML='<div class="card">Loading both lists...</div>';try{var a={};for(var i=0;i<S.lists.length;i++){var id=S.lists[i].id;a[id]=id===S.listId?S.products:await fetchProducts(id)}S.all=a}catch(e){box.innerHTML='<div class="err">Could not load the lists. Tap the status pill to refresh.</div>';return}}
  cmpDraw()
}
window.cmpDraw=function(){
  var box=$("#cbox");if(!box||!S.all)return;
  var ids=S.lists.map(function(l){return l.id}),map={},order=[],pgs={};
  ids.forEach(function(id){(S.all[id]||[]).forEach(function(p){pgs[p.page]=1;var k=p.page+"|"+norm(p.model)+"|"+norm(p.size||"");var e=map[k];if(!e){e=map[k]={p:p,r:{}};order.push(k)}e.r[id]=p})});
  var sel=$("#cp"),pl=Object.keys(pgs).map(Number).sort(function(a,b){return a-b});
  if(sel&&sel.options.length!==pl.length+1){sel.innerHTML='<option value="">All pages</option>'+pl.map(function(p){return'<option value="'+p+'"'+(String(p)===S.cpg?" selected":"")+">Page "+p+"</option>"}).join("")}
  var t=(S.cq||"").trim().split(/\s+/).map(norm).filter(Boolean),pf=S.cpg||"";
  var a=order.filter(function(k){var p=map[k].p;if(pf&&String(p.page)!==pf)return false;var h=norm([p.model,p.category,p.type,p.size,p.details].join(" "));return t.every(function(x){return h.indexOf(x)>=0})});
  var m=$("#cmsg");if(m)m.textContent=a.length?a.length+" item(s)":"No match found";
  box.innerHTML=a.slice(0,80).map(function(k){
    var e=map[k],p=e.p,img=null;
    ids.forEach(function(id){if(!img&&e.r[id]&&e.r[id].image_path)img=e.r[id].image_path});
    var rates=S.lists.map(function(l){var q=e.r[l.id];return'<div><b>'+esc(short(l.name))+':</b> '+(q?"Rs "+money(q.rate):'<span class="small">not in this list</span>')+"</div>"}).join("");
    return'<div class="res">'+imgTag(img)+'<div style="flex:1;min-width:0"><div class="m">'+esc(p.model)+'</div><div class="rate" style="font-size:16px">'+rates+"</div><div>"+chip("Size: ",p.size)+chip("Carton: ",null!=p.ctn?p.ctn+" nos":"")+chip("Capacity: ",null!=p.cap_kg?p.cap_kg+" kg":"")+chip("",p.type)+chip("Page ",p.page)+'</div><div class="small">'+esc(p.category)+"</div></div></div>"
  }).join("")+(a.length>80?'<div class="small" style="padding:10px">Showing first 80 - type more to narrow down.</div>':"");
  fillImages()
};

/* ---------- Accounts ---------- */
function card(p){
  var main=S.me.is_main,self=p.id===S.me.id,locked=p.is_main||p.role==="admin"&&!main&&!self;
  var h='<div class="card"><b>'+esc(p.full_name||p.username)+"</b> <span class='small'>@"+esc(p.username)+"</span>"+(p.is_main?'<span class="tag main">main admin</span>':"")+'<span class="tag'+(p.active?"":" off")+'">'+(p.active?"active":"deactivated")+'</span><div class="small">Last login: '+fmt(p.last_login)+"</div>";
  if(p.role==="viewer")h+='<div class="small" style="margin-top:4px">Can see: '+(lname(p.list_ids)?"<b>"+esc(lname(p.list_ids))+"</b>":'<b style="color:#b00020">no price list (cannot see anything)</b>')+"</div>";
  else h+='<div class="small" style="margin-top:4px">Sees all price lists</div>';
  h+='<div class="bar" style="margin-top:8px"><select '+(locked?"disabled":"")+" onchange=\"acctRole('"+p.id+"',this.value)\">"+[["viewer","View Only"],["editor","Editor"],["admin","Admin"]].filter(function(r){return r[0]!=="admin"||main||p.role==="admin"}).map(function(r){return'<option value="'+r[0]+'"'+(p.role===r[0]?" selected":"")+">"+r[1]+"</option>"}).join("")+"</select></div>";
  if(!(locked&&!p.is_main))h+='<div class="acts">'+(p.role==="viewer"?"<button class=\"btn sec sm\" onclick=\"acctLists('"+p.id+"')\">Price lists</button>":"")+'<button class="btn sec sm" onclick="acctName(\''+p.id+"')\">Rename</button><button class=\"btn sec sm\" onclick=\"acctPw('"+p.id+"')\">Reset password</button>"+(self||p.is_main?"":'<button class="btn sec sm" onclick="acctAct(\''+p.id+"',"+!p.active+')">'+(p.active?"Deactivate":"Activate")+'</button><button class="btn red sm" onclick="acctDel(\''+p.id+"')\">Delete</button>")+"</div>";
  return h+"</div>"
}
function listHtml(){
  var q=(S.aq||"").trim().toLowerCase(),a=S.profiles.filter(function(p){return!q||(p.full_name||"").toLowerCase().indexOf(q)>=0||p.username.toLowerCase().indexOf(q)>=0});
  return'<div class="small" style="margin:6px 2px">'+a.length+" of "+S.profiles.length+" accounts</div>"+a.slice(0,S.alim).map(card).join("")+(a.length>S.alim?'<div class="acts"><button class="btn sec" onclick="S.alim+=40;acctDrawList()">Show more</button></div>':"")
}
window.acctDrawList=function(){var e=$("#alist");if(e)e.innerHTML=listHtml()};
window.acctQ=function(v){S.aq=v;S.alim=30;acctDrawList()};
accountsView=function(){
  var main=S.me.is_main;
  return'<h2>Accounts &amp; permissions</h2><div class="card small"><b>View Only</b>: can only search and view the price lists you tick for them (good for clients). <b>Editor</b>: add and edit products and prices, import, bulk update; sees all lists. <b>Admin</b>: everything. Only the main Admin can create or change other Admins.</div><div class="bar"><button class="btn" onclick="bulkAcctM()">+ Bulk create clients</button><button class="btn sec" onclick="acctCsv()">Download account list</button></div><details class="card"><summary><b>Create one account</b></summary><label>Name</label><input id="a_n"><label>Username (letters, numbers, . _ -)</label><input id="a_u" autocapitalize="none"><label>Permission</label><select id="a_r"><option value="viewer">View Only</option><option value="editor">Editor</option>'+(main?'<option value="admin">Admin</option>':"")+'</select><label>Price lists they can see (needed for View Only)</label>'+boxes("a_l",[])+'<label>Password (8+ characters)</label><input id="a_p" type="text" autocomplete="off"><div class="small">Tell the person their password in person. They can change it in Settings.</div><div class="err" id="a_e"></div><div class="acts"><button class="btn" onclick="acctNew()">Create account</button></div></details><div class="card"><input id="aq" placeholder="Search name or username" value="'+esc(S.aq)+'" oninput="acctQ(this.value)"></div><div id="alist">'+listHtml()+"</div>"
};
acctNew=async function(){var e=$("#a_e");e.textContent="Creating...";var r=await fn2({action:"create",full_name:$("#a_n").value,username:$("#a_u").value,role:$("#a_r").value,password:$("#a_p").value,list_ids:getLists("a_l")});if(r.ok){await loadAll();render();toast("Account created")}else e.textContent=r.error};
window.acctLists=function(id){var p=S.profiles.filter(function(x){return x.id===id})[0];$("#modal").innerHTML='<div class="modal"><div class="box"><h2>Price lists: '+esc(p.full_name||p.username)+'</h2><div class="small">This person can only see the lists ticked here.</div>'+boxes("e_l",p.list_ids||[])+'<div class="acts"><button class="btn" onclick="acctListsSave(\''+id+'\')">Save</button><button class="btn sec" onclick="closeM()">Cancel</button></div></div></div>'};
window.acctListsSave=async function(id){if(await acctCall({action:"update",id:id,list_ids:getLists("e_l")})){closeM();toast("Saved")}};
window.acctCsv=function(){var rows=[["Name","Username","Role","Price lists","Active","Last login"]];S.profiles.forEach(function(p){rows.push([p.full_name,p.username,p.role,p.role==="viewer"?lname(p.list_ids):"all",p.active?"yes":"no",p.last_login||""])});dl2("accounts-"+new Date().toISOString().slice(0,10)+".csv",rows.map(function(r){return r.map(csvq).join(",")}).join("\r\n"))};

/* ---------- Bulk create ---------- */
window.bulkAcctM=function(){
  $("#modal").innerHTML='<div class="modal"><div class="box"><h2>Bulk create client accounts</h2><p class="small">Type or paste one client per line. Optional: a comma then the username you want, e.g. <i>Sharma Traders, sharma</i>. Otherwise a username is made from the name. A strong password is created for each. All accounts are <b>View Only</b>.</p><textarea id="b_t" rows="8" placeholder="Sharma Traders\nPatel Wheels, patelwheels\nGupta Castors" style="width:100%"></textarea><label style="margin-top:8px">Price lists these clients can see</label>'+boxes("b_l",[])+'<div class="err" id="b_e"></div><div id="b_o"></div><div class="acts"><button class="btn" id="b_go" onclick="bulkAcctGo()">Create accounts</button><button class="btn sec" onclick="closeM()">Close</button></div></div></div>'
};
window.bulkAcctGo=async function(){
  var e=$("#b_e"),o=$("#b_o"),ids=getLists("b_l");e.textContent="";
  var seen={},people=[];
  $("#b_t").value.split(/\r?\n/).forEach(function(ln){ln=ln.trim();if(!ln)return;var p=ln.split(/[,\t]/);var nm=p[0].trim(),us=(p[1]||"").trim();if(!nm&&!us)return;var k=(nm+"|"+us).toLowerCase();if(seen[k])return;seen[k]=1;people.push({name:nm,username:us})});
  if(!people.length){e.textContent="Type at least one client name.";return}
  if(!ids.length){e.textContent="Tick at least one price list.";return}
  if(people.length>300){e.textContent="Maximum 300 at a time.";return}
  if(!confirm("Create "+people.length+" View Only accounts?"))return;
  $("#b_go").disabled=true;var res=[],fail=[];
  for(var i=0;i<people.length;i+=20){
    o.textContent="Creating "+Math.min(i+20,people.length)+" of "+people.length+"...";
    var r=await fn2({action:"bulk_create",people:people.slice(i,i+20),list_ids:ids});
    if(!r.ok){fail=fail.concat(people.slice(i,i+20).map(function(p){return{name:p.name,error:r.error}}));continue}
    r.results.forEach(function(x){x.ok?res.push(x):fail.push(x)})
  }
  try{await loadAll();render()}catch(x){}
  S.bulkRes=res;var ln=lname(ids);
  var h='<div class="card"><b>'+res.length+" account(s) created</b>"+(fail.length?', <span style="color:#b00020">'+fail.length+" failed</span>":"")+'<div class="err" style="margin-top:6px">Passwords are shown only now and cannot be looked up later. Download the list before closing. (You can always reset a password.)</div><div class="acts"><button class="btn" onclick="bulkCsv()">Download CSV</button><button class="btn sec" onclick="bulkCopy()">Copy all</button></div>';
  h+='<div class="small" style="max-height:220px;overflow:auto;margin-top:8px"><table style="width:100%">'+res.map(function(x){return"<tr><td>"+esc(x.name)+"</td><td><b>"+esc(x.username)+"</b></td><td><b>"+esc(x.password)+"</b></td></tr>"}).join("")+"</table></div>";
  if(fail.length)h+='<div class="small" style="margin-top:8px">'+fail.map(function(x){return"⛔ "+esc(x.name||"")+": "+esc(x.error||"")}).join("<br>")+"</div>";
  o.innerHTML=h;$("#b_go").style.display="none"
};
window.bulkCsv=function(){var rows=[["Name","Username","Password","Login link"]];(S.bulkRes||[]).forEach(function(x){rows.push([x.name,x.username,x.password,location.origin])});dl2("client-logins-"+new Date().toISOString().slice(0,10)+".csv",rows.map(function(r){return r.map(csvq).join(",")}).join("\r\n"))};
window.bulkCopy=async function(){var t=(S.bulkRes||[]).map(function(x){return x.name+"\t"+x.username+"\t"+x.password}).join("\n");try{await navigator.clipboard.writeText(t);toast("Copied")}catch(e){alert("Could not copy. Use Download CSV.")}};
})();
