const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [W, H] of [[844, 390], [915, 412], [780, 360], [932, 430], [740, 360], [390, 844], [412, 915], [1024, 600]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); const pg = await ctx.newPage();
    await ctx.route('**/*', async r => { const u = r.request().url();
      if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
      if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
      if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
    await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
    await pg.tap('.card[data-c="warden"]'); await pg.tap('#bBegin'); await pg.waitForTimeout(700);
    const r = await pg.evaluate(() => { const R = s => { const e = document.querySelector(s); return e && e.offsetWidth ? e.getBoundingClientRect() : null; }; const j = R('#tjoy'), d = R('#troll'), g = R('#lifeG'), h = R('#hbtns'), bl = R('#belt');
      const ov = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; const f = a => a && [a.left, a.top, a.width].map(Math.round);
      return { joy: f(j), dash: f(d), globe: f(g), joyGlobe: ov(j, g), dashGlobe: ov(d, g), offscreen: [j, d].some(a => a && (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight)) }; });
    console.log(W + 'x' + H, JSON.stringify(r));
    if (W === 844 || W === 780) await pg.screenshot({ path: DIR + `/joy_${W}.png` });
    await ctx.close();
  }
  await b.close();
})();
