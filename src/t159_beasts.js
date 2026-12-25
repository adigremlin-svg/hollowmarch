// v131: the dark fantasy monster models. LINE: every kind in a studio line-up (idle, walk, attack, dead); then a real fight on a phone
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const DIR = __dirname, OUT = process.env.OUT || '/tmp/beasts';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: +(process.env.DSF || 1) }); const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.type() + ': ' + m.text()); }); pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message + e.stack));
  await ctx.route('**/*', async r => { const u = r.request().url(); if (u.includes('three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' }); if (u.includes('fonts.g')) return r.fulfill({ body: '' }); return r.abort(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  const res = await pg.evaluate(async () => {
    const B = __BEAST, T = __MM.T, R = __R(); const out = { missing: [], notBst: [] }; const M = __DATA.MONSTERS;
    for (const k in M) { const key = M[k].model; if (!B.has(key) && !B.REUSE[key] && !(__KK.MAP[key] && __KK.MAP[key].mm)) out.missing.push(k); }
    const keys = Object.keys(B.MAP), C = 170, cols = 11, rows = Math.ceil(keys.length / cols) * 4, cv = document.createElement('canvas'); cv.width = cols * C; cv.height = rows * C; const cx = cv.getContext('2d'); const old = R.getSize(new T.Vector2()), pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(C, C, false);
    const sc = new T.Scene(); sc.background = new T.Color(0x2a2622); sc.add(new T.HemisphereLight(0xc8d0e8, 0x40302a, 1.5)); const d = new T.DirectionalLight(0xffe0b8, 2.6); d.position.set(3, 6, 5); sc.add(d); const cam = new T.PerspectiveCamera(30, 1, 0.1, 100);
    keys.forEach((k, i) => ['idle', 'walk', 'attack', 'dead'].forEach((s, j) => { const r = B.build(k); sc.add(r.root); r.root.rotation.y = 0.5; const st = { state: s === 'dead' ? 'idle' : s, atk: 0.55, cast: 0.5, speed: 3, style: 'slash', dead: s === 'dead', hurt: 0 }; for (let f = 0; f < 24; f++) B.anim(r, st, 0.05);
      const h = B.MAP[k].h; cam.position.set(0, h * 1.5, h * 3.6); cam.lookAt(0, h * 0.45, 0); R.render(sc, cam); const X = i % cols * C, Y = (Math.floor(i / cols) * 4 + j) * C; cx.drawImage(R.domElement, X, Y, C, C); cx.fillStyle = '#fff'; cx.font = '11px sans-serif'; if (!j) cx.fillText(k, X + 3, Y + 11); sc.remove(r.root); }));
    R.setPixelRatio(pr); R.setSize(old.x, old.y, false); out.url = cv.toDataURL('image/jpeg', 0.9); return out; });
  fs.writeFileSync(OUT + '_line.jpg', Buffer.from(res.url.split(',')[1], 'base64')); delete res.url;
  await pg.evaluate(() => localStorage.clear()); await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.tap('.card[data-c="warden"]'); await pg.tap('#bBegin'); await pg.waitForTimeout(600);
  const SETS = [['wild', ['ashling', 'ashling', 'hexer', 'spinehog', 'mirelurch', 'bloat', 'gravebound', 'cryptwarden']], ['barrens', ['scuttler', 'saltwight', 'saltarcher', 'glassling', 'brinelurker', 'orcraider', 'orcraider']], ['weald', ['werewolf', 'briarstag', 'rootcaller', 'hollowmonk', 'lichenseer', 'stonehusk', 'basilisk']], ['steppe', ['ashwalker', 'pyrehound', 'magmaborn', 'cinderwitch', 'cindergolem', 'slagcrawler', 'ashwraith']]];
  for (const [zone, K] of SETS) {
    const r = await pg.evaluate(async ([zone, K]) => { for (let i = 0; i < 8; i++) document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true })); document.querySelectorAll('#hint,#banner,#zoneName').forEach(e => e.style.visibility = 'hidden'); __G.paused = true; const p = __G.player; p.tut = -1; p.level = 30; __H.recalc(p); __H.changeZone(zone, Object.keys(__DATA.ZONES[zone].entries || { start: 1 })[0]); const z = __G.zone; for (const m of z.monsters.slice()) if (Math.hypot(m.x - p.x, m.z - p.z) < 30) { m.mesh.visible = false; m.dead = true; m.x += 500; }
      const L = K.map((k, i) => { const a = i / K.length * 6.28; return __spawn(z, k, p.x + Math.cos(a) * 3.4, p.z + Math.sin(a) * 2.6, 3, {}); }); const seen = {};
      for (let t = 0; t < 12; t++) { p.life = p.maxLife; __H.step(0.15); L.forEach(m => { (seen[m.kind] = seen[m.kind] || new Set()).add(m.rig.cur); }); }
      __kill(L[0], p); for (let t = 0; t < 5; t++) { p.life = p.maxLife; __H.step(0.15); } document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove());
      return { zone, kinds: L.map(m => m.kind + ':' + m.rig.kind + ':' + [...seen[m.kind]].join('/')), dead: L[0].rig.cur }; }, [zone, K]);
    console.log(JSON.stringify(r)); await pg.screenshot({ path: `${OUT}_${zone}.png` });
  }
  console.log(JSON.stringify(res)); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon|ERR_FAILED/.test(e)).slice(0, 8).join('\n')); await b.close();
})();
