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
  const R = await pg.evaluate(() => { const H = __H, X = __X, p = __G.player; p.tut = -1; const c = {}; for (let i = 0; i < 3000; i++) { const it = H.genGear(20, 100); if (!it) continue; const k = it.rarity; c[k] = c[k] || [0, 0]; c[k][0]++; if (it.sockets) c[k][1]++; }
    let rare; for (let i = 0; i < 500 && !rare; i++) { const it = H.genGear(20, 200, 'rare'); if (it.sockets) rare = it; }
    const u = {}; for (let i = 0; i < 400; i++) { const it = H.genGear(25, 300, 'unique'); const k = it.rarity + (it.tier || ''); u[k] = u[k] || [0, 0]; u[k][0]++; if (it.sockets) u[k][1]++; } const pr = __TALES.tier(H.genGear(25, 300, 'unique'), 'primal'); c.u = u; c.primal = pr.sockets; const g = X.makeShard('ember', 4); const ok = canSock(rare, g); return { c, rareSock: rare && rare.sockets, ok }; function canSock(t, g) { try { return __L.tip(t).includes('Sockets'); } catch (e) { return e.message; } } });
  console.log(JSON.stringify(R)); console.log('ERRORS', errs.slice(0, 5).join('\n')); await b.close(); })();
