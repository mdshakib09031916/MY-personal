#!/usr/bin/env python3
"""Assemble <project>/anim.html from src/index.html + theme.css + defs.svg + engine.js + timeline.js.
usage: python build.py <project_dir>   (run after every edit, before snap/render)"""
import os, sys
p = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.'); s = f'{p}/src'
rd = lambda f: open(f'{s}/{f}', encoding='utf-8').read()
title = rd('.title') if os.path.exists(f'{s}/.title') else 'Promo'
html = rd('index.html')
for k, v in (('{{CSS}}', rd('theme.css')), ('{{DEFS}}', rd('defs.svg')), ('{{ENGINE}}', rd('engine.js')), ('{{TIMELINE}}', rd('timeline.js')), ('{{TITLE}}', title)):
    html = html.replace(k, v)
open(f'{p}/anim.html', 'w', encoding='utf-8').write(html); print('built', f'{p}/anim.html')
