// Hollowmarch service worker (v63). The small start page is fetched fresh when online, so new versions are noticed
// at once; the game itself (game.html?v=<stamp>) is stored by the start page and served from the cache, so after
// the first visit the game opens almost instantly and also works offline. Libraries and fonts are cached on first use.
const CACHE = 'hollowmarch-v2', GAME = 'hollowmarch-game';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== GAME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (/\/music\//.test(u.pathname)) return; // v72: streamed music (range requests) goes straight to the network
  if (u.origin === location.origin && /\/game\.html$/.test(u.pathname)) {
    e.respondWith(caches.open(GAME).then(c => c.match(u.pathname.split('/').pop() + u.search).then(hit => hit || c.match(r)).then(hit => hit || fetch(r))));
    return; }
  if (r.mode === 'navigate' || (u.origin === location.origin && /\/(index\.html)?$/.test(u.pathname))) {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./')));
    return; }
  if (/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com/.test(u.hostname) || u.origin === location.origin) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
  }
});
