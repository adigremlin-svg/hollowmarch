const { chromium } = require('playwright'); const path = require('path'); const DIR = '/home/user/hollowmarch/src';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message)); pg.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g') || u.includes('.mp3')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.tap('.card[data-c="warden"]'); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => { const p = __G.player; p.tut = -1; p.level = 45; for (const q of ['matriarch', 'regent', 'king', 'sovereign', 'riftmother', 'unsealer']) p.quests[q] = 2; const out = {};
    for (const id of ['town', 'saltreach', 'stillhold', 'emberfall', 'lastlight']) { delete __G.zones[id]; __H.changeZone(id, 'start'); const z = __G.zone; for (let t = 0; t < 4; t++) __H.step(0.1);
      const ent = Object.entries(z.entries).filter(([k, e]) => e && z.grid[Math.floor(e[1] / 2) * z.W + Math.floor(e[0] / 2)] !== 1).map(([k]) => k);
      out[id] = { reb: z._reb, rebHouses: z.spec.decor.filter(d => d.reb).length, badEntries: ent, exit: z.objects.filter(o => o.k === 'exit').map(o => o.to + '@' + Math.round(o.x) + ',' + Math.round(o.z)).join(' '), npcs: z.npcs.map(n => n.name).join('|') }; }
    // walk out of each town through its exit
    for (const id of ['saltreach', 'lastlight', 'stillhold', 'emberfall']) { __H.changeZone(id, 'from_wild' in __G.zones[id].entries ? 'from_wild' : 'start'); out[id].arrive = [Math.round(__G.player.x), Math.round(__G.player.z)]; }
    return out; });
  console.log(JSON.stringify(r, null, 1)); console.log('ERR', errs.filter(e => !/GPU stall|mp3|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
