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
/* VO map (Whisper-verified phrases; words from energy onsets inside each phrase)
   0.07 আপনার ওয়েবসাইট বাইরে থেকে দেখতে দারুণ | 2.91 কিন্তু ভেতরটা | 4.56 অর্ডার এক মেনুতে | 5.84 স্টক আরেক মেনুতে
   7.37 আর লাভের হিসাব | 8.55 কোথাও না | 9.75 এই সব ঝামেলার সমাধান এখন একটা ওয়ার্ডপ্রেস প্লাগইনে | 13.18 কার্টডেক
   14.30 আপনার ওয়ার্ডপ্রেস ওয়েবসাইটে ইনস্টল করুন | 16.51 এক ক্লিকে অ্যাক্টিভেট | 17.89 ব্যস | 18.55 রেডি
   19.50 পুরনো সব অর্ডার আর প্রোডাক্ট | 21.32 নিজে থেকেই হাজির | 22.70 ড্যাশবোর্ডে আজকের সেল | 24.40 এক ক্লিকে অর্ডার কনফার্ম
   26.14 স্টক ফুরানোর আগেই অ্যালার্ট | 28.12 বিকাশ | 28.80 নগদ | 29.53 ক্যাশ অন ডেলিভারি | 30.70 সব মিলিয়ে দেখায় আপনার আসল লাভ
   33.29 আর সবকিছু | 34.31 আপনার নিজের ভাষায় | 35.69 বাংলায় | 36.77 ওয়েবসাইট আপনার | 38.00 ঝামেলা সামলানো | 39.10 কার্টডেকের
   40.22 ডেমো দেখতে কমেন্টে লিখুন | 41.82 কার্টডেক | 42.67 লিংক পৌঁছে যাবে আপনার ইনবক্সে (ends 44.46) */
