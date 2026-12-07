// Renders anim.html frame-by-frame. usage: node render_video.js <outDir> [fps] [duration] [workers]
const {chromium}=require('playwright');
const path=require('path');
(async()=>{
  const out=process.argv[2], fps=+(process.argv[3]||30), dur=+(process.argv[4]||70), W=+(process.argv[5]||4);
  const total=Math.round(fps*dur); const b=await chromium.launch();
  const file='file://'+path.resolve(__dirname,process.env.ANIM||'anim.html');
  let done=0; const t0=Date.now();
  await Promise.all([...Array(W).keys()].map(async w=>{
    const p=await b.newPage({viewport:{width:1920,height:1080}});
    await p.goto(file); await p.evaluate(()=>window.ready());
    for(let i=w;i<total;i+=W){
      await p.evaluate(t=>render(t),i/fps);
      await p.screenshot({path:`${out}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93,clip:{x:0,y:0,width:1920,height:1080}});
      if(++done%150===0) console.log(done,'/',total, ((Date.now()-t0)/1000).toFixed(0)+'s');
    }
  }));
  await b.close(); console.log('done',total);
})();
