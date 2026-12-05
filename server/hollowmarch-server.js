// Hollowmarch dedicated server.
// Runs the game itself in a headless browser, without drawing anything:
// - one "world" page is the always-on online relay (who is online, chat, trades, positions in town);
// - one "keeper" page per map that has players on it (per difficulty and Torment). The keeper owns that map's
//   monsters and every player on the map is its guest, like a Diablo III game server.
// Players connect through PeerJS (WebRTC), the same as before, so the server needs no open ports and no domain.
// Updates: the game is loaded from GitHub Pages; when the published game changes, every page reloads.
// When this repository changes, the program pulls it and exits, and systemd starts the new version.
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const GAME_URL = process.env.HM_GAME_URL || 'https://adigremlin-svg.github.io/hollowmarch/game.html';
// HM_LITE=1 for tiny machines (1 GB, e.g. Google Cloud e2-micro): one map at a time, 20 ticks a second, one renderer process
const LITE = process.env.HM_LITE === '1';
const MAX_MAPS = +process.env.HM_MAX_MAPS || (LITE ? 2 : 8); // most maps kept at once; the world page keeps one of them (memory ~300 MB per extra page)
const IDLE_MS = (+process.env.HM_IDLE_S || (LITE ? 20 : 90)) * 1000; // a map with no players is closed after this
const HZ = +process.env.HM_HZ || (LITE ? 20 : 30);
const TICK_MS = 4000;
const UPDATE_MS = (+process.env.HM_UPDATE_S || 120) * 1000;
const REPO = path.join(__dirname, '..');
const STATUS_FILE = path.join(__dirname, 'status.json');
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox',
  '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--disable-dev-shm-usage', '--disable-extensions', '--disable-component-update', '--no-first-run'].concat(LITE ? ['--renderer-process-limit=1', '--disable-features=site-per-process', '--js-flags=--max-old-space-size=384'] : []);

const log = (...a) => console.log(new Date().toISOString().slice(0, 19).replace('T', ' '), ...a);
let browser = null, ctx = null, world = null, worldFails = 0, version = '', stopping = false, needRestart = '';
// v98: map keepers are a pool of warm pages opened at start. A free keeper is pointed at a map the moment a player
// enters it (a few seconds, no page load), and goes back to town when the map is empty.
const pool = []; // { page, key: 'zone#d.T' or '', idleSince, fails, busy, guests, keeper }

async function openPage(query, tag) {
  const page = await ctx.newPage();
  page.on('pageerror', e => log(`[${tag}] page error:`, e.message));
  page.on('console', m => { const t = m.text(); if (/\[srv\]|keeper|handing|online /.test(t)) log(`[${tag}]`, t.slice(0, 300)); });
  page.on('crash', () => log(`[${tag}] crashed`));
  await page.goto(GAME_URL + (GAME_URL.includes('?') ? '&' : '?') + query + '&hz=' + HZ + '&t=' + Date.now(), { timeout: 300000 });
  return page;
}
async function info(page) { return page.evaluate(() => window.__SRV ? window.__SRV.info() : null); }

async function startAll() {
  browser = await chromium.launch({ headless: true, args: ARGS });
  ctx = await browser.newContext({ viewport: LITE ? { width: 320, height: 200 } : { width: 640, height: 400 }, serviceWorkers: 'block' });
  // no Google sign-in, no cloud saves, no leaderboard writes from the server
  await ctx.route(/(gstatic|googleapis|firebase)/, r => r.fulfill({ status: 404, body: '' }));
  // test hooks: serve three.js from a local folder, use the in-browser transport instead of PeerJS
  if (process.env.HM_THREE_DIR) await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\//, r => r.fulfill({ path: path.join(process.env.HM_THREE_DIR, r.request().url().split('three@0.160.0/')[1]), contentType: 'application/javascript' }));
  if (process.env.HM_NETLOCAL) await ctx.addInitScript(() => { try { localStorage.setItem('hollowmarch_netlocal', '1'); } catch (e) { } });
  world = await openPage('srv=world', 'world'); worldFails = 0;
  log('world relay started');
  // v101: the world page is keeper 1 (one page less in memory); the others are separate pages, opened warm
  pool[0] = { page: world, key: '', idleSince: 0, fails: 0, busy: false, guests: 0, keeper: false, isWorld: true };
  for (let i = 1; i < Math.min(MAX_MAPS, 2); i++) await openKeeper(i);
}
async function openKeeper(i) {
  const K = pool[i] = { page: null, key: '', idleSince: 0, fails: 0, busy: true, guests: 0, keeper: false };
  try { K.page = await openPage('srv=keep', 'keeper ' + (i + 1)); log('keeper', i + 1, 'ready in town'); }
  catch (e) { log('could not open keeper', i + 1, e.message); }
  K.busy = false;
}
// point a keeper at a map (or back to town with key ''); older game builds without retarget reload the page instead
async function aimKeeper(K, key) {
  K.busy = true; const [z, dk] = key ? key.split('#') : ['', '0.0']; const t0 = Date.now();
  try {
    const ok = await K.page.evaluate(([z, dk]) => window.__SRV && window.__SRV.retarget ? window.__SRV.retarget(z, dk) : null, [z, dk]);
    if (ok === null && K.isWorld) { K.noAim = true; throw new Error('this game build cannot keep a map on the world page'); }
    if (ok === null) await K.page.goto(GAME_URL + (GAME_URL.includes('?') ? '&' : '?') + `srv=keep&z=${encodeURIComponent(z)}&dk=${encodeURIComponent(dk)}&hz=${HZ}&t=${Date.now()}`, { timeout: 300000 });
    else if (!ok) throw new Error('retarget failed');
    K.key = key; K.idleSince = 0; K.fails = 0; log(key ? `keeping map ${key} (${Date.now() - t0} ms)` : 'keeper back in town');
  } catch (e) { log('could not aim keeper at', key || 'town', e.message); K.key = ''; K.fails = 5; }
  K.busy = false;
}
async function stopAll() {
  for (const K of pool) try { K.page && await K.page.close(); } catch (e) { }
  pool.length = 0; world = null;
  try { browser && await browser.close(); } catch (e) { }
  browser = null; ctx = null;
}
async function restartAll(why) { log('restarting:', why); await stopAll(); if (!stopping) await startAll(); }

