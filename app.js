var CFG={url:"https://omhvzowwxzokwrofnceh.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9taHZ6b3d3eHpva3dyb2ZuY2VoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3Mjg1MTgsImV4cCI6MjExMzMwNDUxOH0.IMzQ5KHQhJ00DvvTqOu8Uc0qLlFh5gBQA6k0DXpuFtg"},LOGO="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='14' fill='%230b2a6f'/%3E%3Cpath d='M50 12l11 26 28 2-21 18 7 27-25-15-25 15 7-27-21-18 28-2z' fill='%23fff'/%3E%3C/svg%3E",sb=supabase.createClient(CFG.url,CFG.key),S={me:null,tab:"home",page:null,q:"",fp:"",fc:"",products:[],lists:[],profiles:[],listId:null,imgs:{},pend:0,live:!1,syncAt:null,lastInput:0,err:"",stat:"",af:{actor:"",model:"",from:"",to:""},cmpOut:""},ch=null,rT=null,imgBusy=!1;function $(s){return document.querySelector(s)}function esc(x){return String(null==x?"":x).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}function norm(s){return String(s||"").toUpperCase().replace(/[\s\-]/g,"")}function role(){return S.me?S.me.role:"none"}function canEdit(){return"admin"===role()||"editor"===role()}function isAdmin(){return"admin"===role()}function fmt(d){return d?new Date(d).toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"-"}function money(v){return null==v||""===v?"-":Number(v).toFixed(2)}function toast(t){var e=$("#toast");e.textContent=t,e.style.display="block",clearTimeout(toast.t),toast.t=setTimeout(function(){e.style.display="none"},3500)}function userMail(u){return String(u).trim().toLowerCase()+"@pricelist.local"}function curList(){return S.lists.filter(function(l){return l.id===S.listId})[0]}function sortP(){S.products.sort(function(a,b){return a.page-b.page||a.sort-b.sort})}function pages(){var o={};return S.products.forEach(function(p){o[p.page]=1}),Object.keys(o).map(Number).sort(function(a,b){return a-b})}function cats(){var o={};return S.products.forEach(function(p){p.category&&(o[p.category]=1)}),Object.keys(o).sort()}function statusPill(){var t,k="ok";return S.pend>0?(k="busy",t="Saving..."):S.stat&&"bad"===S.stat.k?(k="bad",t=S.stat.t):navigator.onLine?S.live?t="Live • synced "+(S.syncAt?S.syncAt.toLocaleTimeString("en-GB"):""):(k="busy",t="Not live - tap to refresh"):(k="bad",t="Offline - changes NOT saved"),{k:k,t:t}}function paintStatus(){var p=$("#pill");if(p){var s=statusPill();p.className="pill "+s.k,p.textContent=s.t}}function bad(t){S.stat={k:"bad",t:t},paintStatus()}function clearBad(){S.stat=null,paintStatus()}function synced(){S.syncAt=new Date,S.stat=null,paintStatus()}async function start(){try{if((await sb.auth.getSession()).data.session)return void await enter()}catch(e){}showLogin()}async function showLogin(){cleanup();var need=!1;try{need=!0===(await sb.rpc("needs_setup")).data}catch(e){}$("#app").innerHTML=need?setupView():loginView()}function loginView(){return'<div class="center"><div style="text-align:center"><img src="'+LOGO+'" height="54" style="border-radius:10px"><h2>Star Brand Price List</h2></div><div class="card"><label>Username</label><input id="lu" autocapitalize="none" autocomplete="username"><label>Password</label><input id="lp" type="password" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')doLogin()"><div class="err" id="er">'+esc(S.err)+'</div><div class="acts"><button class="btn" onclick="doLogin()">Login</button></div></div><div class="small" style="text-align:center">Forgot your password? Ask the Admin to reset it.</div></div>'}function setupView(){return'<div class="center"><div style="text-align:center"><img src="'+LOGO+'" height="54" style="border-radius:10px"><h2>First-time setup</h2></div><div class="card"><div class="small">Create the main Admin account. You need the one-time setup code from Claude.</div><label>Setup code</label><input id="sc" autocapitalize="characters"><label>Your name</label><input id="sn"><label>Username (letters, numbers)</label><input id="su" autocapitalize="none"><label>Password (8+ characters)</label><input id="sp" type="password" autocomplete="new-password"><div class="err" id="er"></div><div class="acts"><button class="btn" onclick="doSetup()">Create main Admin</button></div></div></div>'}async function doSetup(){var er=$("#er");er.textContent="Creating...";var r=await fn({action:"bootstrap",code:$("#sc").value,full_name:$("#sn").value,username:$("#su").value,password:$("#sp").value},!0);if(r.ok){var u=$("#su").value,p=$("#sp").value;S.err="",await login(u,p)}else er.textContent=r.error||"Could not create"}async function doLogin(){S.err="",$("#er").textContent="Checking...",await login($("#lu").value,$("#lp").value)}async function login(u,p){if(u&&p){var r;try{r=await sb.auth.signInWithPassword({email:userMail(u),password:p})}catch(e){return void($("#er").textContent="No internet connection.")}r.error?$("#er").textContent=/network|fetch/i.test(r.error.message)?"No internet connection.":"Wrong username or password.":await enter()}else $("#er").textContent="Enter username and password."}async function enter(){var t;try{t=await sb.rpc("touch_login")}catch(e){return showOffline()}if(t.error||!t.data||!t.data.ok)return await sb.auth.signOut(),S.err="This account is deactivated or not allowed.",showLogin();S.me=t.data.profile,S.tab="home",S.err="";try{await loadAll()}catch(e){return showOffline()}subscribe(),render()}function showOffline(){$("#app").innerHTML='<div class="center"><div class="card"><h2>No internet</h2><p class="small">Could not reach the online price list. Your changes are never saved without internet.</p><div class="acts"><button class="btn" onclick="start()">Try again</button></div></div></div>'}async function logout(){await sb.auth.signOut(),S.err="",showLogin()}function cleanup(){if(ch){try{sb.removeChannel(ch)}catch(e){}ch=null}S.live=!1,S.me=null,S.products=[],S.lists=[],S.profiles=[]}async function fn(body,anon){var tok=CFG.key;if(!anon){var s=(await sb.auth.getSession()).data.session;s&&(tok=s.access_token)}try{var r=await fetch(CFG.url+"/functions/v1/admin-users",{method:"POST",headers:{"Content-Type":"application/json",apikey:CFG.key,Authorization:"Bearer "+tok},body:JSON.stringify(body)}),j=await r.json().catch(function(){return{}});return r.ok&&j.ok?{ok:!0}:{ok:!1,error:j.error||"Server error "+r.status}}catch(e){return{ok:!1,error:"No internet connection."}}}async function fetchProducts(id){for(var out=[],a=0;;){var r=await sb.from("products").select("*").eq("list_id",id).order("page").order("sort").range(a,a+999);if(r.error)throw r.error;if(out=out.concat(r.data),r.data.length<1e3)break;a+=1e3}return out}async function loadAll(){var l=await sb.from("price_lists").select("*").order("created_at");if(l.error)throw l.error;S.lists=l.data;var c=S.lists.filter(function(x){return x.is_current})[0]||S.lists[0];if(S.listId=c?c.id:null,S.products=S.listId?await fetchProducts(S.listId):[],isAdmin()){var p=await sb.from("profiles").select("*").order("created_at");p.error||(S.profiles=p.data)}var pg=pages();pg.indexOf(S.page)<0&&(S.page=pg[0]||null),synced()}async function refresh(){try{await loadAll(),toast("Refreshed"),render()}catch(e){bad("Offline - could not refresh")}}function subscribe(){if(ch)try{sb.removeChannel(ch)}catch(e){}ch=sb.channel("pl-"+Date.now()).on("postgres_changes",{event:"*",schema:"public",table:"products"},onProd).on("postgres_changes",{event:"*",schema:"public",table:"price_lists"},onList).subscribe(function(st){var was=S.live;S.live="SUBSCRIBED"===st,paintStatus(),S.live&&!1===was&&S.me&&S.subOnce&&loadAll().then(render).catch(function(){}),S.live&&(S.subOnce=!0)})}function onProd(p){var n=p.new,o=p.old;if("DELETE"===p.eventType)S.products=S.products.filter(function(x){return x.id!==o.id});else{if(!n||n.list_id!==S.listId)return;var i=S.products.findIndex(function(x){return x.id===n.id});if(i<0)S.products.push(n);else{if(!(n.version>=S.products[i].version))return;S.products[i]=n}sortP()}synced(),softRender()}async function onList(){try{var was=S.listId,l=await sb.from("price_lists").select("*").order("created_at");if(l.error)return;S.lists=l.data;var c=S.lists.filter(function(x){return x.is_current})[0]||S.lists[0];c&&c.id!==was&&(S.listId=c.id,S.products=await fetchProducts(c.id),S.page=pages()[0]||null,toast("The Admin switched the price list")),synced(),softRender()}catch(e){}}function typing(){var a=document.activeElement;return a&&"INPUT"===a.tagName&&a.closest&&a.closest(".g")&&Date.now()-S.lastInput<4e3||""!==$("#modal").innerHTML}function softRender(){if(clearTimeout(rT),typing())rT=setTimeout(softRender,1500);else{var y=window.scrollY,w=document.querySelector(".wrap"),sl=w?w.scrollLeft:0;render(),window.scrollTo(0,y),(w=document.querySelector(".wrap"))&&(w.scrollLeft=sl)}}function imgTag(path,cls){return path?'<img data-p="'+esc(path)+'" class="'+(cls||"")+'" src="'+(S.imgs[path]||"")+'" alt="">':'<div class="noimg"></div>'}async function fillImages(){if(!imgBusy){var miss={};document.querySelectorAll("img[data-p]").forEach(function(i){var p=i.getAttribute("data-p");S.imgs[p]?i.src=S.imgs[p]:miss[p]=1});var l=Object.keys(miss);if(l.length){imgBusy=!0;try{for(var a=0;a<l.length;a+=100){var r=await sb.storage.from("product-images").createSignedUrls(l.slice(a,a+100),43200);r.data&&r.data.forEach(function(d){d.signedUrl&&(S.imgs[d.path]=d.signedUrl)})}}catch(e){}imgBusy=!1,document.querySelectorAll("img[data-p]").forEach(function(i){var u=S.imgs[i.getAttribute("data-p")];u&&(i.src=u)})}}}function resizeImg(file,max){return new Promise(function(res,rej){var fr=new FileReader;fr.onload=function(){var im=new Image;im.onload=function(){var k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k),c.height=Math.round(im.height*k);var x=c.getContext("2d");x.fillStyle="#fff",x.fillRect(0,0,c.width,c.height),x.drawImage(im,0,0,c.width,c.height),c.toBlob(function(b){b?res(b):rej(new Error("resize"))},"image/jpeg",.85)},im.onerror=rej,im.src=fr.result},fr.onerror=rej,fr.readAsDataURL(file)})}async function uploadBlob(b){var path=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2))+".jpg",r=await sb.storage.from("product-images").upload(path,b,{contentType:"image/jpeg"});if(r.error)throw r.error;return path}async function rpcSave(patch,base){S.pend++,paintStatus();try{var r=await sb.rpc("save_product",{p:patch,base:base});if(S.pend--,r.error)return/fetch|network|load failed/i.test(r.error.message)||!navigator.onLine?(bad("Offline - change NOT saved"),{ok:!1,error:"offline"}):(bad("Error: "+r.error.message),{ok:!1,error:r.error.message});var d=r.data;if(d.ok){var i=S.products.findIndex(function(x){return x.id===d.product.id});return i<0?S.products.push(d.product):S.products[i]=d.product,sortP(),synced(),d}if("conflict"===d.error){var j=S.products.findIndex(function(x){return x.id===d.current.id});return j>=0&&(S.products[j]=d.current),synced(),d}return paintStatus(),d}catch(e){return S.pend--,bad("Offline - change NOT saved"),{ok:!1,error:"offline"}}}async function cellSet(el){var p=S.products.filter(function(x){return x.id===el.getAttribute("data-id")})[0],f=el.getAttribute("data-f"),v=el.value.trim();if(p){var num="rate"===f||"ctn"===f||"cap_kg"===f;if(num)if(""===v)v=null;else{var n=Number(v.replace(/,/g,""));if(isNaN(n)||n<0)return toast("Please type a valid number."),void(el.value=null==p[f]?"":p[f]);v=n}if("model"===f&&!v)return toast("Model No. cannot be empty."),void(el.value=p.model);if(!(v===p[f]||num&&null!=v&&null!=p[f]&&Number(p[f])===v)){var patch={id:p.id};patch[f]=v;var r=await rpcSave(patch,p.version);r.ok?(el.value="rate"===f&&null!=r.product.rate?Number(r.product.rate).toFixed(2):null==r.product[f]?"":r.product[f],toast("Saved (confirmed by server)")):"conflict"===r.error?(alert("Someone else changed this product at the same time.\nYour change was NOT saved. The latest version is now shown."),render()):(alert("Not saved: "+("forbidden"===r.error?"you do not have permission to edit.":r.error)),render())}}}function cellKey(e,el){if("Enter"===e.key){e.preventDefault();var f=el.getAttribute("data-f"),a=[].slice.call(document.querySelectorAll('input[data-f="'+f+'"]')),i=a.indexOf(el);el.blur();var n=a[i+1];n&&(n.focus(),n.select())}}async function catSet(page,old,val){val=val.trim();var rows=S.products.filter(function(p){return p.page===page&&p.category===old});if(val!==old){for(var i=0;i<rows.length;i++){var r=await rpcSave({id:rows[i].id,category:val},rows[i].version);if(!r.ok){alert("Could not rename the heading: "+(r.error||"conflict"));break}}render()}}async function delRow(id){var p=S.products.filter(function(x){return x.id===id})[0];if(p&&confirm('Delete "'+p.model+'" from the price list? This is recorded in the activity log.')){var r;S.pend++,paintStatus();try{r=await sb.rpc("delete_product",{pid:id,base:p.version})}catch(e){return S.pend--,void bad("Offline - NOT deleted")}if(S.pend--,r.error||!r.data.ok){var d=r.data;if(d&&"conflict"===d.error){alert("This product was changed by someone else. It was NOT deleted. Latest version shown.");var j=S.products.findIndex(function(x){return x.id===id});j>=0&&(S.products[j]=d.current)}else alert("Not deleted: "+(r.error?r.error.message:d.error));return paintStatus(),void render()}S.products=S.products.filter(function(x){return x.id!==id}),synced(),closeM(),render(),toast("Deleted")}}async function chImg(id){var p=S.products.filter(function(x){return x.id===id})[0];if(p){var inp=document.createElement("input");inp.type="file",inp.accept="image/*",inp.onchange=async function(){var f=inp.files[0];if(f)try{toast("Uploading photo...");for(var path=await uploadBlob(await resizeImg(f,420)),old=p.image_path,grp=S.products.filter(function(x){return x.page===p.page&&x.category===p.category&&x.image_path===old}),i=0;i<grp.length;i++)await rpcSave({id:grp[i].id,image_path:path},grp[i].version);render(),toast("Photo changed")}catch(e){alert("Photo upload failed: "+(e.message||e))}},inp.click()}}function navItems(){var n=[["home","Home"],["search","Search"],["pages","Pages"]];return isAdmin()?n.push(["lists","Price lists"],["accounts","Accounts"],["activity","Activity"]):n.push(["activity","My activity"]),n.push(["settings","Settings"]),n}function render(){if(S.me){var nav=navItems(),cl=curList(),side=nav.map(function(n){return'<button class="n'+(S.tab===n[0]?" on":"")+'" onclick="go(\''+n[0]+"')\">"+n[1]+"</button>"}).join(""),bn=nav.map(function(n){return'<button class="'+(S.tab===n[0]?"on":"")+'" onclick="go(\''+n[0]+"')\">"+n[1]+"</button>"}).join(""),body={home:homeView,search:searchView,pages:pagesView,lists:listsView,accounts:accountsView,activity:activityView,settings:settingsView}[S.tab]();$("#app").innerHTML='<div class="shell"><div class="side"><div class="brand"><img src="'+LOGO+'" alt="">Star Brand</div>'+side+'</div><div class="main"><div class="top"><div class="t">'+esc(cl?cl.name:"No price list")+'</div><span id="pill" class="pill" onclick="refresh()"></span><span class="small">'+esc(S.me.full_name||S.me.username)+" • "+esc(role())+'</span><button class="btn sec sm" onclick="logout()">Logout</button></div><div class="content">'+body+'</div></div></div><div class="bnav">'+bn+"</div>",paintStatus(),fillImages(),"search"===S.tab&&showResults(),"activity"===S.tab&&loadAudit()}}function go(t){S.tab=t,render(),window.scrollTo(0,0)}function homeView(){curList();var pg=pages().length,h="<h2>Welcome, "+esc(S.me.full_name||S.me.username)+'</h2><div class="grid3"><div class="stat"><b>'+S.products.length+'</b>Products</div><div class="stat"><b>'+pg+"</b>Catalogue pages</div>"+(isAdmin()?'<div class="stat"><b>'+S.profiles.filter(function(p){return p.active}).length+"</b>Active accounts</div>":'<div class="stat"><b>'+esc(role())+"</b>Your access</div>")+'<div class="stat"><b style="font-size:15px">'+(S.syncAt?S.syncAt.toLocaleTimeString("en-GB"):"-")+"</b>Last sync</div></div>";return h+='<div class="bar" style="margin-top:12px"><button class="btn" onclick="go(\'search\')">Search price list</button>'+(canEdit()?'<button class="btn sec" onclick="go(\'pages\')">Edit pages</button>':"")+"</div>",S.products.length||(h+='<div class="card">'+(canEdit()?"The price list is empty. Open <b>Pages</b> and tap <b>Import</b> to add pages, or add products by hand.":"The price list is empty. Ask the Admin to add products.")+"</div>"),h+="<h3>"+(isAdmin()?"Recent changes (everyone)":"Your recent activity")+'</h3><div class="card" id="rec">Loading...</div>',setTimeout(loadRecent,0),h}async function loadRecent(){try{var r=await sb.from("audit_log").select("*").order("at",{ascending:!1}).limit(8),e=$("#rec");e&&(e.innerHTML=r.error?"Could not load.":r.data.length?'<table class="al">'+r.data.map(auditRow).join("")+"</table>":"No activity yet.")}catch(x){}}function auditRow(a){return"<tr><td>"+fmt(a.at)+"</td><td>"+esc(a.actor_name||"-")+"</td><td>"+auditText(a)+"</td></tr>"}function auditText(a){var d=a.details||{};return"update"===a.action||"bulk_price"===a.action?("bulk_price"===a.action?"Bulk price: ":"Changed ")+"<b>"+esc(a.model)+"</b> "+esc(labelF(a.field))+": "+esc(null==a.old_value||""===a.old_value?"-":a.old_value)+" → "+esc(null==a.new_value||""===a.new_value?"-":a.new_value):"create"===a.action?"Added <b>"+esc(a.model)+"</b>"+(a.new_value?" at Rs "+esc(a.new_value):""):"delete"===a.action?"Deleted <b>"+esc(a.model)+"</b>"+(a.old_value?" (was Rs "+esc(a.old_value)+")":""):"import"===a.action?"Imported "+esc(d.rows)+" items":0===a.action.indexOf("list_")?"Price list "+esc(a.action.slice(5))+": "+esc(d.name||""):0===a.action.indexOf("account_")?"Account "+esc(a.action.slice(8).replace("_"," "))+": "+esc(d.username||"")+(d.role?" ("+esc(d.role)+")":""):esc(a.action)}function labelF(f){return{rate:"rate",cap_kg:"capacity",ctn:"carton",category:"category",image_path:"photo"}[f]||f}function searchView(){var pg=pages(),ct=cats();return'<h2>Search</h2><div class="card"><input id="q" placeholder="Type a code, e.g. 22100J or swivel" autocomplete="off" oninput="S.q=this.value;showResults()" value="'+esc(S.q)+'" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px"><div class="bar" style="margin:8px 0 0"><select onchange="S.fp=this.value;showResults()"><option value="">All pages</option>'+pg.map(function(p){return'<option value="'+p+'"'+(String(p)===S.fp?" selected":"")+">Page "+p+"</option>"}).join("")+'</select><select onchange="S.fc=this.value;showResults()"><option value="">All categories</option>'+ct.map(function(c){return'<option value="'+esc(c)+'"'+(c===S.fc?" selected":"")+">"+esc(c)+"</option>"}).join("")+'</select></div><div class="small" id="msg"></div></div><div id="out"></div>'}function showResults(){var t=S.q.trim().split(/\s+/).map(norm).filter(Boolean),a=S.products.filter(function(p){if(S.fp&&String(p.page)!==S.fp)return!1;if(S.fc&&p.category!==S.fc)return!1;var h=norm([p.model,p.category,p.type,p.size,p.details].join(" "));return t.every(function(x){return h.indexOf(x)>=0})});$("#msg").textContent=t.length||S.fp||S.fc?a.length?a.length+" match(es)":"No match found":S.products.length+" items - type a code to search",$("#out").innerHTML=a.map(function(p){return'<div class="res">'+imgTag(p.image_path)+'<div style="flex:1;min-width:0"><div class="m">'+esc(p.model)+'</div><div class="rate">Rs '+money(p.rate)+"</div><div>"+chip("Size: ",p.size)+chip("Carton: ",null!=p.ctn?p.ctn+" nos":"")+chip("Capacity: ",null!=p.cap_kg?p.cap_kg+" kg":"")+chip("",p.type)+chip("",p.details)+chip("Page ",p.page)+'</div><div class="small">'+esc(p.category)+"</div>"+(p.note?'<div class="note">Check: '+esc(p.note)+"</div>":"")+(canEdit()?'<div style="margin-top:6px"><button class="btn sec sm" onclick="editItem(\''+p.id+"')\">Edit</button></div>":"")+"</div></div>"}).join("")+(false?'<div class="small" style="padding:10px">Showing first 60 - type more to narrow down.</div>':""),fillImages()}function chip(l,v){return null==v||""===v?"":'<span class="chip">'+l+esc(v)+"</span>"}function pagesView(){var pg=pages(),h="<h2>Pages</h2>";if(canEdit()?h+='<div class="bar"><button class="btn" onclick="editItem(null,'+(S.page||1)+')">+ Add product</button><button class="btn sec" onclick="bulkM()">Bulk price</button><button class="btn sec" onclick="impM()">Import</button><button class="btn sec" onclick="expM()">Export</button></div>':h+='<div class="bar"><button class="btn sec" onclick="expM()">Export</button></div>',!pg.length)return h+'<div class="card">No products yet.'+(canEdit()?" Tap <b>Import</b> or <b>Add product</b>.":"")+"</div>";pg.indexOf(S.page)<0&&(S.page=pg[0]);var i=pg.indexOf(S.page);h+='<div class="bar"><button class="btn sec sm" onclick="goPage('+(i-1)+')">&lt;</button><select onchange="S.page=Number(this.value);render()">'+pg.map(function(p){return'<option value="'+p+'"'+(p===S.page?" selected":"")+">Page "+p+"</option>"}).join("")+'</select><button class="btn sec sm" onclick="goPage('+(i+1)+')">&gt;</button></div>';var rows=S.products.filter(function(p){return p.page===S.page}),groups=[],gm={};rows.forEach(function(r){gm[r.category]||(gm[r.category]=[],groups.push(r.category)),gm[r.category].push(r)});var ed=canEdit();return h+='<div class="wrap"><table class="'+(ed?"g":"")+'">',groups.forEach(function(c){h+='<tr><td colspan="8" class="ch">'+(ed?'<input value="'+esc(c)+'" data-old="'+esc(c)+'" onchange="catSet('+S.page+",this.getAttribute('data-old'),this.value)\">":esc(c))+"</td></tr><tr><th class='sk'>Model</th><th>Rate</th><th>Size</th><th>Ctn</th><th>Cap kg</th><th>Type</th><th>Image</th>"+(ed?"<th></th>":"")+"</tr>";var rs=gm[c];rs.forEach(function(r,k){var span=0;if(0===k||rs[k-1].image_path!==r.image_path)for(span=1;k+span<rs.length&&rs[k+span].image_path===r.image_path;)span++;var im=span?'<td class="ph" rowspan="'+span+'"'+(ed?" onclick=\"chImg('"+r.id+"')\"":"")+">"+imgTag(r.image_path)+"</td>":"";h+=ed?"<tr"+(r.note?' class="flag"':"")+">"+gc(r,"model","sk")+gc(r,"rate","rt")+gc(r,"size","")+gc(r,"ctn","")+gc(r,"cap_kg","")+gc(r,"type","")+im+'<td><button class="x" onclick="delRow(\''+r.id+"')\">&times;</button></td></tr>":"<tr><td><b>"+esc(r.model)+"</b></td><td><b>"+money(r.rate)+"</b></td><td>"+esc(r.size)+"</td><td>"+(null==r.ctn?"":r.ctn)+"</td><td>"+(null==r.cap_kg?"":r.cap_kg)+"</td><td>"+esc(r.type)+"</td>"+im+"</tr>"})}),h+="</table></div>",ed&&(h+='<div class="small" style="margin-top:8px">Tap a cell and type. It is saved to the cloud when you leave the cell - the top badge shows "Saving..." until the server confirms. Tap a photo to change it. Tap Edit in Search for details and notes.</div>'),h}function gc(r,f,cls){var v=r[f];return"rate"===f&&null!=v&&(v=Number(v).toFixed(2)),'<td class="'+cls+'"><input data-id="'+r.id+'" data-f="'+f+'" '+("rate"===f||"ctn"===f||"cap_kg"===f?'inputmode="decimal" ':"")+'value="'+esc(null==v?"":v)+'" onchange="cellSet(this)" onkeydown="cellKey(event,this)"></td>'}function goPage(i){var p=pages();i<0||i>=p.length||(S.page=p[i],render())}function closeM(){$("#modal").innerHTML=""}function fld(id,l,v,t){return"<div><label>"+l+'</label><input id="'+id+'" '+("n"===t?'inputmode="decimal" ':"")+'value="'+esc(null==v?"":v)+'"></div>'}function editItem(id,page){var p=id?S.products.filter(function(x){return x.id===id})[0]:{page:page||S.page||1,category:"",model:"",type:"",size:"",ctn:null,cap_kg:null,rate:null,details:"",note:"",image_path:null};if(p){if(!id){var last=S.products.filter(function(x){return x.page===p.page}).pop();last&&(p.category=last.category)}S.edit={p:p,id:id,newBlob:null},$("#modal").innerHTML='<div class="modal"><div class="box"><h2>'+(id?"Edit product":"Add product")+"</h2>"+(id&&p.updated_at?'<div class="small">Last changed '+fmt(p.updated_at)+" • version "+p.version+"</div>":"")+fld("e_model","Model No.",p.model)+'<div class="row2">'+fld("e_rate","Rate (Rs)",null==p.rate?"":Number(p.rate).toFixed(2),"n")+fld("e_type","Type (Swivel / Fix / Brake)",p.type)+'</div><div class="row2">'+fld("e_size","Size",p.size)+fld("e_ctn","Carton qty",p.ctn,"n")+'</div><div class="row2">'+fld("e_cap","Capacity (kg)",p.cap_kg,"n")+fld("e_page","Catalogue page",p.page,"n")+"</div>"+fld("e_cat","Category (heading on the page)",p.category)+fld("e_det","Details",p.details)+fld("e_note","Check note",p.note)+'<label>Photo</label><div style="display:flex;gap:10px;align-items:center"><span id="e_img">'+imgTag(p.image_path)+'</span><input type="file" accept="image/*" onchange="pickImg(this)"></div><div class="err" id="ee"></div><div class="acts"><button class="btn" id="sbtn" onclick="saveItem()">Save</button><button class="btn sec" onclick="closeM()">Cancel</button>'+(id?'<button class="btn red" onclick="delRow(\''+id+"')\">Delete</button>":"")+"</div></div></div>",fillImages()}}async function pickImg(el){var f=el.files[0];if(f)try{S.edit.newBlob=await resizeImg(f,420),$("#e_img").innerHTML='<img src="'+URL.createObjectURL(S.edit.newBlob)+'" style="width:84px;height:84px;object-fit:contain">'}catch(e){$("#ee").textContent="Could not read that image."}}async function saveItem(){var e=S.edit,p=e.p,v=function(i){return $("#"+i).value.trim()},nn=function(i){var s=v(i).replace(/,/g,"");return""===s?null:Number(s)},patch={model:v("e_model"),rate:nn("e_rate"),type:v("e_type"),size:v("e_size"),ctn:nn("e_ctn"),cap_kg:nn("e_cap"),page:nn("e_page"),category:v("e_cat"),details:v("e_det"),note:v("e_note")},er=$("#ee");if(patch.model)if(!patch.page||patch.page<1)er.textContent="Page number is needed.";else if(["rate","ctn","cap_kg"].some(function(k){return null!=patch[k]&&(isNaN(patch[k])||patch[k]<0)}))er.textContent="Rate, carton and capacity must be numbers (0 or more).";else{$("#sbtn").disabled=!0,er.textContent="Saving...";try{e.newBlob&&(patch.image_path=await uploadBlob(e.newBlob))}catch(x){return er.textContent="Photo upload failed: "+(x.message||x),void($("#sbtn").disabled=!1)}var r;e.id?(patch.id=e.id,r=await rpcSave(patch,p.version)):(patch.list_id=S.listId,r=await rpcSave(patch,null)),r.ok?(S.page=r.product.page,closeM(),render(),toast("Saved (confirmed by server)")):"conflict"===r.error?(er.textContent="Someone else changed this product while you were editing. Nothing was saved. Close this window and open it again to see the latest.",$("#sbtn").disabled=!1):(er.textContent="forbidden"===r.error?"You do not have permission to edit.":"offline"===r.error?"No internet - NOT saved.":r.error,$("#sbtn").disabled=!1)}else er.textContent="Model No. is needed."}function bulkM(){var pg=pages(),ct=cats();$("#modal").innerHTML='<div class="modal"><div class="box"><h2>Bulk price update</h2><div class="row2"><div><label>Page</label><select id="b_pg"><option value="">All pages</option>'+pg.map(function(p){return"<option>"+p+"</option>"}).join("")+'</select></div><div><label>Category</label><select id="b_ct"><option value="">All categories</option>'+ct.map(function(c){return"<option>"+esc(c)+"</option>"}).join("")+'</select></div></div><div class="row2"><div><label>Change by</label><select id="b_mode"><option value="percent">Percent (%)</option><option value="amount">Amount (Rs)</option></select></div><div><label>Value (use - for a decrease)</label><input id="b_val" inputmode="decimal"></div></div><div class="acts"><button class="btn sec" onclick="bulkPrev()">Preview</button></div><div id="b_out"></div><div class="acts"><button class="btn" id="b_go" disabled onclick="bulkGo()">Apply to cloud</button><button class="btn sec" onclick="closeM()">Cancel</button></div></div></div>'}function bulkSel(){return{pg:$("#b_pg").value,ct:$("#b_ct").value,mode:$("#b_mode").value,val:Number($("#b_val").value.replace(/,/g,""))}}function bulkPrev(){var s=bulkSel();if(""===$("#b_val").value.trim()||isNaN(s.val))$("#b_out").innerHTML='<div class="err">Enter a number.</div>';else{var ch=[],neg=0;S.products.forEach(function(p){if(!(null==p.rate||s.pg&&String(p.page)!==s.pg||s.ct&&p.category!==s.ct)){var n=Math.round(100*("percent"===s.mode?p.rate*(1+s.val/100):Number(p.rate)+s.val))/100;n<0&&neg++,n!==Number(p.rate)&&ch.push([p,n])}}),$("#b_out").innerHTML=(neg?'<div class="err">'+neg+" rate(s) would become negative - not allowed.</div>":"")+'<p class="small"><b>'+ch.length+"</b> rate(s) will change. First 15:</p>"+ch.slice(0,15).map(function(c){return'<div class="chip" style="display:block">'+esc(c[0].model)+": "+money(c[0].rate)+" → "+c[1].toFixed(2)+"</div>"}).join(""),$("#b_go").disabled=!(ch.length&&!neg),S.bulk=s}}async function bulkGo(){var r,s=S.bulk;$("#b_go").disabled=!0,S.pend++,paintStatus();try{r=await sb.rpc("bulk_price",{p_list:S.listId,p_page:s.pg?Number(s.pg):null,p_cat:s.ct||null,p_mode:s.mode,p_value:s.val})}catch(e){return S.pend--,bad("Offline - NOT applied"),void($("#b_out").innerHTML='<div class="err">No internet - nothing was changed.</div>')}if(S.pend--,r.error||!r.data.ok)return paintStatus(),void($("#b_out").innerHTML='<div class="err">'+esc(r.error?r.error.message:r.data.error)+"</div>");await loadAll(),closeM(),render(),toast(r.data.count+" rates updated")}function expRows(){return S.products.map(function(p){return{Page:p.page,Category:p.category,Model:p.model,Type:p.type,Size:p.size,Carton:p.ctn,"Capacity kg":p.cap_kg,Rate:p.rate,Details:p.details,Note:p.note}})}function expM(){$("#modal").innerHTML='<div class="modal"><div class="box"><h2>Export</h2><p class="small">Exports the price list in use ('+S.products.length+' items). Photos stay in the cloud.</p><div class="acts"><button class="btn" onclick="expDo(\'xlsx\')">Excel (.xlsx)</button><button class="btn sec" onclick="expDo(\'csv\')">CSV</button><button class="btn sec" onclick="expDo(\'json\')">JSON</button></div><div class="acts"><button class="btn sec" onclick="closeM()">Close</button></div></div></div>'}function dl(name,data,type){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:type})),a.download=name,document.body.appendChild(a),a.click(),setTimeout(function(){a.remove()},1e3)}function lib(src){return new Promise(function(res,rej){if(window.XLSX)return res();var s=document.createElement("script");s.src=src,s.onload=res,s.onerror=function(){rej(new Error("Could not load the Excel library (internet needed)"))},document.head.appendChild(s)})}async function expDo(k){var nm="PriceList-"+(curList()?curList().name.replace(/[^A-Za-z0-9 _-]/g,""):"export")+"-"+(new Date).toISOString().slice(0,10),rows=expRows();try{if("json"===k)dl(nm+".json",JSON.stringify({rows:rows},null,1),"application/json");else{await lib("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),"Price list"),"csv"===k?dl(nm+".csv",XLSX.utils.sheet_to_csv(wb.Sheets["Price list"]),"text/csv"):XLSX.writeFile(wb,nm+".xlsx")}closeM()}catch(e){alert(e.message)}}function impM(){$("#modal").innerHTML='<div class="modal"><div class="box"><h2>Import</h2><p class="small">Choose a file: Excel (.xlsx), CSV, or a JSON pages file from Claude. Columns: Page, Category, Model, Type, Size, Carton, Capacity kg, Rate, Details, Note. You see a preview first - nothing changes until you publish.</p><input type="file" accept=".xlsx,.xls,.csv,.json" onchange="impRead(this)"><div id="i_out"></div><div class="acts"><button class="btn sec" onclick="closeM()">Close</button></div></div></div>'}function hkey(h){return{page:"page",pageno:"page",category:"category",cat:"category",model:"model",modelno:"model",type:"type",size:"size",carton:"ctn",cartonqty:"ctn",ctn:"ctn",capacity:"cap_kg",capacitykg:"cap_kg",capkg:"cap_kg",cap:"cap_kg",rate:"rate",price:"rate",details:"details",detail:"details",note:"note"}[h=String(h).toLowerCase().replace(/[^a-z]/g,"")]}function toNum(v){if(null==v||""===v)return null;var n=Number(String(v).replace(/,/g,""));return isNaN(n)?NaN:n}function normRow(o,img){return{page:toNum(o.page),category:String(null==o.category?null==o.cat?"":o.cat:o.category).trim(),model:String(null==o.model?"":o.model).trim(),type:String(null==o.type?"":o.type).trim(),size:String(null==o.size?"":o.size).trim(),ctn:toNum(o.ctn),cap_kg:toNum(null!=o.cap_kg?o.cap_kg:o.cap),rate:toNum(o.rate),details:String(null==o.details?null==o.det?"":o.det:o.details).trim(),note:String(null==o.note?"":o.note).trim(),img:img||null}}function csvParse(t){for(var rows=[],r=[],f="",q=!1,i=0;i<t.length;i++){var c=t[i];q?'"'===c?'"'===t[i+1]?(f+='"',i++):q=!1:f+=c:'"'===c?q=!0:","===c?(r.push(f),f=""):"\n"===c||"\r"===c?("\r"===c&&"\n"===t[i+1]&&i++,r.push(f),f="",rows.push(r),r=[]):f+=c}return(""!==f||r.length)&&(r.push(f),rows.push(r)),rows.filter(function(x){return x.some(function(y){return""!==String(y).trim()})})}async function impRead(el){var f=el.files[0];if(f){var out=$("#i_out");out.innerHTML="Reading...";try{var rows=[],images=null,n=f.name.toLowerCase();if(n.endsWith(".json")){var j=JSON.parse(await f.text());if(!j.rows||!j.rows.length)throw new Error("No rows in this file");images=j.images||null,rows=j.rows.map(function(o){return normRow(o,o.img&&images&&images[o.img]?o.img:null)})}else{var data;if(n.endsWith(".csv")){var a=csvParse(await f.text());data=a.slice(1).map(function(r){var o={};return a[0].forEach(function(h,i){var k=hkey(h);k&&(o[k]=r[i])}),o})}else{await lib("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");var wb=XLSX.read(await f.arrayBuffer());data=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""}).map(function(r){var o={};return Object.keys(r).forEach(function(h){var k=hkey(h);k&&(o[k]=r[h])}),o})}rows=data.map(function(o){return normRow(o,null)})}var invalid=rows.filter(function(r){return!r.model||null==r.page||isNaN(r.page)||r.page<1||r.page>1e3||[r.ctn,r.cap_kg,r.rate].some(function(v){return null!=v&&(isNaN(v)||v<0)})}),pg={};rows.forEach(function(r){pg[r.page]=1}),S.imp={rows:rows,images:images};var pl=Object.keys(pg).map(Number).filter(function(x){return!isNaN(x)}).sort(function(a,b){return a-b});out.innerHTML='<div class="card"><b>'+rows.length+"</b> rows on page(s) "+esc(pl.join(", "))+(images?", "+Object.keys(images).length+" photos":"")+(invalid.length?'<div class="err">'+invalid.length+" row(s) have a missing Model/Page or a bad number (e.g. "+esc(invalid[0].model||"no model")+"). Fix the file and try again.</div>":"")+'<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="i_rep" checked style="width:auto"> Replace items already on these pages</label><div class="small">Unchecked: the rows are added next to existing ones.</div><div class="acts"><button class="btn" id="i_go" '+(invalid.length?"disabled":"")+' onclick="impGo()">Publish to cloud</button></div></div>'}catch(e){out.innerHTML='<div class="err">Could not read this file: '+esc(e.message||e)+"</div>"}el.value=""}}async function impGo(){var out=$("#i_out"),im=S.imp,rep=$("#i_rep").checked;$("#i_go").disabled=!0;try{var map={},keys=[];if(im.images){im.rows.forEach(function(r){r.img&&keys.indexOf(r.img)<0&&keys.push(r.img)});for(var i=0;i<keys.length;i++){out.insertAdjacentHTML("afterbegin",""),($("#i_st")||(out.insertAdjacentHTML("beforeend",'<div class="small" id="i_st"></div>'),$("#i_st"))).textContent="Uploading photos "+(i+1)+" of "+keys.length+"...";var b=await(await fetch(im.images[keys[i]])).blob();map[keys[i]]=await uploadBlob(b)}}var byPage={};im.rows.forEach(function(r){(byPage[r.page]=byPage[r.page]||[]).push(r)});var groups=[],cur=[];Object.keys(byPage).map(Number).sort(function(a,b){return a-b}).forEach(function(p){cur.length+byPage[p].length>1900&&cur.length&&(groups.push(cur),cur=[]),cur=cur.concat(byPage[p])}),cur.length&&groups.push(cur);for(var total=0,g=0;g<groups.length;g++){$("#i_st")&&($("#i_st").textContent="Saving rows "+(g+1)+" of "+groups.length+"...");var payload=groups[g].map(function(r){return{page:r.page,category:r.category,model:r.model,type:r.type,size:r.size,ctn:r.ctn,cap_kg:r.cap_kg,rate:r.rate,details:r.details,note:r.note,image_path:r.img?map[r.img]:null}}),r=await sb.rpc("import_products",{p_list:S.listId,rows:payload,replace_pages:rep});if(r.error||!r.data.ok)throw new Error(r.error?r.error.message:r.data.error);total+=r.data.count}await loadAll(),closeM(),render(),toast("Imported "+total+" items")}catch(e){out.insertAdjacentHTML("beforeend",'<div class="err">Import stopped: '+esc(e.message||e)+" (items already saved are kept; run the import again to replace them).</div>"),$("#i_go").disabled=!1}}function listsView(){var h='<h2>Price lists</h2><p class="small">Everyone sees the list marked "in use". Make a new copy for every import project, change its rates, then switch to it. Old lists stay safe.</p>';return S.lists.forEach(function(l){h+='<div class="card"><b>'+esc(l.name)+"</b>"+(l.is_current?'<span class="tag">in use</span>':"")+'<div class="small">Created '+fmt(l.created_at)+'</div><div class="acts">'+(l.is_current?"":"<button class=\"btn sm\" onclick=\"listAct('use','"+l.id+"')\">Use this</button>")+"<button class=\"btn sec sm\" onclick=\"listAct('ren','"+l.id+"')\">Rename</button>"+(l.is_current?"":"<button class=\"btn sec sm\" onclick=\"listAct('del','"+l.id+"')\">Delete</button>")+"</div></div>"}),h+='<h3>New price list</h3><div class="card"><input id="nl" placeholder="Name, e.g. January 2027 import"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="nl_c" checked style="width:auto"> Copy all products from the list in use</label><div class="acts"><button class="btn" onclick="listNew()">Create</button></div></div>',h+='<h3>Compare two lists</h3><div class="card"><div class="row2"><select id="ca">'+S.lists.map(function(l){return'<option value="'+l.id+'">'+esc(l.name)+"</option>"}).join("")+'</select><select id="cb">'+S.lists.map(function(l){return'<option value="'+l.id+'"'+(l.is_current?" selected":"")+">"+esc(l.name)+"</option>"}).join("")+'</select></div><div class="acts"><button class="btn sec" onclick="cmpGo()">Show rate changes</button></div><div id="cmp"></div></div>'}async function listRpc(name,args){try{var r=await sb.rpc(name,args);return!(r.error||!r.data.ok)||(alert("Not done: "+(r.error?r.error.message:r.data.error)),!1)}catch(e){return alert("No internet - nothing was changed."),!1}}async function listNew(){var n=$("#nl").value.trim();n?await listRpc("create_price_list",{p_name:n,p_copy:$("#nl_c").checked?S.listId:null})&&(await loadAll(),render(),toast("Price list created")):alert("Type a name first.")}async function listAct(a,id){var l=S.lists.filter(function(x){return x.id===id})[0],ok=!1;if("use"===a)ok=await listRpc("set_current_list",{p_id:id});else if("ren"===a){var n=prompt("New name",l.name);if(!n)return;ok=await listRpc("rename_price_list",{p_id:id,p_name:n})}else if("del"===a){if(!confirm('Delete "'+l.name+'" and all its products for good?'))return;ok=await listRpc("delete_price_list",{p_id:id})}ok&&(await loadAll(),render())}async function cmpGo(){var a=$("#ca").value,b=$("#cb").value,o=$("#cmp");o.textContent="Loading...";try{var x=await fetchProducts(a),y=await fetchProducts(b),k=function(p){return p.page+"|"+norm(p.model)},m={};x.forEach(function(p){m[k(p)]=p});var ch=[],onlyB=0;y.forEach(function(p){var q=m[k(p)];q?Number(q.rate)!==Number(p.rate)&&ch.push(p.model+": "+money(q.rate)+" → "+money(p.rate)):onlyB++}),o.innerHTML='<p class="small"><b>'+ch.length+"</b> rate(s) changed, "+onlyB+" only in the second list.</p>"+ch.slice(0,200).map(function(c){return'<div class="chip" style="display:block">'+esc(c)+"</div>"}).join("")}catch(e){o.textContent="Could not load."}}function accountsView(){var main=S.me.is_main,h='<h2>Accounts &amp; permissions</h2><div class="card small"><b>View Only</b>: view and search. <b>Editor</b>: add and edit products and prices, import, bulk update. <b>Admin</b>: everything, plus accounts, price lists and the full activity log. Only the main Admin can create or change other Admins.</div>';return S.profiles.forEach(function(p){var self=p.id===S.me.id,locked=p.is_main||"admin"===p.role&&!main&&!self;h+='<div class="card"><b>'+esc(p.full_name||p.username)+"</b> <span class='small'>@"+esc(p.username)+"</span>"+(p.is_main?'<span class="tag main">main admin</span>':"")+'<span class="tag'+(p.active?"":" off")+'">'+(p.active?"active":"deactivated")+'</span><div class="small">Last login: '+fmt(p.last_login)+'</div><div class="bar" style="margin-top:8px"><select '+(locked?"disabled":"")+" onchange=\"acctRole('"+p.id+"',this.value)\">"+[["viewer","View Only"],["editor","Editor"],["admin","Admin"]].filter(function(r){return"admin"!==r[0]||main||"admin"===p.role}).map(function(r){return'<option value="'+r[0]+'"'+(p.role===r[0]?" selected":"")+">"+r[1]+"</option>"}).join("")+"</select></div>"+(locked&&!p.is_main?"":'<div class="acts"><button class="btn sec sm" onclick="acctName(\''+p.id+'\')">Rename</button><button class="btn sec sm" onclick="acctPw(\''+p.id+"')\">Reset password</button>"+(self||p.is_main?"":'<button class="btn sec sm" onclick="acctAct(\''+p.id+"',"+!p.active+')">'+(p.active?"Deactivate":"Activate")+'</button><button class="btn red sm" onclick="acctDel(\''+p.id+"')\">Delete</button>")+"</div>")+"</div>"}),h+='<h3>Create account</h3><div class="card"><label>Name</label><input id="a_n"><label>Username (letters, numbers, . _ -)</label><input id="a_u" autocapitalize="none"><label>Permission</label><select id="a_r"><option value="viewer">View Only</option><option value="editor" selected>Editor</option>'+(main?'<option value="admin">Admin</option>':"")+'</select><label>Password (8+ characters)</label><input id="a_p" type="text" autocomplete="off"><div class="small">Tell the person their password in person. They can change it in Settings.</div><div class="err" id="a_e"></div><div class="acts"><button class="btn" onclick="acctNew()">Create account</button></div></div>'}async function acctCall(b){var r=await fn(b);return r.ok?(await loadAll(),render(),!0):(alert("Not done: "+r.error),!1)}async function acctNew(){var e=$("#a_e");e.textContent="Creating...";var r=await fn({action:"create",full_name:$("#a_n").value,username:$("#a_u").value,role:$("#a_r").value,password:$("#a_p").value});r.ok?(await loadAll(),render(),toast("Account created")):e.textContent=r.error}async function acctRole(id,role){await acctCall({action:"update",id:id,role:role})?toast("Permission changed"):render()}async function acctName(id){var p=S.profiles.filter(function(x){return x.id===id})[0],n=prompt("Name",p.full_name||"");null!=n&&acctCall({action:"update",id:id,full_name:n})}async function acctPw(id){var n=prompt("New password (8 or more characters)");n&&(n.length<8?alert("Too short."):await acctCall({action:"reset_password",id:id,password:n})&&toast("Password reset"))}async function acctAct(id,a){(a||confirm("Deactivate this account? They are logged out and cannot log in."))&&acctCall({action:"set_active",id:id,active:a})}async function acctDel(id){var p=S.profiles.filter(function(x){return x.id===id})[0];confirm('Delete account "'+p.username+'" for good? Their past activity stays in the log.')&&acctCall({action:"delete",id:id})}function activityView(){return"<h2>"+(isAdmin()?"Activity history":"My activity")+'</h2><div class="card"><div class="bar" style="margin:0">'+(isAdmin()?'<select id="f_a" onchange="S.af.actor=this.value;loadAudit()"><option value="">All accounts</option>'+S.profiles.map(function(p){return'<option value="'+p.id+'"'+(S.af.actor===p.id?" selected":"")+">"+esc(p.full_name||p.username)+"</option>"}).join("")+"</select>":"")+'<input id="f_m" placeholder="Product / model" value="'+esc(S.af.model)+'" oninput="S.af.model=this.value;clearTimeout(S.ft);S.ft=setTimeout(loadAudit,400)"><input id="f_f" type="date" value="'+S.af.from+'" onchange="S.af.from=this.value;loadAudit()"><input id="f_t" type="date" value="'+S.af.to+'" onchange="S.af.to=this.value;loadAudit()"></div></div><div class="wrap"><div id="aout" style="padding:8px">Loading...</div></div>'}async function loadAudit(){var q=sb.from("audit_log").select("*").order("at",{ascending:!1}).limit(300);S.af.actor&&(q=q.eq("actor",S.af.actor)),S.af.model.trim()&&(q=q.ilike("model","%"+S.af.model.trim().replace(/[%,]/g,"")+"%")),S.af.from&&(q=q.gte("at",S.af.from+"T00:00:00")),S.af.to&&(q=q.lte("at",S.af.to+"T23:59:59"));try{var r=await q,e=$("#aout");if(!e)return;e.innerHTML=r.error?"Could not load: "+esc(r.error.message):r.data.length?'<table class="al">'+r.data.map(auditRow).join("")+"</table>"+(300===r.data.length?'<div class="small">Showing the latest 300.</div>':""):"No activity found."}catch(x){var e2=$("#aout");e2&&(e2.textContent="No internet.")}}function settingsView(){return'<h2>Account settings</h2><div class="card"><b>'+esc(S.me.full_name||"")+'</b> <span class="small">@'+esc(S.me.username)+" • "+esc(role())+'</span><div class="acts"><button class="btn sec" onclick="setName()">Change my name</button><button class="btn sec" onclick="setPw()">Change my password</button></div></div><div class="card small"><b>Backup</b><br>Export the price list from Pages &rarr; Export (Excel / CSV / JSON). The cloud database also keeps its own backups.<div class="acts"><button class="btn sec" onclick="expM()">Export</button></div></div><div class="acts"><button class="btn red" onclick="logout()">Logout</button></div>'}async function setName(){var n=prompt("Your name",S.me.full_name||"");if(n){var r=await sb.rpc("set_my_name",{p_name:n});!r.error&&r.data.ok?(S.me.full_name=n.trim(),render(),toast("Name saved")):alert("Not saved.")}}async function setPw(){var o=prompt("Your current password");if(null!=o)if((await sb.auth.signInWithPassword({email:userMail(S.me.username),password:o})).error)alert("Wrong current password.");else{var n=prompt("New password (8 or more characters)");if(n)if(n.length<8)alert("Too short.");else{var r=await sb.auth.updateUser({password:n});r.error?alert("Could not change: "+r.error.message):toast("Password changed")}}}document.addEventListener("input",function(){S.lastInput=Date.now()},!0),window.addEventListener("online",function(){S.me?(clearBad(),refresh()):start()}),window.addEventListener("offline",paintStatus),document.addEventListener("visibilitychange",function(){!document.hidden&&S.me&&0===S.pend&&loadAll().then(function(){softRender()}).catch(function(){})}),start();
;/* Excel-style add row: an empty row at the end of each category on the Pages grid */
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

