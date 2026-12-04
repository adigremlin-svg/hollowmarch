const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const W = +(process.env.W || 844), H = +(process.env.H || 390); const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.text().startsWith('dbg')) console.log(m.text()); if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.type() + ': ' + m.text()); });
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
  await pg.evaluate(() => localStorage.clear());
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
  const SK = { warden: 'attack', emberwitch: 'cinder', bonebinder: 'marrowlance', tidecaller: 'attack' };
  const CLS = process.env.C || 'emberwitch', LVL = +(process.env.LV || 20), ZN = process.env.Z || 'barrens', DUR = +(process.env.DUR || 600);
  await pg.evaluate((cls) => { document.querySelector('.card[data-c="' + cls + '"]').click(); document.querySelector('#bBegin').click(); }, CLS); await pg.waitForTimeout(1200);
  const r = await pg.evaluate(async ([L, zn, DUR]) => {
    const G = __G, H = __H, p = G.player; p.tut = -1; p.level = L; const pts = 5 * (L - 1); p.attr.vit += Math.round(pts * 0.4); p.attr.ene = (p.attr.ene || 0) + Math.round(pts * 0.6);
    const sks = Object.keys(__SK).filter(k => __SK[k].cls === p.cls && __SK[k].type === 'active'); for (const k of sks) p.skills[k] = Math.max(1, Math.round(L / 3));
    const want = { weapon: ['rh'], shield: ['lh'], head: ['head'], torso: ['torso'], gloves: ['gloves'], boots: ['boots'], belt: ['belt'], amulet: ['amulet'], ring: ['ringL', 'ringR'] };
    const BASES = __DATA.BASES; for (let i = 0; i < 6000; i++) { const it = H.genGear(L, 150, 'rare'); if (!it) continue; const sl = BASES[it.base].slot, ws = want[sl]; if (!ws) continue; for (const w of ws) if (!p.equip[w]) { p.equip[w] = it; break; } if (Object.keys(p.equip).length >= 10) break; }
    window.__nan = []; const A = __A, op = A.play; A.play = function (n, v, x, z) { if ((v !== undefined && !isFinite(v)) || (x !== undefined && !isFinite(x)) || (z !== undefined && !isFinite(z))) { if (__nan.length < 4) __nan.push(n + ' v=' + v + ' x=' + x + ' ' + new Error().stack.split('\n').slice(1, 7).join(' | ')); } return op.apply(this, arguments); };
    H.recalc(p); p.life = p.S.maxLife; H.changeZone(zn, 'from_town'); await new Promise(r => setTimeout(r, 400)); H.step(0.1);
    window.__trap = []; const trap = m => { for (const k of ['x', 'z']) { let v = m[k]; Object.defineProperty(m, k, { get: () => v, set: nv => { if (!isFinite(nv) && isFinite(v) && __trap.length < 3) __trap.push(m.kind + '.' + k + ' ' + new Error().stack.split('\n').slice(2, 8).join(' | ')); v = nv; }, configurable: true }); } }; G.zone.monsters.forEach(trap);
    const out = []; let t = 0, win = { taken: 0, near: 0, hits: 0, errs: 0 }, lastL = p.life, errsAll = []; let deaths = 0;
    while (t < DUR) {
      p.mana = p.S.maxMana; const alive = G.zone.monsters.filter(m => !m.dead && !m.ally);
      if (!alive.length) break;
      alive.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); const tgt = alive[0]; const d = Math.hypot(tgt.x - p.x, tgt.z - p.z);
      if (d > 9) { const k = (d - 5) / d; p.x += (tgt.x - p.x) * k; p.z += (tgt.z - p.z) * k; }
      if (p.busy <= 0 && Math.random() < 0.5) { const sk = sks[Math.floor(Math.random() * sks.length)]; try { H.startCast(p, sk, tgt.x, tgt.z, tgt); } catch (e) { errsAll.push('cast ' + sk + ': ' + e.message); } }
      try { H.step(0.25); } catch (e) { win.errs++; if (errsAll.length < 8) errsAll.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')); }
      t += 0.25; if (p.life < lastL) win.taken += lastL - p.life; lastL = p.life;
      win.near += G.zone.monsters.filter(m => !m.dead && !m.ally && m.state !== 'idle' && Math.hypot(m.x - p.x, m.z - p.z) < 6).length;
      if (p.dead) { deaths++; p.dead = false; p.life = p.S.maxLife; lastL = p.life; if (p.anim) p.anim.dead = false; }
      if (t % 20 === 0) { out.push(`${t}s taken=${Math.round(win.taken / p.S.maxLife * 100)}% nearAvg=${(win.near / 80).toFixed(1)} errs=${win.errs} roll=${!!p.roll} veil=${!!(p.veilward && p.veilward.until > G.time)} ward=${!!p.ward} alive=${alive.length}`); win = { taken: 0, near: 0, hits: 0, errs: 0 }; }
    }
    return { safe: window.__SAFE && { errs: __SAFE.errs, fixed: __SAFE.fixed }, maxLife: p.S.maxLife, deaths, out: out.slice(0, 12), errsAll: errsAll.slice(0, 2), nan: __nan.slice(0,1), trap: __trap, nanMon: G.zone.monsters.filter(m => !isFinite(m.x) || !isFinite(m.z) || !isFinite(m.life)).map(m => m.kind + ' ' + m.x + ' ' + m.life + ' ' + m.dead + ' ' + m.tag) };
  }, [LVL, ZN, DUR]);
  console.log(JSON.stringify(r, null, 1)); console.log('ERRORS', errs.filter(e => !/ERR_TUNNEL|music/.test(e)).length, errs.filter(e => !/ERR_TUNNEL|music/.test(e)).slice(0, 6).join('\n'));
  await b.close();
})();
