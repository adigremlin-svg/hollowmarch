// v122 on a server-kept map: two players are guests of the server keeper. Comrades, revive, rise beside, sigils, twins.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ROOT = path.join(__dirname, 'web'), THREE = path.join(__dirname, 'package');
const fails = []; const check = (name, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: +(process.env.W || 900), height: +(process.env.H || 600) } }); const errs = [];
  await ctx.addInitScript(() => { try { localStorage.setItem('hollowmarch_netlocal', '1'); localStorage.setItem('hollowmarch_online', '1'); } catch (e) { } });
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(THREE, u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) { const f = path.join(ROOT, u.slice('http://game.test/'.length).split('?')[0] || 'game.html'); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); }
    if (u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.fulfill({ status: 404, body: '' }); });
  const open = async (url, tag) => { const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(tag + ': ' + e.message)); await pg.goto(url); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 180000 }); return pg; };
  const hero = async (pg, name, cls) => { const c = await pg.$('#bNewHero, .lnew, [data-act="new"]'); if (c) await c.click().catch(() => { }); await pg.fill('#hname', name).catch(() => { }); await pg.click(`.card[data-c="${cls}"]`); await pg.click('#bBegin'); await pg.waitForTimeout(500); await pg.evaluate(() => { const p = __G.player; p.tut = -1; p.level = 20; __H.recalc(p); p.life = p.S.maxLife; }); };
  const W = await open('http://game.test/game.html?srv=world', 'W'); await wait(12000);
  const A = await open('http://game.test/game.html', 'A'); await hero(A, 'Ana', 'warden');
  const B = await open('http://game.test/game.html', 'B'); await hero(B, 'Bogdan', 'emberwitch'); await wait(3000);
  await A.evaluate(() => __H.changeZone('wild', 'from_town')); await B.evaluate(() => __H.changeZone('wild', 'from_town')); await wait(2000);
  await W.evaluate(() => __SRV.retarget('wild', '0.0')); await wait(18000);
  const info = await W.evaluate(() => __SRV.info()); check('server keeps wild with 2 guests', info.keeper && info.guests === 2, JSON.stringify(info));
  const pos = await A.evaluate(() => ({ x: __G.player.x, z: __G.player.z }));
  await W.evaluate(p => { for (const m of __G.zone.monsters) if (!m.dead && Math.hypot(m.x - p.x, m.z - p.z) < 30) __kill(m, __G.player); }, pos);
  await B.evaluate(p => { __G.player.x = p.x + 2; __G.player.z = p.z; }, pos); await wait(3000);
  const ma = await A.evaluate(() => __PTY.PTY.mods), mb = await B.evaluate(() => __PTY.PTY.mods); check('comrades on a server map', ma.near === 1 && mb.near === 1 && ma.zoneN === 1, JSON.stringify([ma, mb]));
  // B falls next to A and is revived
  await B.evaluate(() => { __G.player.life = 1; __BAL2.hit({ phys: 99999 }, null); }); await wait(1000);
  let dead = true; for (let i = 0; i < 25 && dead; i++) { await wait(700); dead = await B.evaluate(() => __G.player.dead); }
  check('revived on a server map', !dead, JSON.stringify(await B.evaluate(() => ({ z: __G.zone.id, role: __NET.NET.role, rv: __PTY.PTY.rv }))));
  // A falls with B 10 yards away and rises beside B; A stays a guest of the server keeper
  await B.evaluate(p => { __G.player.x = p.x + 10; __G.player.z = p.z; }, pos); await wait(1500);
  await A.evaluate(() => { __G.player.life = 1; __BAL2.hit({ phys: 99999 }, null); }); await wait(2500);
  await A.evaluate(() => document.querySelector('#bRespawn').click()); await wait(3000);
  const ra = await A.evaluate(() => ({ z: __G.zone.id, dead: __G.player.dead, role: __NET.NET.role, auto: !!__NET.NET.auto, pup: __NET.NET.puppets.size }));
  check('rise beside the friend keeps the shared map', ra.z === 'wild' && !ra.dead && ra.role === 'guest', JSON.stringify(ra));
  // a boss on the server map shows twin sigils to both players
  // Bogdan was just revived at half life and Vharra's first blow can kill a hero of 82 life before the sigils are reached: shield both first
  for (const q of [A, B]) await q.evaluate(() => { __PTY.PTY.inv = __G.time + 120; });
  await W.evaluate(p => { const b = __spawn(__G.zone, 'matriarch', p.x + 6, p.z, 20); b.state = 'chase'; b.aggro = 40; b.life = Math.round(b.maxLife * 0.9); b._sigT = 0.1; window.__boss = b; }, pos);
  let sig = null; for (let i = 0; i < 20 && !sig; i++) { await wait(700); sig = await W.evaluate(() => { const S = __PTY.PTY.sig; return S ? { a: S.a, b: S.b } : null; }); }
  check('server raises sigils', !!sig, JSON.stringify(sig)); await wait(1500);
  check('both players see sigils', await A.evaluate(() => !!__PTY.PTY.sigMesh) && await B.evaluate(() => !!__PTY.PTY.sigMesh));
  if (sig) { await A.evaluate(s => { const p = __G.player; p.x = s.a[0]; p.z = s.a[1]; __PTY.PTY.inv = __G.time + 60; }, sig); await B.evaluate(s => { const p = __G.player; p.x = s.b[0]; p.z = s.b[1]; __PTY.PTY.inv = __G.time + 60; }, sig);
    let v = false; for (let i = 0; i < 15 && !v; i++) { await wait(700); v = await W.evaluate(() => (window.__boss.ptyVuln || 0) > __G.time); } check('players sunder the server boss', v); }
  await W.evaluate(() => __kill(window.__boss, __G.player)); await wait(2500);
  console.log('errors', errs.length, errs.slice(0, 6)); await b.close(); if (fails.length) { console.log(fails.length + ' failed'); process.exit(1); } console.log('all checks passed');
})().catch(e => { console.error(e); process.exit(1); });