;/* One Price List screen (search + pages), Edit mode toggle, no activity on Home */
(function(){
var _ce=canEdit,_pv=pagesView,_hv=homeView,_ni=navItems,_r=render,_sr=showResults;
S.em=false;
function em(fn){var o=canEdit;canEdit=function(){return _ce()&&!!S.em};try{return fn()}finally{canEdit=o}}
navItems=function(){return _ni().filter(function(n){return n[0]!=="search"}).map(function(n){return n[0]==="pages"?["pages","Price List"]:n})};
loadRecent=function(){};
homeView=function(){
  var h=_hv(),i=h.indexOf("<h3>");
  if(i>=0)h=h.slice(0,i);
  return h.replace(/<div class="bar" style="margin-top:12px">[\s\S]*?<\/div>/,'<div class="bar" style="margin-top:12px"><button class="btn" onclick="go(\'pages\')">Open price list</button></div>');
};
pagesView=function(){
  var grid=em(_pv).replace("<h2>Pages</h2>",""),ed=_ce();
  if(ed){
    var j=grid.indexOf("</div>");
    if(j>=0){
      var b=S.em?'<button class="btn red sm" onclick="toggleEM()">Done editing</button>':'<button class="btn sec sm" style="margin-left:auto;opacity:.8" onclick="toggleEM()">&#9998; Edit</button>';
      grid=S.em?grid.replace('<div class="bar">','<div class="bar">'+b):grid.slice(0,j)+b+grid.slice(j);
    }
  }
  var banner=(ed&&S.em)?'<div class="card" style="background:#fff3b0;border-color:#e0c200"><b>EDIT MODE ON</b><div class="small" style="color:#5a4a00">Tap a cell to change it. Every change is saved to the cloud at once. Tap <b>Done editing</b> when finished.</div></div>':'';
  var top='<div class="card" style="margin-bottom:10px"><input id="q" type="search" placeholder="&#128269; Search a code, e.g. 22100J or swivel" autocomplete="off" oninput="pvSearch(this.value)" value="'+esc(S.q)+'" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px"><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><div class="small" id="msg" style="flex:1"></div><button id="clr" class="btn sec sm" style="display:none" onclick="pvClear()">Clear</button></div></div>';
  return '<h2>Price List</h2>'+banner+top+'<div id="grid">'+grid+'</div><div id="out"></div>';
};
function applyQ(){
  var g=document.getElementById("grid"),o=document.getElementById("out"),m=document.getElementById("msg"),c=document.getElementById("clr");
  if(!g||!o)return;
  if(S.q.trim()){g.style.display="none";S.fp="";S.fc="";em(_sr);if(c)c.style.display=""}
  else{g.style.display="";o.innerHTML="";if(m)m.textContent="";if(c)c.style.display="none"}
}
window.toggleEM=function(){S.em=!S.em;window.scrollTo(0,0);render()};
window.pvSearch=function(v){S.q=v;applyQ()};
window.pvClear=function(){S.q="";var q=document.getElementById("q");if(q){q.value="";q.focus()}applyQ()};
render=function(){_r();if(S.tab==="pages")applyQ()};
})();

