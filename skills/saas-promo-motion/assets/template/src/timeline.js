// Demo timeline (12 s, no voiceover) — replace with the real one, timed to the VO segment table.
// Pattern per scene: scene(id,t0,t1) for visibility, an entrance, the beat, and an exit (blur/scale) that
// overlaps the next scene's entrance by ~0.1-0.3 s so cuts feel continuous.
function build(){
  const END=12;
  // background is alive but slow: dots drift, blobs relocate between scenes
  A('dots','x',[[0,0],[END,-60,'lin']]); A('dots','y',[[0,0],[END,-30,'lin']]);
  A('blobA','x',[[0,0],[3.1,-500,'io'],[6.1,-200,'io'],[9.5,-900,'io']]); A('blobB','x',[[0,0],[3.1,600,'io'],[6.1,200,'io'],[9.5,900,'io']]);

  // H1 hook — mask + flip type, card swings in with 3D, counting number
  scene('H1',0,3.2);
  txt('h1a',0.1,'mask',{st:.08,d:.7});
  txt('h1b',0.6,'flip',{st:.1,d:.8});
  A('h1card','x',[[0.5,160],[1.4,0,'expo']]); A('h1card','o',[[0.5,0],[0.75,1]]); A('h1card','ry',[[0.5,-34],[1.5,-12,'expo'],[3.2,-6,'lin']]);
  counter('h1n',0,46,1.0,2.4,v=>v+'h');
  A('h1n','s',[[2.4,1],[2.55,1.08,'out'],[2.85,1,'io']]);
  A('H1','b',[[2.9,0],[3.2,12,'in']]); A('H1','s',[[2.85,1],[3.2,.95,'in']]);

  // R reveal — tile drops with spring, wordmark letters flip up, subline wipes
  scene('R',3.1,6.2);
  A('rtile','y',[[3.1,-520],[3.75,0,'spring']]); A('rtile','rx',[[3.1,70],[3.8,0,'expo']]); A('rtile','o',[[3.1,0],[3.25,1]]);
  txt('rwm',3.45,'punch',{d:.55});
  txt('rsub',4.1,'wipe',{d:.9});
  A('R','b',[[5.9,0],[6.2,10,'in']]); A('R','s',[[5.85,1],[6.2,1.05,'in']]);

  // W product — browser rises in 3D under a top caption zone; chart draws; stat counts
  scene('W',6.1,9.6);
  A('wb','y',[[6.1,260],[7.0,0,'expo']]); A('wb','rx',[[6.1,24],[7.1,4,'expo'],[9.6,1,'lin']]); A('wb','o',[[6.1,0],[6.35,1]]);
  A('wb','s',[[6.1,.9],[7.0,.94,'expo'],[9.6,.98,'lin']]);
  txt('cA',6.3,'slide',{st:.07,d:.65});
  drawPath('wline',7.0,8.6,{dot:'wdot'});
  counter('wv',0,46,7.0,8.4,v=>v+'h');
  A('W','b',[[9.3,0],[9.6,10,'in']]);

  // CTA
  scene('CTA',9.5,END+1);
  txt('ct1',9.6,'mask',{st:.09,d:.75});
  A('ctbtn','s',[[10.3,.4],[10.9,1,'spring']]); A('ctbtn','o',[[10.3,0],[10.45,1]]);
}
