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
open('web/game.html', 'w').write(s)
# v63: a small loader page shows real download progress, keeps the game in the browser cache and starts it from
# there next time (also offline). A new build has a new version stamp, so it is downloaded once with the bar.
import hashlib
raw = s.encode('utf-8'); V = hashlib.sha1(raw).hexdigest()[:12]; SZ = len(raw)
loader = open('loader.html').read().replace('__V__', V).replace('__SZ__', str(SZ)).replace('__HEAD__', head)
open('web/index.html', 'w').write(loader)
PY
cp thumb.jpg web/ 2>/dev/null; cp -r pwa/* web/; wc -c web/index.html web/game.html
