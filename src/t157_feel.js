// v123: calmer hero run cycle; touch item sheet closes on a tap outside it and when its window closes
const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g') || u.includes('github.io')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  await pg.tap(`.card[data-c="${process.env.C || 'warden'}"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(1500);
  const out = {};
  out.run = await pg.evaluate(() => { const p = __G.player; p.cmd = { type: 'move', x: p.x + 30, z: p.z }; __H.step(0.6); const r = p.rig; return { cur: r.cur, ts: __RUNTS(r), cycle: r.act[r.cur].getClip().duration / __RUNTS(r) }; });
  await pg.evaluate(() => { const p = __G.player; p.cmd = null; __H.step(0.5); __H.UI.open('inv'); });
  await pg.waitForTimeout(500);
  const cell = async () => pg.evaluate(() => { const e = document.querySelector('[data-grid=inv] .it'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  let c = await cell(); out.cell = c; const vis = () => pg.evaluate(() => !document.querySelector('#tsheet').hidden);
  if (c) { await pg.touchscreen.tap(c[0], c[1]); await pg.waitForTimeout(300); out.open1 = await vis(); await pg.screenshot({ path: '/tmp/sheet_open.png' });
    // tap on the window's title bar (outside the sheet, still inside the inventory)
    const tb = await pg.evaluate(() => { const r = __H.UI.panelEl('inv').getBoundingClientRect(); return [r.x + 20, r.y + 12]; });
    await pg.touchscreen.tap(tb[0], tb[1]); await pg.waitForTimeout(300); out.afterOutsideTap = await vis(); out.invStillOpen = await pg.evaluate(() => __H.UI.open_.inv);
    await pg.touchscreen.tap(c[0], c[1]); await pg.waitForTimeout(300); out.open2 = await vis();
    await pg.touchscreen.tap(60, 200); await pg.waitForTimeout(300); out.afterWorldTap = await vis(); out.invAfterWorld = await pg.evaluate(() => __H.UI.open_.inv);
    await pg.evaluate(() => __H.UI.open('inv')); await pg.waitForTimeout(300); await pg.touchscreen.tap(c[0], c[1]); await pg.waitForTimeout(300);
    out.closeBtnVisible = await pg.evaluate(() => { const bt = [...document.querySelector('#tsheet').querySelectorAll('[data-a=x]')][0]; const r = bt.getBoundingClientRect(), s = document.querySelector('#tsheet').getBoundingClientRect(); return r.bottom <= s.bottom + 1 && r.top >= s.top; });
    await pg.evaluate(() => __H.UI.close('inv')); out.afterClose = await vis(); }
  console.log(JSON.stringify(out)); console.log('ERRORS', errs.join('\n')); await b.close(); })();
