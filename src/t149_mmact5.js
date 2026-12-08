// v116: Act V Meshy monsters (Rimebound Raider, Rimefang Stalker, Rime Golem, Prism Shade) in a real game on a phone viewport: spawn, fight, die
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
  await pg.tap(`.card[data-c="${process.env.C || 'emberwitch'}"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  const R = await pg.evaluate(async () => {
    const p = __G.player; p.tut = -1; p.level = 40; __H.recalc(p);
    __H.changeZone('wild', 'start'); const z = __G.zone; const out = { mm: {} };
    const K = ['frostraider', 'rimefang', 'rimegolem', 'prismshade', 'frostraider', 'rimefang'];
    K.forEach((k, i) => { const a = i * 1.05; const m = __spawn(z, k, p.x + Math.cos(a) * 4.5, p.z + Math.sin(a) * 4.5, 1, {}); out.mm[k + i] = !!(m.rig && m.rig.mm) + ':' + (m.rig && m.rig.C && m.rig.C.src); });
    for (let t = 0; t < 14; t++) { p.life = p.maxLife; __H.step(0.2); }
    out.clips = z.monsters.filter(m => m.rig && m.rig.mm).map(m => m.kind + ':' + m.rig.cur + ':' + m.state);
    document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); return out; });
  await pg.screenshot({ path: process.env.OUT || '/tmp/mm5.png' });
  const D = await pg.evaluate(async () => { const z = __G.zone, p = __G.player; for (const m of z.monsters.filter(m => m.rig && m.rig.mm).slice(0, 3)) __kill(m, p); for (let t = 0; t < 6; t++) { p.life = p.maxLife; __H.step(0.2); } return z.monsters.filter(m => m.rig && m.rig.mm && m.dead).map(m => m.kind + ':' + m.rig.cur); });
  R.dead = D; await pg.screenshot({ path: process.env.OUT2 || '/tmp/mm5b.png' });
  console.log(JSON.stringify(R)); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
