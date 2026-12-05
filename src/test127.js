const { chromium } = require('playwright');
const path = require('path'); const DIR = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const W = +(process.env.W || 844), H = +(process.env.H || 390); const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) errs.push(m.type() + ': ' + m.text()); });
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await ctx.route('**/*', async r => { const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.160.0/')) return r.fulfill({ path: path.join(DIR, 'package', u.split('three@0.160.0/')[1]), contentType: 'application/javascript' });
    if (u.startsWith('http://game.test/')) return r.fulfill({ path: path.join(DIR, 'index.html'), contentType: 'text/html' });
    if (u.includes('fonts.g')) return r.fulfill({ body: '', contentType: 'text/css' }); return r.continue(); });
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
  await pg.evaluate(() => localStorage.clear());
  await pg.goto('http://game.test/index.html'); await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
  await pg.tap(`.card[data-c="emberwitch"]`); await pg.tap('#bBegin'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { const p = __G.player; p.tut = -1; p.level = 20; __H.recalc(p); });
  const R = {};
  for (const k of ['char', 'skill', 'quest', 'help']) { R[k] = await pg.evaluate(async k => { const U = __H.UI; U.toggle(k); await new Promise(r => setTimeout(r, 300)); const el = U.panelEl(k); const r = el.getBoundingClientRect(); return el.dataset.k + ' h=' + Math.round(r.height) + ' scroll=' + el.scrollHeight + '/' + el.clientHeight; }, k); if (k === 'quest' || k === 'skill') await pg.screenshot({ path: `/mnt/project-files/hollowmarch/shots/v91_${k}.png` }); await pg.evaluate(k => __H.UI.toggle(k), k); }
  // chat
  await pg.evaluate(() => { const O = __ONL.ONL; O.on = true; O.myId = 'me'; O.roster = [['me', 'A', 'emberwitch', 20, 'town', 0], ['b', 'Bob', 'warden', 12, 'town', 0]]; __ONL.worldOpen(); });
  await pg.waitForTimeout(300); await pg.tap('#wMsg'); await pg.keyboard.type('salut');
  R.chat = await pg.evaluate(async () => { for (let i = 0; i < 5; i++) { __READ.wr(); await new Promise(r => setTimeout(r, 100)); } const i = document.getElementById('wMsg'); return { focused: document.activeElement === i, val: i.value }; });
  await pg.evaluate(() => { const m = __H.UI; }); 
  console.log(JSON.stringify(R, null, 1)); console.log('ERRORS', errs.filter(e => !/ERR_TUNNEL|music/.test(e)).slice(0, 5).join('\n')); await b.close();
})();
