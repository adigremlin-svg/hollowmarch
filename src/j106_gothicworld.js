// ===================== v131: a darker, gothic world =====================
// 1. Scenery modelled for Hollowmarch in Blender (assets_embed/gothic/blender/props.py): gnarled trees, crags, clustered
//    columns, graves, sarcophagi, stone watchers, ruined arches, iron fences, cressets, gibbets, bones and candles. Occlusion
//    is baked into vertex colours, every kind is one instanced draw per chunk, nothing here changes where one can walk.
// 2. Ground: the tiling textures no longer repeat visibly (two rotated layers, broad stains, damp patches, relief).
// 3. Colour: one filmic grade for every device (inside the tone mapping, no extra pass), moodier light per region.
const G3 = { geo: {}, kind: {}, mats: {}, on: false };
G3.read = b64 => { // positions int16, uv int16, normals int8, occlusion uint8, indices uint16; see pack() in props.py
  const buf = b64buf(b64), ab = buf.buffer ? buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) : buf, hl = new DataView(ab).getUint32(0, true), man = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))), base = 4 + hl;
  for (const [k, d] of Object.entries(man)) { let o = base + d.o; const n = d.n, P = new Int16Array(ab, o, n * 3); o += n * 6; const U = new Int16Array(ab, o, n * 2); o += n * 4; const N = new Int8Array(ab, o, n * 3); o += n * 3; const A = new Uint8Array(ab, o, n); o += n; o = base + d.o + Math.ceil((o - base - d.o) / 4) * 4;
    const p = new Float32Array(n * 3), u = new Float32Array(n * 2), c = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = P[i] / 32767 * d.s; for (let i = 0; i < n * 2; i++) u[i] = U[i] / 1024; for (let i = 0; i < n; i++) c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = Math.max(d.m === 'wood' ? 0.3 : 0.1, Math.pow(A[i] / 255, 1.5) * 1.25);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(N), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab, o, d.i).slice(), 1));
    g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.g3 = k; G3.geo[k] = g; G3.kind[k] = d.m; }
};
try {
  G3.read(GOTHIC_DATA.props); G3.on = true; if (GOTHIC_DATA.props2) G3.read(GOTHIC_DATA.props2);
} catch (e) { console.warn('gothic props', e); }
// stone, bark and iron per region
G3.TONE = {
  def: { stone: '#8d877d', rock: '#7c766e', wood: '#7d6c5c' }, wild: { stone: '#858478', rock: '#6f6f68', wood: '#75675a' }, barrens: { stone: '#a59b8a', rock: '#94897a', wood: '#8b7c6a' }, weald: { stone: '#7f8878', rock: '#717a6c', wood: '#8a8a7e' },
  steppe: { stone: '#6b5c55', rock: '#544742', wood: '#4a3b35' }, rimefold: { stone: '#8793a2', rock: '#6f7b8a', wood: '#5f5d62', snow: 1 }, lastlight: { stone: '#8d99a8', rock: '#77838f', wood: '#66635f', snow: 1 }, emberfall: { stone: '#74625a', rock: '#5c4c46', wood: '#4e3e37' },
  saltreach: { stone: '#b0a898', rock: '#9c9282', wood: '#8b7c6a' }, sanctum: { stone: '#7c8672', rock: '#6c7464', wood: '#5a5a48' },
};
G3.tone = (id, m) => { const act = id.startsWith('glass') || id === 'throne' || id === 'chapel' ? { stone: '#75828e' } : id.startsWith('cloister') || id === 'apex' ? { stone: '#79846f' } : id.startsWith('forge') || id === 'pyre' ? { stone: '#6e5950' } : id.startsWith('rime') || id === 'spire' || id === 'riftheart' ? { stone: '#74808f' } : null; return (G3.TONE[id] || act || {})[m] || G3.TONE.def[m]; };
G3.mat = function (m, id) {
  const snow = (this.TONE[id] || {}).snow && m !== 'iron', k = m + '|' + (m === 'iron' || m === 'bone' || m === 'wax' ? '' : id); if (this.mats[k]) return this.mats[k];
  const O = m === 'iron' ? { tex: 'metal', color: '#6e6a68', metal: 0.55, rough: 0.55 } : m === 'bone' ? { tex: 'bone', color: '#cfc2a4' } : m === 'wax' ? { color: '#d9c9a0', rough: 0.6 } : { tex: m === 'wood' ? 'wood' : 'g3stone', color: this.tone(id, m), rough: 0.94 };
  if (!TEX.g3stone) { const t = TEX.g3stone = new THREE.TextureLoader().load(GOTHIC_DATA.stone); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }
  const mt = M('g3' + k, { ...O, occ: true }); mt.vertexColors = true; mt.color.multiplyScalar(m === 'iron' ? 1.5 : m === 'wood' ? 2.4 : m === 'rock' || m === 'stone' ? 2.5 : 1.2);
  if (snow) { const prev = mt.onBeforeCompile; mt.onBeforeCompile = sh => { prev(sh); sh.vertexShader = 'varying float vG3s;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vG3s = objectNormal.y;');
    sh.fragmentShader = 'varying float vG3s;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.34, 0.40), smoothstep(0.45, 0.85, vG3s) * 0.75);'); }; mt.customProgramCacheKey = () => 'g3snow'; }
  return this.mats[k] = mt;
};
G3.mesh = (k, id) => { const m = new THREE.Mesh(G3.geo[k], G3.mat(G3.kind[k], id)); m.castShadow = m.receiveShadow = true; m.userData.noMerge = true; return m; };
if (G3.on) {
  treeGeo = () => G3.geo.tree0; rockGeo = () => G3.geo.rock0;
  // ---- the old block-built props give way to the carved ones; inside a zone they are only noted here and instanced after
  const OLD = { pillar: 'pillar', brokenpillar: 'brokenpillar', torchpole: 'torchpole', brazier: 'brazier', bones: 'bones', thorns: 'thorns', grave: 'grave' };
  buildProp = wrap(buildProp, function (orig, kind, opt = {}) {
    if (!OLD[kind]) return orig(kind, opt); const g = new THREE.Group();
    if (!G3.batch) g.add(G3.mesh(kind === 'grave' ? 'grave0' : OLD[kind], (G.zone && G.zone.id) || 'town'));
    if (kind === 'torchpole') { g.userData.flame = flameSprite(g, 0, 2.5, 0, 1); g.userData.lightY = 2.5; } if (kind === 'brazier') { g.userData.flame = flameSprite(g, 0, 1.5, 0, 1.4); g.userData.lightY = 1.6; }
    return g;
  });
  // ---- waygates: a pointed ruin with the light standing in its opening
  const way0 = buildWaygate; buildWaygate = function (color) { const g = way0(color), old = g.children.filter(c => c.isMesh && c.material && c.material.name !== undefined && c.geometry && (c.geometry === GEO.wgPil || c.geometry === GEO.wgTop)); old.forEach(c => g.remove(c));
    g.add(G3.mesh('waygate', (G3.zid || 'wild')));
    const sw = g.children.find(c => c.geometry === GEO.wgSwirl); if (sw) sw.geometry = geo('wgPointed', () => { const s = new THREE.Shape(), w = 1.16; s.moveTo(-w, 0); s.lineTo(-w, 2); s.quadraticCurveTo(-w * 0.86, 3.35, 0, 4.0); s.quadraticCurveTo(w * 0.86, 3.35, w, 2); s.lineTo(w, 0); const q = new THREE.ShapeGeometry(s, 8), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / (w * 2.9), 0.12 + p.getY(i) / 4 * 0.7); return q; });
    return g; };
  // ---- where things stand
  const STAT = ['statue0', 'statue1'], GRV = ['grave0', 'grave1', 'grave2'];
  G3.OUT = { wild: { statue: 2, ruin: 3, rubble: 3, yard: 7, gibbet: 5, thorns: 3 }, barrens: { statue: 3, ruin: 5, rubble: 6, yard: 3, gibbet: 4 }, weald: { statue: 6, ruin: 5, rubble: 4, yard: 4, gibbet: 2, thorns: 5 }, steppe: { statue: 3, ruin: 4, rubble: 6, yard: 3, gibbet: 6 }, rimefold: { statue: 4, ruin: 5, rubble: 4, yard: 5, gibbet: 3 } };
  G3.plan = function (z) {
    const L = z._g3 = [], r = RNG((G.seed || 1) * 97 + [...z.id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 13)), pk = a => a[Math.floor(r() * a.length)], put = (k, x, zz, rot, s = 1, o) => { const d = { k, x, z: zz, rot, s, ...o }; L.push(d); return d; };
    const O = this.OUT[z.id];
    if (O) {
      if (z._nat) z._nat = z._nat.filter(d => { if (!/^(statue|stone_tall|stone_large|rock_tall)/.test(d.k)) return true; put(r() < 0.35 ? pk(STAT) : r() < 0.5 ? 'rubble' : pk(GRV), d.x, d.z, d.rot, 0.9 + r() * 0.3); return false; });
      const W = z.W, walk = (x, y) => isWalk(z, x, y), solid = (x, y) => x > 0 && y > 0 && x < W - 1 && y < z.H - 1 && !walk(x, y), edge = []; const busy = [...z.spec.objects, ...z.npcs || [], ...z.spec.torches];
      for (let y = 2; y < z.H - 2; y++) for (let x = 2; x < W - 2; x++) if (solid(x, y)) for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (walk(x + dx, y + dy) && walk(x + 2 * dx, y + 2 * dy)) { edge.push([x, y, dx, dy]); break; }
      const used = [], gone = new Set(), spot = rad => { for (let t = 0; t < 60; t++) { const e = pk(edge); if (!e) return null; const X = tw(e[0]), Z = tw(e[1]); if (used.some(u => Math.hypot(u[0] - X, u[1] - Z) < u[2] + rad) || busy.some(b => Math.hypot(b.x - X, b.z - Z) < rad + 2.5)) continue; used.push([X, Z, rad]); return { x: X, z: Z, rot: Math.atan2(e[2], e[3]), e }; } return null; };
      const clear = (x, zz, rad) => { for (const d of z.spec.decor) if ((d.k === 'tree' || d.k === 'rock') && Math.hypot(d.x - x, d.z - zz) < rad) gone.add(d); };
      for (let i = 0; i < O.statue; i++) { const p = spot(5); if (p) { put(pk(STAT), p.x, p.z, p.rot, 1.25); clear(p.x, p.z, 1.6); const s = Math.cos(p.rot), c = -Math.sin(p.rot); for (const k of [-1, 1]) put('candles', p.x + s * k * 0.75 + Math.sin(p.rot) * 0.7, p.z + c * k * 0.75 + Math.cos(p.rot) * 0.7, r() * 6, 1, { flame: 1 }); } }
      for (let i = 0; i < O.ruin; i++) { const p = spot(6); if (p) { put('ruin', p.x, p.z, p.rot, 1.15 + r() * 0.2); clear(p.x, p.z, 2.2); } }
      for (let i = 0; i < O.rubble * 2; i++) { const p = spot(3); if (p) put('rubble', p.x, p.z, r() * TAU, 0.8 + r() * 0.4); }
      for (let i = 0; i < O.gibbet; i++) { const p = spot(6); if (p) { put('gibbet', p.x, p.z, p.rot - 0.4 + r() * 0.8, 1.1); clear(p.x, p.z, 1.5); put('bones', p.x + Math.sin(p.rot) * 1.4, p.z + Math.cos(p.rot) * 1.4, r() * 6, 0.8); } }
      for (let i = 0; i < (O.thorns || 0); i++) { const p = spot(3); if (p) put('thorns', p.x, p.z, r() * TAU, 1.1 + r() * 0.5); }
      // little graveyards: two rows of leaning stones on the closed ground beside the path, iron railings behind them
      for (let i = 0; i < O.yard; i++) { const p = spot(6); if (!p) continue; const [ex, ey, dx, dy] = p.e, lx = dy ? 1 : 0, ly = dx ? 1 : 0; let any = 0;
        for (let a = -2; a <= 2; a++) for (let b = 0; b <= 1; b++) { const X = ex + lx * a - dx * b, Y = ey + ly * a - dy * b; if (!solid(X, Y)) continue; const x = tw(X), zz = tw(Y); clear(x, zz, 1.3); if (r() < 0.8) { put(pk(GRV), x + (r() - 0.5) * 0.6, zz + (r() - 0.5) * 0.5, p.rot + (r() - 0.5) * 0.35, 0.95 + r() * 0.25, { tilt: (r() - 0.5) * 0.22 }); any++; } if (b === 1) put('fence', x - dx * 1.15, zz - dy * 1.15, p.rot, 0.96); }
        if (any) put('candles', p.x + dx * 0.8, p.z + dy * 0.8, r() * 6, 1, { flame: 1 }); }
      if (gone.size) z.spec.decor = z.spec.decor.filter(d => !gone.has(d));
    } else if (z._dp) { // dungeons: part of the furniture along the walls becomes tombs, watchers and fire bowls on the very same tiles
      const hot = z.id.startsWith('forge'); z._dp = z._dp.filter(d => {
        if (d.k === 'candle_triple') { put('candles', d.x, d.z, d.rot, 1, { flame: 1 }); return false; }
        const c = DPROPS.KIND[d.k]; if (!c || c[1] !== 'wall') { if (d.k === 'rocks_small' && r() < 0.6) { put('bones', d.x, d.z, d.rot, 0.9); return false; } return true; }
        const v = r(); if (v > 0.72) return true; const q = Math.round(d.rot / (Math.PI / 2)) * Math.PI / 2;
        if (v < 0.26 && !hot) put('sarcophagus', d.x, d.z, q + Math.PI / 2, 0.86); else if (v < 0.5) put(pk(STAT), d.x, d.z, q, 0.98); else if (v < 0.64) put('brazier', d.x, d.z, r() * 6, 1, { flame: 2 }); else put('rubble', d.x, d.z, r() * 6, 0.62);
        return false; });
    }
  };
  generateZone = wrap(generateZone, function (orig, id) { const z = orig(id); try { G3.plan(z); } catch (e) { console.warn('gothic plan', e); } return z; });
  buildZone = wrap(buildZone, function (orig, z) {
    // the towns' toy conifers become the same bare trees as the wilds
    for (const d of z.spec.decor) if (d.k === 'kkm' && /^trees?_/.test(d.m || '')) { d.k = 'tree'; d.s = 0.85 + (Math.abs(Math.sin(d.x * 7.1 + d.z * 3.3))) * 0.35; }
    G3.batch = true; G3.zid = z.id; try { orig(z); } finally { G3.batch = false; }
    try {
      const grp = z.group, list = [...(z._g3 || [])], r = RNG(z.W * 7 + z.id.length); if (!grp) return;
      for (const d of z.spec.decor) if (OLD[d.k]) list.push({ k: d.k === 'grave' ? GRV[Math.floor(r() * 3)] : OLD[d.k], x: d.x, z: d.z, rot: d.rot || 0, s: d.k === 'pillar' ? 1.02 : 1, tilt: d.k === 'grave' ? (r() - 0.5) * 0.2 : 0 });
      for (const t of z.spec.torches) if (t.free) list.push({ k: 'torchpole', x: t.x, z: t.z, rot: t.rot || 0, s: 1 });
      const by = new Map(), CH = 26; for (const d of list) { const k = d.k + '|' + Math.floor(d.x / CH) + ',' + Math.floor(d.z / CH); (by.get(k) || by.set(k, []).get(k)).push(d); }
      const o = new THREE.Object3D(), root = new THREE.Group(); root.name = 'gothic';
      for (const [key, L] of by) { const k = key.split('|')[0], im = new THREE.InstancedMesh(G3.geo[k], G3.mat(G3.kind[k], z.id), L.length);
        L.forEach((d, i) => { o.position.set(d.x, 0, d.z); o.rotation.set(d.tilt || 0, d.rot || 0, (d.tilt || 0) * 0.6); o.scale.setScalar(d.s || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
        im.computeBoundingSphere(); im.receiveShadow = true; im.castShadow = !['bones', 'candles', 'thorns'].includes(k); im.matrixAutoUpdate = false; root.add(im); }
      for (const d of z._g3 || []) if (d.flame === 1) { flameSprite(root, d.x, 0.5, d.z, 0.24); flameSprite(root, d.x + 0.16, 0.36, d.z - 0.06, 0.18); } else if (d.flame === 2) { flameSprite(root, d.x, 1.5, d.z, 1.3); (z.flames || (z.flames = [])).push({ x: d.x, z: d.z, y: 1.7, ph: Math.random() * 10 }); }
      grp.add(root); collectFlames(root, z);
      // trees and crags: three shapes each, one per chunk
      let i = 0; grp.traverse(m => { if (!m.isInstancedMesh || m.parent === root) return; const k = m.geometry.userData.g3; if (k !== 'tree0' && k !== 'rock0') return; const v = i++ % 3; m.geometry = G3.geo[(k === 'tree0' && !m.castShadow && G3.geo['treeF' + v] ? 'treeF' : k.slice(0, -1)) + v]; m.material = G3.mat(G3.kind[k], z.id); m.computeBoundingSphere(); });
    } catch (e) { console.warn('gothic zone', e); }
  });
}
// ---- 2. the ground ----
const GRND = {
  // region: [saturation, brightness, contrast, damp]
  Z: { town: [0.72, 1.6, 1.12, 0.3], wild: [0.8, 1.6, 1.15, 0.3], barrens: [0.55, 0.52, 1.25, 0.1], weald: [0.75, 1.5, 1.15, 0.3], steppe: [0.85, 1.7, 1.1, 0.0], rimefold: [0.16, 0.72, 0.95, 0.25], saltreach: [0.6, 0.6, 1.2, 0.25], stillhold: [0.7, 1.15, 1.15, 0.4], emberfall: [0.8, 1.9, 1.05, 0], forge1: [0.85, 2.3, 1.05, 0], forge2: [0.85, 2.3, 1.05, 0], pyre: [0.85, 2.1, 1.05, 0], lastlight: [0.22, 0.72, 1.05, 0.3], rimedeep: [0.3, 1.1, 1.05, 0.3], rimedeep2: [0.3, 1.1, 1.05, 0.3], spire: [0.25, 1.05, 1.05, 0.3], riftheart: [0.35, 1.1, 1.05, 0.3], def: [0.78, 1.3, 1.12, 0.3] },
  noise: null,
  tex() { if (this.noise) return this.noise; const N = 128, a = new Uint8Array(N * N * 4), r = RNG(9091), g = []; for (let o = 0; o < 5; o++) { const k = 4 << o, v = new Float32Array(k * k); for (let i = 0; i < k * k; i++) v[i] = r(); g.push([k, v]); }
    const sm = t => t * t * (3 - 2 * t); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, w = 0, am = 1; for (const [k, v] of g) { const u = x / N * k, q = y / N * k, i = Math.floor(u), j = Math.floor(q), f = sm(u - i), h = sm(q - j), at = (I, J) => v[(J % k) * k + I % k]; s += am * ((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - h) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * h); w += am; am *= 0.55; }
      const n = clamp((s / w - 0.5) * 1.9 + 0.5, 0, 1) * 255, o = (y * N + x) * 4; a[o] = a[o + 1] = a[o + 2] = n; a[o + 3] = 255; }
    const t = new THREE.DataTexture(a, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return this.noise = t; },
  skin(m, id, laid) { // laid = a floor with a pattern, which must not be mixed with a turned copy of itself
    if (!m || m.userData.grnd) return; m.userData.grnd = 1; const p = this.Z[id] || this.Z.def, U = { gN: { value: this.tex() }, gP: { value: new THREE.Vector4(...p) }, gS: { value: laid ? 1 : 0 } }, prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vGw;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vGw; uniform sampler2D gN; uniform vec4 gP; uniform float gS; float gWet, gH, gB;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        vec2 gu = vMapUv; vec4 ga = texture2D(map, gu), gb = texture2D(map, mat2(0.829, -0.559, 0.559, 0.829) * gu * 0.83 + vec2(0.37, 0.61));
        vec3 gn = texture2D(gN, vGw.xz * 0.021).rgb; float g1 = gn.r, g2 = texture2D(gN, vGw.zx * 0.0083 + 0.31).r;
        const vec3 LW = vec3(0.3, 0.59, 0.11); float la = dot(ga.rgb, LW), lb = dot(gb.rgb, LW);
        float gk = gS > 0.5 ? 0.0 : smoothstep(-0.14, 0.14, g1 - 0.5 + (lb - la) * 0.35);
        vec3 gc = mix(ga.rgb, gb.rgb, gk); gH = mix(la, lb, gk); gB = gS > 0.5 ? dot(texture2D(map, gu, 1.7).rgb, LW) : gH;
        gc = mix(vec3(gH), gc, gP.x) * gP.y; gc = max(vec3(0.0), (gc - 0.16) * gP.z + 0.16);
        gc *= mix(0.5, 1.22, smoothstep(0.22, 0.72, g2)) * mix(0.82, 1.1, g1);
        gWet = smoothstep(0.62, 0.82, g2 * 0.55 + g1 * 0.45 - gH * 0.25) * gP.w; gc *= 1.0 - 0.45 * gWet;
        diffuseColor.rgb *= gc;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.5, gWet * (1.0 - gH * 0.6));')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition); float hx = dFdx(gB), hy = dFdy(gB); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); vec3 gr = sign(dt) * (hx * r1 + hy * r2);
          normal = normalize(abs(dt) * normal + gr * 0.16 * (1.0 - gWet * 0.8)); }`); };
    m.customProgramCacheKey = () => 'grnd131'; m.needsUpdate = true;
  },
};
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { const m = GTEX.mats[z.id], S = z._tw || z.id; if (m) GRND.skin(m, S, /^(glass|crypt)$/.test((GTEX.Z[z.id] || [''])[0])); if (z._tw) z.group.traverse(o => { const q = o.isMesh && o.material; if (q && q.isMeshStandardMaterial && q.alphaMap && q.map && q.transparent && !q.normalMap && q.roughness > 0.8) GRND.skin(q, S); }); } catch (e) { console.warn('ground skin', e); } });
// ---- 3. light and colour ----
{ const S = (id, o) => { if (ZONE_LIGHT[id]) Object.assign(ZONE_LIGHT[id], o); };
  S('town', { hemi: [0x8a90ac, 0x3a2e24, 1.95], sun: [0xc2caea, 2.4], fog: [0x0a0c14, 0.019] });
  S('wild', { hemi: [0x7a849e, 0x26201a, 1.85], sun: [0xbcc6e4, 2.5], fog: [0x0a0e16, 0.020] });
  S('barrens', { hemi: [0x98a0b0, 0x4a4036, 1.15], sun: [0xf0dcc0, 1.7], fog: [0x1a181a, 0.017] });
  S('weald', { hemi: [0x84927e, 0x282a22, 1.5], sun: [0xc6d4b4, 2.0], fog: [0x0e130e, 0.021] });
  S('steppe', { hemi: [0x94705e, 0x2a100a, 1.6], sun: [0xffb084, 2.1] });
  S('rimefold', { hemi: [0x98a2b2, 0x2a2e36, 1.25], sun: [0xd8e0ee, 1.7], fog: [0x101827, 0.021] });
  S('saltreach', { hemi: [0xa8b2c0, 0x4e4a42, 1.3], sun: [0xf4dfc0, 1.75], fog: [0x323c46, 0.014], bg: 0x323c46 });
  S('stillhold', { hemi: [0x86967f, 0x262c20, 1.6], sun: [0xcbd8aa, 1.9], fog: [0x182016, 0.018] });
  S('emberfall', { hemi: [0x9a7a6c, 0x3a1a12, 1.7], sun: [0xffc09a, 1.9] });
  S('lastlight', { hemi: [0x98acc8, 0x303a4a, 1.25], sun: [0xd4e2f8, 1.6], fog: [0x1a2536, 0.017], bg: 0x1a2536 });
  // a wider pool of lantern light round the hero where the ground is dark
  for (const [id, v] of [['town', 15], ['wild', 20], ['weald', 18], ['steppe', 20], ['stillhold', 15], ['emberfall', 18], ['forge1', 40], ['forge2', 40], ['pyre', 36]]) { const L = ZONE_LIGHT[id]; if (L) { L.plight = [L.plight[0], v, Math.max(17, L.plight[2])]; if (v > 30) L.hemi = [L.hemi[0], L.hemi[1], L.hemi[2] * 1.7]; } }
  // shadows cool and a little drained, fire and gold keep their colour: folded into the tone mapping every material already runs
  const K = 'tonemapping_pars_fragment', src = THREE.ShaderChunk[K], i = src.indexOf('vec3 ACESFilmicToneMapping'), j = src.indexOf('return saturate( color );', i);
  if (i > 0 && j > 0) THREE.ShaderChunk[K] = src.slice(0, j) + `color = saturate( color ); float gl131 = dot( color, vec3( 0.3, 0.59, 0.11 ) ), gm131 = max( color.r, max( color.g, color.b ) );
	color = mix( vec3( gl131 ), color, mix( 0.74, 1.04, smoothstep( 0.02, 0.45, gm131 ) ) ); color *= mix( vec3( 0.93, 0.985, 1.08 ), vec3( 1.03, 1.0, 0.95 ), smoothstep( 0.0, 0.5, gl131 ) );
	color = mix( color, color * color * ( 3.0 - 2.0 * color ), 0.12 );\n\t` + src.slice(j);
}
// ---- 4. lava with a rounded, cooling shore instead of stepped tiles ----
G3.lava = function (z) {
  const old = z._lavaMesh; if (!old || old.userData.g3) return; const W = z.W, H = z.H, K = 4, w = W * K, h = H * K; let a = new Float32Array(w * h);
  for (const i of z._lava) { const x = (i % W) * K, y = ((i / W) | 0) * K; for (let q = 0; q < K; q++) a.fill(1, (y + q) * w + x, (y + q) * w + x + K); }
  // two box blurs round the corners off
  for (let n = 0; n < 2; n++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const b = new Float32Array(w * h); for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += a[(y + dy * k) * w + x + dx * k]; b[y * w + x] = s / 5; } a = b; }
  const px = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { px[i * 4] = a[i] * 255; px[i * 4 + 3] = 255; }
  const mask = new THREE.DataTexture(px, w, h); mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.needsUpdate = true;
  const near = new Set(); for (const i of z._lava) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = i % W + dx, y = ((i / W) | 0) + dy; if (x >= 0 && y >= 0 && x < W && y < H) near.add(y * W + x); }
  const P = [], U = [], s = 0.22, y = 0.035; for (const i of near) { const x0 = (i % W) * T, z0 = ((i / W) | 0) * T, x1 = x0 + T, z1 = z0 + T; for (const [x, q] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) { P.push(x, y, q); U.push(x * s, q * s); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeBoundingSphere(); old.geometry.dispose(); old.geometry = g; old.userData.g3 = 1;
  const m = old.material; m.transparent = true; m.depthWrite = false; m.addEventListener('dispose', () => mask.dispose());
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { lM: { value: mask }, lN: { value: GRND.tex() }, lS: { value: new THREE.Vector2(1 / (W * T), 1 / (H * T)) } });
    sh.vertexShader = 'varying vec2 vLw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLw = position.xz;');
    sh.fragmentShader = 'varying vec2 vLw; uniform sampler2D lM, lN; uniform vec2 lS;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float ln = texture2D(lN, vLw * 0.09).r - 0.5, lf = texture2D(lN, vLw * 0.31).r - 0.5, le = texture2D(lM, vLw * lS).r + ln * 0.34 + lf * 0.16;
      float crust = smoothstep(0.62, 0.44, le + lf * 0.2); diffuseColor.rgb *= mix(0.72 + 0.5 * smoothstep(-0.3, 0.3, ln), 0.10, crust); diffuseColor.rgb += vec3(0.55, 0.13, 0.01) * smoothstep(0.10, 0.0, abs(le - 0.60)) * 0.8;
      diffuseColor.a = smoothstep(0.30, 0.42, le); if (diffuseColor.a < 0.01) discard;`); };
  m.customProgramCacheKey = () => 'g3lava'; m.needsUpdate = true;
};
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { G3.lava(z); } catch (e) { console.warn('lava', e); } });
window.__G3 = G3; window.__GRND = GRND;
