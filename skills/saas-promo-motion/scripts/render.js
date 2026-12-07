// Deterministic frame render. usage: node render.js <project_dir> <frames_dir> [fps=60] [duration] [workers=4]
const {chromium}=require('playwright'); const path=require('path'); const fs=require('fs');
(async()=>{
  const [proj,out]=process.argv.slice(2,4), fps=+(process.argv[4]||60), dur=+(process.argv[5]||12), W=+(process.argv[6]||4);
  fs.mkdirSync(out,{recursive:true}); const total=Math.round(fps*dur); const b=await chromium.launch();
  const file='file://'+path.resolve(proj,'anim.html'); let done=0; const t0=Date.now();
  await Promise.all([...Array(W).keys()].map(async w=>{
    const p=await b.newPage({viewport:{width:1920,height:1080}});
    await p.goto(file); await p.evaluate(()=>window.ready());
    for(let i=w;i<total;i+=W){
      await p.evaluate(t=>render(t),i/fps);
      await p.screenshot({path:`${out}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93,clip:{x:0,y:0,width:1920,height:1080}});
      if(++done%300===0) console.log(done,'/',total,((Date.now()-t0)/1000).toFixed(0)+'s');
    }
  }));
  await b.close(); console.log('done',total,'frames');
})();
