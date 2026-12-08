// usage: node render.js <out_dir> [fps=30] [workers=4] [times...]  (times given => snapshot mode, png per time)
const {chromium}=require('playwright'); const path=require('path'); const fs=require('fs');
(async()=>{
  const [out,fpsA,wA,...times]=process.argv.slice(2); const fps=+(fpsA||30), W=+(wA||4), END=+(process.env.END||39.6);
  fs.mkdirSync(out,{recursive:true}); const b=await chromium.launch();
  const file='file://'+path.resolve(__dirname,process.env.PAGE||'src/anim.html');
  const list=times.length?times.map(Number):[...Array(Math.round(fps*END)).keys()].map(i=>i/fps);
  let done=0; const t0=Date.now();
  await Promise.all([...Array(Math.min(W,list.length)).keys()].map(async w=>{
    const p=await b.newPage({viewport:{width:1080,height:+(process.env.H||1350)},deviceScaleFactor:1});
    p.on('console',m=>{ if(m.type()==='error') console.log('ERR',m.text()); });
    await p.goto(file); await p.evaluate(()=>window.ready());
    for(let i=w;i<list.length;i+=W){
      await p.evaluate(async t=>{ render(t); await Promise.all([...document.querySelectorAll('#aCard img')].filter(i=>i.style.display!=='none').map(i=>i.decode().catch(()=>{}))); },list[i]);
      const name=times.length?`s_${list[i].toFixed(2)}.jpg`:`f${String(i).padStart(5,'0')}.jpg`;
      await p.screenshot({path:`${out}/${name}`,type:'jpeg',quality:times.length?88:94});
      if(++done%300===0) console.log(done,'/',list.length,((Date.now()-t0)/1000).toFixed(0)+'s');
    }
  }));
  await b.close(); console.log('done',list.length);
})();
