// v115: Meshy town folk in Cinderwatch + named foes (Abbess, Salt-Hag, Hroda, Rift Guardian, Captain Morrow) in a real game on a phone viewport; spawns every boss next to the hero, fights, kills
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
    const p = __G.player; p.tut = -1; p.level = 40; __H.recalc(p);
    const out = { npcs: __G.zone.npcs.map(n => n.k + ':' + !!(n.rig && n.rig.mm)) };
    __H.changeZone('wild', 'start'); const z = __G.zone; out.foes = {};
    const L = [['wraith', { tag: 'abbess', name: 'Abbess Morwen, the Drowned Voice', unique: true }], ['glassling', { tag: 'salthag', name: 'Sorrel the Salt-Hag', unique: true }], ['rimefang', { tag: 'huntress', name: 'Hroda, the Pale Huntress', unique: true }], ['gravebound', { tag: 'guardian', name: 'Ulm, Rift Guardian', unique: true }], ['gravebound', { name: 'Captain Morrow, the Faithless', unique: true }]];
    L.forEach(([k, o], i) => { const a = i * 1.2; const m = __spawn(z, k, p.x + Math.cos(a) * 5, p.z + Math.sin(a) * 5, 1, o); m.rig.root.scale.multiplyScalar(1.3); out.foes[o.name] = m.mmKey || null; });
    for (let t = 0; t < 20; t++) { p.life = p.maxLife; __H.step(0.2); }
    out.alive = z.monsters.filter(m => m.mmKey && !m.dead).length; for (const m of z.monsters.filter(m => m.mmKey).slice(0, 2)) __kill(m, p); __H.step(2);
    document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); return out; });
  await pg.screenshot({ path: process.env.OUT2 || '/tmp/mmfoes.png' });
  const T = await pg.evaluate(async () => { __H.changeZone('town', 'start'); const p = __G.player; const n = __G.zone.npcs.find(n => n.k === 'smith'); if (n) { p.x = n.x + 2; p.z = n.z + 2; } __H.step(1); return __G.zone.npcs.map(n => n.k + ':' + !!(n.rig && n.rig.mm)); });
  R.town = T;
  await pg.waitForTimeout(500); await pg.screenshot({ path: process.env.OUT || '/tmp/mmtown.png' });
  console.log(JSON.stringify(R)); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
