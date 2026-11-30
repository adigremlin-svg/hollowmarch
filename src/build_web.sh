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
head = '<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#120c08"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="apple-touch-icon" href="icon-192.png"><script>if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});</script>'
s = s.replace('<title>Hollowmarch</title>', '<title>Hollowmarch</title>' + head, 1)
open('web/index.html', 'w').write(s)
PY
cp thumb.jpg web/ 2>/dev/null; cp pwa/* web/; wc -c web/index.html
