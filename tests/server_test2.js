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
  // a warm keeper waits in town
  const K = await open('http://game.test/game.html?srv=keep', 'K'); await wait(5000);
  check('warm keeper idles in town', await K.evaluate(() => __SRV.info().zone === 'town' && __SRV.info().ready));
  // Ana goes to the Gloamfens alone and kills 5 monsters there
  await A.evaluate(() => __H.changeZone('wild', 'from_town')); await wait(3000);
  const killed = await A.evaluate(() => { const p = __G.player, ms = __G.zone.monsters.filter(m => !m.dead && !m.puppet).slice(0, 5); for (const m of ms) __kill(m, p); const alive = __G.zone.monsters.filter(m => !m.dead).length; return { keys: ms.map(m => [m.kind, m.sx, m.sz]), alive, total: __G.zone.monsters.length }; });
  // same monsters for everyone online: the keeper's map, built now, matches Ana's
  const t0 = Date.now(); const ok = await K.evaluate(() => __SRV.retarget('wild', '0.0')); const ms = Date.now() - t0;
  check('keeper switched to the map in place', ok, ms + ' ms');
  const kinds = await K.evaluate(() => __G.zone.monsters.map(m => m.kind + '@' + Math.round(m.sx) + ',' + Math.round(m.sz)));
  const akinds = await A.evaluate(() => __G.zone.monsters.filter(m => !m.puppet).map(m => m.kind + '@' + Math.round(m.sx) + ',' + Math.round(m.sz)));
  const same = kinds.filter((k, i) => akinds[i] === k).length;
  check('online maps have the same monsters for everyone', same >= kinds.length * 0.9, same + '/' + kinds.length + ' vs ' + akinds.length);
  await wait(15000);
  const k1 = await K.evaluate(() => ({ ...__SRV.info(), alive: __G.zone.monsters.filter(m => !m.dead).length }));
  check('server took Ana\'s map', k1.keeper && k1.guests === 1, JSON.stringify(k1));
  check('monsters Ana killed stay dead on the server', Math.abs(k1.alive - killed.alive) <= 2, k1.alive + ' vs ' + killed.alive);
  const sa = await A.evaluate(() => ({ role: __NET.NET.role, pup: [...__NET.NET.puppets.values()].filter(m => !m.dead).length, own: __G.zone.monsters.filter(m => !m.puppet && !m.dead).length }));
  check('Ana now plays the server monsters', sa.role === 'guest' && sa.own === 0 && sa.pup > 20, JSON.stringify(sa));
  // Bogdan joins: direct link between the two heroes
  const B = await open('http://game.test/game.html', 'B'); await hero(B, 'Bogdan'); await wait(3000);
  await B.evaluate(() => __H.changeZone('wild', 'from_town')); await wait(15000);
  const da = await A.evaluate(() => ({ conns: __DIR.conns.size, st: [...__DIR.st.keys()] }));
  check('direct link between the two heroes', da.conns === 1 && da.st.includes('Bogdan|warden'), JSON.stringify(da));
  // Bogdan moves; Ana sees it through the direct link
  await B.evaluate(() => { const p = __G.player; p.x += 3; });
  await wait(1500);
  const gpos = await A.evaluate(() => { const g = [...__NET.NET.ghosts.values()].find(g => g.name === 'Bogdan'); return g ? [Math.round(g.tx * 10) / 10, Math.round(g.x * 10) / 10] : null; });
  const bpos = await B.evaluate(() => Math.round(__G.player.x * 10) / 10);
  check('Ana sees Bogdan where he is', gpos && Math.abs(gpos[0] - bpos) < 0.6, JSON.stringify([gpos, bpos]));
  const k2 = await K.evaluate(() => __SRV.info()); check('both are guests of the server', k2.guests === 2, JSON.stringify(k2));
  // the keeper goes back to town when asked
  await K.evaluate(() => __SRV.retarget('', '0.0')); await wait(4000);
  const sb = await B.evaluate(() => ({ role: __NET.NET.role, own: __G.zone.monsters.filter(m => !m.dead).length }));
  check('when the server leaves, players keep the monsters', sb.own > 20, JSON.stringify(sb));
  check('no page errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await b.close(); if (fails.length) { console.log('\n' + fails.length + ' check(s) failed'); process.exit(1); } console.log('\nall checks passed');
})().catch(e => { console.error(e); process.exit(1); });