async function tick() {
  if (needRestart) { const why = needRestart; needRestart = ''; await restartAll(why); return; }
  if (!world) return;
  if (process.env.HM_FAKE_PLAYER) await world.evaluate(zk => { const [zn, dk] = zk.split('#'); window.__SRV.fake('fake', { n: 'Test', c: 'warden', lv: 1, zn, dk }); }, process.env.HM_FAKE_PLAYER).catch(() => { });
  let wi = null;
  try { wi = await info(world); } catch (e) { wi = null; }
  if (!wi) { if (++worldFails >= 5) await restartAll('world page not answering'); return; }
  worldFails = 0;
  const want = new Set(wi.maps || []), now = Date.now();
  for (const K of pool) if (K.key && !want.has(K.key)) { if (!K.idleSince) K.idleSince = now; } else if (K.key) K.idleSince = 0;
  for (const key of want) {
    if (pool.some(K => K.key === key)) continue;
    // a free keeper, else one whose map is empty now (the longest empty first)
    let K = pool.find(K => K.page && !K.busy && !K.noAim && !K.key) || pool.filter(K => K.page && !K.busy && !K.noAim && K.key && K.idleSince).sort((a, b) => a.idleSince - b.idleSince)[0];
    if (!K && pool.length < MAX_MAPS) { await openKeeper(pool.length); K = pool[pool.length - 1]; if (!K.page) K = null; }
    if (!K) { log('all keepers busy, not keeping', key); continue; }
    await aimKeeper(K, key);
  }
  for (let i = 0; i < pool.length; i++) { const K = pool[i]; if (K.busy) continue;
    if (K.isWorld) { if (K.key && K.idleSince && now - K.idleSince > IDLE_MS) await aimKeeper(K, ''); K.guests = wi.guests; K.keeper = wi.keeper; continue; }
    if (!K.page || K.fails >= 5) { log('keeper', i + 1, 'not answering, reopening'); try { K.page && await K.page.close(); } catch (e) { } openKeeper(i); continue; }
    if (K.key && K.idleSince && now - K.idleSince > IDLE_MS) await aimKeeper(K, '');
    let ki = null; try { ki = await info(K.page); } catch (e) { }
    if (!ki) { K.fails++; continue; }
    K.fails = 0; K.guests = ki.guests; K.keeper = ki.keeper;
  }
  const status = { at: new Date().toISOString(), version, hub: wi.hub, online: wi.online, players: wi.players,
    maps: pool.filter(K => K.key).map(K => ({ map: K.key, keeper: !!K.keeper, guests: K.guests || 0, idle: !!K.idleSince })), keepers: pool.length, freeKeepers: pool.filter(K => K.page && !K.key).length };
  try { fs.writeFileSync(STATUS_FILE, JSON.stringify(status, null, 1)); } catch (e) { }
}

// the published game changed -> reload everything
async function gameVersion() {
  const r = await fetch(GAME_URL, { method: 'HEAD', cache: 'no-store' });
  return r.headers.get('etag') || r.headers.get('last-modified') || '';
}
async function checkGame() {
  try { const v = await gameVersion(); if (v && version && v !== version) { version = v; needRestart = 'new game version'; } else if (v) version = v; }
  catch (e) { log('version check failed', e.message); }
}
// this repository changed -> pull and exit; systemd starts the new server program
function checkRepo() {
  try {
    execSync('git fetch -q origin main', { cwd: REPO, timeout: 60000 });
    const changed = execSync('git diff --name-only HEAD origin/main -- server', { cwd: REPO }).toString().trim();
    execSync('git merge -q --ff-only origin/main', { cwd: REPO, timeout: 60000 });
    if (changed) { log('server program updated, restarting'); shutdown(0); }
  } catch (e) { log('repo update failed', e.message.split('\n')[0]); }
}

async function shutdown(code) { stopping = true; await stopAll(); process.exit(code); }
process.on('SIGTERM', () => shutdown(0)); process.on('SIGINT', () => shutdown(0));
process.on('unhandledRejection', e => log('unhandled', e && e.message));

(async () => {
  log('Hollowmarch server starting, game at', GAME_URL, LITE ? '(lite)' : '', 'maps', MAX_MAPS);
  try { version = await gameVersion(); } catch (e) { }
  await startAll();
  let busy = false;
  setInterval(async () => { if (busy || stopping) return; busy = true; try { await tick(); } catch (e) { log('tick', e.message); } busy = false; }, TICK_MS);
  setInterval(() => { if (!stopping) checkGame(); }, UPDATE_MS);
  setInterval(() => { if (!stopping) checkRepo(); }, 10 * 60 * 1000);
})().catch(e => { log('fatal', e); process.exit(1); });
