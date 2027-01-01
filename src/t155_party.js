// v122 two-player party test: comrades bonus, revive, rise beside a friend, shared buffs, boss sigils, twin altars, soulbound
const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: +(process.env.W || 844), height: +(process.env.H || 390) }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const errs = [];
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); if (!u.startsWith('data:') && !u.startsWith('blob:')) return r.abort(); return r.continue(); });
  const mkPage = async tag => { const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(tag + ' PAGEERROR: ' + e.message + '\n' + e.stack)); pg.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes('GPU stall') && !t.includes('Failed to load resource') && !t.includes('ERR_')) errs.push(tag + ' ' + m.type() + ': ' + t); }); return pg; };
  const pg = await mkPage('A');
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('hollowmarch_netlocal', '1'); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  const pb = await mkPage('B');
  await pb.goto('http://game.test/index.html'); await pb.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.click('.card[data-c="warden"]'); await pg.fill('#hname', 'Aldo'); await pg.click('#bBegin'); await pg.waitForTimeout(800);
  await pb.click('.card[data-c="tidecaller"]'); await pb.fill('#hname', 'Bea'); await pb.click('#bBegin'); await pb.waitForTimeout(800);
  for (const q of [pg, pb]) await q.evaluate(() => { const p = __G.player; p.tut = -1; try { document.querySelectorAll('.tut,#tut').forEach(e => e.remove()); } catch (e) { } p.level = 20; __H.recalc(p); p.life = p.S.maxLife; p.gold = 1000; });
  await pg.evaluate(() => __NET.netHost()); await pg.waitForTimeout(600);
  const code = await pg.evaluate(() => __NET.NET.code); await pb.evaluate(c => __NET.netJoin(c), code); await pg.waitForTimeout(3000);
  await pg.evaluate(() => __H.changeZone('wild', 'waypoint')); await pg.waitForTimeout(4000);
  const zones = [await pg.evaluate(() => __G.zone.id), await pb.evaluate(() => __G.zone.id)]; ok(zones[0] === 'wild' && zones[1] === 'wild', 'both in wild ' + zones);
  // clear the area around the host so nothing interferes
  await pg.evaluate(() => { const p = __G.player; for (const m of __G.zone.monsters) if (!m.dead && Math.hypot(m.x - p.x, m.z - p.z) < 30) __kill(m, p); }); await pg.waitForTimeout(1500);
  const here = await pg.evaluate(() => ({ x: __G.player.x, z: __G.player.z }));
  await pb.evaluate(h => { const p = __G.player; p.x = h.x + 2; p.z = h.z; }, here); await pg.waitForTimeout(1500);
  const mA = await pg.evaluate(() => __PTY.PTY.mods), mB = await pb.evaluate(() => __PTY.PTY.mods);
  ok(mA.near === 1 && mB.near === 1, 'comrades near ' + JSON.stringify(mA) + ' ' + JSON.stringify(mB));
  ok(await pb.evaluate(() => [...document.querySelectorAll('#buffs .buff')].some(e => e.dataset.k === 'comrades')), 'comrades buff icon on guest');
  // shared buffs: host War Hymn + banner, guest Brine Barrier
  await pg.evaluate(() => { const p = __G.player; p.buffs.warhymn = { until: __G.time + 40, pct: 30 }; __H.recalc(p); __PTY.PTY._hy = 0; const E = window.__EXTRA || null; });
  await pg.evaluate(() => __PTYT.cast('rallybanner', 5));
  await pb.evaluate(() => __PTYT.cast('brinebarrier', 5));
  await pg.waitForTimeout(2500);
  const gB = await pb.evaluate(() => ({ hymn: __G.player.buffs.warhymn && __G.player.buffs.warhymn.pct, banner: __G.fields.filter(f => f.banner && f.remote).length, mods: __PTY.PTY.mods }));
  const gA = await pg.evaluate(() => ({ ward: __G.player.ward && __G.player.ward.hp }));
  ok(gB.hymn === 30, 'guest got War Hymn ' + gB.hymn); ok(gB.banner === 1, 'guest sees the host banner ' + gB.banner); ok(gA.ward > 0, 'host got brine ward ' + gA.ward);
  // revive: guest falls next to the host
  await pb.evaluate(() => { const p = __G.player; p.life = 1; __BAL2.hit({ phys: 99999 }, null); }); await pg.waitForTimeout(600);
  ok(await pb.evaluate(() => __G.player.dead), 'guest is dead');
  await pg.waitForTimeout(1500); const dB = await pb.evaluate(() => ({ cls: document.querySelector('#death').className, txt: document.querySelector('#bRespawn').textContent }));
  console.log('death screen', JSON.stringify(dB));
  for (let i = 0; i < 20; i++) { await pg.waitForTimeout(700); if (!(await pb.evaluate(() => __G.player.dead))) break; }
  const rv = await pb.evaluate(() => ({ dead: __G.player.dead, life: Math.round(__G.player.life), max: Math.round(__G.player.S.maxLife), z: __G.zone.id }));
  ok(!rv.dead && rv.z === 'wild', 'guest revived by standing host ' + JSON.stringify(rv));
  await pb.screenshot({ path: DIR + '/shots_v122_revived.png' });
  // host falls; guest is 10 yards away; host rises beside the guest, nobody goes to town
  await pb.evaluate(h => { const p = __G.player; p.x = h.x + 10; p.z = h.z; }, here); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { const p = __G.player; p.life = 1; __BAL2.hit({ phys: 99999 }, null); }); await pg.waitForTimeout(2200);
  await pg.screenshot({ path: DIR + '/shots_v122_death.png' });
  ok(await pg.evaluate(() => document.querySelector('#death').classList.contains('pty')), 'host death screen is the small party bar');
  await pg.evaluate(() => document.querySelector('#bRespawn').click()); await pg.waitForTimeout(2500);
  const after = [await pg.evaluate(() => ({ z: __G.zone.id, dead: __G.player.dead, x: Math.round(__G.player.x), gold: __G.player.gold })), await pb.evaluate(() => ({ z: __G.zone.id, x: Math.round(__G.player.x) }))];
  ok(after[0].z === 'wild' && after[1].z === 'wild' && !after[0].dead && Math.abs(after[0].x - after[1].x) < 4, 'host rose beside guest, party stays in wild ' + JSON.stringify(after));
  // boss sigils
  await pg.evaluate(() => { const p = __G.player; const b = __spawn(__G.zone, 'matriarch', p.x + 6, p.z, 20); b.state = 'chase'; b.aggro = 40; b.life = Math.round(b.maxLife * 0.9); b._sigT = 0.1; window.__boss = b; });
  for (let i = 0; i < 20; i++) { await pg.waitForTimeout(500); if (await pg.evaluate(() => !!__PTY.PTY.sig)) break; }
  const sig = await pg.evaluate(() => { const S = __PTY.PTY.sig; return S ? { a: S.a, b: S.b } : null; });
  ok(!!sig, 'boss sigils appear ' + JSON.stringify(sig)); await pg.waitForTimeout(800);
  ok(await pb.evaluate(() => !!__PTY.PTY.sigMesh), 'guest sees the sigils');
  if (sig) { await pg.evaluate(s => { const p = __G.player; p.x = s.a[0]; p.z = s.a[1]; p.life = p.S.maxLife; __PTY.PTY.inv = __G.time + 30; }, sig); await pb.evaluate(s => { const p = __G.player; p.x = s.b[0]; p.z = s.b[1]; __PTY.PTY.inv = __G.time + 30; }, sig);
    for (let i = 0; i < 12; i++) { await pg.waitForTimeout(600); if (await pg.evaluate(() => (window.__boss.ptyVuln || 0) > __G.time)) break; }
    const v = await pg.evaluate(() => ({ vuln: (window.__boss.ptyVuln || 0) > __G.time, stun: window.__boss.status.stun }));
    ok(v.vuln, 'boss sundered ' + JSON.stringify(v));
    await pb.screenshot({ path: DIR + '/shots_v122_sigils.png' }); }
  await pg.evaluate(() => __kill(window.__boss, __G.player)); await pg.waitForTimeout(3000);
  console.log('boss loot on ground (host)', await pg.evaluate(() => (__G.zone.loot || __G.loot || []).length));
  // twin altars
  const alt = await pg.evaluate(() => { const p = __G.player; let a = null; for (let i = 0; i < 200 && !a; i++) { const x = p.x + (Math.random() - .5) * 20, z = p.z + (Math.random() - .5) * 20; if (__H.walkW ? __H.walkW(x, z) : true) a = [x, z]; } return { a: [p.x + 3, p.z + 3], b: [p.x + 3, p.z - 5] }; });
  for (const q of [pg, pb]) await q.evaluate(s => { __PTYT.altar(s.a); __PTYT.altar(s.b); __PTY.PTY.altars = null; }, alt);
  await pg.evaluate(s => { const p = __G.player; p.x = s.a[0]; p.z = s.a[1]; }, alt); await pb.evaluate(s => { const p = __G.player; p.x = s.b[0]; p.z = s.b[1]; }, alt);
  for (let i = 0; i < 12; i++) { await pg.waitForTimeout(700); if (await pg.evaluate(() => __G.zone.monsters.some(m => m.tag === 'twins'))) break; }
  const tw = await pg.evaluate(() => __G.zone.monsters.filter(m => m.tag === 'twins' && !m.dead).map(m => ({ n: m.name, mods: m.mods, life: m.life })));
  ok(tw.length === 2, 'twins spawned on host ' + JSON.stringify(tw)); await pg.waitForTimeout(1500);
  ok(await pb.evaluate(() => __G.zone.monsters.filter(m => m.tag === 'twins' && !m.dead).length) === 2, 'guest sees the twins');
  await pb.screenshot({ path: DIR + '/shots_v122_twins.png' });
  // soulbound split: hurt one twin, both lose life
  const sb = await pg.evaluate(() => { const T0 = __G.zone.monsters.filter(m => m.tag === 'twins' && !m.dead); if (T0.length < 2) return [[0,0],[0,0]]; const T = __G.zone.monsters.filter(m => m.tag === 'twins' && !m.dead); const l0 = T.map(m => m.life); __NET.dmg(T[0], { magic: 200 }); return [l0, T.map(m => m.life)]; });
  ok(sb[1][0] < sb[0][0] && sb[1][1] < sb[0][1], 'soulbound shares damage ' + JSON.stringify(sb));
  await pg.evaluate(() => { for (const m of __G.zone.monsters.filter(m => m.tag === 'twins' && !m.dead)) __kill(m, __G.player); }); await pg.waitForTimeout(3000);
  const tales = [await pg.evaluate(() => (__G.player.tales || []).map(t => t.k)), await pb.evaluate(() => (__G.player.tales || []).map(t => t.k))];
  ok(tales[0].includes('ev_twin') && tales[1].includes('ev_twin'), 'both heroes get the twin reward ' + JSON.stringify(tales));
  // party unique + tooltip text
  const pu = await pg.evaluate(() => { const it = __PTY.partyUnique(20); return it && { n: it.name, r: it.rarity, u: it.uniq }; }); ok(pu && pu.r === 'unique', 'party unique ' + JSON.stringify(pu));
  console.log('errors', errs.length, errs.slice(0, 8)); await b.close();
})();
