#!/bin/bash
# claude.ai build: one file may not pass 32 MiB there, so the gothic art goes in a script of its own beside the page
cd "$(dirname "$0")"
bash build.sh >/dev/null; mkdir -p artifact
python3 -I - <<'PY'
s = open('index.html').read(); d = open('j105_gothic_data.js').read()
assert s.count(d) == 1
s = s.replace(d, '', 1).replace('<script type="importmap">', '<script src="gothic_data.js"></script><script type="importmap">', 1)
if 'claude:search' not in s[:200000]: s = s.replace('</title>', '</title><meta name="claude:search" content="Hollowmarch, a dark gothic fantasy action RPG played in the browser with touch or mouse, like Diablo. The player picks a class, explores five towns, wilds and dungeons, fights monsters and bosses, and collects items. Isometric 3D view.">', 1)
open('artifact/index.html', 'w').write(s); open('artifact/gothic_data.js', 'w').write(d)
PY
wc -c artifact/*