;/* PDF for client: same look as the original Movers and Lifter price list pages */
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

;/* Tolerant import: reads every sheet once, lists each problem, imports what is usable */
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
window.impShow=show;impRead=async function(el){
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

;/* photo upload cache so the same picture is stored once */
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

;/* In-app Excel import WITH photos: one sheet = one page; reads header rows, categories, rates and the pictures beside each item */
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

;/* Multi price-list access: list chips + Both view, per-viewer lists, bulk client accounts */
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
  if(!S.all){box.innerHTML='<div class="card">Loading both lists...</div>';try{var a={},LL=S.lists.concat(S.arch||[]);for(var i=0;i<LL.length;i++){var id=LL[i].id;a[id]=id===S.listId?S.products:await fetchProducts(id)}S.all=a}catch(e){box.innerHTML='<div class="err">Could not load the lists. Tap the status pill to refresh.</div>';return}}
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

;/* Compare several price lists side by side (old, older, new): old rate -> new rate, with changes highlighted.
   Also: offer to save a copy of the list before an import replaces its rates. */
(function(){
var MAXC=4;
function short(n){return String(n).replace(/^\s*G\s*Star(\s*Price\s*List)?\s*/i,"")||String(n)}
function dshort(d){try{return new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"2-digit"})}catch(e){return""}}
function allL(){return S.lists.concat(S.arch||[])}
function fam(n){return String(n).split(" - before import ")[0]}
function sorted(){return allL().sort(function(a,b){var x=a.is_archive?0:1,y=b.is_archive?0:1;return x-y||new Date(a.created_at)-new Date(b.created_at)})}
function sel(){
  var all=sorted().map(function(l){return l.id});
  if(!S.csel){
    var cur=S.lists.filter(function(x){return x.id===S.listId})[0]||S.lists[0],f=cur?fam(cur.name):"";
    var same=sorted().filter(function(l){return fam(l.name)===f}).map(function(l){return l.id});
    S.csel=(same.length>=2?same:all).slice(-3)
  }
  S.csel=S.csel.filter(function(i){return all.indexOf(i)>=0});
  if(S.csel.length<2)S.csel=all.slice(-Math.min(3,all.length));
  return all.filter(function(i){return S.csel.indexOf(i)>=0})
}
function lbl(l){return short(l.name)}
function rt(v){return v==null||v===""?null:Number(v)}
window.cmpTog=function(id){
  var s=sel(),i=s.indexOf(id);
  if(i>=0){if(s.length<=2){toast("Keep at least 2 lists selected");return}s.splice(i,1)}
  else{if(s.length>=MAXC){toast("You can compare up to "+MAXC+" lists");return}s.push(id)}
  S.csel=s;cmpHead();cmpDraw()
};
function cmpHead(){
  var el=document.getElementById("cmpPick");if(!el)return;var s=sel();
  el.innerHTML=sorted().map(function(l){var on=s.indexOf(l.id)>=0;return'<button class="btn '+(on?"":"sec ")+'sm" style="margin:2px" onclick="cmpTog(\''+l.id+'\')">'+(on?"&#10003; ":"")+esc(lbl(l))+' <span style="opacity:.8;font-weight:normal">'+esc(dshort(l.created_at))+"</span></button>"}).join("")
}
var _pv=pagesView;
pagesView=function(){
  if(S.cmp&&S.lists.length>1){
    var chips=S.lists.map(function(l){var on=!S.cmp&&l.id===S.listId;return'<button class="btn '+(on?"":"sec ")+'sm" onclick="switchTo(\''+l.id+'\')">'+esc(lbl(l))+"</button>"}).join("");
    return'<div class="bar" style="flex-wrap:wrap">'+chips+'<button class="btn sm" onclick="switchTo(\'both\')">Compare lists</button></div>'+
      '<h2>Compare price lists</h2><div class="card"><div class="small" style="margin-bottom:4px">Tick 2 to '+MAXC+' lists (oldest first). The newest ticked list is the "new" one.</div><div id="cmpPick"></div>'+
      '<input id="cq" placeholder="Type a code, e.g. 22100J or swivel" autocomplete="off" oninput="S.cq=this.value;cmpDraw()" value="'+esc(S.cq||"")+'" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px;margin-top:8px">'+
      '<div class="bar" style="margin:8px 0 0"><select id="cp" onchange="S.cpg=this.value;cmpDraw()"><option value="">All pages</option></select>'+
      '<label style="display:flex;gap:6px;align-items:center;white-space:nowrap"><input type="checkbox" id="cch" style="width:auto" '+(S.cchg?"checked":"")+' onchange="S.cchg=this.checked;cmpDraw()"> Only changed</label>'+
      '<button class="btn sec sm" onclick="cmpCsv()">Download changes</button></div><div class="small" id="cmsg"></div></div><div id="cbox"></div>'
  }
  return _pv()
};
var _r=render;
render=function(){_r();if(S.tab==="pages"&&S.cmp&&S.lists.length>1)cmpHead();Array.prototype.forEach.call(document.querySelectorAll("button"),function(b){if(b.textContent==="Both lists")b.textContent="Compare lists"})};
function build(){
  var ids=sel(),map={},order=[],pgs={};
  ids.forEach(function(id){
    var seen={};
    (S.all[id]||[]).slice().sort(function(a,b){return(a.sort||0)-(b.sort||0)}).forEach(function(p){
      pgs[p.page]=1;
      var b=norm(p.model)+"|"+norm(p.size||""),n=seen[b]=(seen[b]||0)+1,k=b+"|"+n,e=map[k];
      if(!e){e=map[k]={p:p,r:{}};order.push(k)}
      e.r[id]=p
    })
  });
  order.forEach(function(k){
    var e=map[k],ids2=ids,st=[],first=null,last=null;
    e.p=e.r[ids2[ids2.length-1]]||e.r[ids2.filter(function(i){return e.r[i]}).pop()];
    var inNew=!!e.r[ids2[ids2.length-1]],prev=null,changed=false;
    ids2.forEach(function(i){var q=e.r[i];if(!q){if(prev!==null&&inNew===false){}return}});
    var present=ids2.filter(function(i){return e.r[i]});
    e.isNew=inNew&&present.length===1&&ids2.length>1;
    e.removed=!inNew;
    var rates=present.map(function(i){return rt(e.r[i].rate)});
    for(var j=1;j<rates.length;j++)if(rates[j]!==rates[j-1])changed=true;
    e.changed=changed||e.isNew||e.removed;
    e.rates=rates
  });
  return{ids:ids,map:map,order:order,pgs:pgs}
}
function diffTxt(oldv,newv){
  if(oldv==null||newv==null)return"";
  var d=newv-oldv;if(d===0)return"";
  var pc=oldv?" ("+(d>0?"+":"")+(d/oldv*100).toFixed(1)+"%)":"";
  return(d>0?"&#9650; +":"&#9660; ")+Math.abs(d).toFixed(2).replace(/\.00$/,"")+pc
}

/* main admin only: edit / delete a product straight from a compare card */
function cq(l,q){
  if(!(S.me&&S.me.is_main)||(S.arch||[]).some(function(a){return a.id===l.id}))return"";
  return' <span class="cq" style="white-space:nowrap"><button class="btn sec sm" onclick="cmpEdit(\''+l.id+"','"+q.id+'\')">&#9998; Edit</button> <button class="btn red sm" onclick="cmpDel(\''+l.id+"','"+q.id+'\')">&#128465; Delete</button></span>'
}
var CTX=null;
function useList(lid){if(CTX)return;CTX={lid:lid,list:S.listId,prods:S.products,page:S.page};S.listId=lid;S.products=S.all[lid]||[]}
async function fin(){
  if(!CTX)return;var m=document.getElementById("modal");if(m&&m.innerHTML.trim())return;
  var c=CTX;CTX=null;
  try{S.all[c.lid]=await fetchProducts(c.lid)}catch(e){}
  S.listId=c.list;S.products=c.prods;S.page=c.page;cmpDraw()
}
window.cmpEdit=function(lid,pid){useList(lid);editItem(pid)};
window.cmpDel=async function(lid,pid){useList(lid);try{await delRow(pid)}finally{setTimeout(fin,50)}};
var _cm=closeM;closeM=function(){_cm.apply(this,arguments);setTimeout(fin,50)};
var _si=saveItem;saveItem=async function(){var r=await _si.apply(this,arguments);setTimeout(fin,300);return r};
window.cmpDraw=function(){
  var box=document.getElementById("cbox");if(!box||!S.all)return;
  var B=build(),ids=B.ids,lists=ids.map(function(i){return allL().filter(function(l){return l.id===i})[0]});
  var s=document.getElementById("cp"),pl=Object.keys(B.pgs).map(Number).sort(function(a,b){return a-b});
  if(s&&s.options.length!==pl.length+1){s.innerHTML='<option value="">All pages</option>'+pl.map(function(p){return'<option value="'+p+'"'+(String(p)===S.cpg?" selected":"")+">Page "+p+"</option>"}).join("")}
  var t=(S.cq||"").trim().split(/\s+/).map(norm).filter(Boolean),pf=S.cpg||"";
  var a=B.order.filter(function(k){var e=B.map[k],p=e.p;if(pf&&!Object.keys(e.r).some(function(i){return String(e.r[i].page)===pf}))return false;if(S.cchg&&!e.changed)return false;var h=norm([p.model,p.category,p.type,p.size,p.details].join(" "));return t.every(function(x){return h.indexOf(x)>=0})});
  S.cres=a.map(function(k){return B.map[k]});S.clists=lists;
  var up=0,dn=0,nw=0,rm=0;
  a.forEach(function(k){var e=B.map[k];if(e.isNew)nw++;else if(e.removed)rm++;else{var r=e.rates;var f=r[0],l=r[r.length-1];if(l!=null&&f!=null){if(l>f)up++;else if(l<f)dn++}}});
  var m=document.getElementById("cmsg");if(m)m.innerHTML=a.length?a.length+" item(s) &nbsp; <span style=\"color:#b00020\">&#9650; "+up+" up</span> &nbsp; <span style=\"color:#157a2f\">&#9660; "+dn+" down</span> &nbsp; "+nw+" new &nbsp; "+rm+" removed":"No match found";
  box.innerHTML=a.map(function(k){
    var e=B.map[k],p=e.p,img=null;
    ids.slice().reverse().forEach(function(id){if(!img&&e.r[id]&&e.r[id].image_path)img=e.r[id].image_path});
    var prevv=null;
    var rows=lists.map(function(l,ix){
      var q=e.r[l.id],isLast=ix===lists.length-1;
      if(!q)return'<div class="small" style="opacity:.7">'+esc(lbl(l))+": not in this list</div>";
      var v=rt(q.rate),d=prevv!==null&&v!==null?diffTxt(prevv,v):"";
      var col=d?(v>prevv?"#b00020":"#157a2f"):"inherit";
      var line='<div style="'+(isLast?"font-weight:bold;font-size:17px;":"")+(isLast&&d?"background:#fff6cc;border-radius:6px;padding:2px 6px;margin:2px -6px;":"")+'"><span class="small" style="font-weight:normal">'+esc(lbl(l))+" "+esc(dshort(l.created_at))+":</span> Rs "+money(q.rate)+(d?' <span style="color:'+col+';font-size:13px">'+d+"</span>":"")+cq(l,q)+"</div>";
      if(v!==null)prevv=v;
      return line
    }).join("");
    var tag=e.isNew?'<span class="tag" style="background:#157a2f">NEW</span> ':e.removed?'<span class="tag off">REMOVED</span> ':"";
    return'<div class="res">'+imgTag(img)+'<div style="flex:1;min-width:0"><div class="m">'+tag+esc(p.model)+'</div><div class="rate" style="font-size:15px">'+rows+"</div><div>"+chip("Size: ",p.size)+chip("Carton: ",null!=p.ctn?p.ctn+" nos":"")+chip("Capacity: ",null!=p.cap_kg?p.cap_kg+" kg":"")+chip("Page ",p.page)+'</div><div class="small">'+esc(p.category)+"</div></div></div>"
  }).join("")+(false?'<div class="small" style="padding:10px">Showing first 80 of '+a.length+" - type a code, pick a page or tick Only changed to narrow down. Use Download changes for everything.</div>":"");
  fillImages()
};
window.cmpCsv=function(){
  if(!S.cres||!S.clists){toast("Nothing to download yet");return}
  var L=S.clists,rows=[["Page","Model","Size","Category"].concat(L.map(function(l){return lbl(l)+" "+dshort(l.created_at)})).concat(["Change (first to last)","Status"])];
  S.cres.forEach(function(e){
    var p=e.p,r=L.map(function(l){return e.r[l.id]?(e.r[l.id].rate==null?"":Number(e.r[l.id].rate)):""});
    var pr=r.filter(function(x){return x!==""}),d=pr.length>1?pr[pr.length-1]-pr[0]:"";
    rows.push([p.page,p.model,p.size,p.category].concat(r).concat([d,e.isNew?"NEW":e.removed?"REMOVED":e.changed?"CHANGED":""]))
  });
  var q=function(v){return'"'+String(v==null?"":v).replace(/"/g,'""')+'"'};
  var b=new Blob(["\uFEFF"+rows.map(function(r){return r.map(q).join(",")}).join("\r\n")],{type:"text/csv"}),a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download="rate-changes-"+new Date().toISOString().slice(0,10)+".csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)
};
/* ---- save ONE old-rate copy per import session (hidden from the list chips; shown on the "Old rate lists" page) ---- */
var _g=window.impGo2;
window.impGo2=async function(){
  if((S.arch||[]).some(function(a){return a.id===S.listId})){alert("You are viewing an OLD rate list. Switch to the current price list (Price List page) before importing.");return}
  if(typeof isAdmin==="function"&&isAdmin()){
    var l=S.lists.filter(function(x){return x.id===S.listId})[0];
    if(l){
      var now=Date.now(),recent=(S.arch||[]).some(function(a){return fam(a.name)===l.name&&now-new Date(a.created_at).getTime()<90*60000});
      S.snapAt=S.snapAt||{};
      if(!recent&&!(S.snapAt[l.id]&&now-S.snapAt[l.id]<90*60000)){
        var d=new Date(),nm=(l.name+" - before import "+d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})).slice(0,120),target=S.listId;
        S.pick=target;
        try{
          var r=await sb.rpc("create_price_list",{p_name:nm,p_copy:target,p_archive:true});
          if(r.error||!r.data.ok){alert("Could not save the old-rate copy: "+(r.error?r.error.message:r.data.error)+"\nThe import was not started.");return}
          S.snapAt[l.id]=now;S.listId=target;S.pick=target;S.all=null;toast("Old rates saved (Old rate lists page)");
          try{var q=await sb.from("price_lists").select("*").order("created_at");if(!q.error){S.arch=q.data.filter(function(x){return x.is_archive})}}catch(e){}
        }catch(e){alert("No internet - the old-rate copy was not saved and the import was not started.");return}
      }
    }
  }
  return _g()
};
})();

