// v118: Meshy ground textures in every act on a phone viewport: town, wild and the late dungeons, one screenshot each
const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const W = +(process.env.W || 844), H = +(process.env.H || 390); const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: +(process.env.DPR || 1) });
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
  await pg.tap(`.card[data-c="${process.env.C || 'warden'}"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { const p = __G.player; p.tut = -1; p.level = 45; __H.recalc(p); });
  const zones = (process.env.Z || 'town,wild,saltreach,barrens,stillhold,weald,emberfall,steppe,forge1,lastlight,rimefold,rimedeep').split(',');
  const out = {};
  for (const id of zones) {
    const r = await pg.evaluate(async id => { __H.changeZone(id, 'start'); const z = __G.zone, p = __G.player;
      z.monsters.forEach(m => { if (Math.hypot(m.x - p.x, m.z - p.z) < 14) __kill(m, p); });
      for (let t = 0; t < 8; t++) { p.life = p.maxLife; __H.step(0.15); }
      let mat = null; z.group.traverse(o => { if (!mat && o.isMesh && o.material && __GTEX.mats[id] === o.material) mat = o.material; });
      document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); return { zone: __G.zone.id, gtex: !!mat, key: (__GTEX.Z[id] || [])[0] || '-' }; }, id);
    await pg.waitForTimeout(400); out[id] = r.gtex + ':' + r.key;
    await pg.screenshot({ path: (process.env.OUTDIR || '/tmp') + '/g_' + id + '.png' });
  }
  console.log(JSON.stringify(out)); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
