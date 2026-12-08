// v119: Edrin close-up line-up (idle, drawing, release, hit, dead) rendered in a lit studio scene
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const DIR = __dirname;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 420 } }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await ctx.route('**/*', async r => { const u = r.request().url(); if (u.includes('three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' }); if (u.includes('fonts.g')) return r.fulfill({ body: '' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  const url = await pg.evaluate((P) => { Object.assign(__MM, P); const T = __MM.T, R = __R(), K = __KK; const sc = new T.Scene(); sc.background = new T.Color(0x2a241e);
    sc.add(new T.HemisphereLight(0xfff0dd, 0x403020, 1.6)); const d = new T.DirectionalLight(0xffffff, 2.2); d.position.set(3, 6, 5); sc.add(d);
    const poses = [['Idle', 0.3], ['1H_Ranged_Shoot', 0.3], ['1H_Ranged_Shoot', 0.45], ['Walking_A', 0.4], ['Hit_A', 0.3], ['Death_A', 2.0]];
    poses.forEach(([n, t], i) => { const r = K.build('merc_archer', null); r.root.position.set((i - 2.5) * 1.15, 0, 0); r.root.rotation.y = i === 1 || i === 2 ? -0.9 : 0.35; r.mixer.stopAllAction(); const clip = __MM.clip(r.C.src, n); const a = r.mixer.clipAction(clip); a.play(); a.timeScale = 0; a.time = n === '1H_Ranged_Shoot' ? t * clip.duration : t; r.mixer.update(0); sc.add(r.root); });
    const cam = new T.PerspectiveCamera(30, 1000 / 420, 0.1, 100); cam.position.set(0, 1.6, 9.5); cam.lookAt(0, 0.95, 0);
    const old = R.getSize(new T.Vector2()); R.setSize(1000, 420, false); R.render(sc, cam); const u = R.domElement.toDataURL('image/png'); R.setSize(old.x, old.y, false); return u; }, JSON.parse(process.env.P || '{}'));
  fs.writeFileSync(process.env.OUT || '/tmp/edrin_lineup.png', Buffer.from(url.split(',')[1], 'base64')); console.log('ERR', errs.join('\n')); await b.close(); })();
