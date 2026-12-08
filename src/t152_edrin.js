// v119: Edrin (merc_archer) as a Meshy model: hired archer next to the hero, idle, shooting, hit, dying; phone viewport
const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const W = +(process.env.W || 844), H = +(process.env.H || 390); const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: +(process.env.DSF || 1) });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.type() + ': ' + m.text()); });
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.evaluate(() => localStorage.clear());
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.tap('.card[data-c="warden"]'); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { for (let i = 0; i < 8; i++) document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true })); });
  const R = await pg.evaluate(async () => {
    const p = __G.player; p.tut = -1; p.level = 20; __H.recalc(p);
    __H.changeZone('wild', 'start'); const z = __G.zone; z.monsters.forEach(m => { if (Math.hypot(m.x - p.x, m.z - p.z) < 30) { m.dead = true; m.mesh && m.mesh.parent && m.mesh.parent.remove(m.mesh); } }); z.monsters = z.monsters.filter(m => !m.dead);
    p.merc = { type: 'archer', name: 'Edrin', dead: false }; const m = __X.spawnMerc(); m.x = p.x + 1.6; m.z = p.z + 0.6; m.rig.root.rotation.y = 0.6;
    __H.step(1.5); document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove());
    return { mm: !!m.rig.mm, src: m.rig.C && m.rig.C.src, bow: !!m.rig.bowMesh, clips: Object.keys(__MM.tpl.mm_edrin ? __MM.tpl.mm_edrin.clips : {}) };
  });
  await pg.screenshot({ path: '/tmp/edrin_idle.png' });
  const R2 = await pg.evaluate(async () => {
    const p = __G.player, z = __G.zone; const foes = []; for (let i = 0; i < 4; i++) foes.push(__spawn(z, 'gravebound', p.x + 7 + i, p.z - 3 + i * 1.5, 1, {}));
    let seen = new Set(); const m = __G.summons.find(s => s.merc);
    for (let t = 0; t < 40; t++) { p.life = p.maxLife; __H.step(0.05); if (m.rig.cur) seen.add(m.rig.cur); if (m.rig.cur === '1H_Ranged_Shoot' && m.anim.atk > 0.55 && m.anim.atk < 0.75) break; }
    document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); return { seen: [...seen], atk: m.anim.atk, life: m.life };
  });
  await pg.screenshot({ path: '/tmp/edrin_shoot.png' });
  const R3 = await pg.evaluate(async () => { const m = __G.summons.find(s => s.merc); let seen = new Set(); m.life = 1; for (let t = 0; t < 60; t++) { __H.step(0.05); if (m.rig.cur) seen.add(m.rig.cur); if (m.dead && t > 10) break; } __H.step(1); document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); return { dead: !!m.dead, seen: [...seen] }; });
  await pg.screenshot({ path: '/tmp/edrin_dead.png' });
  // Edrin waiting by the Cinderwatch gate
  const R4 = await pg.evaluate(async () => { const p = __G.player; p.merc = null; __G.summons.filter(s => s.merc).forEach(s => { s.dead = true; s.mesh.parent && s.mesh.parent.remove(s.mesh); }); __G.summons = __G.summons.filter(s => !s.merc); __H.changeZone('town', 'start'); const n = __G.zone.npcs.find(n => n.k === 'merc_archer'); if (n) { p.x = n.x + 2.2; p.z = n.z + 1.2; } __H.step(1); document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); return n ? { npc: !!n.rig.mm } : null; });
  await pg.waitForTimeout(400); await pg.screenshot({ path: '/tmp/edrin_town.png' });
  console.log(JSON.stringify({ R, R2, R3, R4 })); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
