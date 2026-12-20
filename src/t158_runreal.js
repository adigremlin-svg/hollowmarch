// v127: measures the run clip's REAL playback rate in the live loop (clip seconds per sim second; expect ~0.49 at normal speed)
const { chromium } = require('playwright'); const path = require('path'); const DIR = __dirname;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' }); return r.fulfill({ body: '', contentType: 'text/css' }); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  await pg.tap(`.card[data-c="${process.env.C || 'warden'}"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(1500);
  const out = await pg.evaluate(async () => { const p = __G.player; p.cmd = { type: 'move', x: p.x + 60, z: p.z };
    // real loop: measure clip cycles per real second
    await new Promise(r => setTimeout(r, 800)); const r = p.rig, a = r.act[r.cur]; const d = a.getClip().duration;
    let last = a.time, acc = 0, t0 = performance.now(); let g0 = __G.time;
    await new Promise(res => { const f = () => { let dt = a.time - last; if (dt < 0) dt += d; acc += dt; last = a.time; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    const wall = (performance.now() - t0) / 1000; return { cur: r.cur, ts: a.timeScale, hero: !!r.C.hero, clipSecPerWallSec: acc / wall, simTime: __G.time != null ? __G.time - g0 : null, wall, stepsPerSec_ifRealtime: 2 * acc / wall / d }; });
  console.log(JSON.stringify(out), errs.join('|')); await b.close(); })();
