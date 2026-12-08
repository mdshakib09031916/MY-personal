/* ===== Promo 3 timeline (script-time; WARP maps it onto the real VO) ===== */
// txt(): kinetic caption styles (mask|flip|slide|drop|punch|focus)
function txt(id,t0,style='focus',{st=.07,d=.7,out=null,od=.32,blur=16,from=1.35}={}){
  const el=typeof id==='string'?$(id):id; const ws=words(el); const fs=parseFloat(getComputedStyle(el).fontSize)||70;
  ws.forEach((w,i)=>{const a=t0+i*st; const P={x:[],y:[],s:[],o:[],b:[],rx:[],r:[]};
    if(style==='focus'){ w.style.transformOrigin='50% 60%'; P.s=[[a,from],[a+d,1,'expo']]; P.o=[[a,0],[a+d*.45,1,'out']]; P.b=[[a,blur],[a+d*.7,0,'out']]; }
    if(style==='mask'){ const m=w.parentElement; m.style.setProperty('overflow','hidden','important'); m.style.padding='.2em 0 .3em'; m.style.margin='-.2em 0 -.3em'; P.y=[[a,fs*2],[a+d,0,'expo']]; P.o=[[a-.01,0],[a,1]]; }
    if(style==='flip'){ w.style.transformOrigin='50% 100%'; P.rx=[[a,-95],[a+d,0,'expo']]; P.y=[[a,fs*.35],[a+d,0,'expo']]; P.o=[[a,0],[a+d*.35,1,'out']]; }
    if(style==='slide'){ P.x=[[a,-fs*.9],[a+d,0,'expo']]; P.o=[[a,0],[a+d*.4,1,'out']]; P.b=[[a,8],[a+d*.5,0,'out']]; }
    if(style==='drop'){ P.y=[[a,-fs*1.1],[a+d,0,'spring']]; P.o=[[a,0],[a+.15,1]]; P.r=[[a,i%2?6:-6],[a+d,0,'spring']]; }
    if(style==='punch'){ w.style.transformOrigin='50% 60%'; P.s=[[a,2.2],[a+d,1,'back']]; P.o=[[a,0],[a+.12,1]]; }
    if(out!==null){ const c=out+i*st*.35; const hold=(k,v)=>{ if(!P[k].length) P[k].push([a,v]); P[k].push([c,v]); };
      hold('o',1); P.o.push([c+od,0,'in']); hold('y',0); P.y.push([c+od,-fs*.3,'in']); hold('b',0); P.b.push([c+od,8,'in']); }
    Object.entries(P).forEach(([k,v])=>{ if(v.length) A(w,k,v); }); });
  return ws;
}
function vis(id,t0,t1){ A(id,'o',[[t0-.01,0],[t0,1],[t1,1],[t1+.01,0]],'lin'); }
// push transition between panes inside the device: incoming slides from right, outgoing drifts left + dims
function pane(id,tin,tout,{first=false}={}){
  const x=[], o=[];
  if(first){ x.push([tin,0]); o.push([tin-.01,0],[tin,1]); }
  else { x.push([tin,1320],[tin+.75,0,'expo']); o.push([tin-.01,0],[tin,1]); }
  if(tout!==null){ x.push([tout,0],[tout+.75,-520,'io']); o.push([tout+.25,1],[tout+.7,0,'io']); }
  A(id,'x',x); A(id,'o',o);
  const sc=[[tin,first?1:1]]; if(tout!==null) sc.push([tout,1],[tout+.75,.94,'io']); A(id,'s',sc); $(id).style.transformOrigin='0% 50%';
}
function build(){
  // ambient
  A('bgGlow','x',[[0,-40],[40,40]],'lin'); A('bgGlow','y',[[0,20],[40,-20]],'lin');
  A('cols','x',[[0,0],[40,-160]],'lin');
  // ---------- device camera ----------
  $('devcam').style.transformOrigin='960px 450px';
  A('devcam','s',[[0,.9],[1.1,1,'expo'],[2.0,1],[2.42,.95,'io'],[2.9,1,'expo'],[7.9,1],[8.35,.86,'in'],[11.0,.9],[11.6,1,'expo'],[18.0,1],[20.2,1.03,'io'],[20.3,1,'io'],[33.25,1],[33.6,.9,'in']]);
  A('devcam','y',[[0,40],[1.1,0,'expo'],[7.9,0],[8.35,-30,'in'],[11.0,60],[11.6,0,'expo'],[33.25,0],[33.6,-40,'in']]);
  A('devcam','o',[[0,0],[.5,1],[7.95,1],[8.35,0,'in'],[11.0,0],[11.35,1],[33.3,1],[33.6,0,'in']]);
  A('devcam','b',[[0,10],[.8,0],[7.95,0],[8.35,12,'in'],[11.0,12],[11.45,0],[33.3,0],[33.6,10,'in']]);
  // storefront scroll
  A('txPage','y',[[0.3,0],[1.95,-560,'io']]); A('txMarq','x',[[0,0],[2.5,-520]],'lin');
  A('devcam','ry',[[0,-2.2],[12,1.8],[24,-1.6],[33,1.8]],'io'); A('devcam','rx',[[0,1.2],[16,-1],[33,1]],'io');
  // flip storefront -> wp-admin
  $('devF').style.transformOrigin='50% 50%'; $('dev').style.transformOrigin='50% 50%';
  A('devF','ry',[[2.08,0],[2.42,90,'in']]); A('devF','o',[[2.41,1],[2.42,0]],'lin');
  A('dev','ry',[[2.42,-90],[2.95,0,'expo']]); A('dev','o',[[2.41,0],[2.42,1]],'lin');
  // URL bar
  const URLS=[[0,'tixorabeauty.com/wp-admin/edit.php?post_type=shop_order'],[4.75,'tixorabeauty.com/wp-admin/edit.php?post_type=product'],[10.8,'tixorabeauty.com/wp-admin/plugin-install.php?s=KartDeck'],[14.95,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck-setup'],[17.95,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck'],[20.25,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/orders/1284'],[22.55,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/inventory'],[24.95,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/money'],[29.95,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/settings']];
  F(t=>{ let u=URLS[0][1]; for(const [a,s] of URLS) if(t>=a) u=s; if($('url').textContent!==u) $('url').textContent=u; });
  // panes
  pane('pnWO',2.4,4.75,{first:true});
  pane('pnWP',4.75,null); vis('pnWP',4.75,8.4);
  pane('pnPlug',10.8,14.95,{first:true});
  A('pnOnb','x',[[14.95,1320],[15.7,0,'expo'],[17.95,0],[18.7,-520,'io']]);
  A('pnOnb','o',[[14.94,0],[14.95,1],[18.2,1],[18.65,0,'io']]);
  
  pane('pnDash',17.95,20.25); pane('pnOrd',20.25,22.55); pane('pnInv',22.55,24.95); pane('pnMoney',24.95,29.95);
  // S2: menu hopping + search
  cursor('cur',[[3.5,900,640],[4.2,300,520],[4.55,52,572]]);
  A('cur','o',[[3.45,0],[3.6,1],[5.6,1],[5.8,0],[11.4,0],[11.55,1],[13.5,1],[13.7,0],[20.5,0],[20.65,1],[21.7,1],[21.9,0],[31.55,0],[31.7,1],[33.0,1],[33.15,0]]);
  click('cur','rip',4.62);
  A('pnSearch','o',[[6.05,0],[6.3,1],[8.2,1],[8.21,0]]);
  A('srch','y',[[6.05,40],[6.6,0,'expo']]); A('srch','s',[[6.05,.94],[6.6,1,'expo']]);
  typer('srTyped','Profit report',6.35,7.0,'srCaret');
  A('srRes','o',[[7.05,0],[7.3,1]]); pop('srQ',7.3,{from:.3,d:.7});
  // S3 reveal
  vis('REV',8.05,11.2);
  A('REV','o',[[8.04,0],[8.05,1],[11.0,1],[11.2,0,'in']]);
  iconIn('rvWP',8.15,{rot:-40});
  A('rvRing','s',[[8.2,.5],[9.0,1.25,'out']]); A('rvRing','o',[[8.2,0],[8.3,1],[9.0,0,'out']]);
  A('rvWP','x',[[9.15,0],[9.6,-200,'expo'],[10.0,-200],[10.3,0,'in']]);
  A('rvWP','s',[[8.15,0],[8.85,1,'spring'],[10.0,1],[10.3,.3,'in']]); A('rvWP','o',[[8.15,0],[8.3,1],[10.1,1],[10.3,0]]);
  F(t=>{ const q=prog(t,9.35,9.7,'io')*(1-prog(t,10.0,10.2)); $('rvLn').style.strokeDashoffset=1-q; $('rvLine').style.opacity=q>0?1:0; });
  A('rvPlug','s',[[9.5,0],[10.1,1,'spring'],[10.0,1],[10.3,.3,'in']]); A('rvPlug','x',[[10.0,0],[10.3,-210,'in']]); A('rvPlug','o',[[9.5,0],[9.6,1],[10.12,1],[10.3,0]]);
  A('rvPlug','r',[[9.5,30],[10.1,0,'spring']]);
  A('rvK','s',[[10.2,0],[10.9,1,'spring']]); A('rvK','r',[[10.2,-25],[10.9,0,'spring']]); A('rvK','o',[[10.2,0],[10.3,1]]);
  A('rvWmI','y',[[10.25,190],[10.85,0,'expo']]);
  A('rvTag','o',[[10.45,0],[10.7,1]]); A('rvTag','y',[[10.45,24],[10.9,0,'expo']]);
  // REV fades at 10.8 — keep wordmark readable a beat by delaying the device return slightly
  // S4 plugin install
  typer('plTyped','KartDeck',11.15,11.6,'plCaret');
  A('plCard','o',[[11.6,0],[11.8,1]]); A('plCard','y',[[11.6,20],[11.95,0,'expo']]);
  cursor('cur',[[3.5,900,640],[4.2,300,520],[4.55,52,572],[11.4,1000,560],[11.9,728,205],[13.0,728,205],[20.5,760,520],[21.0,401,149],[31.6,700,560],[32.35,1206,60]]);
  click('cur','rip',11.98); click('cur','rip',13.05); click('cur','rip',21.08); click('cur','rip',32.45);
  vis('bInst',10.7,12.0); vis('bIng',12.0,12.55); vis('bAct',12.55,13.1); vis('bActv',13.1,15.5);
  A('spin','r',[[12.0,0],[12.55,540]],'lin');
  F(t=>{ const q=prog(t,13.15,13.45,'out'); const n=$('wpNote'); n.style.height=(q*44)+'px'; n.style.paddingTop=(q*12)+'px'; n.style.paddingBottom=(q*12)+'px'; n.style.marginBottom=(q*14)+'px';
    $('wpKD').style.height=(prog(t,13.3,13.6,'out')*42)+'px'; });
  A('fReady','s',[[14.15,0],[14.7,1,'spring'],[14.85,1],[15.05,0,'in']]); A('fReady','o',[[14.15,0],[14.22,1],[14.9,1],[15.05,0]]);
  // S5 import counters
  pop('s6chk',15.35,{from:.2});
  counter('cP',0,32,15.45,17.0,v=>String(v)); counter('cO',0,1284,15.45,17.0,v=>v.toLocaleString('en-US'));
  counter('fPv',0,32,15.6,17.0,v=>String(v)); counter('fOv',0,1284,15.85,17.3,v=>v.toLocaleString('en-US'));
  A('fP','s',[[15.5,.6],[16.1,1,'back']]); A('fP','o',[[15.5,0],[15.7,1],[17.7,1],[17.95,0,'in']]); A('fP','y',[[15.5,40],[16.1,0,'expo'],[17.7,0],[17.95,-20,'in']]);
  A('fO','s',[[15.8,.6],[16.4,1,'back']]); A('fO','o',[[15.8,0],[16.0,1],[17.75,1],[18.0,0,'in']]); A('fO','y',[[15.8,40],[16.4,0,'expo'],[17.75,0],[18.0,-20,'in']]);
  // S6 dashboard / orders / inventory
  A('fRev','s',[[18.5,.6],[19.1,1,'back']]); A('fRev','o',[[18.5,0],[18.7,1],[20.0,1],[20.2,0,'in']]); A('fRev','x',[[18.5,60],[19.1,0,'expo']]);
  counter('fRevV',0,42850,18.6,19.7,v=>'৳'+v.toLocaleString('en-US'));
  A('ordStat','o',[[21.14,0],[21.15,1]]); pop('ordBox',21.1,{from:1.3,d:.4,out:22.3,od:.2});
  A('fInvoice','x',[[21.45,220],[22.0,0,'expo'],[22.35,0],[22.6,120,'in']]); A('fInvoice','o',[[21.45,0],[21.65,1],[22.35,1],[22.6,0,'in']]); A('fInvoice','r',[[21.45,8],[22.0,-2,'expo']]);
  A('invBox','o',[[23.05,0],[23.2,1],[24.6,1],[24.8,0]]); A('invBox','s',[[23.05,1.04],[23.4,1,'out']]);
  A('fToast','y',[[23.35,-40],[23.9,0,'expo']]); A('fToast','o',[[23.35,0],[23.55,1],[24.6,1],[24.85,0,'in']]);
  ring('fBell',23.55,18,6,.9);
  // S7 payments -> profit
  A('monDim','o',[[25.2,0],[25.6,1]]);
  [['g1',25.32],['g2',25.87],['g3',26.42]].forEach(([id,t],i)=>{ A(id,'y',[[t,-70],[t+.45,0,'spring'],[27.3,0],[27.75,-20,'in']]); A(id,'o',[[t,0],[t+.12,1],[27.45,1],[27.75,0,'in']]);
    A(id,'x',[[27.3,0],[27.75,[340,0,-320][i],'in']]); A(id,'s',[[27.3,1],[27.75,.4,'in']]); });
  A('pf','s',[[27.55,.6],[28.2,1,'back']]); A('pf','o',[[27.55,0],[27.75,1],[29.7,1],[29.95,0,'in']]); A('pf','y',[[29.7,0],[29.95,-20,'in']]);
  counter('pfv',0,196300,27.7,29.2,v=>'৳'+bdt(v));
  // S8 language: KartDeck dashboard flips English -> বাংলা on "বাংলায়"
  pane('pnLang',29.95,null); vis('pnLang',29.95,33.7);
  A('lgThumb','x',[[32.47,0],[32.85,151,'expo']]);
  F(t=>{ const q=t>=32.55; $('lgEn').style.color=q?'#8A8A92':'#161618'; $('lgBn').style.color=q?'#EE5A2B':'#8A8A92'; });
  A('lgTog','s',[[32.4,1],[32.47,.96,'out'],[32.65,1,'back']]);
  F(t=>{ const p=$('lgLine'); if(!p._L) p._L=p.getTotalLength(); const q=prog(t,30.3,31.4,'io'); p.style.strokeDasharray=p._L; p.style.strokeDashoffset=p._L*(1-q); $('lgArea').style.opacity=prog(t,30.8,31.5); });
  { const items=[...$('pnLang').querySelectorAll('.bi')].map(b=>{ const r=b.getBoundingClientRect(); return {b,k:r.left*0.6+r.top}; }).sort((x,y)=>x.k-y.k);
    items.forEach(({b},i)=>{ const a=32.52+i*(.5/items.length); const en=b.querySelector('.en'), bn=b.querySelector('.bn');
      en.style.transformOrigin='50% 0%'; bn.style.transformOrigin='50% 100%';
      A(en,'rx',[[a,0],[a+.22,90,'in']]); A(en,'o',[[a,1],[a+.2,0]]);
      A(bn,'rx',[[a+.16,-90],[a+.5,0,'expo']]); A(bn,'o',[[a+.15,0],[a+.25,1]]); }); }
  // S9 tagline
  vis('TAG',33.5,36.0);
  A('tgLock','o',[[33.55,0],[33.9,1],[35.75,1],[36.0,0]]); A('tgLock','y',[[33.55,-20],[34.1,0,'expo']]);
  txt('tg1',33.65,'mask',{st:.12,d:.8,out:35.7,od:.3});
  txt('tg2',34.75,'mask',{st:.12,d:.8,out:35.75,od:.3});
  // S10 CTA (Messenger) — script time = VO - 5.8 here
  vis('CTA',35.95,41);
  A('CTA','o',[[35.94,0],[36.25,1]]);
  A('ctLogo','o',[[36.0,0],[36.35,1]]); A('ctLogo','y',[[36.0,-20],[36.55,0,'expo']]);
  txt('ct1',36.05,'slide',{st:.06}); txt('ct2',36.85,'mask',{st:.1,d:.7}); txt('ct3',37.0,'mask',{st:.1,d:.7});
  A('ctBtn','o',[[37.2,0],[37.45,1]]); A('ctBtn','y',[[37.2,30],[37.75,0,'expo']]);
  A('ctBtn','s',[[37.95,1],[38.03,.94,'out'],[38.25,1,'back']]);
  cursor('ctCur',[[37.5,700,980],[37.95,420,790]]); A('ctCur','o',[[37.45,0],[37.6,1],[38.5,1],[38.7,0]]); click('ctCur','ctRip',38.0);
  A('phone','y',[[36.0,140],[36.9,0,'expo']]); A('phone','o',[[36.0,0],[36.3,1]]); A('phone','r',[[36.0,6],[36.9,0,'expo']]);
  A('phone','y',[[36.0,140],[36.9,0,'expo'],[37.0,0],[39.9,-12,'io']]);
  A('ctGlow','s',[[36.0,.7],[37.2,1,'out']]);
  A('ctU','o',[[38.1,0],[38.25,1]]); A('ctU','y',[[38.1,24],[38.45,0,'expo']]); A('ctU','s',[[38.1,.8],[38.45,1,'back']]);
  A('ctSeen','o',[[38.45,0],[38.6,1],[38.75,1],[38.76,0]]);
  A('ctTyp','o',[[38.6,0],[38.7,1],[39.05,1],[39.06,0]]);
  F(t=>{ ['d1','d2','d3'].forEach((d,i)=>{ $(d).style.transform=`translateY(${-Math.max(0,Math.sin((t*9)-i*.9))*5}px)`; }); });
  A('ctR','o',[[39.05,0],[39.2,1]]); A('ctR','y',[[39.05,24],[39.45,0,'expo']]);
  A('ctCard','s',[[39.25,.85],[39.65,1,'back']]); A('ctCard','o',[[39.25,0],[39.4,1]]);
  // captions
  const C=[['c1',.25,'mask',1.75],['c2',2.1,'punch',3.35],['c3',3.55,'slide',5.95],['c4',6.15,'focus',7.85],['c5',8.15,'flip',9.95],
    ['c6',11.1,'mask',12.45],['c7',12.55,'slide',13.8],['c8',13.9,'punch',14.85],['c9',15.05,'flip',17.85],['c10',18.05,'mask',20.15],
    ['c11',20.3,'drop',22.4],['c12',22.6,'slide',24.85],['c13',25.3,'focus',27.15],['c14',27.3,'mask',29.85],['c15',30.05,'flip',33.2]];
  C.forEach(([id,a,s,o])=>txt(id,a,s,{st:.07,d:.75,out:o,od:.38}));
  A('fadeOut','o',[[39.95,0],[40.2,1]]);
}
// ---- WARP: script-time anchors -> VO-time; render() receives real time ----
const WARP=[[0,0],[2.08,2.83],[3.55,4.5],[4.62,5.88],[6.15,7.32],[7.3,8.5],[7.9,9.15],[8.15,9.7],[9.45,11.25],[10.2,13.1],[11.0,13.95],[11.1,14.2],[11.98,15.5],[12.55,16.45],[13.05,17.18],[13.9,17.8],[14.2,18.45],[14.95,19.2],[15.05,19.45],[17.0,22.7],[17.95,24.1],[18.05,24.35],[20.25,25.85],[20.3,26.1],[21.08,27.05],[22.55,27.8],[22.6,28.08],[23.35,29.45],[24.95,30.3],[25.35,30.6],[25.9,31.37],[26.45,31.81],[27.3,33.2],[27.55,33.55],[29.95,35.45],[33.2,38.7],[33.65,39.05],[34.75,40.15],[36.0,41.8],[40.2,46.0]];
(function(){ const r0=render; window.render=function(t){ let s=t; for(let i=0;i<WARP.length-1;i++){ const [a0,b0]=WARP[i],[a1,b1]=WARP[i+1]; if(t>=b0&&t<=b1){ s=a0+(t-b0)/(b1-b0)*(a1-a0); break; } if(i===WARP.length-2&&t>b1) s=a1+(t-b1); } r0(s); }; })();
