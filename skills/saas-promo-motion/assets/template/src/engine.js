/* =====================================================================
   Deterministic motion engine. render(t) draws the exact frame for time t
   (seconds); nothing depends on wall-clock time, so Playwright can render
   any frame in any order and the result is identical every run.
   ===================================================================== */

/* ---------- screenshot crop engine ----------
   <div class="crop" data-src="assets/ui/x.png" data-f="2" data-x data-y data-w data-h data-dw>
   x/y/w/h are in "design pixels" (image pixels / f). dw = displayed width.
   Overlays (.mk .box .ov) inside the same .browser/.frame use data-x/y/w/h
   in the same design-pixel space and get positioned automatically. */
function layout(){
  document.querySelectorAll('.crop').forEach(c=>{
    const f=+(c.dataset.f||1), x=+(c.dataset.x||0), y=+(c.dataset.y||0), w=+c.dataset.w, h=+c.dataset.h, dw=+c.dataset.dw;
    const s=dw/(w*f);
    let img=c.querySelector('img'); if(!img){img=document.createElement('img'); img.src=c.dataset.src; c.prepend(img);}
    img.style.width=img.naturalWidth*s+'px'; img.style.marginLeft=-x*f*s+'px'; img.style.marginTop=-y*f*s+'px';
    c.style.width=dw+'px'; c.style.height=h*f*s+'px';
    const host=c.closest('.browser,.frame');
    if(host && !c.classList.contains('zoom') && host.querySelector('.crop')===c){
      const top=host.classList.contains('browser')?46:0, k=s*f;
      host.querySelectorAll('.mk,.box,.ov').forEach(m=>{
        m.style.left=(+m.dataset.x-x)*k+'px'; m.style.top=top+(+m.dataset.y-y)*k+'px';
        if(m.dataset.w){m.style.width=+m.dataset.w*k+'px'; m.style.height=+m.dataset.h*k+'px';}
      });
    }
  });
}
async function ready(){
  document.querySelectorAll('.crop').forEach(c=>{ if(!c.querySelector('img')){const i=document.createElement('img'); i.src=c.dataset.src; c.prepend(i);} });
  await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
  await document.fonts.ready;
  layout(); build(); render(0); return true;
}

/* ---------- timeline core ---------- */
const E={
  lin:x=>x,
  out:x=>1-Math.pow(1-x,4),
  expo:x=>x>=1?1:1-Math.pow(2,-10*x),
  io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,
  in:x=>x*x*x,
  back:x=>{const c1=1.55,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)},
  spring:x=>1-Math.exp(-6*x)*Math.cos(10*x)*(1-x),
};
const $=id=>document.getElementById(id);
const TR=[], FN=[], ELS=new Set();
/* A(el, prop, [[t,v],[t,v,ease],...], defaultEase)
   props: x y (px)  s sx sy (scale)  r rx ry (deg)  o (opacity)  b (blur px)  gs (grayscale 0-1)
          cl cr ct cb (clip-path inset %, e.g. cr 100->0 = wipe in from left)
   ONE track per element+prop: a second A() on the same prop overrides the first. Merge keyframes instead. */
function A(id,prop,kf,ease){const el=typeof id==='string'?$(id):id; if(!el){console.error('missing',id);return} TR.push({el,prop,kf,ease:ease||'out'}); ELS.add(el);}
function F(fn){FN.push(fn)}            // per-frame callback F(t=>{...}) for text, SVG, counters, custom maths
function sample(kf,t,ease){
  if(t<=kf[0][0]) return kf[0][1];
  for(let i=0;i<kf.length-1;i++){const [t0,v0]=kf[i],[t1,v1,e]=kf[i+1]; if(t<=t1){const p=(t-t0)/(t1-t0); return v0+(v1-v0)*E[e||ease](p);} }
  return kf[kf.length-1][1];
}
const lerp=(a,b,p)=>a+(b-a)*p, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const prog=(t,a,b,e='out')=>E[e](clamp((t-a)/(b-a)));
function render(t){
  const st=new Map();
  for(const el of ELS) st.set(el,{x:0,y:0,s:1,sx:1,sy:1,r:0,o:1,b:0,rx:0,ry:0,cl:null,cr:null,ct:null,cb:null,gs:0});
  for(const tr of TR){ st.get(tr.el)[tr.prop]=sample(tr.kf,t,tr.ease); }
  for(const [el,v] of st){
    const persp=(v.rx||v.ry)?'perspective(1600px) ':'';
    if(el.classList.contains('wi')){ v.x=Math.round(v.x); v.y=Math.round(v.y); }   // whole-pixel text = no shimmer/shake
    el.style.transform=`${persp}translate(${v.x}px,${v.y}px) rotateX(${v.rx}deg) rotateY(${v.ry}deg) rotate(${v.r}deg) scale(${v.s*v.sx},${v.s*v.sy})`;
    el.style.opacity=v.o;
    let f=''; if(v.b>0.05) f+=`blur(${v.b}px) `; if(v.gs>0.01) f+=`grayscale(${v.gs}) `;
    el.style.filter=f||'';
    if(v.cl!==null||v.cr!==null||v.ct!==null||v.cb!==null) el.style.clipPath=`inset(${(v.ct||0)}% ${(v.cr||0)}% ${(v.cb||0)}% ${(v.cl||0)}%)`;
    el.style.visibility=v.o<=0.001?'hidden':'visible';
  }
  for(const fn of FN) fn(t);
}
window.render=render; window.ready=ready;

