# Assemble anim.html from anim_src.html + shared CSS and SVG symbol defs.
import os
h=os.path.dirname(os.path.abspath(__file__)); r=os.path.dirname(h)
s=open(f'{r}/anim_src.html').read()
css=open(f'{h}/base.css').read(); defs=open(f'{h}/defs.svg').read()+open(f'{h}/defs2.svg').read()
open(f'{r}/anim.html','w').write(s.replace('{{CSS}}',css).replace('{{DEFS}}',defs)); print('built anim.html')
