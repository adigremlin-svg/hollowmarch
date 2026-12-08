// v114: lineup of the Meshy hero/boss models with weapons, in a few animation states
const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const W = +(process.env.W || 1280), H = +(process.env.H || 720); const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.type() + ': ' + m.text()); if (process.env.LOG) console.log(m.text()); });
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  await pg.waitForTimeout(1500);
  await pg.screenshot({ path: process.env.OUT0 || '/tmp/mm_title.png' });
  const info = await pg.evaluate(async (args) => {
    const M = window.__MM, T = M.T, K = window.__KK; const keys = args.keys.split(',');
    const cv = document.createElement('canvas'); cv.width = args.W; cv.height = args.H; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.appendChild(cv);
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true }); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
    const sc = new T.Scene(); sc.background = new T.Color('#2a2622'); sc.add(new T.HemisphereLight(0xfff0e0, 0x302820, 1.3)); const d = new T.DirectionalLight(0xffffff, 2.2); d.position.set(3, 6, 8); sc.add(d);
    const cam = new T.PerspectiveCamera(30, args.W / args.H, 0.1, 200);
    const states = args.states.split(','); let x = 0; const rigs = []; const out = {};
    keys.forEach((k, i) => states.forEach((stn, j) => {
      const C = K.MAP[k]; const rig = K.build(k, null); const w = args.weap[k]; if (w) K.setWeapon(rig, w[0], null, w[1]);
      rig.root.position.set(x, 0, 0); rig.root.rotation.y = +(args.rot || 0); x += Math.max(1.4, C.h * 0.7); sc.add(rig.root);
      const st = { state: stn, atk: 0.45, cast: 0.5, speed: 3, style: 'slash' }; if (stn === 'dead') st.dead = true;
      for (let f = 0; f < 20; f++) K.anim(rig, st, stn === 'dead' ? 0.1 : 0.03);
      rigs.push(rig); out[k + ':' + stn] = rig.cur + ' h=' + C.h + ' slot=' + !!rig.handR;
    }));
    const mid = (x - 1.4) / 2; const maxH = Math.max(...keys.map(k => K.MAP[k].h));
    cam.position.set(mid, maxH * 0.7, x * 1.05 + 2); cam.lookAt(mid, maxH * 0.45, 0); r.render(sc, cam);
    return out;
  }, { W, H, keys: process.env.KEYS || 'warden,emberwitch,bonebinder,tidecaller', states: process.env.STATES || 'idle,attack,cast', rot: process.env.ROT || 0, weap: { warden: ['sword', 'heater'], emberwitch: ['staff'], bonebinder: ['wand'], tidecaller: ['axe'] } });
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: process.env.OUT || '/tmp/mm_line.png' });
  console.log(JSON.stringify(info, null, 0)); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
