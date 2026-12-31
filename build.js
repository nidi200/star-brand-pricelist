// Build: node build.js  -> writes app.js (all scripts + logo in ONE file, so the phone makes 1 request instead of 20).
// Run after editing any source script (app-orig.js, ux.js, ann.js, ...), then commit app.js.
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('loader.src.js','utf8');
const head=src.split(';;try{')[0];            // the Promise.all(...).then(...) part
const tail=';try{'+src.split(';;try{')[1];    // title / viewport / theme-color / resp.css link
let out=null;
const sb={fetch:u=>Promise.resolve({ok:true,text:()=>Promise.resolve(fs.readFileSync(u.split('?')[0],'utf8'))}),
 document:{getElementById:()=>({}),createElement:()=>({}),body:{appendChild:s=>{out=s.text}},head:{appendChild(){}},querySelector:()=>null},console};
vm.createContext(sb);vm.runInContext(head.replace(/;?\s*$/,'')+';',sb);
setTimeout(()=>{
  if(!out)throw new Error('build failed');
  const css=fs.statSync("resp.css").mtimeMs/1000|0;
  const full=out+'\n;'+tail.replace(/resp\.css\?v=\d+/,'resp.css?v='+css).replace(/^;/,'');
  fs.writeFileSync('app.js',full);
  console.log('app.js',full.length,'bytes');
},300);
