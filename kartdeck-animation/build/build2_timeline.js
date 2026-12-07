// focus-pull text: words come out of blur & scale into focus
function focus(id,t0,{st=.06,d=.8,blur=16,from=1.35,out=null,od=.35}={}){
  const el=typeof id==='string'?$(id):id; const ws=words(el);
  ws.forEach((w,i)=>{const a=t0+i*st; w.style.transformOrigin='50% 60%';
    const s=[[a,from],[a+d,1,'expo']], o=[[a,0],[a+d*.45,1,'out']], b=[[a,blur],[a+d*.7,0,'out']];
    if(out!==null){const c=out+i*st*.4; s.push([c,1],[c+od,.92,'in']); o.push([c,1],[c+od,0,'in']); b.push([c,0],[c+od,10,'in']);}
    A(w,'s',s); A(w,'o',o); A(w,'b',b);});
  return ws;
}
// varied kinetic type: mask | flip | slide | drop | punch | wipe | focus
function txt(id,t0,style,{st=.07,d=.7,out=null,od=.32}={}){
  if(style==='focus') return focus(id,t0,{st,d,out,od});
  const el=typeof id==='string'?$(id):id;
  if(style==='wipe'){ A(el,'cr',[[t0,100],[t0+d,0,'expo']]); A(el,'x',[[t0,-30],[t0+d,0,'expo']]);
    const o=[[t0,0],[t0+.15,1]], b=[[t0,6],[t0+d*.5,0,'out']]; if(out!==null){o.push([out,1],[out+od,0,'in']); b.push([out,0],[out+od,8,'in']);}
    A(el,'o',o); A(el,'b',b); return; }
  const ws=words(el); const fs=parseFloat(getComputedStyle(el).fontSize)||70;
  ws.forEach((w,i)=>{const a=t0+i*st; const P={x:[],y:[],s:[],o:[],b:[],rx:[]};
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
function build(){
  const END=54.5;
  // ---------- BG layers ----------
  A('bgNight','o',[[0,0]],'lin'); A('amb','x',[[0,0],[54.5,-260,'lin']]); A('amb','y',[[0,0],[54.5,80,'lin']]);
  A('bgOrange','o',[[0,0]],'lin');
  A('dots','x',[[0,0],[54.5,-180,'lin']]); A('dots','y',[[0,0],[54.5,-90,'lin']]);
  A('blobA','x',[[0,0],[5.9,-300,'io'],[13.3,-900,'io'],[15.4,-700,'io'],[20.1,0,'io'],[39.6,-200,'lin'],[43.6,-800,'io'],[46.1,-1250,'io'],[54.5,-1100,'lin']]);
  A('blobA','y',[[0,0],[5.9,200,'io'],[13.3,-100,'io'],[15.4,250,'io'],[20.1,0,'io'],[39.6,100,'lin'],[43.6,250,'io'],[46.1,300,'io']]);
  A('blobB','x',[[0,0],[5.9,400,'io'],[13.3,1100,'io'],[15.4,700,'io'],[20.1,0,'io'],[39.6,300,'lin'],[46.1,900,'io'],[54.5,1000,'lin']]);
  A('blobB','y',[[0,0],[5.9,-200,'io'],[13.3,-500,'io'],[15.4,-300,'io'],[20.1,0,'io'],[46.1,-250,'io']]);
  A('bgForest','o',[[0,0],[46.0,0],[46.45,1]],'io');
  A('fadeOut','o',[[0,0],[53.9,0],[END,1]],'io');

  // ---------- H1 HOOK (0 – 3.65)  VO 0.0 "দিন শেষে … আসল লাভ কত —" 2.79 "জানেন?" ----------
  scene('H1',0,3.7);
  A('h1card','x',[[0.35,160],[1.3,0,'expo']]); A('h1card','o',[[0.35,0],[0.6,1]]); A('h1card','ry',[[0.35,-34],[1.4,-12,'expo'],[3.7,-6,'lin']]); A('h1card','rx',[[0.35,8],[1.4,3,'expo']]);
  txt('h1a',0.04,'mask',{st:.08,d:.75});
  txt('h1b',0.75,'flip',{st:.12,d:.8});
  A('h1n','o',[[0.5,0],[0.8,1]]); A('h1n','y',[[0.5,40],[1.2,0,'expo']]); A('h1n','b',[[0.5,10],[0.9,0]]);
  const seed=n=>{let x=Math.sin(n*12.9898)*43758.5453; return x-Math.floor(x);};
  F(t=>{ const el=$('h1num'); const n=$('h1n');
    if(t<2.75){ const k=Math.floor(t*16); const v=Math.floor(seed(k)*90000)+10000; el.textContent=bdt(v); n.style.color='#161618'; }
    else { el.textContent='?????'.replace(/^(\?\?)/,'$1,'); n.style.color='#D93A3F'; } });
  A('h1n','x',[[2.75,0],[2.8,-14,'io'],[2.86,12,'io'],[2.92,-8,'io'],[2.98,5,'io'],[3.05,0,'io']]);
  A('h1n','s',[[2.75,1.06],[3.1,1,'out']]);
  txt('h1c',2.79,'punch',{d:.5});
  A('H1','b',[[3.35,0],[3.7,12,'in']]); A('H1','s',[[3.3,1],[3.7,.94,'in']]);

  // ---------- H2 ORDERS COMING (3.65 – 5.95)  VO 3.73 "অর্ডার আসছে," 4.76 "বিক্রিও হচ্ছে।" ----------
  scene('H2',3.65,5.95);
  A('H2','b',[[3.65,12],[4.0,0,'out'],[5.65,0],[5.95,10,'in']]);
  txt('h2a',3.73,'slide',{st:.1,d:.65}); txt('h2b',4.76,'slide',{st:.1,d:.65});
  ['n1','n2','n3','n4','n5'].forEach((n,i)=>{const a=3.8+i*.3; A(n,'x',[[a,260],[a+.6,0,'expo']]); A(n,'o',[[a,0],[a+.2,1]]); A(n,'s',[[a,.85],[a+.6,1,'spring']]);});
  A('h2stack','y',[[3.8,120],[5.95,-60,'lin']]);
  A('h2sum','y',[[4.9,40],[5.4,0,'expo']]); A('h2sum','o',[[4.9,0],[5.1,1]]);
  counter('h2sv',12450,42850,4.95,5.85,v=>'৳'+bdt(v));

  // ---------- H3 PAIN TRACK (5.9 – 13.3) ----------
  scene('H3',5.9,13.3);
  A('H3','b',[[5.9,12],[6.25,0,'out']]);
  focus('h3a',5.96,{st:.07,d:.6,out:8.35,od:.3});
  focus('h3b',8.64,{st:.07,d:.6,out:10.75,od:.3});
  focus('h3c',11.01,{st:.08,d:.6});
  // 3D camera dolly along the track
  A('h3trk','y',[[5.9,0],[8.4,0],[9.05,-700,'io'],[10.8,-700],[11.45,-1400,'io']]);
  A('p1','o',[[8.4,1],[9.0,.1,'io']]); A('p2','o',[[5.9,.1],[8.4,.1],[9.0,1,'io'],[10.8,1],[11.4,.1,'io']]); A('p3','o',[[5.9,.1],[10.8,.1],[11.4,1,'io']]);
  A('h3cam','ry',[[5.9,-22],[6.7,-8,'expo'],[13.3,-4,'lin']]); A('h3cam','rx',[[8.4,0],[8.7,9,'io'],[9.05,0,'io'],[10.8,0],[11.1,9,'io'],[11.45,0,'io']]);
  A('h3cam','s',[[5.9,.78],[6.7,.86,'expo'],[8.4,.86],[8.7,.8,'io'],[9.05,.86,'io'],[10.8,.86],[11.1,.8,'io'],[11.45,.86,'io'],[13.3,.9,'lin']]);
  A('h3cam','x',[[5.9,200],[6.7,0,'expo']]);
  counter('p1v',0,18400,6.5,7.6,v=>'৳'+bdt(v));
  A('p1v','x',[[7.7,0],[7.75,-8,'io'],[7.8,7,'io'],[7.85,-4,'io'],[7.9,0,'io']]);
  A('p2box','o',[[9.25,0],[9.4,1]]); A('p2box','s',[[9.25,1.25],[9.75,1,'expo']]);
  A('p2tag','o',[[9.7,0],[9.85,1]]); A('p2tag','s',[[9.7,.5],[10.2,1,'spring']]); A('p2tag','r',[[9.7,-8],[10.2,-3,'spring']]);
  A('h3night','o',[[0,0]]);
  F(t=>{ const m=clamp((t-11.2)/1.9); const mins=47+Math.floor(m*146); const hh=(11+Math.floor(mins/60)-1)%12+1, mm=mins%60;
         $('p3t').textContent=hh+':'+String(mm).padStart(2,'0'); });
  A('p3t','b',[[11.2,0],[12.0,1.2],[13.1,0]]);
  A('H3','b',[[5.9,12],[6.25,0,'out'],[13.0,0],[13.3,12,'in']]);

  // ---------- H4 NO GROWTH (13.25 – 15.45)  VO 13.36 "এভাবে ব্যবসা বড় হয় না।" ----------
  scene('H4',13.25,15.5);
  txt('h4h',13.36,'drop',{st:.1,d:.8});
  F(t=>{const p=$('h4line'); if(!p._L) p._L=p.getTotalLength(); const q=prog(t,13.5,14.8,'io'); p.style.strokeDasharray=p._L; p.style.strokeDashoffset=p._L*(1-q);
        const pt=p.getPointAtLength(p._L*q); $('h4dot').setAttribute('cx',pt.x); $('h4dot').setAttribute('cy',pt.y); $('h4area').style.clipPath=`inset(0 ${100-q*100}% 0 0)`;});
  A('h4tag','o',[[14.8,0],[14.95,1]]); A('h4tag','s',[[14.8,.4],[15.3,1,'spring']]); A('h4tag','y',[[14.8,-30],[15.3,0,'spring']]);
  A('h4c','x',[[14.8,0],[14.84,-10,'io'],[14.9,8,'io'],[14.96,-4,'io'],[15.02,0,'io']]);
  A('h4c','y',[[13.4,60],[14.1,0,'expo']]); A('h4c','o',[[13.4,0],[13.6,1]]); A('h4c','rx',[[13.4,30],[14.4,8,'expo'],[15.4,4,'lin']]);
  A('h4dot','s',[[14.8,1],[15.0,1.6,'out'],[15.3,1,'io']]);

  // ---------- S5 REVEAL (15.4 – 20.15)  VO 15.46 "কার্টডেক —" 16.29 "আপনার WooCommerce স্টোরের জন্য…" ----------
  scene('S5',15.4,20.15);
  A('s5glow','o',[[15.4,0],[16.2,1,'out']]); A('s5glow','s',[[15.4,.5],[16.4,1,'expo'],[20.15,1.15,'lin']]);
  [['s5r1',15.62],['s5r2',15.82],['s5r3',16.02]].forEach(([r,a])=>{A(r,'s',[[a,.6],[a+1.3,3.4,'out']]); A(r,'o',[[a,0],[a+.08,1],[a+1.3,0,'in']]);});
  A('s5tilebg','y',[[15.4,-560],[16.05,0,'spring']]); A('s5tilebg','rx',[[15.4,70],[16.1,0,'expo']]); A('s5tilebg','r',[[15.4,-25],[16.1,0,'spring']]);
  A('s5tilebg','o',[[15.4,0],[15.55,1]]); A('s5tilebg','s',[[15.9,1],[16.0,1.08,'out'],[16.3,1,'io']]);
  F(t=>{ const d=(id,a,b)=>{const p=prog(t,a,b,'expo'); const l=$(id); l.style.strokeDasharray='1'; l.style.strokeDashoffset=String(1-p);};
    d('kStem',15.75,16.2); d('kLow',15.95,16.35); d('kUp',16.05,16.5); });
  for(let i=0;i<8;i++){const a=15.72+i*.045; A('s5L'+i,'y',[[a,110],[a+.7,0,'expo']]); A('s5L'+i,'o',[[a,0],[a+.2,1]]); A('s5L'+i,'rx',[[a,-80],[a+.7,0,'expo']]); A('s5L'+i,'b',[[a,8],[a+.35,0]]);}
  A('s5bn','s',[[16.15,.3],[16.7,1,'spring']]); A('s5bn','o',[[16.15,0],[16.3,1]]); A('s5bn','r',[[16.15,-8],[16.7,-2,'spring']]);
  // feature chips orbit the icon on a tilted ellipse, then scatter as the screens arrive
  F(t=>{ for(let i=0;i<5;i++){ const el=$('s5o'+i); const ap=16.45+i*.12;
      const ang=i*2*Math.PI/5+(t-15.4)*.55; const spread=1+2.2*prog(t,18.3,18.9,'in');
      const x=960+Math.cos(ang)*600*spread, y=300+Math.sin(ang)*115*spread, z=(Math.sin(ang)+1)/2;
      const pin=prog(t,ap,ap+.55,'back'); const o=Math.min(prog(t,ap,ap+.2),1-prog(t,18.4,18.85));
      el.style.transform=`translate(${Math.round(x-el.offsetWidth/2)}px,${Math.round(y-36)}px) scale(${(.78+.3*z)*pin})`;
      el.style.opacity=o*(.55+.45*z); el.style.zIndex=z>.5?5:0; el.style.filter=`blur(${(1-z)*1.6}px)`; } });
  A('s5grp','y',[[18.35,0],[19.1,-260,'expo']]); A('s5grp','o',[[18.4,1],[19.0,0]]); A('s5grp','s',[[18.35,1],[19.1,.8,'expo']]);
  txt('s5sub',16.33,'wipe',{d:.9,out:18.3,od:.4});
  [['s5c1',-6,18.6],['s5c2',0,18.45],['s5c3',6,18.7]].forEach(([id,r,t0])=>{
    A(id,'y',[[t0,0],[t0+.95,-640,'expo'],[20.15,-660,'lin']]); A(id,'r',[[t0,r*2],[t0+.95,r,'expo']]); A(id,'rx',[[t0,25],[t0+.95,8,'expo']]); A(id,'o',[[t0,0],[t0+.3,1]]); });
  A('s5c2','s',[[18.45,1],[19.6,1.06,'lin'],[20.15,2.4,'in']]);
  A('S5','b',[[19.8,0],[20.15,10,'in']]);

  // ---------- W  PRODUCT WORLD (20.1 – 39.65): one continuous 3D camera through the KartDeck screens ----------
  scene('W',20.05,39.7);
  // camera keys: [t, focusX, focusY, scale, rx, ry, rz, ease]
  const C=[[20.05,3300,1250,.3,30,-20,-6],[21.25,960,470,.86,7,-5,0,'expo'],[24.25,960,455,.88,3,2,0,'lin'],
    [24.55,2100,520,.66,8,-12,0,'io'],[24.9,3160,470,.86,5,-4,0,'io'],[25.2,3160,470,.87,4,-3,0,'lin'],[25.55,2950,470,1.02,2,-1,0,'io'],
    [26.05,2950,470,1.03,2,-1,0,'lin'],[26.5,3220,480,.86,4,3,0,'io'],[27.3,3220,480,.88,3,4,0,'lin'],
    [27.6,4300,520,.66,8,12,0,'io'],[27.95,5360,470,.86,5,5,0,'io'],[28.3,5360,470,.88,4,3,0,'io'],[30.75,5380,480,.9,2,-2,0,'lin'],
    [31.1,5200,1200,.6,14,-6,0,'io'],[31.5,5360,1770,.86,6,-4,0,'io'],[33.45,5360,1770,.88,4,-2,0,'lin'],[34.2,5400,1785,.94,3,-1,0,'io'],
    [36.25,5400,1785,.96,2,1,0,'lin'],[36.6,4300,1800,.6,10,14,0,'io'],[37.0,3160,1754,.92,5,6,0,'io'],[38.05,3160,1754,.94,4,4,0,'lin'],
    [38.4,3160,1790,1.0,3,2,0,'io'],[39.1,3160,1790,1.02,2,1,0,'lin'],[39.7,3300,1250,.34,26,18,4,'io']];
  const K=(i,f)=>C.map(c=>c.length>7?[c[0],f(c),c[7]]:[c[0],f(c)]);
  A('world','x',K(0,c=>960-c[1]),'io'); A('world','y',K(0,c=>540-c[2]),'io');
  A('wcam','s',K(0,c=>c[3]),'io'); A('wcam','rx',K(0,c=>c[4]),'io'); A('wcam','ry',K(0,c=>c[5]),'io'); A('wcam','r',K(0,c=>c[6]),'io');
  A('W','o',[[20.05,0],[20.35,1],[39.35,1],[39.7,0]],'lin'); A('W','b',[[20.05,10],[20.5,0,'out'],[39.35,0],[39.7,10,'in']]);
  // captions
  const cap=(id,t0,out,sty)=>txt(id,t0,sty,{out,od:.3,st:.06,d:.65});
  cap('cA',20.2,22.3,'mask'); cap('cB',22.55,24.35,'slide'); cap('cC',24.69,26.0,'flip'); cap('cD',26.25,27.35,'mask'); cap('cE',27.69,29.0,'slide'); cap('cF',29.26,30.85,'flip');
  [['g1',31.2],['g2',31.75],['g3',32.3]].forEach(([g,t0])=>{A(g,'s',[[t0,0],[t0+.6,1,'spring'],[33.0,1],[33.3,.6,'in']]); A(g,'o',[[t0,0],[t0+.12,1],[33.05,1],[33.3,0,'in']]); A(g,'r',[[t0,-14],[t0+.6,0,'spring']]);});
  cap('cH',33.4,35.6,'mask'); cap('cI',35.88,36.5,'punch'); cap('cJ',36.8,38.3,'slide'); cap('cK',38.47,39.4,'flip');
  // dashboard
  A('s7sheen','x',[[21.0,-1500],[22.0,1500,'io']]); A('s7sheen','o',[[20.95,0],[21.0,1],[22.0,1],[22.05,0]]);
  A('s7stats','y',[[20.9,160],[21.7,0,'expo']]); A('s7stats','o',[[20.9,0],[21.2,1]]); A('s7stats','s',[[20.9,.92],[21.7,1,'expo']]);
  ['k1','k2','k3','k4'].forEach((k,i)=>{const a=21.0+i*.11; A(k,'y',[[a,60],[a+.7,0,'expo']]); A(k,'o',[[a,0],[a+.25,1]]); A(k,'r',[[a,i%2?3:-3],[a+.65,0,'spring']]);
    F(t=>{const pth=$(k+'sp').querySelector('path'); if(!pth._L) pth._L=pth.getTotalLength(); const q=prog(t,a+.45,a+1.3,'io'); pth.style.strokeDasharray=pth._L; pth.style.strokeDashoffset=pth._L*(1-q);});});
  A('k1','s',[[21.0,.8],[21.65,1,'spring'],[21.8,1.06,'out'],[22.1,1,'io']]);
  A('k2','s',[[21.11,.8],[21.76,1,'spring'],[22.6,1],[22.75,1.08,'out'],[23.05,1,'io']]);
  A('k3','s',[[21.22,.8],[21.87,1,'spring'],[23.35,1],[23.5,1.08,'out'],[23.8,1,'io']]);
  A('k4','s',[[21.33,.8],[21.98,1,'spring']]);
  A('s7glow','o',[[21.5,0],[21.8,1,'out'],[22.6,.3,'io']]); A('s7glow','s',[[21.5,.8],[21.9,1.05,'out']]);
  counter('k1v',0,42850,21.1,22.3,v=>'৳'+bdt(v)); counter('k2v',0,24,21.2,22.2,v=>String(v)); counter('k3v',0,18400,21.3,22.4,v=>'৳'+bdt(v)); counter('k4v',0,4,21.4,22.1,v=>String(v));
  // orders
  A('s8cur','o',[[24.95,0],[25.1,1],[25.9,1],[26.1,0]]);
  cursor('s8cur',[[24.95,1500,760],[25.38,1195,324]]);
  click('s8cur','s8rip',25.45);
  A('s8btn','o',[[25.4,0],[25.5,1],[26.4,1],[26.7,0]]);
  A('s8stat','o',[[25.55,0],[25.75,1]]); A('s8stat','s',[[25.55,.7],[25.95,1,'back']]);
  A('s8inv','y',[[26.1,700],[26.95,0,'expo']]); A('s8inv','r',[[26.1,14],[26.95,5,'expo']]); A('s8inv','o',[[26.1,0],[26.3,1]]);
  // stock
  A('s9z','y',[[27.95,120],[28.75,0,'expo']]); A('s9z','o',[[27.95,0],[28.25,1]]); A('s9z','cb',[[27.95,100],[28.85,0,'expo']]);
  A('s9t','y',[[28.35,-180],[29.0,0,'back']]); A('s9t','o',[[28.35,0],[28.6,1]]);
  A('s9box','o',[[28.5,0],[28.7,1]]); A('s9box','s',[[28.5,1.08],[29.0,1,'expo']]);
  // money
  A('s11z','y',[[31.4,120],[32.2,0,'expo']]); A('s11z','o',[[31.4,0],[31.7,1]]); A('s11z','cr',[[31.4,100],[32.4,0,'expo']]);
  A('s11p','y',[[33.55,140],[34.35,0,'expo']]); A('s11p','o',[[33.55,0],[33.85,1]]); A('s11p','s',[[33.55,.9],[34.35,1,'expo'],[35.9,1],[36.1,1.06,'out'],[36.45,1,'io']]);
  counter('s11pv',0,196300,33.7,35.3,v=>'৳'+bdt(v));
  // setup (bilingual)
  A('s6card','s',[[37.1,1],[37.3,1.03,'out'],[37.7,1,'io']]); iconIn('s6chk',37.15,{rot:-120,d:.6});
  typer('s6typed','Nexalyo',37.3,37.85,'s6caret',{phId:'s6ph'});
  A('s6thumb','x',[[38.1,0],[38.2,0],[38.5,520,'expo']]);
  F(t=>{const on=t>=38.3; $('s6bn').style.color=on?'#161618':'#77777d'; $('s6en').style.color=on?'#77777d':'#161618';});
  for(let i=1;i<=12;i++){ const t0=38.35+[0,0,.04,.08,.15,.19,.23,.27,.31,.35,.39,.43,.43][i];
    A('s6e'+i,'o',[[t0,1],[t0+.2,0,'in']]); A('s6e'+i,'y',[[t0,0],[t0+.22,-16,'in']]); A('s6e'+i,'b',[[t0,0],[t0+.2,6,'in']]);
    A('s6n'+i,'o',[[t0+.1,0],[t0+.35,1,'out']]); A('s6n'+i,'y',[[t0+.1,18],[t0+.5,0,'expo']]); A('s6n'+i,'b',[[t0+.1,6],[t0+.4,0,'out']]); }
  A('s6cur','o',[[37.6,0],[37.75,1],[39.3,1],[39.45,0]]);
  cursor('s6cur',[[37.6,1700,900],[38.05,1502,680],[38.9,1560,760]]);
  A('s6cur','s',[[38.12,1],[38.2,.82],[38.38,1]]);
  A('s6flood','o',[[0,0]]); A('s6rip','o',[[0,0]]);

  // ---------- H11 GROWTH (39.6 – 43.6)  VO 39.66 "হিসাবের ঝামেলা কার্টডেকের," 41.35 "ব্যবসা বড় করার সময়টা আপনার।" ----------
  scene('H11',39.6,43.6);
  txt('h11a',39.68,'flip',{st:.09,d:.75}); txt('h11b',41.37,'mask',{st:.08,d:.75});
  A('h11cam','y',[[39.6,200],[40.5,0,'expo']]); A('h11cam','o',[[39.6,0],[39.9,1]]);
  A('h11cam','rx',[[39.6,30],[40.8,8,'expo'],[43.6,3,'lin']]); A('h11cam','ry',[[39.6,-30],[40.8,-12,'expo'],[43.6,-6,'lin']]); A('h11cam','s',[[39.6,.9],[40.8,1,'expo'],[43.6,1.04,'lin']]);
  F(t=>{const p=$('h11line'); if(!p._L) p._L=p.getTotalLength(); const q=prog(t,39.85,41.9,'io'); p.style.strokeDasharray=p._L; p.style.strokeDashoffset=p._L*(1-q);
        const pt=p.getPointAtLength(p._L*q); $('h11dot').setAttribute('cx',pt.x); $('h11dot').setAttribute('cy',pt.y);
        $('h11area').style.clipPath=`inset(0 ${100-q*100}% 0 0)`;
        const tg=$('h11tag'); tg.textContent='↑ ৳'+bdt(Math.round(196300*q)); const kk=800/1200; tg.style.left=(40+pt.x*kk-tg.offsetWidth*(.5+.45*q))+'px'; tg.style.top=(120+pt.y*kk-90)+'px';});
  A('h11tag','o',[[40.0,0],[40.2,1]]); A('h11tag','s',[[40.0,.5],[40.5,1,'spring'],[41.9,1],[42.1,1.15,'out'],[42.45,1,'io']]);
  A('h11dot','s',[[41.9,1],[42.1,1.7,'out'],[42.4,1,'io']]);
  A('H11','b',[[43.3,0],[43.6,10,'in']]); A('H11','s',[[43.25,1],[43.6,.96,'in']]);

  // ---------- S13 END CARD (43.55 – 46.2)  VO 43.71 "কার্টডেক —" 44.56 "তৈরি করেছে নেক্সালিও।" ----------
  scene('S13',43.55,46.25);
  ['f1','f2','f3'].forEach((e,i)=>{A(e,'o',[[43.7+i*.1,0],[44.3+i*.1,[.12,.08,.05][i]]]); A(e,'x',[[43.7+i*.1,-160],[44.7+i*.1,0,'expo']]);});
  A('s13glow','o',[[43.55,0],[44.2,1,'out']]); A('s13glow','s',[[43.55,.6],[44.4,1,'expo'],[46.2,1.1,'lin']]);
  A('s13lock','s',[[43.6,.7],[44.4,1,'expo'],[46.2,1.04,'lin']]); A('s13lock','o',[[43.6,0],[43.9,1]]); A('s13lock','b',[[43.6,16],[44.1,0]]);
  fadeUp('s13mb',44.55,{d:.7,dy:30});
  A('S13','s',[[45.8,1],[46.25,1.06,'in']]); A('S13','b',[[45.9,0],[46.25,8,'in']]);

  // ---------- S14 CTA (46.1 – END)  VO 46.25 "ডেমো দেখতে কমেন্টে লিখুন “কার্টডেক” অথবা “প্লাগইন” —" 49.52 "লিংক সাথে সাথে…" ----------
  scene('S14',46.1,END+1);
  fadeUp('s14logo',46.2,{d:.7,dy:20});
  txt('s14a',46.25,'wipe',{d:.7});
  txt('s14b1',46.85,'mask',{st:.08,d:.75}); txt('s14b2',47.6,'mask',{st:.08,d:.75}); txt('s14b3',48.45,'punch',{d:.55});
  txt('s14c',49.52,'slide',{st:.05,d:.7});
  A('s14fb','y',[[46.4,140],[47.3,0,'expo'],[50.2,0],[50.9,40,'out']]); A('s14fb','o',[[46.4,0],[46.7,1]]); A('s14fb','s',[[46.4,.9],[47.3,1,'expo']]);
  A('s14fb','ry',[[46.4,28],[47.5,6,'expo'],[53.9,2,'lin']]); A('s14fb','rx',[[46.4,10],[47.5,2,'expo']]);
  A('s14c1','o',[[47.0,0],[47.3,1]]); A('s14c1','y',[[47.0,20],[47.4,0,'expo']]);
  typer('s14typed','কার্টডেক',47.6,48.3,'s14caret',{phId:'s14ph'});
  F(t=>{ if(t>48.55){$('s14typed').textContent=''; $('s14ph').style.display='inline'; $('s14caret').style.opacity=0;} });
  A('s14c2','o',[[48.55,0],[48.8,1]]); A('s14c2','y',[[48.55,30],[48.95,0,'expo']]); A('s14c2','s',[[48.55,.96],[48.95,1,'back']]);
  A('s14c3','o',[[49.55,0],[49.85,1]]); A('s14c3','y',[[49.55,30],[49.95,0,'expo']]);
  A('s14msg','y',[[50.2,-200],[50.9,0,'back']]); A('s14msg','o',[[50.2,0],[50.5,1]]);

  /* ---- icon micro-animations ---- */
  const q=(sel)=>document.querySelector(sel);
  const bell=q('#s9t .ic svg'); bell.style.transformOrigin='50% 10%'; iconIn(bell,28.45,{rot:0}); ring(bell,28.85,22,8,1.1);
  const spin=q('#s8stat svg'); F(t=>{ spin.style.transform=`rotate(${Math.max(0,t-25.55)*240}deg)`; spin.style.transformOrigin='50% 50%'; });
  ['n1','n2','n3','n4','n5'].forEach((n,i)=>iconIn(q('#'+n+' .ic svg'),3.95+i*.3,{rot:-60,d:.6}));
}
