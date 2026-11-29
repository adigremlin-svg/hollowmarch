#!/bin/bash
# web build for GitHub Pages: same game plus the Firebase config for Google sign-in
cd "$(dirname "$0")"
bash build.sh >/dev/null
mkdir -p web
python3 - <<'PY'
import json
cfg = json.load(open('firebase_config.json')) if __import__('os').path.exists('firebase_config.json') else {}
s = open('index.html').read()
s = s.replace('<script type="importmap">', '<script>window.HM_FIREBASE=' + json.dumps(cfg) + ';</script><script type="importmap">', 1)
open('web/index.html', 'w').write(s)
PY
cp thumb.jpg web/ 2>/dev/null; wc -c web/index.html
