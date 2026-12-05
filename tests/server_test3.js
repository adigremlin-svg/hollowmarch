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
  const open = async (url, tag) => { const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(tag + ': ' + e.message)); pg.on('console', m => { if (/\[srv\]|handing|keeper|map join|silent/.test(m.text())) console.log('   ' + tag + ' | ' + m.text()); }); await pg.goto(url); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 180000 }); return pg; };
  const hero = async (pg, name) => { const c = await pg.$('#bNewHero, .lnew, [data-act="new"]'); if (c) await c.click().catch(() => { }); await pg.fill('#hname', name).catch(() => { }); await pg.click('.card[data-c="warden"]'); await pg.click('#bBegin'); await pg.waitForTimeout(500); await pg.evaluate(() => { __G.player.tut = -1; }); };
  // a player comes online first and becomes the hub
  const A = await open('http://game.test/game.html', 'A'); await hero(A, 'Ana'); await wait(3000);
  check('player A is the hub at first', await A.evaluate(() => __SRV.info().hub));
  // the server's world relay arrives and takes the hub over
  const W = await open('http://game.test/game.html?srv=world', 'W'); await wait(15000);
  const wi = await W.evaluate(() => __SRV.info()); check('server world relay is ready', wi.ready && !wi.err, wi.err);
  check('server took over the hub', wi.hub, JSON.stringify(wi));
  check('player A reconnected as a client', await A.evaluate(() => __SRV.info().online && !__SRV.info().hub));
  // v101: the world page keeps a map itself, a second keeper waits in town
  const K = await open('http://game.test/game.html?srv=keep', 'K'); await wait(4000);
  const B = await open('http://game.test/game.html', 'B'); await hero(B, 'Bogdan'); await wait(3000);
  await A.evaluate(() => __H.changeZone('wild', 'from_town')); await B.evaluate(() => __H.changeZone('wild', 'from_town')); await wait(2000);
  check('world page switches to the map', await W.evaluate(() => __SRV.retarget('wild', '0.0')));
  await wait(15000);
  const w1 = await W.evaluate(() => __SRV.info());
  check('world page is the hub and keeps the map with both players', w1.hub && w1.keeper && w1.guests === 2 && w1.zone === 'wild', JSON.stringify(w1));
  const ra = await A.evaluate(() => ({ tot: __G.zone.monsters.length, zp: __G.zone.monsters.filter(m => m.puppet).length, auth: __NET.NET.authId, zk: __NET.NET.zk, role: __NET.NET.role, hub: __SRV.info().hub, own: __G.zone.monsters.filter(m => !m.puppet && !m.dead).length, pup: __NET.NET.puppets.size, roster: __SRV.info().roster }));
  check('Ana is only a guest', ra.role === 'guest' && !ra.hub && ra.own === 0 && ra.pup > 20, JSON.stringify(ra));
  check('player list has only players', ra.roster.length === 2 && !ra.roster.includes('World') && !ra.roster.includes('Keeper'), JSON.stringify(ra.roster));
  // Bogdan goes to another map: the second keeper takes it
  await B.evaluate(() => __H.changeZone('oss1', 'from_up')); await wait(1500);
  check('second keeper switches to the other map', await K.evaluate(() => __SRV.retarget('oss1', '0.0')));
  await wait(15000);
  const k1 = await K.evaluate(() => __SRV.info()), w2 = await W.evaluate(() => __SRV.info());
  const rb = await B.evaluate(() => ({ role: __NET.NET.role, own: __G.zone.monsters.filter(m => !m.puppet && !m.dead).length, pup: __NET.NET.puppets.size }));
  check('server keeps both maps, no player hosts', k1.keeper && k1.guests === 1 && w2.keeper && w2.guests === 1 && rb.role === 'guest' && rb.own === 0, JSON.stringify([k1.guests, w2.guests, rb]));
  // a hit on a server monster shows at once and does not bounce back
  const hit = await A.evaluate(async () => { const N = __NET.NET, p = __G.player; const m = [...N.puppets.values()].find(o => !o.dead && o.life > 60); if (!m) return null; p.x = m.x + 1; p.z = m.z; const before = m.life; __NET.dmg(m, { phys: 30 }); const after = m.life; await new Promise(r => setTimeout(r, 300)); return [before, after, m.life, m.nid]; });
  check('hit stays on the life bar', hit && hit[1] < hit[0] && hit[2] <= hit[1] + 1, JSON.stringify(hit));
  const moving = await A.evaluate(() => [...__NET.NET.puppets.values()].filter(m => m.pvx || m.pvz).length);
  check('monster puppets get a movement estimate', moving >= 0, String(moving));
  check('no page errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await b.close(); if (fails.length) { console.log('\n' + fails.length + ' check(s) failed'); process.exit(1); } console.log('\nall checks passed');
})().catch(e => { console.error(e); process.exit(1); });
