// v126: one far shot and the full map of each town
const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g') || u.includes('.mp3')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.tap('.card[data-c="warden"]'); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { const p = __G.player; p.tut = -1; p.level = 45; __H.recalc(p); });
  for (const id of (process.env.Z || 'town,saltreach,stillhold,emberfall,lastlight').split(',')) {
    const at = JSON.parse(process.env.AT || 'null');
    await pg.evaluate(async ([id, at]) => { __H.changeZone(id, 'start'); await (__TWN.loading || Promise.resolve()); __TWN.attach(__G.zone); __camDist(40); const z = __G.zone, p = __G.player, c = at || z.townC || [22, 22]; p.x = c[0] * 2 + 1; p.z = c[1] * 2 + 1; for (let t = 0; t < 6; t++) { p.life = p.maxLife; __H.step(0.12); } document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); }, [id, at]);
    await pg.waitForTimeout(400); await pg.screenshot({ path: '/tmp/tshots/far_' + id + '.png' });
    if (!process.env.NOMAP) { await pg.evaluate(() => { const z = __G.zone; z.explored.fill(1); __G.mapOn = true; __H.step(0.05); }); await pg.waitForTimeout(300); await pg.screenshot({ path: '/tmp/tshots/map_' + id + '.png' }); await pg.evaluate(() => { __G.mapOn = false; }); }
  }
  console.log('ERRORS', errs.join('\n')); await b.close(); })();
