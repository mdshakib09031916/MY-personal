# Assemble anim4.html (promo 3, v4 editorial split-stage) from the v3 parts
import os,re
h=os.path.dirname(os.path.abspath(__file__)); r=os.path.dirname(h)
src=open(f'{r}/anim3_src.html').read().split('\n')
head='\n'.join(src[:134])+'\n'+open(f'{h}/v4.css').read()+'\n</style>\n</head>\n<body>\n{{DEFS}}\n'
script='\n'.join(src[486:])
body3=open(f'{h}/v3_body.html').read()
dev=body3[body3.index('<!-- ============ DEVICE'):body3.index('<!-- payments -> profit')]
tagcta=body3[body3.index('<!-- tagline -->'):body3.index('<!-- lower-third captions -->')]
body=open(f'{h}/v4_body.html').read().replace('{{DEV}}',dev).replace('{{TAGCTA}}',tagcta)
s=(head+body+'\n'+script).replace('{{BUILD}}',open(f'{h}/build4_timeline.js').read())
css=open(f'{h}/base.css').read(); d=open(f'{h}/defs.svg').read()+open(f'{h}/defs2.svg').read()
open(f'{r}/anim4.html','w').write(s.replace('{{CSS}}',css).replace('{{DEFS}}',d)); print('built anim4.html')
