#!/usr/bin/env python3
"""Create a new promo project from the skill template.
usage: python new_project.py <project_dir> [--title "Brand — Promo"]
Copies src/ (engine, theme, icons, demo scenes), fonts/, sfx/ and mix.json; makes assets/ui, audio/, out/."""
import os, shutil, sys
skill = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) < 2: sys.exit(__doc__)
dst = os.path.abspath(sys.argv[1]); title = sys.argv[sys.argv.index('--title')+1] if '--title' in sys.argv else 'Promo'
if os.path.exists(os.path.join(dst, 'src')): sys.exit(f'{dst}/src already exists — not overwriting')
os.makedirs(dst, exist_ok=True)
shutil.copytree(f'{skill}/assets/template/src', f'{dst}/src')
shutil.copy(f'{skill}/assets/template/mix.json', f'{dst}/mix.json')
shutil.copytree(f'{skill}/assets/fonts', f'{dst}/fonts', dirs_exist_ok=True)
shutil.copytree(f'{skill}/assets/sfx', f'{dst}/sfx', dirs_exist_ok=True)
for d in ('assets/ui', 'audio', 'out'): os.makedirs(f'{dst}/{d}', exist_ok=True)
open(f'{dst}/src/.title', 'w').write(title)
print('project ready:', dst)
