# Assemble anim2.html (promo 2) from anim2_src.html + timeline + shared CSS/defs.
import os
h=os.path.dirname(os.path.abspath(__file__)); r=os.path.dirname(h)
s=open(f'{r}/anim2_src.html').read().replace('{{BUILD}}',open(f'{h}/build2_timeline.js').read())
css=open(f'{h}/base.css').read(); d=open(f'{h}/defs.svg').read()+open(f'{h}/defs2.svg').read()
open(f'{r}/anim2.html','w').write(s.replace('{{CSS}}',css).replace('{{DEFS}}',d)); print('built anim2.html')