function build(){
  // ---------- ambient ----------
  A('bgDots','x',[[0,0],[46,-120]],'lin'); A('bgDots','y',[[0,0],[46,-40]],'lin');
  const R=1308, L=612, C=960;
  A('blobA','x',[[0,R],[9.2,R],[9.8,C],[14.0,C],[14.6,L],[19.0,L],[19.9,R],[27.6,R],[28.1,C],[30.4,C],[30.9,1350],[32.8,1350],[33.4,L],[36.2,L],[36.8,C]],'io');
  A('blobA','y',[[0,560],[9.8,520],[14.6,560],[28.1,480],[36.8,500],[46,520]],'io');
  A('blobB','x',[[0,240],[14.6,1650],[19.9,260],[33.4,1650],[36.8,380],[40.5,1500]],'io');
  A('blobB','y',[[0,880],[14.6,240],[19.9,860],[33.4,220],[40.5,860]],'io');
  A('blobA','s',[[0,.9],[23,1.1],[46,.95]],'io');

  // ---------- product window (devcam) ----------
  $('devcam').style.transformOrigin='960px 454px';
  A('devcam','x',[[0,348],[9.2,348],[9.65,540,'in'],[14.1,-580],[14.85,-348,'expo'],[19.0,-348],[19.95,348,'io'],[27.6,348],[32.75,-580],[33.45,-348,'expo'],[36.15,-348],[36.5,-540,'in']]);
  A('devcam','y',[[0,170],[.95,86,'expo'],[9.2,86],[9.65,70,'in'],[14.1,86],[27.6,86],[27.95,150,'in'],[32.75,86],[36.15,86],[36.5,70,'in']]);
  A('devcam','s',[[0,.66],[.95,.76,'expo'],[2.45,.78,'io'],[2.85,.78],[3.25,.73,'io'],[3.9,.76,'expo'],[9.2,.76],[9.65,.66,'in'],[14.1,.68],[14.85,.76,'expo'],[19.0,.76],[19.45,.72,'io'],[19.95,.76,'io'],[27.6,.76],[27.95,.68,'in'],[32.75,.68],[33.45,.76,'expo'],[36.15,.76],[36.5,.66,'in']]);
  A('devcam','o',[[0,0],[.35,1],[9.3,1],[9.65,0,'in'],[14.1,0],[14.4,1],[27.65,1],[27.95,0,'in'],[32.75,0],[33.05,1],[36.2,1],[36.5,0,'in']]);
  A('devcam','b',[[0,12],[.7,0],[9.3,0],[9.65,14,'in'],[14.1,14],[14.6,0],[27.65,0],[27.95,12,'in'],[32.75,12],[33.25,0],[36.2,0],[36.5,12,'in']]);
  A('devcam','ry',[[0,-7],[2.5,-4,'io'],[9.2,-5,'io'],[14.1,9],[16.5,5,'io'],[19.0,5],[19.95,-5,'io'],[24,-3,'io'],[27.6,-5,'io'],[32.75,9],[36.1,4,'io']]);
  A('devcam','rx',[[0,3],[9,1,'io'],[14.1,3],[19,1,'io'],[27.6,2,'io'],[32.75,3],[36.1,1,'io']]);

  // storefront scroll + flip to the admin on "ভেতরটা"
  A('txPage','y',[[0.4,0],[2.4,-600,'io']]); A('txMarq','x',[[0,0],[3.4,-620]],'lin');
  $('devF').style.transformOrigin='50% 50%'; $('dev').style.transformOrigin='50% 50%';
  A('devF','ry',[[3.18,0],[3.42,90,'in']]); A('devF','o',[[3.41,1],[3.42,0]],'lin');
  A('dev','ry',[[3.42,-90],[3.95,0,'expo']]); A('dev','o',[[3.41,0],[3.42,1]],'lin');
  const URLS=[[0,'tixorabeauty.com/wp-admin/edit.php?post_type=shop_order'],[5.84,'tixorabeauty.com/wp-admin/edit.php?post_type=product'],[14.0,'tixorabeauty.com/wp-admin/plugin-install.php?s=KartDeck'],[19.25,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck-setup'],[22.5,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck'],[24.2,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/orders/1284'],[25.95,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/inventory'],[32.7,'tixorabeauty.com/wp-admin/admin.php?page=kartdeck#/settings']];
  F(t=>{ let u=URLS[0][1]; for(const [a,s] of URLS) if(t>=a) u=s; if($('url').textContent!==u) $('url').textContent=u; });

  // panes
  pane('pnWO',3.42,5.84,{first:true});
  pane('pnWP',5.84,null); vis('pnWP',5.79,9.8);
  pane('pnPlug',14.0,19.25,{first:true});
  pane('pnOnb',19.25,22.5); pane('pnDash',22.5,24.2); pane('pnOrd',24.2,25.95);
  pane('pnInv',25.95,null); vis('pnInv',25.89,28.0);
  pane('pnLang',32.7,null,{first:true}); vis('pnLang',32.7,36.6);
  A('pnMoney','o',[[0,0]]); A('pnSearch','o',[[7.25,0],[7.45,1],[9.7,1],[9.71,0]]);

  // cursor (inside the window body)
  cursor('cur',[[4.95,900,640],[5.4,300,520],[5.76,52,572],[14.85,1000,560],[15.55,728,205],[17.3,728,205],[24.35,760,520],[25.15,401,149],[33.5,700,560],[35.4,1206,60]]);
  A('cur','o',[[4.9,0],[5.05,1],[6.1,1],[6.3,0],[14.8,0],[14.95,1],[17.55,1],[17.75,0],[24.3,0],[24.45,1],[25.7,1],[25.9,0],[33.45,0],[33.6,1],[36.0,1],[36.15,0]]);
  click('cur','rip',5.80); click('cur','rip',15.72); click('cur','rip',17.22); click('cur','rip',25.33); click('cur','rip',35.62);

  // problem
  A('srch','y',[[7.25,40],[7.8,0,'expo']]); A('srch','s',[[7.25,.94],[7.8,1,'expo']]);
  typer('srTyped','Profit report',7.45,8.2,'srCaret');
  A('srRes','o',[[8.45,0],[8.6,1]]); pop('srQ',8.5,{from:.3,d:.6});

  // reveal (WordPress -> plugin -> KartDeck)
  A('REV','o',[[9.55,0],[9.56,1],[14.0,1],[14.3,0,'in']]); A('REV','s',[[14.0,1],[14.3,.96,'in']]);
  iconIn('rvWP',11.58,{rot:-40});
  A('rvWP','s',[[11.58,0],[12.2,1,'spring'],[12.85,1],[13.15,.2,'in']]); A('rvWP','x',[[12.85,0],[13.15,140,'in']]); A('rvWP','o',[[11.58,0],[11.7,1],[13.0,1],[13.15,0]]);
  A('rvPlug','s',[[12.04,0],[12.6,1,'spring'],[12.85,1],[13.15,.2,'in']]); A('rvPlug','r',[[12.04,30],[12.6,0,'spring']]); A('rvPlug','x',[[12.85,0],[13.15,-140,'in']]); A('rvPlug','o',[[12.04,0],[12.15,1],[13.0,1],[13.15,0]]);
  F(t=>{ const q=prog(t,12.2,12.5,'io')*(1-prog(t,12.85,13.0)); $('rvLn').style.strokeDashoffset=1-q; $('rvLine').style.opacity=q>0?1:0; });
  A('rvK','s',[[13.06,0],[13.7,1,'spring']]); A('rvK','r',[[13.06,-25],[13.7,0,'spring']]); A('rvK','o',[[13.06,0],[13.14,1]]);
  A('rvRing','s',[[13.15,.5],[13.95,1.4,'out']]); A('rvRing','o',[[13.15,0],[13.2,1],[13.95,0,'out']]);
  A('rvWmI','y',[[13.18,200],[13.8,0,'expo']]);
  A('rvTag','o',[[13.45,0],[13.7,1]]); A('rvTag','y',[[13.45,26],[13.95,0,'expo']]);

  // install + activate
  typer('plTyped','KartDeck',14.3,14.75,'plCaret');
  A('plCard','o',[[14.75,0],[14.95,1]]); A('plCard','y',[[14.75,20],[15.1,0,'expo']]);
  vis('bInst',14.0,15.72); vis('bIng',15.72,16.45); vis('bAct',16.45,17.22); vis('bActv',17.22,19.9);
  A('spin','r',[[15.72,0],[16.45,640]],'lin');
  F(t=>{ const q=prog(t,17.28,17.6,'out'); const n=$('wpNote'); n.style.height=(q*44)+'px'; n.style.paddingTop=(q*12)+'px'; n.style.paddingBottom=(q*12)+'px'; n.style.marginBottom=(q*14)+'px';
    $('wpKD').style.height=(prog(t,17.4,17.7,'out')*42)+'px'; });
  A('fReady','s',[[18.48,0],[19.05,1,'spring'],[19.2,1],[19.4,0,'in']]); A('fReady','o',[[18.48,0],[18.55,1],[19.25,1],[19.4,0]]);

  // import: orders on "অর্ডার", products on "প্রোডাক্ট", done on "হাজির"
  counter('cO',0,1284,20.26,21.95,v=>v.toLocaleString('en-US')); counter('cP',0,32,20.84,21.95,v=>String(v));
  counter('fOv',0,1284,20.3,21.95,v=>v.toLocaleString('en-US')); counter('fPv',0,32,20.9,21.95,v=>String(v));
  A('fO','s',[[20.2,.6],[20.72,1,'back']]); A('fO','o',[[20.2,0],[20.38,1],[22.2,1],[22.45,0,'in']]); A('fO','y',[[20.2,40],[20.72,0,'expo'],[22.2,0],[22.45,-20,'in']]);
  A('fP','s',[[20.78,.6],[21.3,1,'back']]); A('fP','o',[[20.78,0],[20.96,1],[22.25,1],[22.5,0,'in']]); A('fP','y',[[20.78,40],[21.3,0,'expo'],[22.25,0],[22.5,-20,'in']]);
  pop('s6chk',21.9,{from:.2});

  // dashboard -> orders -> inventory
  A('fRev','s',[[23.27,.6],[23.8,1,'back'],[23.88,1.05,'out'],[24.05,1,'out']]); A('fRev','o',[[23.27,0],[23.42,1],[24.05,1],[24.25,0,'in']]); A('fRev','x',[[23.27,60],[23.8,0,'expo']]);
  counter('fRevV',0,42850,23.33,23.82,v=>'৳'+v.toLocaleString('en-US'));
  A('ordStat','o',[[25.34,0],[25.35,1]]); pop('ordBox',25.29,{from:1.3,d:.4,out:25.8,od:.2});
  A('fInvoice','x',[[25.42,220],[25.85,0,'expo'],[25.9,0],[26.1,120,'in']]); A('fInvoice','o',[[25.42,0],[25.55,1],[25.9,1],[26.1,0,'in']]); A('fInvoice','r',[[25.42,8],[25.85,-2,'expo']]);
  A('invBox','o',[[26.46,0],[26.58,1],[27.5,1],[27.65,0]]); A('invBox','s',[[26.46,1.05],[26.8,1,'out']]);
  A('fToast','y',[[27.14,-40],[27.6,0,'expo']]); A('fToast','o',[[27.14,0],[27.28,1],[27.55,1],[27.8,0,'in']]);
  ring('fBell',27.25,18,6,.6);

  // payments — each logo card lands on its spoken word
  A('PAY','o',[[27.85,0],[27.86,1],[32.7,1],[33.0,0,'in']]);
  [['g1',28.12],['g2',28.80],['g3',29.53]].forEach(([id,t],i)=>{ const a=t-.08;
    A(id,'y',[[a,90],[a+.5,0,'spring'],[30.4,0],[30.8,[-10,40,90][i],'in']]);
    A(id,'s',[[a,.75],[a+.5,1,'spring'],[30.4,1],[30.8,.35,'in']]);
    A(id,'o',[[a,0],[a+.1,1],[30.62,1],[30.8,0]]);
    A(id,'x',[[30.4,0],[30.8,[900,520,140][i],'in']]);
    A(id,'r',[[a,[-6,4,-3][i]],[a+.5,0,'spring']]); });
  A('pf','s',[[30.6,.85],[31.15,1,'back'],[32.5,1],[32.58,1.03,'out'],[32.8,1,'out']]); A('pf','o',[[30.6,0],[30.78,1]]); A('pf','y',[[30.6,40],[31.15,0,'expo']]);
  counter('pfv',0,196300,30.7,32.56,v=>'৳'+bdt(v));
  ['pc1','pc2','pc3'].forEach((p,i)=>pop(p,30.9+i*.09,{from:.5,d:.45}));

  // language — toggle flips the whole panel on "বাংলায়"
  A('lgThumb','x',[[35.62,0],[35.97,151,'expo']]);
  F(t=>{ const q=t>=35.67; $('lgEn').style.color=q?'#8A8A92':'#161618'; $('lgBn').style.color=q?'#EE5A2B':'#8A8A92'; });
  A('lgTog','s',[[35.57,1],[35.64,.95,'out'],[35.82,1,'back']]);
  F(t=>{ const p=$('lgLine'); if(!p._L) p._L=p.getTotalLength(); const q=prog(t,33.3,34.4,'io'); p.style.strokeDasharray=p._L; p.style.strokeDashoffset=p._L*(1-q); $('lgArea').style.opacity=prog(t,33.8,34.5); });
  { const items=[...$('pnLang').querySelectorAll('.bi')].map(b=>{ const r=b.getBoundingClientRect(); return {b,k:r.left*0.6+r.top}; }).sort((x,y)=>x.k-y.k);
    items.forEach(({b},i)=>{ const a=35.67+i*(.42/items.length); const en=b.querySelector('.en'), bn=b.querySelector('.bn');
      en.style.transformOrigin='50% 0%'; bn.style.transformOrigin='50% 100%';
      A(en,'rx',[[a,0],[a+.2,90,'in']]); A(en,'o',[[a,1],[a+.18,0]]);
      A(bn,'rx',[[a+.14,-90],[a+.48,0,'expo']]); A(bn,'o',[[a+.13,0],[a+.22,1]]); }); }

  // tagline
  vis('TAG',36.45,40.05);
  A('tgLock','o',[[36.5,0],[36.8,1],[39.75,1],[40.0,0]]); A('tgLock','y',[[36.5,-20],[37.05,0,'expo']]);
  say('tg1',[36.77,37.26],39.75); say('tg2',[38.00,38.41,39.10],39.8);

  // CTA — "ডেমো দেখতে কমেন্টে লিখুন 'কার্টডেক' … লিংক পৌঁছে যাবে আপনার ইনবক্সে"
  vis('CTA',40.0,47);
  A('CTA','o',[[39.99,0],[40.25,1]]);
  A('ctLogo','o',[[40.05,0],[40.4,1]]); A('ctLogo','y',[[40.05,-20],[40.6,0,'expo']]);
  say('ct1',[40.22,40.73,41.0,41.45],null);
  A('ctBox','o',[[41.25,0],[41.45,1]]); A('ctBox','y',[[41.25,30],[41.75,0,'expo']]);
  typer('ctTyped','কার্টডেক',41.8,42.25,'ctCaret');
  A('ctSend','s',[[42.3,1],[42.38,.85,'out'],[42.6,1,'back']]);
  A('ctSend','o',[[41.25,.35],[41.85,.35],[41.9,1]]);
  cursor('ctCur',[[41.6,980,980],[42.22,840,486]]); A('ctCur','o',[[41.55,0],[41.7,1],[42.7,1],[42.9,0]]); click('ctCur','ctRip',42.32);
  say('ct3',[42.67,42.99,43.27,43.57,43.94],null);
  A('phone','y',[[40.0,140],[40.9,0,'expo'],[40.95,0],[46,-12,'io']]); A('phone','o',[[40.0,0],[40.3,1]]); A('phone','r',[[40.0,6],[40.9,0,'expo']]);
  A('ctGlow','s',[[40.0,.7],[41.2,1,'out']]);
  A('ctU','o',[[0,0]]); A('ctSeen','o',[[0,0]]);
  A('ctTyp','o',[[43.25,0],[43.35,1],[43.9,1],[43.91,0]]);
  F(t=>{ ['d1','d2','d3'].forEach((d,i)=>{ $(d).style.transform=`translateY(${-Math.max(0,Math.sin((t*9)-i*.9))*5}px)`; }); });
  A('ctR','o',[[43.9,0],[44.03,1]]); A('ctR','y',[[43.9,24],[44.25,0,'expo']]);
  A('ctCard','s',[[44.1,.85],[44.45,1,'back']]); A('ctCard','o',[[44.1,0],[44.22,1]]);

  // ---------- headlines: one word per spoken onset ----------
  say('h1',[0.07,0.48,1.02,1.34,1.50,1.99],2.48);
  say('h2',[2.91,3.42],4.15);
  say('h3',[4.56,5.21,5.43,5.84,6.30,6.57],6.95);
  say('h4',[7.37,7.57,7.93,8.55,8.97],9.12);
  say('hR1',[9.75,9.92,10.22,10.63],12.82); say('hR2',[10.92,11.27,11.66,12.12],12.86);
  say('h7',[14.30,14.65,15.05,15.72,16.0],16.18);
  say('h8',[16.51,16.73,17.22],17.52);
  say('h9',[17.89,18.55],18.95);
  say('h10',[19.50,20.08,20.26,20.68,20.84,21.32,21.67,21.95],22.25);
  say('h11',[22.70,23.33,23.80],24.05);
  say('h12',[24.40,24.63,25.04,25.33],25.8);
  say('h13',[26.14,26.50,26.93,27.22],27.62);
  say('h15',[30.70,30.82,31.30,31.73,32.16,32.56],32.82);
  say('h16',[33.29,33.50,34.31,34.72,35.0,35.69],36.18);
}
