// v114: Meshy heroes + bosses in a real game on a phone viewport; spawns every boss next to the hero, fights, kills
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
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  await pg.evaluate(() => localStorage.clear());
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  const C = process.env.C || 'warden';
  await pg.tap(`.card[data-c="${C}"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  const R = await pg.evaluate(async () => {
    const p = __G.player; p.tut = -1; p.level = 40; __H.recalc(p); p.life = p.maxLife = 1e7;
    __H.changeZone('wild', 'start'); const z = __G.zone; const out = { hero: p.rig && p.rig.mm, kinds: {} };
    const want = ['matriarch', 'regent', 'hollowking', 'unwept', 'sovereign', 'maelis', 'riftmother']; let i = 0;
    for (const k of want) { const a = i++ * 0.9; const m = __spawn(z, k, p.x + Math.cos(a) * 6, p.z + Math.sin(a) * 6, 1); out.kinds[k] = !!(m.rig && m.rig.mm); }
    for (let t = 0; t < 20; t++) { p.life = p.maxLife; __H.step(0.2); } const alive = z.monsters.filter(m => m.boss).length; document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove());
    out.alive = alive; return out; });
  await pg.waitForTimeout(500); await pg.screenshot({ path: process.env.OUT || '/tmp/mmgame.png' });
  console.log(JSON.stringify(R)); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
