# Assemble anim3.html (promo 3)
import os
h=os.path.dirname(os.path.abspath(__file__)); r=os.path.dirname(h)
s=open(f'{r}/anim3_src.html').read().replace('{{BUILD}}',open(f'{h}/build3_timeline.js').read())
css=open(f'{h}/base.css').read(); d=open(f'{h}/defs.svg').read()+open(f'{h}/defs2.svg').read()
open(f'{r}/anim3.html','w').write(s.replace('{{CSS}}',css).replace('{{DEFS}}',d)); print('built anim3.html')
