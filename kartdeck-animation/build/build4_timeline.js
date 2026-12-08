/* ===== Promo 3 · v4 "editorial split-stage" — authored directly in VO time (seconds of voiceover3.mp3) ===== */
// say(): every word rises out of its own mask exactly on its spoken onset
function say(id,times,out,{od=.34,lead=.07,d=.55}={}){
  const el=$(id); const ws=words(el); const fs=parseFloat(getComputedStyle(el).fontSize)||86;
  if(ws.length!==times.length) console.error('word count',id,ws.length,times.length);
  ws.forEach((w,i)=>{ const a=(times[i]??times[times.length-1])-lead;
    const y=[[a,fs*1.15],[a+d,0,'expo']], o=[[a,0],[a+.06,1]], b=[[a,6],[a+d*.6,0,'out']];
    if(out!=null){ const c=out+i*.025; y.push([c,0],[c+od,-fs*.55,'in']); o.push([c,1],[c+od,0,'in']); b.push([c,0],[c+od,4,'in']); }
    A(w,'y',y); A(w,'o',o); A(w,'b',b); });
}
function kick(id,t0,t1){ A(id,'o',[[t0,0],[t0+.3,1],[t1,1],[t1+.3,0]]); A(id,'x',[[t0,-24],[t0+.6,0,'expo']]); A(id+'i','sx',[[t0+.05,0],[t0+.6,1,'expo']]); }
function vis(id,t0,t1){ A(id,'o',[[t0-.01,0],[t0,1],[t1,1],[t1+.01,0]],'lin'); }
function pane(id,tin,tout,{first=false}={}){
  const x=[], o=[];
  if(first){ x.push([tin,0]); o.push([tin-.01,0],[tin,1]); }
  else { x.push([tin-.05,1320],[tin+.6,0,'expo']); o.push([tin-.06,0],[tin-.05,1]); }
  if(tout!==null){ x.push([tout-.05,0],[tout+.6,-460,'io']); o.push([tout+.15,1],[tout+.55,0,'io']); }
  A(id,'x',x); A(id,'o',o); $(id).style.transformOrigin='0% 50%';
  const sc=[[tin,1]]; if(tout!==null) sc.push([tout-.05,1],[tout+.6,.93,'io']); A(id,'s',sc);
}
function build(){
  // ---------- ambient ----------
  A('bgDots','x',[[0,0],[46,-120]],'lin'); A('bgDots','y',[[0,0],[46,-40]],'lin');
  const R=1308, L=612, C=960;
  A('blobA','x',[[0,R],[9.2,R],[9.8,C],[14.0,C],[14.6,L],[19.0,L],[19.9,R],[30.3,R],[30.9,C],[33.2,C],[33.7,1300],[35.4,1300],[36.0,L],[38.95,L],[39.6,C]],'io');
  A('blobA','y',[[0,560],[9.8,520],[14.6,560],[30.9,480],[39.6,500],[46,520]],'io');
  A('blobB','x',[[0,240],[14.6,1650],[19.9,260],[36.0,1650],[39.6,380],[42,1500]],'io');
  A('blobB','y',[[0,880],[14.6,240],[19.9,860],[36.0,220],[42,860]],'io');
  A('blobA','s',[[0,.9],[23,1.1],[46,.95]],'io');

  // ---------- product window (devcam) ----------
  const W=$('devcam'); W.style.transformOrigin='960px 454px';
  A('devcam','x',[[0,348],[9.2,348],[9.65,540,'in'],[14.1,-580],[14.85,-348,'expo'],[19.0,-348],[19.95,348,'io'],[30.3,348],[35.4,-580],[36.15,-348,'expo'],[38.95,-348],[39.35,-540,'in']]);
  A('devcam','y',[[0,170],[.95,86,'expo'],[9.2,86],[9.65,70,'in'],[14.1,86],[30.3,86],[30.7,150,'in'],[35.4,86],[38.95,86],[39.35,70,'in']]);
  A('devcam','s',[[0,.66],[.95,.76,'expo'],[2.45,.78,'io'],[2.85,.78],[3.25,.73,'io'],[3.9,.76,'expo'],[9.2,.76],[9.65,.66,'in'],[14.1,.68],[14.85,.76,'expo'],[19.0,.76],[19.45,.72,'io'],[19.95,.76,'io'],[30.3,.76],[30.7,.68,'in'],[35.4,.68],[36.15,.76,'expo'],[38.95,.76],[39.35,.66,'in']]);
  A('devcam','o',[[0,0],[.35,1],[9.3,1],[9.65,0,'in'],[14.1,0],[14.4,1],[30.35,1],[30.7,0,'in'],[35.4,0],[35.7,1],[39.0,1],[39.35,0,'in']]);
  A('devcam','b',[[0,12],[.7,0],[9.3,0],[9.65,14,'in'],[14.1,14],[14.6,0],[30.35,0],[30.7,12,'in'],[35.4,12],[35.9,0],[39.0,0],[39.35,12,'in']]);
  A('devcam','ry',[[0,-7],[2.5,-4,'io'],[9.2,-5,'io'],[14.1,9],[16.5,5,'io'],[19.0,5],[19.95,-5,'io'],[25,-3,'io'],[30.3,-5,'io'],[35.4,9],[38.9,4,'io']]);
  A('devcam','rx',[[0,3],[9,1,'io'],[14.1,3],[19,1,'io'],[30,2,'io'],[35.4,3],[39,1,'io']]);

  // storefront scroll + flip to the admin on "ভেতরটা"
  A('txPage','y',[[0.4,0],[2.4,-600,'io']]); A('txMarq','x',[[0,0],[3.4,-620]],'lin');
  $('devF').style.transformOrigin='50% 50%'; $('dev').style.transformOrigin='50% 50%';
  A('devF','ry',[[3.18,0],[3.42,90,'in']]); A('devF','o',[[3.41,1],[3.42,0]],'lin');
  A('dev','ry',[[3.42,-90],[3.95,0,'expo']]); A('dev','o',[[3.41,0],[3.42,1]],'lin');
  const URLS=[[0,'tixorabeauty.com/wp-admin/edit.php?post_type=shop_order'],[5.84,'tixorabeauty.com/wp-admin/edit.php?post_type=product'],[14.0,'tixorabeauty.com/wp-admin/plugin-install.php?s=KartDeck'],[19.25,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck-setup'],[24.2,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck'],[25.85,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/orders/1284'],[27.85,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/inventory'],[35.3,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/settings']];
  F(t=>{ let u=URLS[0][1]; for(const [a,s] of URLS) if(t>=a) u=s; if($('url').textContent!==u) $('url').textContent=u; });

  // panes
  pane('pnWO',3.42,5.84,{first:true});
  pane('pnWP',5.84,null); vis('pnWP',5.79,9.8);
  pane('pnPlug',14.0,19.25,{first:true});
  pane('pnOnb',19.25,24.2); pane('pnDash',24.2,25.85); pane('pnOrd',25.85,27.85);
  pane('pnInv',27.85,null); vis('pnInv',27.79,30.8);
  pane('pnLang',35.3,null,{first:true}); vis('pnLang',35.3,39.5);
  A('pnMoney','o',[[0,0]]); A('pnSearch','o',[[7.25,0],[7.45,1],[9.7,1],[9.71,0]]);

  // cursor (inside the window body)
  cursor('cur',[[4.95,900,640],[5.4,300,520],[5.76,52,572],[14.85,1000,560],[15.55,728,205],[17.3,728,205],[25.95,760,520],[26.8,401,149],[36.5,700,560],[37.8,1206,60]]);
  A('cur','o',[[4.9,0],[5.05,1],[6.1,1],[6.3,0],[14.8,0],[14.95,1],[17.55,1],[17.75,0],[25.9,0],[26.05,1],[27.35,1],[27.55,0],[36.45,0],[36.6,1],[38.4,1],[38.6,0]]);
  click('cur','rip',5.80); click('cur','rip',15.72); click('cur','rip',17.22); click('cur','rip',26.94); click('cur','rip',37.95);

  // S1-S4: problem
  A('srch','y',[[7.25,40],[7.8,0,'expo']]); A('srch','s',[[7.25,.94],[7.8,1,'expo']]);
  typer('srTyped','Profit report',7.45,8.2,'srCaret');
  A('srRes','o',[[8.45,0],[8.6,1]]); pop('srQ',8.5,{from:.3,d:.6});

  // S5-S6: reveal (WordPress -> plugin -> KartDeck)
  A('REV','o',[[9.55,0],[9.56,1],[14.0,1],[14.3,0,'in']]); A('REV','s',[[14.0,1],[14.3,.96,'in']]);
  iconIn('rvWP',11.58,{rot:-40});
  A('rvWP','s',[[11.58,0],[12.2,1,'spring'],[12.85,1],[13.15,.2,'in']]); A('rvWP','x',[[12.85,0],[13.15,140,'in']]); A('rvWP','o',[[11.58,0],[11.7,1],[13.0,1],[13.15,0]]);
  A('rvPlug','s',[[12.04,0],[12.6,1,'spring'],[12.85,1],[13.15,.2,'in']]); A('rvPlug','r',[[12.04,30],[12.6,0,'spring']]); A('rvPlug','x',[[12.85,0],[13.15,-140,'in']]); A('rvPlug','o',[[12.04,0],[12.15,1],[13.0,1],[13.15,0]]);
  F(t=>{ const q=prog(t,12.2,12.5,'io')*(1-prog(t,12.85,13.0)); $('rvLn').style.strokeDashoffset=1-q; $('rvLine').style.opacity=q>0?1:0; });
  A('rvK','s',[[13.06,0],[13.7,1,'spring']]); A('rvK','r',[[13.06,-25],[13.7,0,'spring']]); A('rvK','o',[[13.06,0],[13.14,1]]);
  A('rvRing','s',[[13.15,.5],[13.95,1.4,'out']]); A('rvRing','o',[[13.15,0],[13.2,1],[13.95,0,'out']]);
  A('rvWmI','y',[[13.18,200],[13.8,0,'expo']]);
  A('rvTag','o',[[13.45,0],[13.7,1]]); A('rvTag','y',[[13.45,26],[13.95,0,'expo']]);

  // S7: install + activate
  typer('plTyped','KartDeck',14.3,14.75,'plCaret');
  A('plCard','o',[[14.75,0],[14.95,1]]); A('plCard','y',[[14.75,20],[15.1,0,'expo']]);
  vis('bInst',14.0,15.72); vis('bIng',15.72,16.45); vis('bAct',16.45,17.22); vis('bActv',17.22,19.9);
  A('spin','r',[[15.72,0],[16.45,640]],'lin');
  F(t=>{ const q=prog(t,17.28,17.6,'out'); const n=$('wpNote'); n.style.height=(q*44)+'px'; n.style.paddingTop=(q*12)+'px'; n.style.paddingBottom=(q*12)+'px'; n.style.marginBottom=(q*14)+'px';
    $('wpKD').style.height=(prog(t,17.4,17.7,'out')*42)+'px'; });
  A('fReady','s',[[18.48,0],[19.05,1,'spring'],[19.2,1],[19.4,0,'in']]); A('fReady','o',[[18.48,0],[18.55,1],[19.25,1],[19.4,0]]);

  // S8: import (orders on "অর্ডার", products on "প্রোডাক্ট", check on "হাজির")
  counter('cO',0,1284,20.45,22.7,v=>v.toLocaleString('en-US')); counter('cP',0,32,21.6,22.7,v=>String(v));
  counter('fOv',0,1284,20.5,22.7,v=>v.toLocaleString('en-US')); counter('fPv',0,32,21.7,22.7,v=>String(v));
  A('fO','s',[[20.42,.6],[20.95,1,'back']]); A('fO','o',[[20.42,0],[20.6,1],[23.8,1],[24.05,0,'in']]); A('fO','y',[[20.42,40],[20.95,0,'expo'],[23.8,0],[24.05,-20,'in']]);
  A('fP','s',[[21.6,.6],[22.15,1,'back']]); A('fP','o',[[21.6,0],[21.78,1],[23.85,1],[24.1,0,'in']]); A('fP','y',[[21.6,40],[22.15,0,'expo'],[23.85,0],[24.1,-20,'in']]);
  pop('s6chk',22.68,{from:.2});

  // S9: dashboard → orders → inventory
  A('fRev','s',[[24.98,.6],[25.5,1,'back'],[25.62,1.05,'out'],[25.85,1,'out']]); A('fRev','o',[[24.98,0],[25.15,1],[25.75,1],[25.95,0,'in']]); A('fRev','x',[[24.98,60],[25.5,0,'expo']]);
  counter('fRevV',0,42850,25.04,25.55,v=>'৳'+v.toLocaleString('en-US'));
  A('ordStat','o',[[26.95,0],[26.96,1]]); pop('ordBox',26.9,{from:1.3,d:.4,out:27.55,od:.2});
  A('fInvoice','x',[[27.05,220],[27.55,0,'expo'],[27.75,0],[27.95,120,'in']]); A('fInvoice','o',[[27.05,0],[27.2,1],[27.75,1],[27.95,0,'in']]); A('fInvoice','r',[[27.05,8],[27.55,-2,'expo']]);
  A('invBox','o',[[28.5,0],[28.62,1],[30.3,1],[30.45,0]]); A('invBox','s',[[28.5,1.05],[28.85,1,'out']]);
  A('fToast','y',[[29.45,-40],[29.95,0,'expo']]); A('fToast','o',[[29.45,0],[29.6,1],[30.25,1],[30.45,0,'in']]);
  ring('fBell',29.6,18,6,.8);

  // S10: payments — each card lands on its spoken word
  A('PAY','o',[[30.45,0],[30.46,1],[35.4,1],[35.7,0,'in']]);
  [['g1',30.70],['g2',31.49],['g3',31.91]].forEach(([id,t],i)=>{ const a=t-.08;
    A(id,'y',[[a,90],[a+.5,0,'spring'],[33.2,0],[33.65,[-10,40,90][i],'in']]);
    A(id,'s',[[a,.75],[a+.5,1,'spring'],[33.2,1],[33.65,.35,'in']]);
    A(id,'o',[[a,0],[a+.1,1],[33.45,1],[33.65,0]]);
    A(id,'x',[[33.2,0],[33.65,[900,520,140][i],'in']]);
    A(id,'r',[[a,[-6,4,-3][i]],[a+.5,0,'spring']]); });
  A('pf','s',[[33.25,.85],[33.8,1,'back'],[35.0,1],[35.08,1.03,'out'],[35.3,1,'out']]); A('pf','o',[[33.25,0],[33.45,1]]); A('pf','y',[[33.25,40],[33.8,0,'expo']]);
  counter('pfv',0,196300,33.35,35.06,v=>'৳'+bdt(v));
  ['pc1','pc2','pc3'].forEach((p,i)=>pop(p,33.58+i*.09,{from:.5,d:.45}));

  // S11: language — toggle flips the whole panel on "বাংলায়"
  A('lgThumb','x',[[37.95,0],[38.3,151,'expo']]);
  F(t=>{ const q=t>=38.0; $('lgEn').style.color=q?'#8A8A92':'#161618'; $('lgBn').style.color=q?'#EE5A2B':'#8A8A92'; });
  A('lgTog','s',[[37.9,1],[37.97,.95,'out'],[38.15,1,'back']]);
  F(t=>{ const p=$('lgLine'); if(!p._L) p._L=p.getTotalLength(); const q=prog(t,35.9,37.0,'io'); p.style.strokeDasharray=p._L; p.style.strokeDashoffset=p._L*(1-q); $('lgArea').style.opacity=prog(t,36.4,37.1); });
  { const items=[...$('pnLang').querySelectorAll('.bi')].map(b=>{ const r=b.getBoundingClientRect(); return {b,k:r.left*0.6+r.top}; }).sort((x,y)=>x.k-y.k);
    items.forEach(({b},i)=>{ const a=38.0+i*(.45/items.length); const en=b.querySelector('.en'), bn=b.querySelector('.bn');
      en.style.transformOrigin='50% 0%'; bn.style.transformOrigin='50% 100%';
      A(en,'rx',[[a,0],[a+.2,90,'in']]); A(en,'o',[[a,1],[a+.18,0]]);
      A(bn,'rx',[[a+.14,-90],[a+.48,0,'expo']]); A(bn,'o',[[a+.13,0],[a+.22,1]]); }); }

  // S12: tagline
  vis('TAG',38.95,41.75);
  A('tgLock','o',[[39.0,0],[39.3,1],[41.4,1],[41.65,0]]); A('tgLock','y',[[39.0,-20],[39.55,0,'expo']]);
  say('tg1',[39.10,39.40],41.4); say('tg2',[40.27,40.80,41.20],41.45);

  // S13: CTA (Messenger)
  vis('CTA',41.62,47);
  A('CTA','o',[[41.61,0],[41.9,1]]);
  A('ctLogo','o',[[41.65,0],[42.0,1]]); A('ctLogo','y',[[41.65,-20],[42.2,0,'expo']]);
  say('ct1',[41.82,42.08],null); say('ct2',[42.67],null); say('ct3',[43.14,43.76],null);
  A('ctBtn','o',[[43.95,0],[44.15,1]]); A('ctBtn','y',[[43.95,30],[44.45,0,'expo']]);
  A('ctBtn','s',[[44.62,1],[44.7,.94,'out'],[44.9,1,'back']]);
  cursor('ctCur',[[44.2,700,980],[44.62,420,790]]); A('ctCur','o',[[44.15,0],[44.3,1],[45.3,1],[45.5,0]]); click('ctCur','ctRip',44.68);
  A('phone','y',[[41.65,140],[42.55,0,'expo'],[42.6,0],[46,-12,'io']]); A('phone','o',[[41.65,0],[41.95,1]]); A('phone','r',[[41.65,6],[42.55,0,'expo']]);
  A('ctGlow','s',[[41.65,.7],[42.9,1,'out']]);
  A('ctU','o',[[44.75,0],[44.88,1]]); A('ctU','y',[[44.75,24],[45.05,0,'expo']]); A('ctU','s',[[44.75,.8],[45.05,1,'back']]);
  A('ctSeen','o',[[45.05,0],[45.15,1],[45.25,1],[45.26,0]]);
  A('ctTyp','o',[[45.2,0],[45.28,1],[45.55,1],[45.56,0]]);
  F(t=>{ ['d1','d2','d3'].forEach((d,i)=>{ $(d).style.transform=`translateY(${-Math.max(0,Math.sin((t*9)-i*.9))*5}px)`; }); });
  A('ctR','o',[[45.55,0],[45.68,1]]); A('ctR','y',[[45.55,24],[45.9,0,'expo']]);
  A('ctCard','s',[[45.7,.85],[46.0,1,'back']]); A('ctCard','o',[[45.7,0],[45.82,1]]);

  // ---------- headlines: one word per spoken onset ----------
  say('h1',[0.07,0.48,1.02,1.34,1.50,1.99],2.48);
  say('h2',[2.91,3.42],4.15);
  say('h3',[4.56,5.21,5.43,5.84,6.30,6.57],6.95);
  say('h4',[7.37,7.57,7.93,8.55,8.97],9.12);
  say('hR1',[9.75,9.92,10.22,10.63],12.82); say('hR2',[10.92,11.27,11.66,12.12],12.86);
  say('h7',[14.30,14.65,15.05,15.72,16.0],16.18);
  say('h8',[16.51,16.73,17.22],17.52);
  say('h9',[17.89,18.55],18.95);
  say('h10',[19.50,20.08,20.49,21.32,21.67,22.74,23.16,23.50],24.0);
  say('h11',[24.40,25.04,25.55],25.76);
  say('h12',[26.14,26.24,26.52,26.94],27.62);
  say('h13',[28.19,28.54,29.07,29.53],30.32);
  say('h15',[33.29,33.50,33.80,34.31,34.70,35.06],35.42);
  say('h16',[35.69,35.93,36.77,37.24,37.46,38.0],38.95);
}
