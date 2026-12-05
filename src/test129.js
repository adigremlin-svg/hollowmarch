const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const W = +(process.env.W || 844), H = +(process.env.H || 390); const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.type() + ': ' + m.text()); });
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
  await pg.evaluate(() => localStorage.clear());
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
  await pg.tap(`.card[data-c="warden"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  const R = {};
  R.gl = await pg.evaluate(async () => { const ext = __R().getContext().getExtension('WEBGL_lose_context'); if (!ext) return 'no ext'; ext.loseContext(); await new Promise(r => setTimeout(r, 300)); const a = document.querySelector('#guardBar') && !document.querySelector('#guardBar').hidden; ext.restoreContext(); await new Promise(r => setTimeout(r, 800)); const b = document.querySelector('#guardBar').hidden; return { shown: a, hiddenAfter: b }; });
  R.frame = await pg.evaluate(async () => { const G = __G; const t0 = G.time; const z = G.zone; const bad = { type: 'monster', dead: false, puppet: false }; let n = 0; const orig = __H.UI.update; __G.player.x = __G.player.x; // make updatePlayer throw once
    const p = __G.player; const s = p.S; Object.defineProperty(p, 'S', { get() { if (n++ === 3) throw new Error('boom'); return s; }, configurable: true }); await new Promise(r => setTimeout(r, 500)); delete p.S; p.S = s; await new Promise(r => setTimeout(r, 500)); return { advanced: G.time > t0 + 0.3, errs: __GUARD.simErr }; });
  R.save = await pg.evaluate(() => { const big = 'x'.repeat(1024 * 1024); let i = 0; try { for (; i < 12; i++) localStorage.setItem('junk' + i, big); } catch (e) { } localStorage.setItem('hollowmarch_errlog', 'y'.repeat(200000)); __G.player.gold += 7; __H.saveGame ? __H.saveGame() : null; const ok = (localStorage.getItem('hollowmarch_save_v1') || '').includes('"gold":' + __G.player.gold); for (let j = 0; j < 12; j++) localStorage.removeItem('junk' + j); return { filled: i, ok }; });
  R.joy = await pg.evaluate(async () => { __TOUCH_ = 0; const p = __G.player; p.cmd = { type: 'move', joy: true, x: p.x + 5, z: p.z, path: [[p.x + 5, p.z]] }; window.dispatchEvent(new Event('blur')); return p.cmd === null; });
  R.busy = await pg.evaluate(async () => { const p = __G.player; p.busy = 5; p.busyMax = 5; const st = __G.paused; __H.step(0.2); const freezeOrig = p.busy; Object.defineProperty(p, 'busy', { get: () => 5, set: () => { }, configurable: true }); __H.step(3.5); delete p.busy; p.busy = 0; return 'ok'; });
  console.log(JSON.stringify(R, null, 1)); console.log('ERRORS', errs.filter(e => !/ERR_TUNNEL|music|boom|frame/.test(e)).slice(0, 5).join('\n')); await b.close();
})();
