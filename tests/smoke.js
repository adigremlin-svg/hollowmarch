// Smoke test for the built game: boots index.html in headless Chromium and exercises the main systems.
// Fails (exit code 1) on any page error or failed check. Three.js is served from node_modules instead of the CDN.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ROOT = path.join(__dirname, '..'), THREE = process.env.THREE_DIR || path.join(__dirname, 'node_modules', 'three');
const fails = []; const check = (name, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(THREE, u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) { const f = path.join(ROOT, u.slice('http://game.test/'.length).split('?')[0] || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); }
    if (/gstatic|googleapis|firebase/.test(u)) return r.fulfill({ status: 404, body: '' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  const createBtn = await pg.$('#bNewHero, .lnew, [data-act="new"]'); if (createBtn) await createBtn.click().catch(() => { });
  await pg.click('.card[data-c="warden"]'); await pg.click('#bBegin'); await pg.waitForTimeout(800);
  const R = await pg.evaluate(() => { const G = __G, H = __H, p = G.player, out = {}; p.tut = -1; G.paused = true;
    const zones = ['town', 'wild', 'oss1', 'oss2', 'chapel', 'saltreach', 'barrens', 'glass1', 'glass2', 'stillhold', 'weald', 'cloister1', 'cloister2'];
    out.zones = zones.filter(id => { try { H.changeZone(id, 'from_up'); G.paused = true; H.step(0.3); return G.zone.id === id && (G.zone.monsters.length > 0 || __EG.ZONES[id].safe); } catch (e) { return false; } }).length + '/' + zones.length;
    H.changeZone('wild', 'from_town'); G.paused = true; H.step(0.2); let killed = 0; for (const m of G.zone.monsters.slice(0, 20)) { __kill(m, p); killed++; } H.step(1); out.kills = killed; out.loot = G.zone.loot.length;
    let gear = 0; for (let i = 0; i < 200; i++) if (H.genGear(1 + (i % 40), 200)) gear++; out.gear = gear;
    out.mini = G.zone.monsters.some(m => m.mini);
    p.level = 30; p.maxDiff = 2; p.difficulty = 2; p.torment = 3; p.riftKeys = 9; p.quests.matriarch = 2; H.recalc(p); H.changeZone('town', 'portal'); G.paused = true;
    __EG.startUber('regent'); G.paused = true; H.step(0.5); const u = G.zone.monsters.find(m => m.uber); out.uber = !!u; if (u) { __kill(u, p); H.step(3); }
    H.changeZone('town', 'portal'); G.paused = true; __EG.doRespec(); out.respec = Object.keys(p.skills).length === 0;
    H.saveGame(); out.saved = true; return out; });
  for (const k of ['zones', 'kills', 'loot', 'gear', 'mini', 'uber', 'respec', 'saved']) check(k, k === 'zones' ? R.zones.split('/')[0] === R.zones.split('/')[1] : !!R[k], JSON.stringify(R[k]));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); if (fails.length) { console.log('\n' + fails.length + ' check(s) failed'); process.exit(1); } console.log('\nall checks passed');
})().catch(e => { console.error(e); process.exit(1); });
