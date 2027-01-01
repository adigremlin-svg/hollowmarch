// v139: heroes, gear in hand, town folk, spearman, pet, leviathan. OUTDIR for pictures; PART=gear|towns|all; VP=844x390
const { chromium } = require('playwright'); const path = require('path'), DIR = __dirname, OUT = process.env.OUTDIR || '/tmp/t167', PART = process.env.PART || 'all';
(async () => { require('fs').mkdirSync(OUT, { recursive: true }); const [W, H] = (process.env.VP || '844x390').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: +(process.env.DPR || 1) }), pg = await ctx.newPage(), errs = []; let bad = 0;
  const ok = (n, v, x = '') => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + n, x); };
  pg.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 300)); }); pg.on('pageerror', e => errs.push('PAGEERROR ' + e.stack));
  await ctx.route('**/*', async r => { const u = r.request().url(); if (u.includes('three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: process.env.IDX || path.join(DIR, 'index.html'), contentType: 'text/html' }); if (/^(data|blob):/.test(u)) return r.continue(); return r.abort(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 }); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '/title.jpg', type: 'jpeg', quality: 90 });
  await pg.tap(`.card[data-c="${process.env.CLS || 'warden'}"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(500);
  if (PART !== 'towns') {
    const r = await pg.evaluate(() => { const B = __BASES, F = __FOLK, K = __KK, o = {}; const hand = Object.keys(B).filter(k => B[k].slot === 'weapon' || B[k].slot === 'shield');
      o.missing = hand.filter(k => !F.gear['b_' + k]); o.n = hand.length; o.gear = Object.keys(F.gear).length; o.wrong = [];
      const p = __G.player, save = p.rig;
      for (const c of ['warden', 'emberwitch', 'bonebinder', 'tidecaller']) { const rig = K.build(c, null); for (const k of hand) { const sh = B[k].slot === 'shield'; F.refresh({ rig, equip: { rh: sh ? null : { base: k }, lh: sh ? { base: k } : null } }); const m = sh ? rig.shieldMesh : rig.weapon; if (!m || m.userData.key !== 'b_' + k) o.wrong.push(c + ' ' + k); for (const s of ['idle', 'run', 'attack', 'cast']) for (let i = 0; i < 3; i++) K.anim(rig, { state: s, atk: 0.3, cast: 0.3, speed: 6, style: rig.bow ? 'bow' : 'swing' }, 0.1); if (m && !isFinite(m.quaternion.x + m.position.y)) o.wrong.push('nan ' + k); } }
      const g = F.itemKey({ base: 'longblade', look: 'falchion' }); o.look = g; o.uniq = F.itemKey({ base: 'ashstaff', rarity: 'unique', uniq: 'kilnheart' });
      o.heights = {}; for (const c of ['warden', 'emberwitch', 'bonebinder', 'tidecaller', 'merc_archer', 'merc_guard', 'leviathan', 'smith', 'peddler']) { const r = K.build(c, null); r.root.updateMatrixWorld(true); const h = r.inner.getObjectByName('mixamorigHead'); o.heights[c] = +h.getWorldPosition(p.mesh.position.clone()).y.toFixed(2); }
      p.merc = { type: 'guard', name: 'Bren', dead: false }; const m = __X.spawnMerc(); let w = 0; m.rig.root.traverse(q => { if (q.isMesh) w++; }); o.merc = [m.rig.key, m.rig.weapon && m.rig.weapon.userData.key, w]; for (let i = 0; i < 10; i++) __H.step(0.05);
      p.petOn = true; let pm = 0; __G.pet.mesh.traverse(q => { if (q.isMesh) pm += (q.geometry.index || q.geometry.attributes.position).count / 3; }); o.pet = pm;
      __V.setForm(p, 'leviathan'); o.form = [p.rig.key, p.rig.mm]; for (let i = 0; i < 6; i++) __H.step(0.05); __V.setForm(p, null); o.back = p.rig.key;
      return o; });
    ok('every weapon and shield base has a model', !r.missing.length, r.n + ' bases, ' + r.gear + ' models ' + r.missing); ok('each class holds the right one', !r.wrong.length, r.wrong.slice(0, 5).join()); ok('transmog and unique looks', r.look === 'b_falchion' && r.uniq === 'u_kilnheart', r.look + ' ' + r.uniq);
    ok('head heights', Object.values(r.heights).every(h => h > 0.9 && h < 2.4), JSON.stringify(r.heights)); ok('hired spearman', r.merc[0] === 'merc_guard' && r.merc[1] && r.merc[2] > 3, r.merc.join()); ok('Cinderkit', r.pet > 200, r.pet); ok('leviathan form and back', r.form[0] === 'leviathan' && r.form[1] && r.back === (process.env.CLS || 'warden'), r.form + ' ' + r.back);
    const l = await pg.evaluate(() => { const p = __G.player, out = []; for (const [b, x] of [['longblade', {}], ['aegis', {}], ['stormbow', {}], ['ashstaff', { rarity: 'unique', uniq: 'kilnheart' }]]) { const it = Object.assign(__X.newItem(b), x); const g = __FOLK.loot(it); let n = 0; g.traverse(o => { if (o.isMesh && /^[bus]_/.test(o.name)) n++; }); out.push(n); } return out; }); ok('loot on the ground uses the models', l.every(n => n === 1), l.join());
  }
  if (PART !== 'gear') {
    await pg.addStyleTag({ content: '#app>*:not(canvas):not(:has(canvas)),#hud,#touch,.toast{opacity:0!important}' });
    for (const id of (process.env.Z || 'town,saltreach,stillhold,emberfall,lastlight').split(',')) {
      const r = await pg.evaluate(async id => { __H.changeZone(id, 'start'); await __TH.ready; const z = __G.zone, p = __G.player; p.life = 1e6; __camDist(13); for (let i = 0; i < 4; i++) { p.life = 1e6; __H.step(0.1); }
        const f = z.npcs.filter(n => __FOLK.DYE[n.k]), und = f.filter(n => !n.rig.dressed).map(n => n.name), seen = new Set(), row = f.filter(n => !seen.has(n.k) && seen.add(n.k)); row.forEach((n, i) => { const a = i - (row.length - 1) / 2; n.x = p.x + a * 1.5 + 1.1; n.z = p.z - a * 1.5 + 1.1; n.rig.root.position.set(n.x, 0, n.z); n.baseRot = n.rig.root.rotation.y = Math.PI / 4; });
        for (let i = 0; i < 8; i++) __H.step(0.05); return { n: f.length, und, skins: new Set(f.map(n => n.rig.dressed)).size }; }, id);
      await pg.waitForTimeout(700); await pg.screenshot({ path: `${OUT}/${id}.jpg`, type: 'jpeg', quality: 92 }); const t = await pg.evaluate(() => { const I = __R().info.render; return [I.triangles, I.calls]; });
      ok(id + ' folk dressed', r.n >= 5 && !r.und.length, r.n + ' people ' + r.und + ' tris/calls ' + t.join('/'));
    }
  }
  ok('no errors', !errs.length, errs.slice(0, 4).join(' | ')); await b.close(); process.exit(bad ? 1 : 0); })();
