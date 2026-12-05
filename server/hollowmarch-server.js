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
const MAX_MAPS = +process.env.HM_MAX_MAPS || (LITE ? 1 : 8); // most maps kept at once (memory ~300 MB each)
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
const keepers = new Map(); // key 'zone#d.T' -> { page, idleSince, fails, ready }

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
}
async function stopAll() {
  for (const K of keepers.values()) try { await K.page.close(); } catch (e) { }
  keepers.clear(); world = null;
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
  for (const key of want) {
    if (keepers.has(key)) { keepers.get(key).idleSince = 0; continue; }
    if (keepers.size >= MAX_MAPS) { // make room by closing a map nobody is on any more
      const idle = [...keepers].find(([k, K]) => K.page && !want.has(k));
      if (idle) { keepers.delete(idle[0]); try { await idle[1].page.close(); } catch (e) { } log('closed empty map for', key, idle[0]); }
      else { log('map limit reached, not keeping', key); continue; } }
    const [z, dk] = key.split('#');
    const K = { page: null, idleSince: 0, fails: 0 }; keepers.set(key, K);
    openPage(`srv=keep&z=${encodeURIComponent(z)}&dk=${encodeURIComponent(dk)}`, 'map ' + key)
      .then(p => { K.page = p; log('keeping map', key); })
      .catch(e => { log('could not open map', key, e.message); keepers.delete(key); });
  }
  for (const [key, K] of keepers) {
    if (!K.page) continue;
    if (!want.has(key)) { if (!K.idleSince) K.idleSince = now; if (now - K.idleSince > IDLE_MS) { keepers.delete(key); try { await K.page.close(); } catch (e) { } log('closed empty map', key); continue; } }
    let ki = null; try { ki = await info(K.page); } catch (e) { }
    if (!ki) { if (++K.fails >= 5) { keepers.delete(key); try { await K.page.close(); } catch (e) { } log('map stopped answering, closed', key); } continue; }
    K.fails = 0; K.guests = ki.guests; K.keeper = ki.keeper;
  }
  const status = { at: new Date().toISOString(), version, hub: wi.hub, online: wi.online, players: wi.players, maps: [...keepers].map(([k, K]) => ({ map: k, keeper: !!K.keeper, guests: K.guests || 0, idle: !!K.idleSince })) };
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
