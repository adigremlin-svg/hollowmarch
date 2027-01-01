#!/bin/bash
# claude.ai build: one file may not pass 32 MiB there, so the Blender art goes in a script of its own beside the page
cd "$(dirname "$0")"
bash build.sh >/dev/null; mkdir -p artifact
python3 -I - <<'PY'
import os
s = open('index.html').read(); d = ''
for f in ('j105_gothic_data.js', 'j114_folk_data.js', 'j115_foes_data.js'):
    if not os.path.exists(f): continue
    q = open(f).read(); assert s.count(q) == 1, f; s = s.replace(q, '', 1); d += q + '\n'
s = s.replace('<script type="importmap">', '<script src="gothic_data.js"></script><script type="importmap">', 1)
if 'claude:search' not in s: s = s.replace('<title>Hollowmarch</title>', '<title>Hollowmarch</title><meta name="claude:search" content="Hollowmarch, a dark gothic action role-playing game seen from above, in the style of classic dungeon crawlers. Pick one of four heroes, fight monsters and bosses through five acts, collect loot, learn skills and play with friends. Works on phones and computers, in English and Romanian.">', 1)
open('artifact/index.html', 'w').write(s); open('artifact/gothic_data.js', 'w').write(d)
PY
wc -c artifact/*
