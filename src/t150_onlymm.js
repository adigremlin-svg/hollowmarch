// v117: only the Hollowmarch class models: no look row on the create screen, no look picker in the menu, old saved looks fall back
const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('hollowmarch_mm', '0'); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  const out = {};
  for (const c of ['warden', 'emberwitch', 'bonebinder', 'tidecaller']) { await pg.tap(`.card[data-c="${c}"]`); out[c] = await pg.evaluate(c => ({ lookRow: !!document.querySelector('.clooks'), looks: __LOOKS.BY[c].map(x => x[0]).join(',') }), c); }
  await pg.screenshot({ path: process.env.OUT || '/tmp/onlymm.png' });
  await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  out.game = await pg.evaluate(() => { const p = __G.player; const r1 = p.rig && p.rig.C && p.rig.C.src; p.look = 'lk_paladin'; __LOOKS.apply('lk_paladin'); return { src: r1, after: p.rig && p.rig.C && p.rig.C.src }; });
  await pg.getByText('Menu', { exact: true }).first().tap(); await pg.waitForTimeout(400);
  out.menu = await pg.evaluate(() => ({ lookSel: !!document.querySelector('#lookSel'), mmOn: !!document.querySelector('#mmOn'), assets: !!document.querySelector('.vol') }));
  await pg.screenshot({ path: '/tmp/onlymm_menu.png' });
  console.log(JSON.stringify(out)); console.log('ERRORS', errs.join('\n')); await b.close(); })();