/* ---------- structure helpers ---------- */
function scene(id,t0,t1){ A(id,'o',[[t0-.01,0],[t0,1],[t1,1],[t1+.01,0]],'lin'); }   // hard visibility window; do transitions with b/s/x on the scene
function fadeUp(id,t0,{d=.8,dy=40,out=null,od=.4,blur=8}={}){
  const y=[[t0,dy],[t0+d,0,'expo']], o=[[t0,0],[t0+d*.6,1]], b=[[t0,blur],[t0+d*.7,0]];
  if(out!==null){y.push([out,0],[out+od,-dy*.5,'in']); o.push([out,1],[out+od,0,'in']); b.push([out,0],[out+od,blur,'in']);}
  A(id,'y',y); A(id,'o',o); A(id,'b',b);
}
function pop(id,t0,{d=.6,from=.6,out=null,od=.35}={}){
  const s=[[t0,from],[t0+d,1,'back']], o=[[t0,0],[t0+d*.4,1]];
  if(out!==null){s.push([out,1],[out+od,.85,'in']); o.push([out,1],[out+od,0,'in']);}
  A(id,'s',s); A(id,'o',o);
}
function iconIn(el,t0,{rot=-90,d=.7}={}){ if(typeof el==='string') el=$(el); A(el,'s',[[t0,0],[t0+d,1,'spring']]); A(el,'r',[[t0,rot],[t0+d,0,'spring']]); A(el,'o',[[t0,0],[t0+.15,1]]); }
function ring(el,t0,amp=16,n=6,d=.9){ if(typeof el==='string') el=$(el); const kf=[[t0,0]]; for(let i=1;i<=n;i++){ kf.push([t0+d*i/n,(i===n?0:(i%2?amp:-amp)*(1-i/n)),'io']); } A(el,'r',kf); }
function shake(id,t0,amp=12){ A(id,'x',[[t0,0],[t0+.05,-amp,'io'],[t0+.11,amp*.8,'io'],[t0+.17,-amp*.5,'io'],[t0+.23,amp*.3,'io'],[t0+.3,0,'io']]); }

/* ---------- kinetic type ----------
   words(el) wraps every word in <span class="w"><span class="wi">; works for any script (Bangla, Latin...). */
function words(el){
  const out=[];
  const walk=(node)=>{
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const parts=n.textContent.split(/(\s+)/); const frag=document.createDocumentFragment();
        parts.forEach(p=>{ if(!p) return; if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(p));return}
          const w=document.createElement('span'); w.className='w'; const i=document.createElement('span'); i.className='wi'; i.textContent=p; w.appendChild(i); frag.appendChild(w); out.push(i); });
        n.replaceWith(frag);
      } else if(n.nodeType===1 && !n.classList.contains('w')) walk(n);
    });
  };
  walk(el); return out;
}
/* txt(id, t0, style, {st, d, out, od})
   styles: focus | mask | flip | slide | drop | punch | wipe
   st = stagger between words, d = duration per word, out = time the text leaves (optional).
   Rotate styles across scenes; never use one style for the whole video. */
