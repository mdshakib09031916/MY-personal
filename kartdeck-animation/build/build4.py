# Assemble anim4.html (promo 3, v4 editorial split-stage) from the v3 parts
import os,re
h=os.path.dirname(os.path.abspath(__file__)); r=os.path.dirname(h)
src=open(f'{r}/anim3_src.html').read().split('\n')
head='\n'.join(src[:134])+'\n'+open(f'{h}/v4.css').read()+'\n</style>\n</head>\n<body>\n{{DEFS}}\n'
script='\n'.join(src[486:])
body3=open(f'{h}/v3_body.html').read()
dev=body3[body3.index('<!-- ============ DEVICE'):body3.index('<!-- payments -> profit')]
def cta4(x):
    import re
    x=re.sub(r'<div id="ct1"[^\n]*</div>','''<div id="ct1" style="left:160px;top:270px;font:600 60px 'Hind';color:#161618;white-space:nowrap">ডেমো দেখতে <span class="o">কমেন্টে লিখুন</span></div>''',x)
    x=re.sub(r'<div id="ct2"[^\n]*</div>','''<div id="ctBox" class="a" style="left:160px;top:380px;width:760px;height:116px;border-radius:58px;background:#fff;box-shadow:0 24px 60px rgba(22,22,24,.12),0 0 0 1px rgba(22,22,24,.06);display:flex;align-items:center;gap:22px;padding:0 20px 0 22px;box-sizing:border-box"><div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#F4D9C6,#E7B08F);flex:none"></div><div style="flex:1;font:700 52px 'Hind';color:#161618;white-space:nowrap"><span id="ctTyped"></span><span id="ctCaret" style="display:inline-block;width:3px;height:50px;background:#0866FF;vertical-align:middle;margin-left:4px"></span></div><div id="ctSend" class="a" style="width:76px;height:76px;border-radius:50%;background:#0866FF;display:grid;place-items:center;flex:none"><svg width="36" height="36" viewBox="0 0 24 24"><path fill="#fff" d="M3.4 20.4 21 12 3.4 3.6l-.01 6.53L15 12 3.39 13.87z"/></svg></div></div>''',x)
    x=re.sub(r'<div id="ct3"[^\n]*</div>','''<div id="ct3" style="left:160px;top:560px;font:700 100px/1.18 'Hind';color:#161618;white-space:nowrap"><span style="display:block">লিংক পৌঁছে যাবে</span><span style="display:block">আপনার <span class="o">ইনবক্সে।</span></span></div>''',x)
    x=re.sub(r'<div id="ctBtn"[\s\S]*?মেসেজ পাঠান</div>','',x)
    x=x.replace('id="ctRip" style="left:390px;top:784px','id="ctRip" style="left:862px;top:438px')
    x=x.replace('এই নিন কার্টডেক ডেমো 👇','আপনার কার্টডেক ডেমো লিংক 👇')
    return x
tagcta=body3[body3.index('<!-- tagline -->'):body3.index('<!-- lower-third captions -->')]
tagcta=cta4(tagcta)
body=open(f'{h}/v4_body.html').read().replace('{{DEV}}',dev).replace('{{TAGCTA}}',tagcta)
s=(head+body+'\n'+script).replace('{{BUILD}}',open(f'{h}/build4_timeline.js').read())
css=open(f'{h}/base.css').read(); d=open(f'{h}/defs.svg').read()+open(f'{h}/defs2.svg').read()
open(f'{r}/anim4.html','w').write(s.replace('{{CSS}}',css).replace('{{DEFS}}',d)); print('built anim4.html')
