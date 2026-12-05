// Dedicated server mode test (v88): a server world relay, a server map keeper and two players, all in one browser
// using the BroadcastChannel transport (hollowmarch_netlocal=1). Checks that the server becomes the hub even when a
// player held it, that the server keeps the map, that players see each other but not the server, and that monster
// life does not count the server's hero.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ROOT = path.join(__dirname, '..'), THREE = process.env.THREE_DIR || path.join(__dirname, 'node_modules', 'three');
const fails = []; const check = (name, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 600 } }); const errs = [];
  await ctx.addInitScript(() => { try { localStorage.setItem('hollowmarch_netlocal', '1'); localStorage.setItem('hollowmarch_online', '1'); } catch (e) { } });
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(THREE, u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) { const f = path.join(ROOT, u.slice('http://game.test/'.length).split('?')[0] || 'game.html'); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); }
    if (/gstatic|googleapis|firebase/.test(u)) return r.fulfill({ status: 404, body: '' }); return r.continue(); });
  const open = async (url, tag) => { const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(tag + ': ' + e.message)); pg.on('console', m => { if (/\[srv\]|handing/.test(m.text())) console.log('   ' + tag + ' | ' + m.text()); }); await pg.goto(url); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 180000 }); return pg; };
  const hero = async (pg, name) => { const c = await pg.$('#bNewHero, .lnew, [data-act="new"]'); if (c) await c.click().catch(() => { }); await pg.fill('#hname', name).catch(() => { }); await pg.click('.card[data-c="warden"]'); await pg.click('#bBegin'); await pg.waitForTimeout(500); await pg.evaluate(() => { __G.player.tut = -1; }); };
  // a player comes online first and becomes the hub
  const A = await open('http://game.test/game.html', 'A'); await hero(A, 'Ana'); await wait(3000);
  check('player A is the hub at first', await A.evaluate(() => __SRV.info().hub));
  // the server's world relay arrives and takes the hub over
  const W = await open('http://game.test/game.html?srv=world', 'W'); await wait(15000);
  const wi = await W.evaluate(() => __SRV.info()); check('server world relay is ready', wi.ready && !wi.err, wi.err);
  check('server took over the hub', wi.hub, JSON.stringify(wi));
  check('player A reconnected as a client', await A.evaluate(() => __SRV.info().online && !__SRV.info().hub));
  // the map keeper for the Gloamfens
  const K = await open('http://game.test/game.html?srv=keep&z=wild&dk=0.0', 'K'); await wait(6000);
  const ki = await K.evaluate(() => __SRV.info()); check('keeper loaded the map', ki.ready && ki.zone === 'wild', JSON.stringify(ki));
  // the second player, then both go to the Gloamfens
  const B = await open('http://game.test/game.html', 'B'); await hero(B, 'Bogdan'); await wait(4000);
  for (const pg of [A, B]) await pg.evaluate(() => __H.changeZone('wild', 'from_town'));
  await wait(20000);
  const k2 = await K.evaluate(() => ({ ...__SRV.info(), life: __G.zone.monsters.filter(m => !m.dead).slice(0, 5).map(m => [m.maxLife, m._base || 0]) }));
  check('server keeps the map with both players as guests', k2.keeper && k2.guests === 2, JSON.stringify(k2));
  const sa = await A.evaluate(() => ({ guest: __NET.NET.role, auto: !!__NET.NET.auto, pup: __NET.NET.puppets.size, own: __G.zone.monsters.filter(m => !m.puppet).length, ghosts: [...__NET.NET.ghosts.values()].map(g => g.name) }));
  check('player A plays the server monsters', sa.guest === 'guest' && sa.auto && sa.pup > 20 && sa.own === 0, JSON.stringify(sa));
  check('player A sees Bogdan but not the server hero', sa.ghosts.includes('Bogdan') && !sa.ghosts.includes('Keeper'), JSON.stringify(sa.ghosts));
  // monster life: two players -> x1.75 (the server hero does not count)
  const scale = k2.life.filter(([ml, b]) => b > 0);
  check('monster life counts only the players', scale.length && scale.every(([ml, b]) => Math.abs(ml - b * 1.75) <= 1), JSON.stringify(scale));
  // A hits a monster and it loses life on the server
  const hit = await A.evaluate(async () => { const N = __NET.NET, p = __G.player; const m = [...N.puppets.values()].find(o => !o.dead); if (!m) return 'none'; p.x = m.x + 1; p.z = m.z; const r = __NET.dmg(m, { phys: 50 }); window.__hitdbg = [r, m.puppet, m.immune, m.life, m.maxLife, N.zk, N.role]; return m.nid; });
  await wait(3000);
  const after = await K.evaluate(n => { const L = __G.zone.monsters.filter(o => o.nid === n); const m = L[0]; return m ? [m.life, m.maxLife, m.state, L.length, L.map(o => [o.life, o.dead, o.kind])] : null; }, hit);
  check('a player hit lands on the server', after && after[0] < after[1], JSON.stringify([hit, after, await A.evaluate(() => window.__hitdbg)]));
  const roster = await B.evaluate(() => __SRV.info().roster);
  check('player list shows only players', roster.includes('Ana') && roster.includes('Bogdan') && !roster.includes('World') && !roster.includes('Keeper'), JSON.stringify(roster));
  check('no page errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await b.close(); if (fails.length) { console.log('\n' + fails.length + ' check(s) failed'); process.exit(1); } console.log('\nall checks passed');
})().catch(e => { console.error(e); process.exit(1); });