;/* Old rate lists: archived copies (made automatically before an import) live on their own sidebar page,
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

;/* Home-page announcements (container arrived, new material...). Everyone sees them; only admins post/edit/delete. */
(function(){
var TAGS={
 "Container arrived":{ic:"\uD83D\uDEA2",c:"#e8590c",bg:"#fff4e6",tpl:"Container arrived. New stock is coming in. The items that arrived are listed below."},
 "New rates live":{ic:"\uD83D\uDCB0",c:"#c92a2a",bg:"#fff5f5",tpl:"New rates are live in the price list. Please check the updated items below."},
 "New arrival":{ic:"\u2728",c:"#2b8a3e",bg:"#ebfbee",tpl:"New items have been added to the price list."},
 "Notice":{ic:"\uD83D\uDCCC",c:"#1971c2",bg:"#e7f5ff",tpl:""},
 "Price change":{ic:"\uD83D\uDCB0",c:"#c92a2a",bg:"#fff5f5",tpl:"",hide:1}
};
var SHOW=5;
S.ann=null;S.annTag=S.annTag||"Container arrived";S.annItems=S.annItems||[];S.annOpen={};S.annPk=null;S.annDraft=S.annDraft||(TAGS[S.annTag]||{}).tpl||"";S.annAll=false;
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
  ".annit .its{margin-top:8px;border-top:1px dashed rgba(0,0,0,.15);padding-top:6px}"+
  ".annit .ai{display:flex;gap:8px;align-items:baseline;padding:5px 2px;font-size:14px;border-bottom:1px solid rgba(0,0,0,.05);cursor:pointer}"+
  ".annit .ai .pg{font-size:11px;color:#fff;background:#5c6577;border-radius:5px;padding:1px 6px;white-space:nowrap}"+
  ".annit .ai .m{flex:1;min-width:0;overflow-wrap:anywhere}.annit .ai .r{white-space:nowrap;font-weight:bold}"+
  ".annit .ai small{font-weight:normal;color:#6b7385}.annit .ai .up{color:#c92a2a}.annit .ai .dn{color:#157a2f}.annit .ai .nw{color:#fff;background:#2b8a3e;border-radius:5px;padding:1px 6px;font-size:11px}"+
  ".annit .tg{background:none;border:0;color:#0b2a6f;font-weight:bold;padding:6px 0;font-size:13px}"+
  ".anns{margin-top:8px}.anns .sc{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #b9c6e6;border-radius:20px;padding:4px 6px 4px 10px;margin:0 6px 6px 0;font-size:12px;max-width:100%}"+
  ".anns .sc button{border:0;background:#e9edf8;border-radius:50%;width:22px;height:22px;line-height:20px;padding:0}"+
  ".annc .sec2{background:#fff;border:1px solid #c9d5f2;border-radius:10px;padding:6px 12px;font-size:13px;margin:4px 6px 0 0}"+
  ".annpk{background:#fff;border:1px solid #c9d5f2;border-radius:10px;padding:8px;margin-top:8px}"+
  ".annpk .pr{display:flex;gap:8px;align-items:flex-start;padding:6px 2px;border-bottom:1px solid #eef1f8;font-size:13px}.annpk .pr input{width:20px;height:20px;margin-top:1px}"+
  ".annpk .bar2{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px}.annpk select,.annc input.find{border:1px solid #b9c6e6;border-radius:8px;padding:7px;font:inherit;font-size:14px}"+
  ".annc input.find{width:100%;margin-top:8px}.annfound .pr{cursor:pointer}"+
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
      itemsHtml(a)+(a.created_by_name?'<div class="by">Posted by '+esc(a.created_by_name)+"</div>":"")+
      (isAdmin()?'<div class="ad"><button onclick="annEdit(\''+a.id+'\')">&#9998; Edit</button><button onclick="annDel(\''+a.id+'\')">&#128465; Delete</button></div>':"")+"</div>"
  }).join("")+(S.ann.length>SHOW?'<button class="annmore" onclick="annMore()">'+(S.annAll?"Show fewer":"Show older ("+(S.ann.length-SHOW)+")")+"</button>":""):'<div class="annempty"><div class="big">&#128236;</div>No announcements yet.<br>News like "container arrived" will show here.</div>')
}
function itemLine(a,i,it){
  var r=Number(it.rate),o=it.old==null||it.old===""?null:Number(it.old),d="";
  if(o===null)d='<span class="nw">NEW</span>';
  else if(r!==o)d='<small>was '+esc(money(o))+'</small> <span class="'+(r>o?"up":"dn")+'">'+(r>o?"&#9650;":"&#9660;")+"</span>";
  return'<div class="ai" onclick="annOpenItem(\''+a.id+'\','+i+')"><span class="pg">p.'+esc(it.page)+'</span><span class="m">'+esc(it.model)+(it.size?' <small>'+esc(it.size)+"</small>":"")+'</span><span class="r">'+esc(money(it.rate))+" "+d+"</span></div>"
}
function itemsHtml(a){
  var its=Array.isArray(a.items)?a.items:[];if(!its.length)return"";
  var open=S.annOpen[a.id],lim=open?its.length:4;
  return'<div class="its">'+its.slice(0,lim).map(function(it,i){return itemLine(a,i,it)}).join("")+(its.length>4?'<button class="tg" onclick="annTgl(\''+a.id+'\')">'+(open?"Show fewer items":"+ "+(its.length-4)+" more items")+"</button>":"")+"</div>"
}
function chips(){
  return Object.keys(TAGS).filter(function(k){return !TAGS[k].hide}).map(function(k){var t=T(k);return'<button type="button" style="--ac:'+t.c+'" class="'+(S.annTag===k?"on":"")+'" onclick="annTagSet(this.getAttribute(\'data-t\'))" data-t="'+k+'">'+t.ic+" "+k+"</button>"}).join("")
}
function box(){
  var form=isAdmin()?'<div class="annc"><div class="chips" id="annChips">'+chips()+'</div>'+
    '<textarea id="annTxt" rows="3" maxlength="2000" oninput="annInp(this)" placeholder="e.g. Container arrived: 6 inch PU wheels, available from tomorrow">'+esc(S.annDraft)+'</textarea>'+
    '<div class="anns" id="annSel">'+selHtml()+'</div>'+
    '<div><button type="button" class="sec2" onclick="annPick()">&#10133; Items I changed recently</button></div><div id="annPk"></div>'+
    '<input class="find" id="annFind" placeholder="&#128269; Search an item to add" autocomplete="off" oninput="annFind(this.value)"><div class="annfound annpk" id="annFound" style="display:none"></div>'+
    '<div class="row"><span class="n" id="annN">'+S.annDraft.length+'/2000</span><button class="post" id="annGo" onclick="annPost()">&#128226; Post</button></div></div>':"";
  return'<div class="annw" id="annBox"><div class="annh"><span class="ico">&#128226;</span><b>Announcements</b><span class="cnt" id="annCnt"></span></div><div class="annb">'+form+'<div id="annList"></div></div></div>'
}
var _hv=homeView;
homeView=function(){return _hv()+box()};
var _r=render;
render=function(){_r();if(S.tab==="home"&&document.getElementById("annBox")){if(S.ann===null)load();else draw()}};
window.annTagSet=function(t){
  S.annTag=t;var c=document.getElementById("annChips");if(c)c.innerHTML=chips();
  var tx=document.getElementById("annTxt"),tp=(TAGS[t]||{}).tpl||"";
  var isTpl=!tx||!tx.value.trim()||Object.keys(TAGS).some(function(k){return TAGS[k].tpl&&TAGS[k].tpl===tx.value.trim()});
  if(tx&&isTpl){tx.value=tp;annInp(tx)}
};
function selHtml(){
  return S.annItems.length?'<div class="small" style="margin-bottom:4px">Items in this post ('+S.annItems.length+'):</div>'+S.annItems.map(function(it,i){return'<span class="sc"><span>p.'+esc(it.page)+" "+esc(String(it.model).slice(0,34))+" "+esc(money(it.rate))+'</span><button type="button" onclick="annRm('+i+')">&times;</button></span>'}).join(""):""
}
function selDraw(){var e=document.getElementById("annSel");if(e)e.innerHTML=selHtml()}
function curListId(){
  if(S.annListId&&S.lists.some(function(l){return l.id===S.annListId}))return S.annListId;
  var c=S.lists.filter(function(l){return l.id===S.listId})[0]||S.lists.filter(function(l){return l.is_current})[0]||S.lists[0];return c?c.id:null
}
async function prodsOf(id){return id===S.listId&&!(S.arch||[]).some(function(a){return a.id===id})?S.products:await fetchProducts(id)}
window.annRm=function(i){S.annItems.splice(i,1);selDraw()};
function addItem(p,old){
  if(S.annItems.some(function(x){return x.pid===p.id}))return false;
  if(S.annItems.length>=100){toast("Maximum 100 items");return false}
  S.annItems.push({pid:p.id,model:p.model,page:p.page,size:p.size||"",rate:p.rate==null?null:Number(p.rate),old:old==null?null:Number(old)});return true
}
window.annPick=async function(){
  var el=document.getElementById("annPk");if(!el)return;
  if(S.annPk&&S.annPk.open){S.annPk=null;el.innerHTML="";return}
  S.annPk={open:true,days:3,rows:null,lid:curListId()};annPkLoad()
};
window.annPkSet=function(k,v){S.annPk[k]=k==="days"?Number(v):v;if(k==="lid")S.annListId=v;annPkLoad()};
async function annPkLoad(){
  var el=document.getElementById("annPk"),pk=S.annPk;if(!el||!pk)return;
  el.innerHTML='<div class="annpk small">Loading recent changes...</div>';
  try{
    var since=new Date(Date.now()-pk.days*86400000).toISOString();
    var r=await sb.from("audit_log").select("product_id,model,field,old_value,new_value,action,at").eq("list_id",pk.lid).in("action",["update","create"]).gte("at",since).order("at",{ascending:true}).limit(1000);
    if(r.error)throw r.error;
    var prods=await prodsOf(pk.lid),byId={};prods.forEach(function(p){byId[p.id]=p});
    var m={};
    r.data.forEach(function(x){
      if(!x.product_id||!byId[x.product_id])return;
      if(x.action==="create"){m[x.product_id]={old:null,isNew:true};return}
      if(x.field!=="rate")return;
      var e=m[x.product_id];if(!e)m[x.product_id]={old:x.old_value};
    });
    pk.rows=Object.keys(m).map(function(id){return{p:byId[id],old:m[id].old,isNew:m[id].isNew}}).sort(function(a,b){return a.p.page-b.p.page});
  }catch(e){pk.rows=[];pk.err="Could not read recent changes."}
  annPkDraw()
}
function annPkDraw(){
  var el=document.getElementById("annPk"),pk=S.annPk;if(!el||!pk)return;
  var opts=S.lists.map(function(l){return'<option value="'+l.id+'"'+(l.id===pk.lid?" selected":"")+">"+esc(l.name.replace(/^\s*G\s*Star\s*Price\s*List\s*/i,"")||l.name)+"</option>"}).join("");
  var rows=pk.rows||[];
  el.innerHTML='<div class="annpk"><div class="bar2"><select onchange="annPkSet(\'days\',this.value)"><option value="1"'+(pk.days===1?" selected":"")+'>Last 24 hours</option><option value="3"'+(pk.days===3?" selected":"")+'>Last 3 days</option><option value="7"'+(pk.days===7?" selected":"")+'>Last 7 days</option><option value="30"'+(pk.days===30?" selected":"")+'>Last 30 days</option></select>'+(S.lists.length>1?'<select onchange="annPkSet(\'lid\',this.value)">'+opts+"</select>":"")+
    '<button type="button" class="sec2" onclick="annPkAll(true)">All</button><button type="button" class="sec2" onclick="annPkAll(false)">None</button></div>'+
    (pk.err?'<div class="err">'+esc(pk.err)+"</div>":"")+
    (rows.length?'<div style="max-height:260px;overflow:auto">'+rows.map(function(x,i){var r=Number(x.p.rate),o=x.old==null||x.old===""?null:Number(x.old);
      return'<label class="pr"><input type="checkbox" class="pkc" data-i="'+i+'" checked><span style="flex:1;min-width:0;overflow-wrap:anywhere"><b>p.'+esc(x.p.page)+"</b> "+esc(x.p.model)+"<br><small>"+(o===null?"New item":esc(money(o))+" &rarr; ")+"</small> <b>"+esc(money(r))+"</b></span></label>"}).join("")+"</div>"+
      '<div class="acts" style="margin-top:8px"><button type="button" class="post" style="padding:8px 16px" onclick="annPkAdd()">Add selected to post</button></div>':'<div class="small">No rate changes or new items in this period.</div>')+"</div>"
}
window.annPkAll=function(v){Array.prototype.forEach.call(document.querySelectorAll(".pkc"),function(c){c.checked=v})};
window.annPkAdd=function(){
  var n=0;Array.prototype.forEach.call(document.querySelectorAll(".pkc"),function(c){
    if(!c.checked)return;var x=S.annPk.rows[Number(c.getAttribute("data-i"))];if(x&&addItem(x.p,x.old))n++});
  selDraw();toast(n+" item(s) added");
  var tx=document.getElementById("annTxt");
  if(n&&tx&&!tx.value.trim()){annTagSet(S.annTag)}
};
window.annFind=async function(v){
  var f=document.getElementById("annFound");if(!f)return;
  var t=String(v||"").trim().split(/\s+/).map(norm).filter(Boolean);
  if(!t.length){f.style.display="none";f.innerHTML="";return}
  var prods=await prodsOf(curListId());S.annFd=prods.filter(function(p){var h=norm([p.model,p.category,p.type,p.size].join(" "));return t.every(function(x){return h.indexOf(x)>=0})}).slice(0,10);
  f.style.display="";f.innerHTML=S.annFd.length?S.annFd.map(function(p,i){return'<div class="pr" onclick="annFdAdd('+i+')"><span style="flex:1;overflow-wrap:anywhere"><b>p.'+esc(p.page)+"</b> "+esc(p.model)+" <small>"+esc(p.size||"")+"</small></span><b>"+esc(money(p.rate))+"</b></div>"}).join(""):'<div class="small">No match.</div>'
};
window.annFdAdd=function(i){var p=S.annFd[i];if(p&&addItem(p,null)){selDraw();toast("Added")}};
window.annTgl=function(id){S.annOpen[id]=!S.annOpen[id];draw()};
window.annOpenItem=function(id,i){
  var a=(S.ann||[]).filter(function(x){return x.id===id})[0];if(!a||!a.items||!a.items[i])return;
  try{S.cmp=false;S.em=false;S.q=String(a.items[i].model);go("pages");if(typeof applyQ==="function")applyQ()}catch(e){}
};
window.annInp=function(el){S.annDraft=el.value;var n=document.getElementById("annN");if(n)n.textContent=el.value.length+"/2000"};
window.annMore=function(){S.annAll=!S.annAll;draw()};
window.annPost=async function(){
  var t=document.getElementById("annTxt"),b=document.getElementById("annGo");
  var body=(t.value||"").trim();if(!body){toast("Type the message first");return}
  b.disabled=true;
  try{
    var r=await sb.from("announcements").insert({tag:S.annTag||"Notice",body:body,created_by_name:S.me.full_name||S.me.username,items:S.annItems.map(function(x){return{pid:x.pid,model:x.model,page:x.page,size:x.size,rate:x.rate,old:x.old}})}).select().single();
    if(r.error)throw r.error;
    S.ann=[r.data].concat(S.ann||[]);S.annErr="";S.annDraft="";S.annItems=[];S.annPk=null;t.value="";annInp(t);selDraw();var pk=document.getElementById("annPk");if(pk)pk.innerHTML="";draw();toast("Posted")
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

;/* Undo for edit mode: cell changes, pasted values, heading renames, added rows, deleted rows, photo changes */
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

;/* Friendlier UI layer: icons in nav, simpler Home, clearer status, share/copy rate buttons, helpful messages. Overrides only; no data logic changed. */
(function(){
var ICON={home:"\u{1F3E0}",pages:"\u{1F4D6}",lists:"\u{1F4CB}",old:"\u{1F552}",cmp:"\u21C4",compare:"\u21C4",accounts:"\u{1F465}",activity:"\u{1F4DD}",settings:"\u2699\uFE0F"};
var _ni=navItems,_sp=statusPill,_hv=homeView,_sr=showResults;
navItems=function(){return _ni().filter(function(n){return !(isViewer()&&n[0]==="activity")}).map(function(n){var ic=ICON[n[0]]||"\u2022";return [n[0],'<span class="ic">'+ic+'</span><span class="lb">'+n[1]+'</span>']})};
statusPill=function(){var s=_sp(),t=s.t||"";
  if(/^Live/.test(t))s.t="\u25CF Live";
  else if(/Not live/.test(t))s.t="\u21BB Tap to refresh";
  else if(/^Offline/.test(t))s.t="Offline - changes not saved";
  return s};
function isViewer(){try{return !isAdmin()&&role()==="viewer"}catch(e){return false}}
function greet(){var h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
function tile(ic,t,sub,fn){return '<button class="qt" onclick="'+fn+'"><span class="qi">'+ic+'</span><b>'+t+'</b><small>'+sub+'</small></button>'}
homeView=function(){
  var h=_hv(),nm=esc(S.me.full_name||S.me.username);
  h=h.replace(/<h2>Welcome,[\s\S]*?<\/h2>/,'');
  h=h.replace(/<div class="bar" style="margin-top:12px">[\s\S]*?<\/div>/,'');
  var hero='<div class="hero"><div class="hi">'+greet()+', '+nm+' \u{1F44B}</div>'
   +'<form class="hs" onsubmit="return uxHomeSearch(event)"><input id="hq" type="search" placeholder="\u{1F50D} Search a code, e.g. 22100J" autocomplete="off"><button class="btn" type="submit">Search</button></form></div>'
   +'<div class="qts">'+tile("\u{1F4D6}","Price List","Browse all pages","go(\'pages\')")
   +(isAdmin()?tile("\u{1F4CB}","Price lists","Wholesale / Retail","go(\'lists\')")+tile("\u{1F552}","Old rates","Compare earlier","go(\'old\')"):(isViewer()?tile("\u2699\uFE0F","Settings","My account","go(\'settings\')"):tile("\u{1F4DD}","My activity","What I changed","go(\'activity\')")))
   +'</div>';
  return hero+h;
};
window.uxHomeSearch=function(e){e.preventDefault();var v=(document.getElementById("hq")||{}).value||"";S.q=v;go("pages");setTimeout(function(){var q=document.getElementById("q");if(q){q.value=S.q;if(S.q)try{pvSearch(S.q)}catch(x){}}},0);return false};
function rowText(r){var m=(r.querySelector(".m")||{}).textContent||"",rt=(r.querySelector(".rate")||{}).textContent||"",ch=[].map.call(r.querySelectorAll(".chip"),function(c){return c.textContent}).filter(function(c){return !/^Page /.test(c)}).join(", ");
  return m+" - "+rt+(ch?" ("+ch+")":"")}
window.uxShare=function(btn,how){var r=btn.closest(".res");if(!r)return;var t=rowText(r);
  if(how==="wa"){window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank");return}
  var done=function(){toast("Copied: "+t)};
  try{navigator.clipboard.writeText(t).then(done,function(){toast(t)})}catch(e){toast(t)}};
showResults=function(){_sr.apply(this,arguments);
  var m=document.getElementById("msg");
  if(m&&/^No match found/.test(m.textContent))m.textContent="No match found - check the spelling or try a shorter code";
  document.querySelectorAll("#out .res").forEach(function(r){
    if(r.querySelector(".shr"))return;var d=document.createElement("div");d.className="shr";
    d.innerHTML='<button class="btn sec sm" onclick="uxShare(this,\'wa\')">\u{1F4AC} WhatsApp</button><button class="btn sec sm" onclick="uxShare(this,\'cp\')">\u{1F4CB} Copy</button>';
    (r.lastElementChild||r).appendChild(d)});
};

/* ---- Keyboard shortcuts (PC), Tally-style ---- */
function typing(t){return t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.id!=="q"&&t.id!=="hq"}
function focusSearch(){go("pages");setTimeout(function(){var q=document.getElementById("q");if(q){q.focus();q.select()}},30)}
function hl(d){var rs=[].slice.call(document.querySelectorAll("#out .res"));if(!rs.length)return;var i=rs.findIndex(function(r){return r.classList.contains("kbsel")});
  if(i>=0)rs[i].classList.remove("kbsel");i=Math.max(0,Math.min(rs.length-1,i<0?(d>0?0:rs.length-1):i+d));rs[i].classList.add("kbsel");rs[i].scrollIntoView({block:"center",behavior:"smooth"})}
var KEYS=[["F2","Search","s"],["Alt+H","Home","home"],["Alt+P","Price List","pages"],["Alt+L","Price lists","lists","a"],["Alt+O","Old rates","old","a"],["Alt+A","Accounts","accounts","a"],["Alt+Y","Activity","activity","n"],["Alt+E","Edit mode","e","ed"],["Esc","Clear / Back","x"]];
function allowed(k){return k[3]==="n"?!isViewer():!k[3]||(k[3]==="a"?isAdmin():canEditRaw())}
function canEditRaw(){try{return isAdmin()||role()==="editor"}catch(e){return false}}
function drawBar(){var b=document.getElementById("kbbar");if(!S.me){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="kbbar";document.body.appendChild(b)}
  b.innerHTML=KEYS.filter(allowed).map(function(k){return '<span><kbd>'+k[0]+'</kbd> '+k[1]+'</span>'}).join("")}
document.addEventListener("keydown",function(e){
  if(!S||!S.me)return;var k=e.key,t=e.target;
  var md=document.querySelector(".modal .box,#modal .box");
  if(k==="Escape"){var q=document.getElementById("q");if(md)return;if(q&&S.q){pvClear();e.preventDefault()}else if(S.tab!=="home"&&!typing(t)){go("home");e.preventDefault()}return}
  if(typing(t)||md)return;
  var inQ=t&&t.id==="q";
  if(k==="F2"||(k==="/"&&!inQ)||((e.ctrlKey||e.metaKey)&&k.toLowerCase()==="k")){e.preventDefault();focusSearch();return}
  if(e.altKey){var m={h:"home",p:"pages",l:"lists",o:"old",a:"accounts",y:"activity"}[k.toLowerCase()];
    if(m){var ok=KEYS.filter(function(x){return x[2]===m})[0];if(ok&&allowed(ok)){e.preventDefault();go(m)}return}
    if(k.toLowerCase()==="e"&&canEditRaw()){e.preventDefault();if(S.tab!=="pages")go("pages");toggleEM()}return}
  if(S.tab==="pages"&&document.querySelector("#out .res")){
    if(k==="ArrowDown"){e.preventDefault();if(inQ)t.blur();hl(1)}
    else if(k==="ArrowUp"){e.preventDefault();if(inQ)t.blur();hl(-1)}
    else if(k==="Enter"){var r=document.querySelector("#out .res.kbsel");if(r){e.preventDefault();var b=r.querySelector(".shr .btn:last-child");if(b)b.click()}}
  }
});
var _r2=render;render=function(){_r2.apply(this,arguments);try{document.body.classList.toggle("vw",isViewer())}catch(e){}drawBar()};

/* ---- Silent auto-refresh every 30 min (skips when you are busy) ---- */
var AR=30*60*1000,lastAR=Date.now();
function busy(){var a=document.activeElement;
  return !S.me||S.em||S.pend>0||document.querySelector("#modal .box,.modal .box")||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.value)}
async function autoRefresh(){
  if(document.visibilityState!=="visible"||busy()||!navigator.onLine)return;
  try{lastAR=Date.now();await loadAll();if(!busy())render()}catch(e){}}
setInterval(function(){if(Date.now()-lastAR>=AR)autoRefresh()},60000);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&Date.now()-lastAR>=AR)autoRefresh()});

/* ---- Credit line ---- */
var CR='Created by <b>Nidil Nepal</b><br>&copy; All rights reserved by <b>Movers and Lifters</b>';
function credit(){
  try{
    var sd=document.querySelector(".side");if(sd&&!sd.querySelector(".credit")){var d=document.createElement("div");d.className="credit side-c";d.innerHTML=CR;sd.appendChild(d)}
    var ct=document.querySelector(".content");if(ct&&!ct.querySelector(".credit")){var e=document.createElement("div");e.className="credit foot-c";e.innerHTML=CR;ct.appendChild(e)}
    var c=document.querySelector(".center");if(c&&!c.querySelector(".credit")){var f=document.createElement("div");f.className="credit login-c";f.innerHTML=CR;c.appendChild(f)}
  }catch(x){}}
var _r3=render;render=function(){_r3.apply(this,arguments);credit()};
var _sl=showLogin;showLogin=async function(){var r=await _sl.apply(this,arguments);credit();return r};
credit();

/* ---- Images: re-sign expired links, retry broken photos ---- */
var IMGT={};
var _fi=fillImages;
fillImages=function(){var now=Date.now();
  Object.keys(S.imgs||{}).forEach(function(p){if(!IMGT[p])IMGT[p]=now;else if(now-IMGT[p]>9*3600*1000){delete S.imgs[p];delete IMGT[p]}});
  return _fi.apply(this,arguments)};
var RETRY={},rtm=null;
document.addEventListener("error",function(e){var t=e.target;if(!t||t.tagName!=="IMG"||!t.getAttribute("data-p"))return;
  var p=t.getAttribute("data-p");if(RETRY[p]&&Date.now()-RETRY[p]<60000)return;RETRY[p]=Date.now();
  delete S.imgs[p];delete IMGT[p];t.removeAttribute("src");clearTimeout(rtm);rtm=setTimeout(function(){try{fillImages()}catch(x){}},300)},true);

/* ---- Main admin: quick Add / Remove next to Edit in search results ---- */
function isMain(){try{return !!(S.me&&S.me.is_main)}catch(e){return false}}
window.uxAddLike=function(id){var p=(S.products||[]).filter(function(x){return x.id===id})[0];if(!p)return;
  editItem(null,p.page);
  var set=function(k,v){var el=document.getElementById(k);if(el&&v!=null)el.value=v};
  set("e_cat",p.category);set("e_size",p.size);set("e_type",p.type);set("e_ctn",p.ctn);set("e_cap",p.cap_kg);set("e_det",p.details);
  var m=document.getElementById("e_model");if(m)m.focus()};
var _sr2=showResults;
showResults=function(){_sr2.apply(this,arguments);if(!isMain())return;
  document.querySelectorAll("#out .res").forEach(function(r){
    if(r.querySelector(".uxq"))return;var b=r.querySelector('button[onclick^="editItem("]');if(!b)return;
    var m=/editItem\('([^']+)'/.exec(b.getAttribute("onclick"));if(!m)return;var id=m[1];
    var s=document.createElement("span");s.className="uxq";
    s.innerHTML=' <button class="btn sec sm" onclick="uxAddLike(\''+id+'\')">&#10133; Add similar</button> <button class="btn red sm" onclick="delRow(\''+id+'\')">&#128465; Remove</button>';
    b.parentNode.appendChild(s)})};
})();

