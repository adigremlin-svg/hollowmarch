// builds ../j42_itemart_data.js: glyph bodies plus a best-fit transform (rotation + scale) for each glyph in each item box
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const M = require('./map.js'), GI = require('../../assets/game-icons-1.2.4/package/icons.json').icons, D = require('../ia_dump.json');
const dims = {}; D.bases.forEach(([k, , , w, h]) => dims[k] = [w * 20, h * 20]);
const setBase = {}; D.sets.forEach(([s, i, , b]) => setBase[s + ':' + i] = b); const uBase = {}; D.uniq.forEach(([u, , b]) => uBase[u] = b);
const need = new Set(); const add = (g, b) => need.add(g + '|' + dims[b].join('|'));
for (const k in M.BASE) add(M.BASE[k][0], k); for (const k in M.SETP) add(M.SETP[k][0], setBase[k]); for (const k in M.UNIQ) add(M.UNIQ[k][0], uBase[k]);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.setContent('<svg id="s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><g id="g"></g></svg>');
  const pts = {};
  for (const g of new Set([...need].map(x => x.split('|')[0]))) pts[g] = await pg.evaluate(body => { const G = document.getElementById('g'); G.innerHTML = body; const out = [];
    for (const p of G.querySelectorAll('path')) { const L = p.getTotalLength(), n = Math.max(200, Math.min(1500, Math.round(L / 3))); for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); out.push([q.x, q.y]); } } return out; }, GI[g].body);
  await b.close();
  const FIT = {};
  for (const key of need) { const [g, W, H] = key.split('|'), w = +W, h = +H, pad = 2; let best = null;
    for (let r = -90; r <= 90; r += 5) { const a = r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [x, y] of pts[g]) { const X = (x - 256) * c - (y - 256) * s, Y = (x - 256) * s + (y - 256) * c; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
      const sc = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0)), score = sc * (1 - Math.abs(r) / 2000);
      if (!best || score > best.score) best = { score, sc, r, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; }
    const { sc, r, cx, cy } = best; FIT[key] = `translate(${(w / 2 - cx * sc).toFixed(2)} ${(h / 2 - cy * sc).toFixed(2)}) scale(${sc.toFixed(5)}) rotate(${r}) translate(-256 -256)`; }
  const glyphs = {}; for (const k of new Set([...need].map(x => x.split('|')[0]))) glyphs[k] = GI[k].body.replace(/ ?fill="currentColor"/g, '');
  fs.writeFileSync(path.join(__dirname, '..', 'j42_itemart_data.js'), '// Item icons from game-icons.net (CC BY 3.0, Lorc, Delapouite and contributors), via @iconify-json/game-icons\n'
    + `const IA_MAP = ${JSON.stringify({ MAT: M.MAT, BASE: M.BASE, SETP: M.SETP, UNIQ: M.UNIQ })};\nconst IA_GLYPH = ${JSON.stringify(glyphs)};\nconst IA_FIT = ${JSON.stringify(FIT)};\n`);
  console.log('glyphs', Object.keys(glyphs).length, 'fits', Object.keys(FIT).length);
})();
