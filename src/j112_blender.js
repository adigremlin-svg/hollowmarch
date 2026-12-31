// ===================== v137: the visual upgrade modelled in Blender =====================
// 1. Lettering: Grenze Gotisch for titles and Grenze for text, embedded, with every Romanian letter.
// 2. Item pictures: every weapon, armour, potion, rune, gem, key and legendary has its own render, one style, one light.
// 3. Places: chapels, broken towers, crypts, colossi, low walls and fences in the wilds; one style of crates, barrels and
//    wells in the towns; rendered grass, ferns, reeds, lilies, brambles and mushrooms instead of the jagged ones.
// 4. The hero: camera a little closer, a lit outline, a clear shadow and a faint ring under the feet.
// 5. Fights: rendered fire, smoke, ice and blood that play frame by frame.
// 6. Phone: no button twice, a smaller altar. 7. A new start screen: the cathedral, the chosen hero in front.
// Sources: assets_embed/gothic/blender (icons.py, props2.py, foliage.py, fx.py, title.py, ui_hud2.py, pack_all.py).
const BL = { u: k => `url("${GOTHIC_DATA[k]}")` };
// ---------- 1. lettering ----------
{ const L = 'U+0020-00FF,U+2010-2026,U+2212', X = 'U+0100-02FF', F = (f, w, k) => [['0', L], ['1', X]].map(([n, r]) => `@font-face{font-family:"${f}";font-weight:${w};font-display:swap;src:url(${GOTHIC_DATA[k + n]}) format("woff2");unicode-range:${r}}`).join('');
  const st = document.createElement('style'); st.id = 'blcss'; st.textContent = F('Grenze', '400 500', 'fa') + F('Grenze', '600 900', 'fb') + F('Grenze Gotisch', '400 900', 'fg') + `
.panel h2,#menu .mhead,.party-modal h2,#lobby h2,.dlg .who,#death h2,#cdetail h3,.card h3,#pDaily h2,.win h2,#story .sh{font-family:"Grenze Gotisch",Grenze,serif!important;font-weight:600!important;letter-spacing:.02em!important;text-transform:none!important}
#zonename{font-family:"Grenze Gotisch",Grenze,serif!important;font-weight:600;letter-spacing:.03em;text-transform:none}#zonename small{font-family:Grenze,serif;font-weight:500}
.panel h2,.party-modal h2{font-size:23px}
body:not(.ingame) #diffBadge,body.wide.lobby #title .sub{display:none!important}
/* ---- phone: the small altar, nothing twice ---- */
body.touch #hud{width:626px;height:117px}
body.touch #hudart{left:-20px;width:666px;height:150px;background-image:${BL.u('hud2')}}
body.touch #hud .globe{width:111px;height:111px;bottom:3.5px}body.touch #lifeG{left:3.5px}body.touch #manaG{right:3.5px}
body.touch #skL,body.touch #skR{display:none!important}
body.touch #belt{left:122px;bottom:6px}
body.touch #hbtns{right:119px;bottom:6px;grid-auto-rows:25px}body.touch .hb{height:25px}
body.touch #xp{left:112px;right:112px;bottom:62px;-webkit-mask-image:linear-gradient(90deg,#000 200px,transparent 0 253px,#000 0);mask-image:linear-gradient(90deg,#000 200px,transparent 0 253px,#000 0)}
body.touch .tbtn.s0{right:92px;bottom:4px}body.touch .tbtn.s1{right:74px;bottom:64px}body.touch .tbtn.s2{right:14px;bottom:92px}body.touch .tbtn.s3{right:134px;bottom:62px}body.touch .tbtn.s4{right:76px;bottom:124px}body.touch .tbtn.s5{right:136px;bottom:122px}
body.touch .tbtn.ed{right:196px;bottom:92px}body.touch .tbtn.sw{right:22px;bottom:154px}
`; document.head.appendChild(st);
  try { document.fonts.load('600 20px "Grenze Gotisch"', 'Aș'); document.fonts.load('500 14px Grenze', 'Aș'); document.fonts.load('700 14px Grenze', 'Aș'); } catch (e) { } }
// the altar's own scale on a phone, and the stick and pad beside it
BL.hudScale = () => Math.min(1, VW() / (VW() > VH() ? 1180 : 680), VH() / 520);
onResize = wrap(onResize, function (orig, ...a) { const r = orig.apply(this, a); if (TOUCH.on) { const s = BL.hudScale(); $('#hud').style.transform = `translateX(-50%) scale(${s})`; TOUCH.layout(s); if (titleCam) BL.cover(); } return r; });
TOUCH.layout = wrap(TOUCH.layout, function (orig, s) {
  if (!this.on) return orig.call(this, s); const hw = 626 * s, side = (VW() - hw) / 2, hh = 117 * s, r = document.documentElement.style; r.setProperty('--hudh', hh + 'px');
  r.setProperty('--tby', (side > 150 ? 14 : hh + 10) + 'px'); const js = Math.max(96, Math.min(132, side - 20)), fits = side - 20 >= 96;
  r.setProperty('--joys', js + 'px'); r.setProperty('--joyl', (fits ? Math.min(22, side - js - 8) : 8) + 'px'); r.setProperty('--joyb', (fits ? 30 : hh + 12) + 'px'); });