function txt(id,t0,style='focus',{st=.07,d=.7,out=null,od=.32,blur=16,from=1.35}={}){
  const el=typeof id==='string'?$(id):id;
  if(style==='wipe'){ A(el,'cr',[[t0,100],[t0+d,0,'expo']]); A(el,'x',[[t0,-30],[t0+d,0,'expo']]);
    const o=[[t0,0],[t0+.15,1]], b=[[t0,6],[t0+d*.5,0,'out']]; if(out!==null){o.push([out,1],[out+od,0,'in']); b.push([out,0],[out+od,8,'in']);}
    A(el,'o',o); A(el,'b',b); return; }
  const ws=words(el); const fs=parseFloat(getComputedStyle(el).fontSize)||70;
  ws.forEach((w,i)=>{const a=t0+i*st; const P={x:[],y:[],s:[],o:[],b:[],rx:[],r:[]};
    if(style==='focus'){ w.style.transformOrigin='50% 60%'; P.s=[[a,from],[a+d,1,'expo']]; P.o=[[a,0],[a+d*.45,1,'out']]; P.b=[[a,blur],[a+d*.7,0,'out']]; }
    if(style==='mask'){ const m=w.parentElement; m.style.setProperty('overflow','hidden','important'); m.style.padding='.2em 0 .3em'; m.style.margin='-.2em 0 -.3em';
      P.y=[[a,fs*2],[a+d,0,'expo']]; P.o=[[a-.01,0],[a,1]]; }
    if(style==='flip'){ w.style.transformOrigin='50% 100%'; P.rx=[[a,-95],[a+d,0,'expo']]; P.y=[[a,fs*.35],[a+d,0,'expo']]; P.o=[[a,0],[a+d*.35,1,'out']]; }
    if(style==='slide'){ P.x=[[a,-fs*.9],[a+d,0,'expo']]; P.o=[[a,0],[a+d*.4,1,'out']]; P.b=[[a,8],[a+d*.5,0,'out']]; }
    if(style==='drop'){ P.y=[[a,-fs*1.1],[a+d,0,'spring']]; P.o=[[a,0],[a+.15,1]]; P.r=[[a,i%2?6:-6],[a+d,0,'spring']]; }
    if(style==='punch'){ w.style.transformOrigin='50% 60%'; P.s=[[a,2.2],[a+d,1,'back']]; P.o=[[a,0],[a+.12,1]]; }
    if(out!==null){ const c=out+i*st*.35;
      const hold=(k,v)=>{ if(!P[k].length) P[k].push([a,v]); P[k].push([c,v]); };
      hold('o',1); P.o.push([c+od,0,'in']); hold('y',0); P.y.push([c+od,-fs*.3,'in']); hold('b',0); P.b.push([c+od,8,'in']); }
    Object.entries(P).forEach(([k,v])=>{ if(v.length) A(w,k,v); }); });
  return ws;
}

/* ---------- UI interaction helpers ---------- */
function typer(spanId,text,t0,t1,caretId,{phId=null}={}){   // grapheme-safe typing (Bangla conjuncts stay whole)
  const g=[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].map(x=>x.segment);
  F(t=>{const n=Math.round(clamp((t-t0)/(t1-t0))*g.length); $(spanId).textContent=g.slice(0,n).join('');
    if(phId) $(phId).style.display=(t>=t0)?'none':'inline';
    if(caretId) $(caretId).style.opacity=(t>=t0-0.6 && (Math.floor(t*2.2)%2===0 || (t>t0&&t<t1)))?1:0; });
}
function counter(id,from,to,t0,t1,fmt=v=>v.toLocaleString('en-US')){ F(t=>{ const p=prog(t,t0,t1,'out'); $(id).textContent=fmt(Math.round(lerp(from,to,p))); }); }
const fmtIN=n=>{ const s=String(n); if(s.length<=3) return s; const last=s.slice(-3); let rest=s.slice(0,-3); const parts=[]; while(rest.length>2){parts.unshift(rest.slice(-2)); rest=rest.slice(0,-2);} if(rest) parts.unshift(rest); return parts.join(',')+','+last; }; // 1,96,300 (South-Asian grouping)
function cursor(id,pts){ const el=$(id); A(el,'x',pts.map(p=>[p[0],p[1],p[3]||'io'])); A(el,'y',pts.map(p=>[p[0],p[2],p[3]||'io'])); }   // pts [[t,x,y],...]
function click(cur,rip,t){ A(cur,'s',[[t-.08,1],[t,.82,'out'],[t+.18,1,'out']]); A(rip,'s',[[t,.2],[t+.6,1.6,'out']]); A(rip,'o',[[t-.01,0],[t,1],[t+.6,0,'out']]); }
function drawPath(pathId,t0,t1,{dot=null,area=null,ease='io'}={}){   // line chart draw-on with optional riding dot and area reveal
  F(t=>{const p=$(pathId); if(!p._L) p._L=p.getTotalLength(); const q=prog(t,t0,t1,ease); p.style.strokeDasharray=p._L; p.style.strokeDashoffset=p._L*(1-q);
    if(dot){const pt=p.getPointAtLength(p._L*q); $(dot).setAttribute('cx',pt.x); $(dot).setAttribute('cy',pt.y);}
    if(area) $(area).style.clipPath=`inset(0 ${100-q*100}% 0 0)`; });
}

/* ---------- continuous 3D camera over a "world" of screens ----------
   Markup: <div id="wcam" class="a" style="inset:0;transform-origin:960px 540px"><div id="world" class="a" style="left:0;top:0"> ...slots... </div></div>
   keys: [t, focusX, focusY, scale, rx, ry, rz, ease?]  (focus = world point placed at frame centre) */
function camera(keys,{cam='wcam',world='world'}={}){
  const K=f=>keys.map(c=>c.length>7?[c[0],f(c),c[7]]:[c[0],f(c)]);
  A(world,'x',K(c=>960-c[1]),'io'); A(world,'y',K(c=>540-c[2]),'io');
  A(cam,'s',K(c=>c[3]),'io'); A(cam,'rx',K(c=>c[4]),'io'); A(cam,'ry',K(c=>c[5]),'io'); A(cam,'r',K(c=>c[6]),'io');
}
