// Render chosen times to PNGs (and report JS errors). usage: node snap.js <project_dir> <out_dir> t1 t2 ...
// Check every scene this way BEFORE a full render: it takes seconds, a full render takes minutes.
const {chromium}=require('playwright'); const path=require('path'); const fs=require('fs');
(async()=>{
  const [proj,out,...ts]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1920,height:1080}});
  const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(proj,process.env.ANIM||'anim.html')); await p.evaluate(()=>window.ready());
  for(const t of ts){ await p.evaluate(t=>render(+t),t); await p.screenshot({path:path.join(out,`t${(+t).toFixed(2).padStart(6,'0')}.png`),clip:{x:0,y:0,width:1920,height:1080}}); }
  console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'ok'); await b.close();
})();
