// v120: Meshy chest and shrine altar: studio line-up (chest from 4 sides, open lid, stash, shrine) and an in-game phone shot
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const DIR = __dirname;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.type() + ': ' + m.text()); }); pg.on('pageerror', e => errs.push(e.message));
  await ctx.route('**/*', async r => { const u = r.request().url(); if (u.includes('three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' }); if (u.includes('fonts.g')) return r.fulfill({ body: '' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  const url = await pg.evaluate((P) => { Object.assign(__MPROP, P); const T = __MPROP.T || window.THREE_ || __MM.T, R = __R(); const sc = new T.Scene(); sc.background = new T.Color(0x2a241e);
    sc.add(new T.HemisphereLight(0xfff0dd, 0x403020, 2.6)); const d = new T.DirectionalLight(0xffffff, 2.2); d.position.set(3, 6, 5); sc.add(d);
    const items = [['chest', 0], ['chest', Math.PI / 2], ['chest', Math.PI], ['chest', -Math.PI / 2], ['open', 0.5], ['altar', 0]];
    items.forEach(([k, r], i) => { const g = k === 'altar' ? __MPROP.build('altar', 1.45, false) : __MPROP.build('chest', 1.0, true); g.position.set((i - 2.5) * 1.6, 0, 0); g.rotation.y = r; if (k === 'open') g.userData.lid.rotation.x = -1.7; sc.add(g); });
    const cam = new T.PerspectiveCamera(30, 1000 / 360, 0.1, 100); cam.position.set(0, 2.6, 7.2); cam.lookAt(0, 0.5, 0);
    const old = R.getSize(new T.Vector2()); R.setSize(1000, 360, false); R.render(sc, cam); const u = R.domElement.toDataURL('image/png'); R.setSize(old.x, old.y, false); return u; }, JSON.parse(process.env.P || '{}'));
  fs.writeFileSync('/tmp/props_lineup.png', Buffer.from(url.split(',')[1], 'base64'));
  await pg.evaluate(() => localStorage.clear()); await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 120000 });
  await pg.tap('.card[data-c="warden"]'); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { for (let i = 0; i < 8; i++) document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true })); });
  const R = await pg.evaluate(() => { const p = __G.player; p.tut = -1; __H.changeZone('wild', 'start'); const z = __G.zone; z.monsters.forEach(m => { if (Math.hypot(m.x - p.x, m.z - p.z) < 25) __kill(m, p); });
    const objs = z.objects.filter(o => o.k === 'chest' || o.k === 'shrine'); const out = { chests: z.objects.filter(o => o.k === 'chest').map(o => o.mesh.userData.mprop || '-'), shrines: z.objects.filter(o => o.k === 'shrine').map(o => o.mesh.userData.mprop || '-') };
    const ch = z.objects.find(o => o.k === 'chest'), sh = z.objects.find(o => o.k === 'shrine');
    if (ch) { ch.mesh.position.set(p.x + 1.8, 0, p.z + 1.4); ch.x = p.x + 1.8; ch.z = p.z + 1.4; ch.mesh.rotation.y = -0.4; const c2 = z.objects.filter(o => o.k === 'chest')[1]; if (c2) { c2.mesh.position.set(p.x + 3.4, 0, p.z - 0.4); c2.x = p.x + 3.4; c2.z = p.z - 0.4; c2.mesh.rotation.y = -0.8; } __H.useObject(ch); }
    if (sh) { sh.mesh.position.set(p.x - 2.4, 0, p.z - 1.2); sh.x = p.x - 2.4; sh.z = p.z - 1.2; }
    __H.step(1.2); document.querySelectorAll('.toast,#toasts>*').forEach(e => e.remove()); out.lid = ch ? ch.mesh.userData.lid.rotation.x.toFixed(2) : null; return out; });
  await pg.waitForTimeout(300); await pg.screenshot({ path: '/tmp/props_game.png' });
  console.log(JSON.stringify(R)); console.log('ERRORS', errs.filter(e => !/TUNNEL|favicon/.test(e)).slice(0, 8).join('\n')); await b.close(); })();