;LOGO="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCABaAG0DASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6gg/1Ef8Auj+VSUyD/UR/7o/lT6BBRRRQAUUUhIAJJAA5JPagDK8U65a+HdDutSvXVUiQlVLAF2xkKMkZPt14rA+FHjRfGfhiG6naJNSjytxEhA5B+8FyTjpycc5ryr4+eMRf2TWVjcq1rI/lKIp1YOo5ZjslIIOBjcg4PWuV+B/ieXQ9Vnh84iEkTeW0oVWHRhhpUTOMYJ3HjpXTGjei5mTnaaifWUiJIu2RFcejDIp1QWN3BfWcV1ayJLBKu5XRgwP4gkH8KnrmNQooooAKhuP4fxqaobj+H8aAHwf6iP8A3R/Kn0yD/UR/7o/lT6ACiuN8f+NLrwdD9ql8P3l/p2PmubaVcRn/AG1PIHv0rz//AIaJ0r/oA3//AH+StY0JzV4oh1Ixdmz3KuK+IviSHT7b+zYbmKO6mXMn71FZE/GaNgT2IPY1wR/aI0rHGg3+f+uqVw178VFurma4k+3+bIxYhXmRc+wW4AA+gqvq1XsL2sO5yXxI1Q6hr/lLK0kNqgjUmRnGTySCZZPYcNjisfw1qLaVrtndq7KEfDlWZTtPB5VlPQ/3h9arbbvVb+Ro457q6mcuwQNI7EnJPcmi9069sWC31lc2zHoJomTP5ivVjCMYezZxuTcuY+rPh34nhiu/7MubyJo52zCzXCMQ5/hybiVjnjAAHP1r02vkTSfiN9m022gun1Bp4kCMyzTkHHH/AD8D+Qr0Oy/aFsIrSKO60a9mnVcPIjogY+uCTj8zXlvC1b7HZ7WHc94orw7/AIaI0r/oA3//AH+Sup8CfE2bxpeeXpXhm/S1Q4lu5ZlEUf445PsKmWHqRV2hqpF6JnpFQ3H8P41NUNx/D+NYlj4P9RH/ALo/lT6ZB/qI/wDdH8qfQAjKroyuoZWGCCMgj0rxP4l/BC01PzdR8ICOzvTlnsm4hlP+yf4D7dPpXttcf8Q9bNjZDT7ckXFwvzkfwp09O/I4ORV06kqbvFkyipKzPjO7tZ7OdobuGSGVTgq6kH/9XvUHJ4Ayewr3LXNDstahKXsZMmAFnXmRRnoGbPHtXjOrWo0/VLm1jlEghkKq4Oc4/rXrUMQqunU46lNw9D3zUtEl8J6Ho3hrw5PbWOqX9uZ7y+mYoZXwTtLDnHythR1wPfPK+D9V8f6eby3m0vUNQt54WXZ5QcxOejgdiOfzrY8eTSfELwVpeveHC819ZRLHe20J/ewuvOcDnHLc+496p/s/SajJqviRbs3Zxpj7RIG+9uHTPeuBaUZSnZvrfe9zd/GktjyDVY7mPUbhb6Ew3O8l4yMbT6VWjR5XVIkZ3Y4CqMkn2FXddDf23erJkMJmHzdua9V8M+GLDSIo5owLi5YK4nbBKnH8BABArvq11Sim+phCm5su/Cv4KNqkFtrHitzHZSASRWUZw8g7Fz/CPYc/SvorT7K106zitLC3itrWJdqRRKFVR7AVwHw51ww3B0u5ZjHKd0LEk4fuO559zxj3r0evLq1pVXeR1wgoLQKhuP4fxqaobj+H8ayLHwf6iP8A3R/Kn0yD/UR/7o/lT6AKer36aZp013KrOIxwqqxLHsPlBPJ74rxbUJbq/vZrq5hdpZW3MTbt/wDGq3/HmpyaxqPkRQTNZ2xITMDkM3dsG3b6cHGK5f7Ef+fST/wHb/5EoAq6vP8A2bplzeSwlVhQt80BAJ7DmMDrjuK8GkkaWR5JCS7ksxPcmvS/ilci00+3sVjMck7b2Bj2nYv1hjPX6jiuD0XRb/WrnytPtppQCA8iRO6xg922gkD8K9TBxUIOb6nJXfNLlRFpV9e6depPps0sNz91TETk57e9bt34v8WWlw8N3qN/bzr96OXKMPqDzXdeG/BUGkoslxbS3V4RhmaGRowc5yivakj65q7rnha11iHbPZTxyg5EsULI2ccZItASPapliqTnrG67jVGSW541qWoXOp3P2i9kEkxGC+0At9cdT7mvWfAV42peHIDsMktv+5ciIseOmSEbtjqa838ReF9T0Ji11byvbcYuVhkWPJ7ZdV5/Ctj4X3YXVprF13i4Tcg2hjuX0Hluemeg7davERjUpXj0JpNxnZnqaxSqwIgcEHIP2dv/AI1XsHhHWG1fS1adXW6iwku5GXJ7Nyqjn2HFeO/Yj/z6Sf8AgO3/AMiVqeG7ufRNVju4babb9yVRA43Ieo4tQffqOleUdh7VUNx/D+NPglSeCOaIkxyKGUlSpwfY8j8aZcfw/jQA+D/UR/7o/lUGqWjX1hNapcPb+au0yIisQO4wwIORxyO9Twf6iP8A3R/KsW/8TWtpdXsCW17dtZKrXJtot/lZGQMZyTjnjNJtLcqEJTdoo5//AIVnp/8Az+H/AMF9p/8AGqX/AIVpp/8Az+H/AMF9p/8AGq17/wAX21jPHFPp2p/vZkgjcRLtd3XcoGW9M/lV1tegj8P3Grz213BBAGLxSR4l+U4IC5656c80ueJboVEk7bni7fB268TeMb241CZ7HQLdvIgZYY45rgL1YKqhVBOfmIyRj613lj8KNJsrZILe6YIgAy1jasxx3LGLJPua6+y16zvPDi65EZPsJgNxnbltgGTwO/HSqun+KrG8urCAx3Nu1/GZbRpkAWYAAkAgnBwQcGtJ1+ZKLehEcPJXdttzC/4Vpp//AD+H/wAF9p/8ao/4Vpp//P4f/Bfaf/Gq6fWtcttJubG3miuJri9cxwJEmdxAyckkAcVTbxdpiaTqGoS/aESwk8m5hMX7yN8gAEfiOc45rNzitLlqjUkk0t/+G/MwpPhjpsiFZLoMp7Np1oR/6KrzrxX8EZ9GuLfVvCU8l95DiSaznRC7DPOzjaeM/KR+fSvbNO1+1vNUbTmjntr4Qi4WKZMb4ycblIJBGeKYfEdiPFQ8PkTC/MPng7RsK+mc9fatKdf2ez3Ilh5Sdmtlf5dzmofhvp0sSSLduFdQwDadaAjI7jyqf/wrTT/+fw/+C+0/+NV0dz4is7fxJDociTC9nhM0R2jY4HYHPX2qofF9pt0zZZX7yagsjQRrGu4hMbsjd7is+ePctUKjtp/X9Jl7w3ow0OxNpHdPPDu3IrQxxiPPUARqo5PNaFx/D+NV9G1W01iz+02MhdAxjdWUqyODgqwPIIParFx/D+NNO+qM5RcXZ7j4P9RH/uj+Vee+JdLhu9d1K8it9c0vUlRUhvbEnbdYXjKjg4PHzdq9Cg/1Ef8Auj+VPpThzKzNaNZ0XzI4LxJBqs+h+E/t0Ek+oQ30E92YUyFCqwZjj3Iq942huNT1LSbC0S4jKyG5N0ELQowHyK4z8wJ/LHauvoqfZ76lrEtNO21/xPK9C0e+0jRvF2iut6xdZDaTRodkoZMlEU5C4YkduKm8MW7aVrHh3+0LS9uPN0/y43kVn+xSpgOuOihgRz7V6dRUqila3Q0ljZSvzLff7rf8E4jx9ZS3HiDw1cJHfPDbzSNM1sW/dqUwDx3ya5i60fVG8JeK7a1tL1bW4u45LQSIDcTjcpfeTyRkEgnnivXqKcqSk2+/+VhU8bKnGMUtrfg7nBaC6aV4rvxdWt9dPJaRzwXjI0jBMYMPthgSB71y9/4d1SXTrPW4Uu/OjvvtLWO1hcLvfDp5mclQm0jnt+Fey0UnRTVmOGNlCXNFa6fhp+J5/wCJrGbWtSml0+G4S+tLaK4sZ5EKhpkZiY8+6nafr7VWgivLe58E3U9hd/6JBcNcqke4xs4UAH3yDXpOaM03S1vclYtqKjbT/NW/X7zlvAOm3dnBqt3fwm3l1G+ku1gY5MaseAffHWujuP4fxqaobj+H8auMeVWRz1ajqSc2f//Z";try{var l=document.createElement("link");l.rel="icon";l.href=LOGO;document.head.appendChild(l)}catch(e){}
;try{var c=document.createElement('link');c.rel='stylesheet';c.href='resp.css?v=1798785472';document.head.appendChild(c);document.title='G Star Price List';var v=document.querySelector('meta[name=viewport]');if(v)v.content='width=device-width,initial-scale=1,viewport-fit=cover';var m=document.createElement('meta');m.name='theme-color';m.content='#0b2a6f';document.head.appendChild(m)}catch(e){}