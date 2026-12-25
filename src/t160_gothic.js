// v132: the gothic interface and world art. Checks the art is loaded and used, that no prop changed the walkable map,
// the triangle budget of each region, and that the minimap stays clear of the touch buttons. OUT=prefix for screenshots.
const { chromium } = require('playwright'); const path = require('path'); const DIR = __dirname, OUT = process.env.OUT || '/tmp/gothic', W = +(process.env.W || 844), H = +(process.env.H || 390);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: +(process.env.DPR || 1) }), pg = await ctx.newPage(), errs = [], fails = [];
  const check = (n, ok, i = '') => { console.log(ok ? 'ok  ' : 'FAIL', n, i); if (!ok) fails.push(n); };
  pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.text()); }); pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await ctx.route('**/*', r => { const u = r.request().url(); if (u.includes('three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' }); return r.abort(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 }); await pg.waitForTimeout(800); await pg.screenshot({ path: OUT + '_create.png' });
  await pg.evaluate(() => { document.querySelector('.card[data-c="warden"]').click(); document.querySelector('#bBegin').click(); }); await pg.waitForTimeout(800);
  check('prop pack loaded', await pg.evaluate(() => __G3.on && Object.keys(__G3.geo).length >= 20), await pg.evaluate(() => Object.keys(__G3.geo).length));
  check('hud art shown', await pg.evaluate(() => { const r = document.querySelector('#hudart').getBoundingClientRect(); return r.width > 100 && r.height > 20; }));
  for (const id of (process.env.Z || 'town,wild,steppe,rimefold,oss1,stillhold').split(',')) {
    const r = await pg.evaluate(async id => { __H.changeZone(id, 'start'); await (__TWN.loading || 0); const z = __G.zone, p = __G.player, I = __R().info; for (let t = 0; t < 4; t++) { p.life = 1e6; __H.step(0.1); } await new Promise(f => setTimeout(f, 900));
      const W = z.W, seen = new Set(), i0 = Math.floor(p.z / 2) * W + Math.floor(p.x / 2), q = [i0]; seen.add(i0); while (q.length) { const i = q.pop(); for (const d of [1, -1, W, -W]) if (z.grid[i + d] === 1 && !seen.has(i + d)) { seen.add(i + d); q.push(i + d); } }
      let walk = 0; for (const v of z.grid) if (v === 1) walk++; return { tris: I.render.triangles, calls: I.render.calls, props: z.group.children.filter(o => o.name === 'gothic').length, reach: +(seen.size / walk).toFixed(3) }; }, id);
    check(id, r.tris < 220000 && r.props > 0 && r.reach > 0.9, JSON.stringify(r)); await pg.evaluate(() => { document.querySelector('#zonename').style.opacity = 0; }); await pg.screenshot({ path: `${OUT}_${id}.png` });
  }
  await pg.evaluate(() => { __G.mapOn = !__G.mapOn; }); await pg.waitForTimeout(1200);
  const hit = await pg.evaluate(() => { const R = e => e.getBoundingClientRect(), m = R(document.querySelector('#minimap')), o = [...document.querySelectorAll('.tbtn,.tb,.skslot,#tjoy')].filter(e => e.offsetParent !== null).map(e => [e.id || e.className, R(e)]); return m.width ? o.filter(([, r]) => r.width && r.left < m.right - 1 && r.right > m.left + 1 && r.top < m.bottom - 1 && r.bottom > m.top + 1).map(([n]) => n) : ['no minimap']; });
  check('minimap clear of buttons', !hit.length, hit.join(',')); await pg.screenshot({ path: OUT + '_map.png' });
  const E = errs.filter(e => !/TUNNEL|favicon|ERR_|peerjs/.test(e)); check('no errors', !E.length, E.slice(0, 4).join(' | ')); await b.close(); process.exit(fails.length ? 1 : 0);
})();