// ---------- 2. item pictures ----------
BL.icon = { url: {}, echo: {},
  key(it) { const I = GOTHIC_DATA.icons2, ok = k => k in I ? k : null; if (!I || !it) return null;
    if (it.base === 'echostone') return ok('e_' + it.echo); if (it.rune) return ok('r_' + it.rune); if (it.shard) return ok('g_' + it.shard + (it.grade || 1));
    return it.rarity === 'set' && it.set != null && ok(`s_${it.set}_${it.piece}`) || it.uniq && ok('u_' + it.uniq) || ok('b_' + it.base); },
  get(it) { const k = this.key(it); if (!k) return null; const u = this.url[k] || (this.url[k] = 'data:image/webp;base64,' + GOTHIC_DATA.icons2[k]); if (it.base !== 'echostone') return u;
    const L = it.elvl || 1; return this.echo[k + L] || (this.echo[k + L] = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><image href="${u}" width="40" height="40"/><text x="38" y="38" text-anchor="end" font-family="serif" font-weight="700" font-size="12" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${L}</text></svg>`)); } };
itemIconURL = wrap(itemIconURL, function (orig, it) { try { if (IPH.on()) { const u = BL.icon.get(it); if (u) return u; } } catch (e) { console.warn('item render', e); } return orig(it); });
// ---------- 3. places ----------
// big pieces stand on closed ground, on the far side of the path, so they never hide the fight; nothing changes where one can walk
BL.OUT = {
  wild: { chapel: 2, tower: 1, crypt: 2, colossus: 1, obelisk: 2, wall: 6, paling: 5, arch: 2, stump: 10, wood: 3, cart: 1 },
  barrens: { chapel: 1, tower: 2, crypt: 1, colossus: 3, obelisk: 4, wall: 8, cart: 2, stump: 4 },
  weald: { chapel: 2, tower: 1, crypt: 3, colossus: 1, obelisk: 2, wall: 6, arch: 2, paling: 3, stump: 12, wood: 2 },
  steppe: { tower: 3, crypt: 1, colossus: 2, obelisk: 3, wall: 6, paling: 3, cart: 2, stump: 8 },
  rimefold: { chapel: 1, tower: 2, crypt: 2, colossus: 2, obelisk: 3, wall: 6, arch: 2, stump: 5 },
  town: { tower: 1, chapel: 1, statue: 3, obelisk: 1, crypt: 1, stump: 4 }, saltreach: { statue: 2, obelisk: 1, wall: 2 }, stillhold: { crypt: 1, statue: 3, colossus: 1, arch: 1, stump: 3, wall: 2 }, emberfall: { tower: 1, colossus: 1, obelisk: 2, wall: 3 }, lastlight: { statue: 2, obelisk: 1, wall: 2 },
};
// plants: cell of foliage.webp (0 grass, 1 dry grass, 2 fern, 3 dead bush, 4 reeds, 5 bramble, 6 lilies, 7 mushrooms), per region
BL.GREEN = {
  wild: { mix: { 0: 6, 2: 4, 5: 2, 1: 2, 6: 1, 7: 1.4, 3: 1 }, tint: '#b8a884', n: 1 }, barrens: { mix: { 1: 7, 3: 3 }, tint: '#c8b48e', n: 0.55 }, weald: { mix: { 2: 5, 0: 4, 5: 2, 4: 1.5, 7: 2, 6: 1 }, tint: '#a5a588', n: 1.1 },
  steppe: { mix: { 3: 5, 1: 4 }, tint: '#8a6a56', n: 0.6 }, rimefold: { mix: { 3: 4, 1: 4 }, tint: '#c2cedd', n: 0.5 },
  town: { mix: { 0: 3, 1: 5, 5: 1, 6: 0.8, 3: 1 }, tint: '#a09a80', n: 0.5 }, saltreach: { mix: { 4: 3, 1: 5 }, tint: '#c6bb9a', n: 0.4 }, stillhold: { mix: { 2: 3, 0: 4, 6: 2, 5: 1.5, 4: 1 }, tint: '#aaaa88', n: 0.8 }, emberfall: { mix: { 3: 3, 1: 2 }, tint: '#80604e', n: 0.35 }, lastlight: { mix: { 3: 2, 1: 4 }, tint: '#bccadb', n: 0.45 },
};
BL.SIZE = [2.0, 1.9, 1.9, 2.3, 2.2, 1.8, 1.8, 1.05];
BL.plan = function (z) {
  const S = z.spec; if (!S || !S.decor) return; const L = z._g3 || (z._g3 = []), r = RNG((G.seed || 1) * 131 + [...z.id].reduce((s, c) => s * 33 + c.charCodeAt(0) | 0, 7)), pk = a => a[Math.floor(r() * a.length)], W = z.W, H = z.H, town = !!S.town || !!z._tw || /^(town|saltreach|stillhold|emberfall|lastlight)$/.test(z.id);
  const put = (k, x, zz, rot, s = 1, o) => { L.push({ k, x, z: zz, rot, s, ...o }); };
  // one style of crates, barrels, carts, wells and log piles
  S.decor = S.decor.filter(d => { const m = d.k === 'kkm' ? d.m : d.k;
    if (/^crate/.test(m)) { put('crates', d.x, d.z, d.rot || 0, /small|crate$/.test(m) ? 0.8 : 1); return false; } if (m === 'barrel') { put('barrels', d.x, d.z, d.rot || 0, 0.9); return false; }
    if (m === 'cart') { put('cart', d.x, d.z, d.rot || 0, 1); return false; } if (m === 'resource_lumber') { put('woodpile', d.x, d.z, d.rot || 0, 1.15); return false; }
    if (/^rock_single/.test(m)) { put(pk(['rock0', 'rock1', 'rock2']), d.x, d.z, d.rot || 0, d.s * 0.17); return false; }
    if (m === 'well') { put('wellstone', d.x, d.z, d.rot || 0, 1.35); put('wellwood', d.x, d.z, d.rot || 0, 1.35); return false; } return true; });
  for (const d of L) { if (/^grave[01]$/.test(d.k) && r() < 0.3) d.k = 'grave3'; else if (d.k === 'grave2' && r() < 0.5) { d.k = 'grave4'; d.tilt = 0; } else if (/^statue[01]$/.test(d.k) && r() < 0.5) { d.k = pk(['statue2', 'statue3']); d.s *= 0.95; } }
  if (z._nat) z._nat = z._nat.filter(d => { if (/^stump/.test(d.k)) { put('stump', d.x, d.z, d.rot, 0.8 + r() * 0.4); return false; } if (/^log/.test(d.k)) { if (d.k === 'log_large') put('stump', d.x, d.z, d.rot, 1); return false; }
    if (/^(rock|stone)_small/.test(d.k)) { put(pk(['rock0', 'rock1', 'rock2']), d.x, d.z, d.rot, 0.16 + r() * 0.16); return false; } return !/^(grass|plant|mushroom|flower)/.test(d.k); });
  const walk = (x, y) => x >= 0 && y >= 0 && x < W && y < H && isWalk(z, x, y), solid = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && !isWalk(z, x, y), O = this.OUT[z.id], edge = [], floor = [];
  if (O || this.GREEN[z.id]) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { if (isWalk(z, x, y)) { floor.push([x, y]); continue; } for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (walk(x + dx, y + dy) && walk(x + 2 * dx, y + 2 * dy)) { edge.push([x, y, dx, dy]); break; } }
  const obs = [...S.objects.map(o => [o.x, o.z, 2.4]), ...(z.npcs || []).map(o => [o.x, o.z, 2]), ...S.torches.map(o => [o.x, o.z, 1.2]), ...L.filter(d => !/^(rock|bones|candles|stump)/.test(d.k)).map(d => [d.x, d.z, 1.6]),
    ...S.decor.filter(d => !['tree', 'rock', 'palisade', 'spikes'].includes(d.k) && !/palisade|spikes/.test(d.m || '')).map(d => [d.x, d.z, /pier|lbridge/.test(d.k) ? 4.6 : /_wall$/.test(d.m || '') ? 3.2 : TWN.dimOf(d.m) ? Math.max(1.8, Math.max(...TWN.dimOf(d.m)) * 0.62 * d.s) : 1.8])];
  const water = z._water || z._sea, gone = new Set();
  const free = (x, zz, R) => !obs.some(o => Math.hypot(o[0] - x, o[1] - zz) < o[2] + R), clear = (x, zz, R) => { for (const d of S.decor) if ((d.k === 'tree' || d.k === 'rock') && Math.hypot(d.x - x, d.z - zz) < R) gone.add(d); };
  if (O && G3.geo.chapel) {
    // [model, footprint radius, how far behind the edge, only on the far side, scale]
    const T_ = { chapel: [3.4, 3.1, 1, 1.1], tower: [3.2, 3.6, 1, 1.05], crypt: [2.4, 3.2, 1, 1.05], colossus: [1.8, 1.4, 0, 1.25], obelisk: [0.9, 0.6, 1, 1.15], statue: [0.9, 0.6, 1, 1.15], arch: [1.2, 0.3, 0, 1], wood: [1.1, 0.4, 0, 1.2], cart: [1.6, 1.2, 0, 1], stump: [0.8, 0.3, 0, 1] };
    for (const k in O) { if (k === 'wall' || k === 'paling') continue; const [R, back, far, s] = T_[k];
      for (let n = 0; n < O[k]; n++) for (let t = 0; t < 90; t++) { const e = pk(edge); if (!e) break; if (far && e[2] + e[3] < 0) continue; const b = back + (z.id === 'town' ? 1.2 : 0), x = tw(e[0]) - e[2] * b, zz = tw(e[1]) - e[3] * b; if (!free(x, zz, R)) continue;
        let ok = true; const q = Math.ceil(R * 0.8 / T); for (let dy = -q; dy <= q && ok; dy++) for (let dx = -q; dx <= q; dx++) { const X = wt(x) + dx, Y = wt(zz) + dy; if (Math.hypot(tw(X) - x, tw(Y) - zz) < R * 0.85 && (walk(X, Y) || (water && water.has && water.has(Y * W + X)))) { ok = false; break; } } if (!ok) continue;
        const rot = Math.atan2(e[2], e[3]) + (r() - 0.5) * (far ? 0.25 : 1.2), m = k === 'statue' ? pk(['statue0', 'statue2', 'statue3']) : k === 'arch' ? 'ironarch' : k === 'wood' ? 'woodpile' : k;
        put(m, x, zz, rot, s * (0.95 + r() * 0.12)); clear(x, zz, R + 0.5); obs.push([x, zz, R]);
        if (k === 'chapel' || k === 'crypt') put('candles', x + e[2] * (R * 0.75) + e[3] * 0.8, zz + e[3] * (R * 0.75) + e[2] * 0.8, r() * 6, 1, { flame: 1 }); break; } }
    // low walls and fences in runs along the path
    for (const k of ['wall', 'paling']) for (let n = 0; n < (O[k] || 0); n++) for (let t = 0; t < 40; t++) { const e = pk(edge); if (!e) break; const lx = e[3] ? 1 : 0, ly = e[2] ? 1 : 0, x = tw(e[0]), zz = tw(e[1]); if (!free(x, zz, 2.4)) continue; let any = 0;
      const w = k === 'wall' ? 3.5 : 3; for (let a = -1; a <= 1; a++) { const X = x + lx * a * w, Z = zz + ly * a * w, tx = wt(X), ty = wt(Z); if (!solid(tx, ty) || !walk(tx + e[2], ty + e[3]) || !free(X, Z, 0.8) || (a && r() < 0.2)) continue; put(k === 'paling' ? 'paling' : r() < 0.6 ? 'wall0' : 'wall1', X + e[2] * 0.5, Z + e[3] * 0.5, Math.atan2(e[2], e[3]) + (r() - 0.5) * 0.08, 1); clear(X, Z, 1.2); any++; }
      if (any) { obs.push([x, zz, 5]); break; } }
    // a signpost by every way out of the wilds
    if (!town) for (const o of S.objects) if (o.k === 'exit' || o.k === 'waypoint') { let b = null, bd = 9; for (const e of edge) { const d = Math.hypot(tw(e[0]) - o.x, tw(e[1]) - o.z); if (d > 3 && d < bd && free(tw(e[0]), tw(e[1]), 0)) { bd = d; b = e; } } if (b) { put('signpost', tw(b[0]) + b[2] * 0.7, tw(b[1]) + b[3] * 0.7, r() * 1.2 - 0.6 + Math.PI / 4, 1.05); obs.push([tw(b[0]), tw(b[1]), 1]); } }
    if (gone.size) S.decor = S.decor.filter(d => !gone.has(d));
  }
  // plants in patches: low ones on the path, tall ones along its edges
  const C = this.GREEN[z.id]; if (!C || !floor.length) return; const F = z._fol = [], kinds = Object.keys(C.mix); const pickK = () => +NATURE.pickW(r, C.mix), wet = (X, Y) => !!(z._lava && (z._lava.has ? z._lava.has(Y * W + X) : z._lava.includes && z._lava.includes(Y * W + X)));
  const nP = Math.min(town ? 80 : 240, Math.round(floor.length * 0.06 * C.n)), nE = Math.min(town ? 200 : 760, Math.round(edge.length * 0.8 * C.n)); if (!kinds.length) return;
  for (let i = 0; i < nP; i++) { const [x, y] = pk(floor), k = pickK(), n = k === 7 || k === 5 || k === 3 ? 1 : 2 + Math.floor(r() * 3); if (wet(x, y)) continue; for (let j = 0; j < n; j++) { const X = tw(x) + (r() - 0.5) * 3, Z = tw(y) + (r() - 0.5) * 3; if (!walk(wt(X), wt(Z)) || !free(X, Z, -1)) continue; F.push([X, Z, k, this.SIZE[k] * (0.55 + r() * 0.3), r()]); } }
  for (let i = 0; i < nE; i++) { const e = pk(edge), k = pickK(), x = tw(e[0]) + e[2] * (0.5 + r() * 0.7) + (r() - 0.5) * 1.6, zz = tw(e[1]) + e[3] * (0.5 + r() * 0.7) + (r() - 0.5) * 1.6; if (!free(x, zz, -1.1) || (town && z.id !== 'town' && !walk(wt(x), wt(zz)))) continue; F.push([x, zz, k, this.SIZE[k] * (0.8 + r() * 0.45), r()]); }
};
BL.fol = { tex: null, mats: {}, uT: { value: 0 },
  mat(id) { if (this.mats[id]) return this.mats[id]; const t = this.tex || (this.tex = (() => { const q = new THREE.TextureLoader().load(GOTHIC_DATA.foliage); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 2; return q; })());
    const m = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, vertexColors: true, color: new THREE.Color(BL.GREEN[id].tint).multiplyScalar(2.5) });
    m.onBeforeCompile = sh => { sh.uniforms.uT = this.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float wv = color.r * color.r; transformed.x += wv * 0.09 * sin(uT * 1.7 + position.x * 0.6 + position.z * 0.4); transformed.z += wv * 0.06 * sin(uT * 1.3 + position.z * 0.7);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a *= 2.0;\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'); }; m.customProgramCacheKey = () => 'blfol'; return this.mats[id] = m; },
  build(z) { const L = z._fol; if (!L || !L.length || !z.group) return; const CH = 24, by = new Map(); for (const d of L) { const k = Math.floor(d[0] / CH) + ',' + Math.floor(d[1] / CH); (by.get(k) || by.set(k, []).get(k)).push(d); } const grp = new THREE.Group(); grp.name = 'plants';
    for (const A of by.values()) { const n = A.length * 3, P = new Float32Array(n * 12), N = new Float32Array(n * 12), U = new Float32Array(n * 8), C = new Float32Array(n * 12), I = new Uint16Array(n * 6); let v = 0, ii = 0;
      for (const [x, zz, k, s, q] of A) { const cu = (k % 4) / 4, cv = k < 4 ? 0.5 : 0, sh = (0.8 + q * 0.35) * (k === 6 ? 0.5 : 1); for (let c = 0; c < 3; c++) { const a = q * 6.3 + c * 1.047, ln = c % 2 ? 0.34 : -0.34, lx = -Math.sin(a) * s * ln, lz = Math.cos(a) * s * ln, dx = Math.cos(a) * s * 0.5, dz = Math.sin(a) * s * 0.5, b = v; // three cards leaning out, so they read from above; dark at the root, lit like the ground they grow on
          for (const [sx, sy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.set([x + dx * sx + lx * sy, sy * s * 0.9 - 0.02, zz + dz * sx + lz * sy], v * 3); N.set([0, 1, 0], v * 3); U.set([cu + (sx < 0 ? 0.004 : 0.246), cv + (sy ? 0.492 : 0.012)], v * 2); const w = sy ? sh : sh * 0.4; C.set([w, w, w], v * 3); v++; }
          I.set([b, b + 1, b + 2, b, b + 2, b + 3], ii); ii += 6; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.mat(z.id)); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noMerge = true; grp.add(m); }
    z.group.add(grp); } };
generateZone = wrap(generateZone, function (orig, id) { const z = orig(id); try { if (G3.on) BL.plan(z); } catch (e) { console.warn('blender plan', e); } return z; });
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { BL.fol.build(z); } catch (e) { console.warn('plants', e); } });
// ---------- 4. the hero ----------
THREE.ShaderChunk.opaque_fragment = `#ifdef HM_RIM
 { float rf = pow( 1.0 - saturate( dot( normalize( vViewPosition ), normal ) ), 3.0 ); outgoingLight = outgoingLight * 1.1 + vec3( 1.0, 0.76, 0.46 ) * rf * 0.45; }
#endif
` + THREE.ShaderChunk.opaque_fragment;
BL.hero = { g: null, t: 0,
  tex: null, make() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); let g = x.createRadialGradient(64, 64, 4, 64, 64, 40); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(0.55, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const r = document.createElement('canvas'); r.width = r.height = 128; const y = r.getContext('2d'); g = y.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(0.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); y.fillStyle = g; y.fillRect(0, 0, 128, 128); y.strokeStyle = 'rgba(255,255,255,.75)'; y.lineWidth = 2.2; y.beginPath(); y.arc(64, 64, 41, 0, TAU); y.stroke();
    const G_ = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), q = (cv, o, s) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(G_, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o })); m.scale.setScalar(s); m.renderOrder = 1; return m; };
    this.g = new THREE.Group(); this.sh = q(c, {}, 2.9); this.ring = q(r, { color: 0xffc478, opacity: 0.6, blending: THREE.AdditiveBlending }, 2.5); this.ring.position.y = 0.01; this.g.add(this.sh, this.ring); this.g.position.y = 0.06; },
  rim(o) { o.traverse(m => { if (!m.isMesh) return; for (const t of Array.isArray(m.material) ? m.material : [m.material]) if (t && (t.isMeshStandardMaterial || t.isMeshLambertMaterial || t.isMeshPhongMaterial) && !(t.defines && 'HM_RIM' in t.defines)) { (t.defines || (t.defines = {})).HM_RIM = ''; t.needsUpdate = true; } }); },
  tick(dt) { const p = G.player; if (!p || !p.mesh) return; if (!this.g) this.make(); if (this.g.parent !== scene) scene.add(this.g); this.g.position.x = p.x; this.g.position.z = p.z; this.g.visible = p.mesh.visible !== false && !p.dead; this.ring.material.opacity = 0.5 + Math.sin(G.time * 2.4) * 0.08; if ((this.t -= dt) <= 0) { this.t = 1; this.rim(p.mesh); this.ring.material.color.setHex(KFX.CLASS_COL[p.cls] || 0xffc478); } } };
attachPlayerModel = wrap(attachPlayerModel, function (orig, ...a) { const r = orig.apply(this, a); BL.hero.t = 0; return r; });
updateCamera = wrap(updateCamera, function (orig, dt, ...a) { const r = orig(dt, ...a); BL.fol.uT.value = G.time; BL.hero.tick(dt); return r; });
// closer camera, once; a pinch or the wheel still changes it
beginGame = wrap(beginGame, function (orig, ...a) { if (!BL.cam) { BL.cam = 1; if (camDist === 24) camDist = TOUCH.on ? 18.5 : 21; } return orig.apply(this, a); });
// ---------- 5. fights ----------
const FLIP = { src: {}, free: {}, live: [], wait: [], last: [], MAX: 26,
  init() { const L = new THREE.TextureLoader(); for (const k of ['boom', 'puff', 'ice', 'splash']) if (GOTHIC_DATA['fx_' + k]) L.load(GOTHIC_DATA['fx_' + k], t => { t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(0.25, 0.25); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.src[k] = t; this.free[k] = []; }); },
  max() { return Math.round(this.MAX * (GFX.part < 1 ? 0.6 : 1)); },
  // k: sheet, size in world units, dur in seconds; o: { col, op, rot, vy, delay }
  play(k, x, y, z, size, dur, o = {}) {
    if (o.delay > 0) { if (this.wait.length < 40) this.wait.push([o.delay, k, x, y, z, size, dur, { ...o, delay: 0 }]); return; }
    if (!this.src[k] || !scene || this.live.length >= this.max()) return; let s = this.free[k].pop();
    if (!s) { const t = this.src[k].clone(); t.needsUpdate = true; s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.renderOrder = 5; }
    const m = s.material; m.color.set(o.col ?? 0xffffff); if (o.glow) m.color.multiplyScalar(o.glow); m.opacity = o.op ?? 1; m.rotation = o.rot ?? 0; s.scale.set(size * (Math.random() < 0.5 && !o.keep ? -1 : 1), size, 1); s.position.set(x, y, z); s.userData.f = { k, t: 0, dur, vy: o.vy || 0 }; this.frame(s, 0); scene.add(s); this.live.push(s); },
  frame(s, i) { s.material.map.offset.set((i % 4) / 4, 0.75 - (i >> 2) / 4); },
  tick(dt) { for (let i = this.wait.length - 1; i >= 0; i--) { const w = this.wait[i]; if ((w[0] -= dt) <= 0) { this.wait.splice(i, 1); this.play(...w.slice(1)); } }
    for (let i = this.live.length - 1; i >= 0; i--) { const s = this.live[i], f = s.userData.f; f.t += dt; const n = Math.floor(f.t / f.dur * 16); if (n > 15) { scene.remove(s); this.live.splice(i, 1); this.free[f.k].push(s); continue; } this.frame(s, n); s.position.y += f.vy * dt; } },
  clear() { for (const s of this.live) { scene.remove(s); this.free[s.userData.f.k].push(s); } this.live = []; this.wait = []; },
  // the same blast often arrives as a burst and as a ring: only the first one plays
  once(x, z, r, k) { const t = G.time; this.last = this.last.filter(l => t - l[0] < 0.16 && t >= l[0]); if (this.last.some(l => l[4] === k && Math.hypot(l[1] - x, l[2] - z) < 1.4 && l[3] >= r * 0.8)) return false; this.last.push([t, x, z, r, k]); return true; },
  fire(x, y, z, r) { if (!this.once(x, z, r, 'f')) return; const q = Math.min(r, 4.5); this.play('boom', x, y + q * 0.25, z, q * 2.1, 0.62, { glow: 1.3 }); this.play('puff', x, y + q * 0.5, z, q * 2.2, 1.1, { op: 0.55, col: 0x8a7a70, vy: 0.9, delay: 0.22 });
    if (q > 1.7) for (let i = 0, n = GFX.part < 1 ? 2 : 4, a = Math.random() * 6; i < n; i++, a += TAU / n) this.play('boom', x + Math.cos(a) * q * 0.62, y * 0.6 + 0.2, z + Math.sin(a) * q * 0.62, q * rnd(0.9, 1.25), rnd(0.45, 0.6), { glow: 1.2, delay: rnd(0.04, 0.16) }); },
  ice(x, y, z, r) { if (!this.once(x, z, r, 'i')) return; const q = Math.min(r, 4.5); this.play('ice', x, y + 0.2, z, q * 1.7, 0.6, { glow: 1.25 }); this.play('puff', x, y, z, q * 1.9, 0.9, { op: 0.35, col: 0xbfe4ff, vy: 0.3 });
    if (q > 1.7) for (let i = 0, n = GFX.part < 1 ? 2 : 4, a = Math.random() * 6; i < n; i++, a += TAU / n) this.play('ice', x + Math.cos(a) * q * 0.62, 0.7, z + Math.sin(a) * q * 0.62, q * rnd(0.6, 0.9), rnd(0.5, 0.65), { delay: rnd(0.03, 0.14), rot: rnd(-0.5, 0.5) }); },
};
FLIP.init();
KFX.explode = wrap(KFX.explode, function (orig, x, y, z, col, big) { const f = this.family(col), r = big ? 2 : 1.15; if (!this.on || !FLIP.src.boom) return orig.call(this, x, y, z, col, big);
  if (f === 'fire') { this.add({ tex: 'light_01', x, y, z, col, s0: r, s1: r * 3, life: 0.3, op: 0.8 }); this.add({ tex: 'light_01', x, z, y: 0.1, col: 0xff8a30, ground: true, s0: r * 2, s1: r * 4.4, life: 0.55, op: 0.6, fadeIn: 0.05 }); FLIP.fire(x, y, z, r); if (big) this.add({ tex: 'scorch_02', x, y: 0.05, z, col: 0x000000, normal: true, ground: true, s0: 2.6, s1: 2.8, life: 4, op: 0.55, fadeIn: 0.02 }); return; }
  if (f === 'cold') { this.add({ tex: 'light_01', x, y, z, col, s0: r, s1: r * 2.6, life: 0.3, op: 0.7 }); this.add({ tex: 'light_01', x, z, y: 0.1, col: 0x7ac8ff, ground: true, s0: r * 2, s1: r * 3.6, life: 0.5, op: 0.5, fadeIn: 0.05 }); FLIP.ice(x, y, z, r); return; }
  orig.call(this, x, y, z, col, big); FLIP.play('puff', x, y, z, r * 2.3, 0.9, { op: 0.6, col: f === 'poison' ? 0x8adf5a : f === 'arcane' ? 0xa98aff : f === 'light' ? 0xffe9b0 : 0xb0a490, vy: 0.5 }); });
FX.ring = wrap(FX.ring, function (orig, x, z, color, maxR, dur, o = {}) { const r = orig.call(this, x, z, color, maxR, dur, o); try { if (KFX.on && maxR >= 1.8 && !o.y) { const f = KFX.family(color); if (f === 'fire') FLIP.fire(x, 0.8, z, maxR * 0.85); else if (f === 'cold') FLIP.ice(x, 0.8, z, maxR * 0.85); } } catch (e) { } return r; });
FX.blood = wrap(FX.blood, function (orig, x, z, n = 10, col = 0x7a0a0a) { orig.call(this, x, z, n, col); if (n >= 6 && col === 0x7a0a0a) FLIP.play('splash', x, 1.0, z, 1.25 + Math.min(n, 30) * 0.03, 0.42, { col: 0xc49090, op: 0.9, keep: 1, vy: -0.7 }); });
FLIP.hit = new WeakMap();
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) { const l0 = m.life, r = orig(m, pkt, src);
  try { if (pkt && m.life < l0 && m.mesh && m.mesh.visible && src === G.player && G.time - (FLIP.hit.get(m) || -9) > 0.28) { FLIP.hit.set(m, G.time); const s = m.boss ? 2 : 1.25, y = (m.boss ? 2 : 1.05) * (m.scale || 1), e = Math.max(pkt.fire || 0, pkt.cold || 0, pkt.light || 0, pkt.magic || 0, pkt.pois || 0);
    if (pkt.fire && pkt.fire === e && e > (pkt.phys || 0) * 0.5) FLIP.play('boom', m.x, y, m.z, s * 1.2, 0.4, { glow: 1.3 }); else if (pkt.cold && pkt.cold === e && e > (pkt.phys || 0) * 0.5) FLIP.play('ice', m.x, y, m.z, s, 0.45, { glow: 1.2, rot: rnd(-1, 1) });
    else if ((pkt.phys || 0) > e) { if (m.D && m.D.type === 'Undead') FLIP.play('puff', m.x, y, m.z, s, 0.5, { col: 0xd8ccb0, op: 0.6 }); else FLIP.play('splash', m.x, y, m.z, s * 0.8, 0.34, { col: 0xc49090, op: 0.9, keep: 1, vy: -0.4 }); } } } catch (e) { } return r; });
FX.update = wrap(FX.update, function (orig, dt) { orig.call(this, dt); FLIP.tick(dt); });
FX.clearZoneFX = wrap(FX.clearZoneFX, function (orig) { orig.call(this); FLIP.clear(); });
// ---------- 7. the start screen ----------
BL.cover = () => { const t = BL.bg; if (!t || !titleCam) return; const a = titleCam.aspect, k = 1600 / 727; if (a > k) { t.repeat.set(1, k / a); t.offset.set(0, (1 - k / a) / 2); } else { t.repeat.set(a / k, 1); t.offset.set((1 - a / k) / 2, 0); } };
buildTitle = wrap(buildTitle, function (orig, ...a) { const r = orig.apply(this, a); try {
  const keep = new Set(titleRigs.map(t => t.rig.root)); for (const o of [...titleScene.children]) if (!keep.has(o)) titleScene.remove(o);
  const t = BL.bg = new THREE.TextureLoader().load(GOTHIC_DATA.titlebg); t.colorSpace = THREE.SRGBColorSpace; titleScene.background = t; titleScene.fog = null; titleCam.fov = 30; titleCam.updateProjectionMatrix(); BL.cover();
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 20).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.62 })); fl.receiveShadow = true; titleScene.add(fl);
  titleScene.add(new THREE.HemisphereLight(0x8a94b8, 0x2a1c12, 0.55));
  const key = BL.key = new THREE.SpotLight(0xffd2a0, 34, 26, 0.5, 0.7, 1.4); key.position.set(-3.2, 5, 7.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; titleScene.add(key, key.target);
  const back = new THREE.DirectionalLight(0x9fbcff, 2.6); back.position.set(0.8, 6, -8); titleScene.add(back); // the rose window
  for (const x of [-3.5, 3.6]) { const c = new THREE.PointLight(0xff9a4a, 9, 9, 1.6); c.position.set(x, 0.7, -0.6); titleScene.add(c); (BL.can || (BL.can = [])).push(c); }
} catch (e) { console.warn('title', e); } return r; });
BL.SLOT = [[-1.55, -1.1], [1.7, -1.3], [0.75, -3.6], [-0.9, -4.2]];
updateTitle = function (dt) {
  const t = performance.now() / 1000, B = document.body.classList, side = B.contains('wide') && !B.contains('creating'), hx = side ? Math.min(1.55, titleCam.aspect * 0.72) : 0; titleCam.position.set(Math.sin(t * 0.21) * 0.05, 1.55 + Math.sin(t * 0.33) * 0.02, 8.4); titleCam.lookAt(0, 1.3, 0); if (titleCam.aspect !== BL.asp) { BL.asp = titleCam.aspect; BL.cover(); }
  for (const c of BL.can || []) c.intensity = 9 * (0.88 + Math.sin(t * 8 + c.position.x) * 0.07 + Math.random() * 0.06); let n = 0;
  for (const T_ of titleRigs) { const sel = T_.c === titleSel, S = sel ? [hx, 2.35] : BL.SLOT[n++ % 4], R = T_.rig.root, X = S[0] + (sel ? 0 : hx * 0.75), k = T_.bl ? Math.min(1, dt * 4) : 1; T_.bl = 1; R.position.x += (X - R.position.x) * k; R.position.z += (S[1] - R.position.z) * k;
    T_.anim.t += dt; T_.anim.state = sel && Math.floor(t / 3) % 4 === 1 ? 'cast' : 'idle'; T_.anim.cast = (t % 3) / 3; animRig(T_.rig, T_.anim, dt);
    const face = Math.atan2(titleCam.position.x - R.position.x, titleCam.position.z - R.position.z); R.rotation.y = angleLerp(R.rotation.y, sel ? face - 0.22 : face - R.position.x * 0.12, dt * 4);
    if (sel) { BL.key.target.position.set(R.position.x, 1.1, R.position.z); BL.key.position.x = R.position.x - 3; } }
  if (Math.random() < 0.35) FX.add.emit(rnd(-3, 3), rnd(0.4, 3), rnd(-3, 4), rnd(-0.08, 0.08), rnd(0.02, 0.14), rnd(-0.08, 0.08), 0xffc890, 0.035, rnd(2, 4), 0, 0.1);
};
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred137) { h.dataset.cred137 = 1; h.insertAdjacentHTML('beforeend', ' Item pictures, plants, ruins, fire, ice and the start screen: made for Hollowmarch in <b>Blender</b>. Letters: <b>Grenze</b> and <b>Grenze Gotisch</b> by Omnibus-Type (SIL Open Font License).'); } });
for (const [a, b] of [['Your heroes', 'Eroii tăi'], ['Play', 'Joacă'], ['Delete', 'Șterge'], ['Your Heroes', 'Eroii tăi'], ['New hero', 'Erou nou'], ['+ Create a new hero', '+ Creează un erou nou'], ['Tap again to delete', 'Mai apasă o dată']]) try { if (!LANGX.map.has(a)) LANGX.map.set(a, b); } catch (e) { }
RO_PAT.push([/^Level (\d+)( \(Paragon \d+\))? (Warden|Emberwitch|Bonebinder|Tidecaller)/, 'Nivel $1$2 $3']);
window.__BL = BL; window.__FLIP = FLIP;
