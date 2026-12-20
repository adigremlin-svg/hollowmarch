// v126: the five towns on a phone viewport: layout sanity (reachability, npcs, objects) and screenshots at a few spots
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
    if (u.includes('fonts.g') || u.includes('.mp3')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.evaluate(() => localStorage.clear());
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.tap(`.card[data-c="${process.env.C || 'warden'}"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { const p = __G.player; p.tut = -1; p.level = 45; __H.recalc(p); });
  const zones = (process.env.Z || 'town,saltreach,stillhold,emberfall,lastlight').split(',');
  if (process.env.FAR) await pg.evaluate(() => { __camDist(+(window.__FARD || 40)); });
  for (const id of zones) {
    const r = await pg.evaluate(async id => { __H.changeZone(id, 'start'); const z = __G.zone, p = __G.player; await (__TWN.loading || Promise.resolve()); __TWN.attach(z);
      for (let t = 0; t < 6; t++) { p.life = p.maxLife; __H.step(0.15); }
      const W = z.W, s = z.entries.start; const seen = new Uint8Array(W * W), st = [[Math.floor(s[0] / 2), Math.floor(s[1] / 2)]]; seen[st[0][1] * W + st[0][0]] = 1;
      while (st.length) { const [x, y] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < W && z.grid[Y * W + X] === 1 && !seen[Y * W + X]) { seen[Y * W + X] = 1; st.push([X, Y]); } } }
      const near = (wx, wz) => { const x = Math.floor(wx / 2), y = Math.floor(wz / 2); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (seen[(y + dy) * W + x + dx]) return true; return false; };
      const bad = [...z.npcs.map(n => n.name), ...z.objects.map(o => o.k)].filter((n, i) => { const o = i < z.npcs.length ? z.npcs[i] : z.objects[i - z.npcs.length]; return !near(o.x, o.z); });
      const kkm = z.spec.decor.filter(d => d.k === 'kkm').length, inst = z.group.children.filter(o => o.name === 'townModel').length;
      const missing = [...new Set(z.spec.decor.filter(d => d.k === 'kkm' && !__TWN.geos[d.m] && !(__HS.geos || {})[d.m]).map(d => d.m))];
      document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove());
      return { zone: z.id, tw: z._tw, npcs: z.npcs.length, objs: z.objects.map(o => o.k).join(','), unreachable: bad, kkm, inst, missing, entries: Object.keys(z.entries).join(',') }; }, id);
    console.log(JSON.stringify(r));
    const spots = await pg.evaluate((FAR) => { const z = __G.zone, e = z.entries, c = z.townC || [22, 22]; return FAR ? [[c[0] * 2 + 1, c[1] * 2 + 1], [c[0] * 2 - 14, c[1] * 2 - 14], [c[0] * 2 + 16, c[1] * 2 - 14], [c[0] * 2 - 14, c[1] * 2 + 16], [c[0] * 2 + 16, c[1] * 2 + 16]] : [e.start, [c[0] * 2 + 1, c[1] * 2 + 1], e.waypoint, ...(z.npcs.slice(0, 3).map(n => [n.x, n.z + 2]))]; }, !!process.env.FAR);
    for (let i = 0; i < (+process.env.N || 3); i++) { await pg.evaluate(([x, z]) => { const p = __G.player; p.x = x; p.z = z; p.path = null; if (window.__FAR) p.dead = false; for (let t = 0; t < 4; t++) __H.step(0.1); document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); }, spots[i]);
      await pg.waitForTimeout(300); await pg.screenshot({ path: (process.env.OUTDIR || '/tmp/tshots') + '/' + id + '_' + i + '.png' }); }
  }
  console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon|mp3|MEDIA/.test(e)).slice(0, 10).join('\n')); await b.close(); })();
