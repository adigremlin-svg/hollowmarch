// ===================== v133: the bosses, the named foes and the Act V monsters rebuilt in the dark manner =====================
// Their Meshy bodies keep the rig and the clips; the textures were repainted (assets_embed/dread/tools/grade.py) and every
// figure gets new parts here: wings, a spider's body, thorn limbs, tentacles, horns, crowns, shards, capes and real weapons.
// Parts that come from open games are in assets_embed/dread (LICENSE.txt there); the rest is built by the code below.
// Lengths in KIT are fractions of the figure's height, measured from a bone in the T-pose; +z is forward, +y is up.
const DREAD = {
  ready: false, tpl: {}, cache: {},
  // ---------- shapes: { p, i, c, e } positions, indices, colours, glow
  C3(h) { return new THREE.Color(h); },
  // a tapered tube along a curve: horns, thorns, claws, ribs. ridge: how deep the growth rings are
  horn(pts, r0, r1 = 0.001, o = {}) {
    const { c0 = '#1a1210', c1 = '#b8a688', seg = 12, rad = 6, ridge = 0.12, flat = 1 } = o, curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), F = curve.computeFrenetFrames(seg, false), P = [], I = [], C = [], a = this.C3(c0), b = this.C3(c1), v = new THREE.Vector3(), c = new THREE.Color();
    for (let s = 0; s <= seg; s++) { const t = s / seg, q = curve.getPointAt(t), r = lerp(r0, r1, Math.pow(t, 1.15)) * (1 + (s % 2 ? ridge : -ridge) * (1 - t)); c.copy(a).lerp(b, t * t).multiplyScalar(s % 2 ? 1 : 0.78);
      for (let k = 0; k < rad; k++) { const an = k / rad * TAU; v.copy(F.normals[s]).multiplyScalar(Math.cos(an) * r).addScaledVector(F.binormals[s], Math.sin(an) * r * flat).add(q); P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); if (s < seg) { const A = s * rad + k, B = s * rad + (k + 1) % rad; I.push(A, B, A + rad, B, B + rad, A + rad); } } }
    return { P, I, C };
  },
  // a pointed crystal or iron spike with hard edges
  shard(at, dir, len, r, o = {}) {
    const { c0 = '#20303c', c1 = '#cfe8f4', n = 5, mid = 0.3, flat = 1 } = o, d = new THREE.Vector3(...dir).normalize(), u = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u), A = new THREE.Vector3(...at), P = [], C = [], I = [], a = this.C3(c0), b = this.C3(c1), m = a.clone().lerp(b, 0.45);
    const ring = (h, k, q) => A.clone().addScaledVector(d, h * len).addScaledVector(u, Math.cos(k / n * TAU) * q).addScaledVector(w, Math.sin(k / n * TAU) * q * flat), tip = A.clone().addScaledVector(d, len), tri = (x, y, z, cx, cy, cz, s) => { for (const [V, K] of [[x, cx], [y, cy], [z, cz]]) { I.push(P.length / 3); P.push(V.x, V.y, V.z); C.push(K.r * s, K.g * s, K.b * s); } };
    for (let k = 0; k < n; k++) { const s = 0.8 + 0.35 * ((k * 7) % 5) / 5, x = ring(0, k, r * 0.7), y = ring(0, k + 1, r * 0.7), X = ring(mid, k, r), Y = ring(mid, k + 1, r); tri(x, y, X, a, a, m, s); tri(y, Y, X, a, m, m, s); tri(X, Y, tip, m, m, b, s); }
    return { P, I, C };
  },
  // a crown: an iron band with uneven spikes
  crown(y, z, r, n, len, o = {}) { const G = []; const pts = []; for (let k = 0; k <= 12; k++) pts.push([Math.cos(k / 12 * TAU) * r, y, z + Math.sin(k / 12 * TAU) * r]); G.push(this.horn(pts, r * 0.13, r * 0.13, { seg: 16, rad: 4, ridge: 0, c0: o.c0, c1: o.c0 }));
    for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * TAU, L = len * (k % 2 ? 0.62 : 1); G.push(this.shard([Math.cos(a) * r, y, z + Math.sin(a) * r], [Math.cos(a) * (o.flare ?? 0.35), 1, Math.sin(a) * (o.flare ?? 0.35)], L, r * 0.2, Object.assign({ n: 4 }, o))); } return G; },
  // a fan of shards behind the back
  fan(n, from, to, at, len, r, o = {}) { const G = [], R = RNG(o.seed || 5); for (let k = 0; k < n; k++) { const a = lerp(from, to, n > 1 ? k / (n - 1) : 0.5), L = len * (0.65 + 0.5 * R()) * (o.peak ? 1 - 0.45 * Math.abs(k / (n - 1) * 2 - 1) : 1); G.push(this.shard([at[0] + Math.sin(a) * (o.gap || 0.02), at[1] + Math.cos(a) * (o.gap || 0.02), at[2]], [Math.sin(a), Math.cos(a), o.back ?? -0.55], L, r * (0.7 + 0.5 * R()), o)); } return G; },
  claws(s, len, o = {}) { const G = []; for (let k = 0; k < 4; k++) { const z = (k - 1.5) * 0.011; G.push(this.horn([[s * 0.035, 0.004, z], [s * (0.035 + len * 0.55), 0.008, z * 1.4], [s * (0.035 + len), -len * 0.35, z * 1.7]], 0.0055, 0.0006, Object.assign({ seg: 6, rad: 5, ridge: 0 }, o))); } return G; },
  merge(list) { const P = [], I = [], C = []; for (const g of list.flat(3)) { const b = P.length / 3; for (const x of g.P) P.push(x); for (const x of g.C) C.push(x); for (const x of g.I) I.push(x + b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; },
  mat(n) {
    this._m = this._m || {}; if (this._m[n]) return this._m[n]; const S = (o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.75, metalness: 0.05 }, o));
    return this._m[n] = { bone: () => S({}), iron: () => S({ roughness: 0.45, metalness: 0.55 }), ice: () => S({ roughness: 0.25, emissive: 0x1c4458, emissiveIntensity: 0.8 }), violet: () => S({ roughness: 0.3, emissive: 0x4a1668, emissiveIntensity: 1 }), ember: () => S({ roughness: 0.6, emissive: 0x7a2406, emissiveIntensity: 1 }), salt: () => S({ roughness: 0.55, emissive: 0x201c18 }), flesh: () => S({ roughness: 0.5 }) }[n]();
  },
  // limbs that move: all chains of one figure are one skinned mesh. L: { at, dir, up, n, len, r0, r1, bend, c0, c1, thorns }
  limbs(H, list, mat) {
    const P = [], I = [], C = [], SI = [], SW = [], bones = [], chains = [], a = new THREE.Color(), b = new THREE.Color(), c = new THREE.Color(), rad = 6;
    for (const L of list) {
      a.set(L.c0 || '#1c1010'); b.set(L.c1 || '#b08a70'); const d = new THREE.Vector3(...L.dir).normalize(), q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), ch = []; const sl = L.len / L.n * H;
      for (let k = 0; k <= L.n; k++) { const bn = new THREE.Bone(); if (k) { bn.position.y = sl; ch[k - 1].add(bn); } else { bn.position.set(L.at[0] * H, L.at[1] * H, L.at[2] * H); bn.quaternion.copy(q0); } ch.push(bn); bones.push(bn); }
      const first = bones.length - L.n - 1, base = P.length / 3, rings = L.n * 3, M = new THREE.Matrix4().compose(ch[0].position, q0, new THREE.Vector3(1, 1, 1)), v = new THREE.Vector3();
      const add = (x, y, z, col) => { v.set(x, y, z).applyMatrix4(M); P.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); const f = clamp(y / sl, 0, L.n), k = Math.floor(f), t = f - k; SI.push(first + k, first + Math.min(L.n, k + 1), 0, 0); SW.push(1 - t, t, 0, 0); };
      for (let s = 0; s <= rings; s++) { const t = s / rings, r = lerp(L.r0, L.r1, t) * H * (1 + (s % 3 === 0 ? 0.28 : 0) * (L.knob ?? 1)); c.copy(a).lerp(b, t * t).multiplyScalar(s % 3 === 0 ? 1.15 : 0.85); for (let k = 0; k < rad; k++) { const an = k / rad * TAU; add(Math.cos(an) * r, t * L.n * sl, Math.sin(an) * r, c); if (s < rings) { const A = base + s * rad + k, B = base + s * rad + (k + 1) % rad; I.push(A, A + rad, B, B, A + rad, B + rad); } } }
      if (L.thorns) { const R = RNG(9 + base); for (let k = 0; k < L.thorns; k++) { const t = 0.12 + 0.8 * k / L.thorns, an = R() * TAU, r = lerp(L.r0, L.r1, t) * H, y = t * L.n * sl, w = r * 0.55, l = r * 2.6, o = P.length / 3; for (let j = 0; j < 3; j++) add(Math.cos(an + (j - 1) * 0.5) * r * 0.8, y + (j === 1 ? w : -w), Math.sin(an + (j - 1) * 0.5) * r * 0.8, a); add(Math.cos(an) * l, y + l * 0.5, Math.sin(an) * l, b); I.push(o, o + 1, o + 3, o + 1, o + 2, o + 3, o + 2, o, o + 3); } }
      const ax = new THREE.Vector3(...(L.up || [0, 0, 1])).applyQuaternion(q0.clone().invert()).normalize(); chains.push({ ch, q0, L, ax: new THREE.Vector3(0, 1, 0).cross(ax).normalize(), ph: chains.length * 1.7 });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.SkinnedMesh(g, mat); for (const x of chains) m.add(x.ch[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones), m.matrixWorld.clone()); m.frustumCulled = false; m.castShadow = true; m.userData.chains = chains; return m;
  },
  // a torn cape or veil: columns of cloth of uneven length
  cloth(H, o) {
    const nx = 9, ny = 9, P = [], I = [], C = [], a = this.C3(o.c0 || '#2a0806'), b = this.C3(o.c1 || '#0a0606'), c = new THREE.Color(), R = RNG(o.seed || 3), L = []; for (let i = 0; i < nx; i++) L.push(o.len * (0.68 + 0.32 * R()) * (i % 2 ? 1 : 0.86));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = i / (nx - 1) * 2 - 1, t = j / (ny - 1), w = lerp(o.w0, o.w1, Math.pow(t, 0.7)); P.push(u * w * H, -t * L[i] * H, (-0.012 - (1 - u * u) * (o.belly ?? 0.03) - t * (o.trail ?? 0.05)) * H); c.copy(a).lerp(b, t).multiplyScalar(1.5 + 0.9 * R()); C.push(c.r, c.g, c.b); if (i < nx - 1 && j < ny - 1 && !(j > ny - 4 && R() < 0.22)) { const A = j * nx + i; I.push(A, A + nx, A + 1, A + 1, A + nx, A + nx + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, this._cl = this._cl || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; m.userData = { P0: Float32Array.from(P), nx, ny, H }; return m;
  },
  // ---------- what every figure wears
  KIT: {
    matriarch(k) {
      const T = { c0: '#241010', c1: '#c4a07c' }; for (const s of [-1, 1]) {
        k.limb('Spine2', { at: [s * 0.025, 0.02, -0.03], dir: [s * 0.85, 0.75, -0.55], up: [s * 0.1, -0.9, 0.9], n: 4, len: 0.62, r0: 0.02, r1: 0.003, bend: 0.62, thorns: 12, ...T });
        k.limb('Spine1', { at: [s * 0.025, 0.0, -0.03], dir: [s * 1.0, 0.12, -0.5], up: [s * 0.05, -0.8, 1], n: 4, len: 0.52, r0: 0.017, r1: 0.003, bend: 0.55, thorns: 10, ...T });
        k.add(s < 0 ? 'RightHand' : 'LeftHand', 'bone', k.D.claws(s, 0.06, T)); k.add(s < 0 ? 'RightArm' : 'LeftArm', 'bone', [0, 1, 2].map(i => k.D.horn([[s * (i * 0.018 - 0.01), 0.01, -0.01], [s * (i * 0.024), 0.05 + 0.012 * i, -0.02], [s * (i * 0.034 + 0.01), 0.1 - 0.012 * i, -0.012]], 0.01, 0.001, T))); }
      k.eyes(0xb0ff50); },
    regent(k) {
      const G = { c0: '#16283a', c1: '#d8f2ff' }; k.add('Spine2', 'ice', k.D.fan(9, -1.5, 1.5, [0, 0.0, -0.035], 0.3, 0.02, { ...G, back: -0.4, peak: 1, gap: 0.03 }));
      for (const s of [-1, 1]) { k.add(s < 0 ? 'RightArm' : 'LeftArm', 'ice', [0, 1, 2, 3].map(i => k.D.shard([s * (0.018 * i - 0.02), 0.012, (i % 2 ? 0.012 : -0.014)], [s * (0.25 + 0.3 * i), 1, i % 2 ? 0.25 : -0.3], 0.13 - 0.018 * i, 0.014, G))); k.add(s < 0 ? 'RightForeArm' : 'LeftForeArm', 'ice', [0, 1].map(i => k.D.shard([s * (0.04 + 0.045 * i), 0.01, 0], [s * 0.5, 1, -0.3], 0.07, 0.009, G))); }
      k.weapon('sword4', 0.62, 0xffffff, 0x4a90c0); k.eyes(0x9fe8ff); },
    hollowking(k) {
      k.skull(1.32, '#d8c8a4'); const G = { c0: '#2c2114', c1: '#c79a4a' }; k.add('Head', 'iron', k.D.crown(0.088, 0.006, 0.047, 9, 0.085, { ...G, flare: 0.28 }));
      for (const s of [-1, 1]) k.add(s < 0 ? 'RightArm' : 'LeftArm', 'iron', [0, 1, 2].map(i => k.D.shard([s * (0.022 * i - 0.02), 0.012, 0], [s * (0.2 + 0.35 * i), 1, -0.15], 0.1 - 0.016 * i, 0.012, { c0: '#1c1712', c1: '#8c7a5c', n: 4 })));
      k.cloth('Spine2', [0, 0.045, -0.04], { w0: 0.1, w1: 0.17, len: 0.66, c0: '#4a0c0a', c1: '#120404' }); k.weapon('hammer', 0.6, 0xb8a080); k.eyes(0xff6a20); },
    unwept(k) {
      k.float = 0.45; const T = { c0: '#30323c', c1: '#0c0c12', knob: 0, r0: 0.03, r1: 0.002, n: 5, bend: 0.16 }; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; k.limb('Hips', { at: [Math.cos(a) * 0.035, -0.2, Math.sin(a) * 0.03], dir: [Math.cos(a) * 0.35, -1, Math.sin(a) * 0.3 - 0.35], up: [Math.cos(a), 0, Math.sin(a) - 0.6], len: 0.36 + 0.06 * (i % 3), ...T }); }
      k.halo('Head', [0, 0.1, -0.02], 0.13, 11, 0.055, { c0: '#8a90a0', c1: '#f4f8ff' }, 'ice'); k.cloth('Head', [0, 0.1, -0.03], { w0: 0.045, w1: 0.13, len: 0.5, c0: '#5c606c', c1: '#14141c', belly: 0.02, trail: 0.12, seed: 8 });
      for (const s of [-1, 1]) k.add(s < 0 ? 'RightHand' : 'LeftHand', 'bone', k.D.claws(s, 0.05, { c0: '#3a3c46', c1: '#c8ccd8' })); k.eyes(0xbfefff); },
    sovereign(k) {
      const G = { c0: '#120a08', c1: '#6a4a3a' }; k.wings('Spine2', [0, 0.02, -0.05], 0.9, '#4a2018', 0x5a1a04);
      for (const s of [-1, 1]) { k.add('Head', 'bone', k.D.horn([[s * 0.026, 0.07, 0.0], [s * 0.075, 0.09, -0.012], [s * 0.105, 0.135, 0.004], [s * 0.088, 0.19, 0.045]], 0.019, 0.001, { c0: '#0e0807', c1: '#a07a5c', seg: 16, rad: 7, ridge: 0.16 })); k.add(s < 0 ? 'RightArm' : 'LeftArm', 'ember', [0, 1, 2, 3].map(i => k.D.horn([[s * (0.02 * i - 0.03), 0.01, 0], [s * (0.028 * i - 0.02), 0.06, -0.008], [s * (0.042 * i - 0.01), 0.115 - 0.014 * i, 0.012]], 0.012, 0.001, { c0: '#ff7a20', c1: '#241210' }))); }
      k.limb('Hips', { at: [0, 0.01, -0.04], dir: [0, -0.55, -1], up: [0, 1, -0.4], n: 6, len: 0.62, r0: 0.026, r1: 0.004, bend: 0.2, thorns: 14, c0: '#1c100c', c1: '#7a3018' });
      k.weapon('sword3', 0.66, 0x8a6a58, 0xff5a10); k.eyes(0xffa030); },
    maelis(k) {
      const T = { c0: '#120c18', c1: '#7a5a8c', knob: 0.6, n: 6, bend: 0.3, r0: 0.02, r1: 0.003 }; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.limb('Spine1', { at: [s * 0.03, 0.03 * i, -0.05], dir: [s * (0.9 - 0.2 * i), -0.25 + 0.6 * i, -0.7], up: [s * 0.25, 0.8 - 0.5 * i, 0.9], len: 0.62 - 0.04 * i, ...T });
      k.halo('Spine2', [0, 0.1, -0.075], 0.12, 9, 0.045, { c0: '#3a1c54', c1: '#d8a0ff' }, 'violet', true); k.eyes(0xc890ff); },
    riftmother(k) {
      k.spider(0.7, '#e0c8f0'); const T = { c0: '#1c1020', c1: '#d8b8cc' }; for (const s of [-1, 1]) { k.add('Head', 'bone', [0, 1, 2].map(i => k.D.horn([[s * 0.02, 0.055 + 0.012 * i, -0.012], [s * (0.06 + 0.012 * i), 0.085 + 0.03 * i, -0.03], [s * (0.07 + 0.004 * i), 0.13 + 0.045 * i, -0.012]], 0.009, 0.001, T))); k.add(s < 0 ? 'RightHand' : 'LeftHand', 'bone', k.D.claws(s, 0.065, T));
        k.limb('Spine2', { at: [s * 0.03, 0.02, -0.03], dir: [s * 0.8, 0.8, -0.4], up: [s * 0.1, -0.9, 0.9], n: 3, len: 0.4, r0: 0.014, r1: 0.002, bend: 0.75, ...T }); } k.eyes(0xff70d8); },
    abbess(k) {
      const T = { c0: '#141816', c1: '#8a9484' }; k.float = 0.14; k.halo('Head', [0, 0.075, -0.02], 0.075, 10, 0.05, { c0: '#1a1c18', c1: '#90907c' }, 'iron', true); k.cloth('Head', [0, 0.095, -0.025], { w0: 0.04, w1: 0.12, len: 0.5, c0: '#20302c', c1: '#060a0a', belly: 0.02, trail: 0.08, seed: 5 });
      for (const s of [-1, 1]) k.add(s < 0 ? 'RightHand' : 'LeftHand', 'bone', k.D.claws(s, 0.06, T)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.8; k.limb('Hips', { at: [Math.cos(a) * 0.04, -0.18, Math.sin(a) * 0.04], dir: [Math.cos(a) * 0.4, -1, Math.sin(a) * 0.4 - 0.2], up: [Math.cos(a), 0, Math.sin(a)], n: 4, len: 0.3, r0: 0.02, r1: 0.002, bend: 0.2, knob: 0, c0: '#26382c', c1: '#0c1410' }); } k.eyes(0xaaf4ff); },
    salthag(k) {
      const S = { c0: '#6a5c50', c1: '#fff4e4' }, B = { c0: '#2a1e16', c1: '#c8b48c' }; k.add('Spine2', 'salt', k.D.fan(10, -1.3, 1.3, [0, 0.03, -0.045], 0.15, 0.016, { ...S, back: -0.9, seed: 11 }));
      for (const s of [-1, 1]) { k.add('Head', 'bone', [k.D.horn([[s * 0.025, 0.05, 0], [s * 0.08, 0.1, -0.01], [s * 0.085, 0.19, 0.01]], 0.01, 0.001, B), k.D.horn([[s * 0.07, 0.09, -0.008], [s * 0.115, 0.115, 0.01], [s * 0.13, 0.165, 0.02]], 0.006, 0.001, B)]); k.add(s < 0 ? 'RightArm' : 'LeftArm', 'salt', [0, 1, 2].map(i => k.D.shard([s * 0.02 * i, 0.01, 0.01 - 0.015 * i], [s * 0.5 * i, 1, -0.3], 0.08 - 0.012 * i, 0.013, S))); k.add(s < 0 ? 'RightHand' : 'LeftHand', 'bone', k.D.claws(s, 0.055, B)); } k.eyes(0xbfe8ff); },
    bogcrone(k) {
      const B = { c0: '#1a1c10', c1: '#a8a070' }; for (const s of [-1, 1]) { k.add('Head', 'bone', [k.D.horn([[s * 0.025, 0.05, 0], [s * 0.09, 0.08, -0.02], [s * 0.12, 0.16, -0.01]], 0.011, 0.001, B), k.D.horn([[s * 0.085, 0.08, -0.018], [s * 0.13, 0.085, 0.01], [s * 0.16, 0.12, 0.03]], 0.006, 0.001, B)]); k.add(s < 0 ? 'RightHand' : 'LeftHand', 'bone', k.D.claws(s, 0.055, B));
        k.limb('Spine2', { at: [s * 0.03, 0.0, -0.03], dir: [s * 0.7, 0.8, -0.6], up: [s * 0.2, -0.8, 0.6], n: 3, len: 0.32, r0: 0.014, r1: 0.002, bend: 0.5, thorns: 5, ...B }); } k.eyes(0xc8ff40); },
    huntress(k) {
      const B = { c0: '#1e1a18', c1: '#d0c4ac' }; for (const s of [-1, 1]) { k.add('Head', 'bone', [k.D.horn([[s * 0.028, 0.085, -0.01], [s * 0.075, 0.135, -0.05], [s * 0.085, 0.22, -0.05]], 0.011, 0.001, B), k.D.horn([[s * 0.068, 0.12, -0.042], [s * 0.115, 0.15, -0.02], [s * 0.12, 0.2, 0.0]], 0.007, 0.001, B), k.D.horn([[s * 0.08, 0.165, -0.052], [s * 0.115, 0.195, -0.07], [s * 0.115, 0.24, -0.075]], 0.006, 0.001, B)]);
        k.add(s < 0 ? 'RightArm' : 'LeftArm', 'bone', [0, 1, 2].map(i => k.D.horn([[s * (0.02 * i - 0.01), 0.01, 0], [s * (0.026 * i), 0.05, -0.015], [s * (0.036 * i + 0.01), 0.09 - 0.01 * i, -0.005]], 0.01, 0.001, B))); } k.eyes(0x9fe8ff); },
    riftguard(k) {
      const G = { c0: '#0c0a12', c1: '#8a7c9c' }, V = { c0: '#24103a', c1: '#e0a0ff' }; for (const s of [-1, 1]) { k.add('Head', 'iron', k.D.horn([[s * 0.026, 0.075, 0], [s * 0.08, 0.1, -0.01], [s * 0.1, 0.17, 0.02]], 0.014, 0.001, G)); k.add(s < 0 ? 'RightArm' : 'LeftArm', 'iron', [0, 1, 2].map(i => k.D.shard([s * (0.024 * i - 0.02), 0.012, 0], [s * (0.2 + 0.4 * i), 1, -0.1], 0.13 - 0.02 * i, 0.014, { ...G, n: 4 }))); }
      k.add('Spine2', 'violet', k.D.fan(7, -1.2, 1.2, [0, 0.0, -0.04], 0.22, 0.015, { ...V, back: -0.8, peak: 1 })); k.cloth('Spine2', [0, 0.03, -0.035], { w0: 0.08, w1: 0.13, len: 0.58, c0: '#1c0c2c', c1: '#06040a', seed: 4 }); k.weapon('sword2', 0.7, 0x8878a0, 0x7a20c0); k.eyes(0xe090ff); },
    morrow(k) {
      const S = { c0: '#3a3c2c', c1: '#a8a88a' }; k.add('LeftArm', 'bone', k.D.fan(7, -1.2, 1.2, [0.005, 0.0, 0], 0.045, 0.012, { ...S, back: 0.2, seed: 2, mid: 0.5 })); k.add('RightArm', 'iron', [0, 1, 2].map(i => k.D.shard([-(0.022 * i - 0.02), 0.012, 0], [-(0.2 + 0.4 * i), 1, 0], 0.08, 0.01, { c0: '#2a1c10', c1: '#8a6a4a', n: 4 })));
      k.cloth('Spine2', [0, 0.04, -0.035], { w0: 0.085, w1: 0.14, len: 0.6, c0: '#22302a', c1: '#080c0a', seed: 6 }); for (const s of [-1, 1]) k.limb('Spine1', { at: [s * 0.03, 0, -0.04], dir: [s * 0.8, 0.1, -0.7], up: [s * 0.2, -0.6, 0.7], n: 5, len: 0.42, r0: 0.014, r1: 0.002, bend: 0.4, knob: 0.4, c0: '#182018', c1: '#6a7c5c' });
      k.weapon('sword2', 0.55, 0x9a8a6a); k.eyes(0x9affc0); },
    frostraider(k) {
      const B = { c0: '#1a1614', c1: '#cfc2a6', seg: 9, rad: 5 }; for (const s of [-1, 1]) { k.add('Head', 'bone', k.D.horn([[s * 0.036, 0.09, 0], [s * 0.09, 0.105, 0], [s * 0.115, 0.165, 0.025]], 0.014, 0.001, B)); k.add(s < 0 ? 'RightArm' : 'LeftArm', 'bone', [0, 1, 2].map(i => k.D.horn([[s * (0.024 * i - 0.02), 0.03, 0], [s * (0.03 * i - 0.01), 0.075, -0.01], [s * (0.042 * i), 0.115 - 0.012 * i, 0]], 0.011, 0.001, B))); }
      k.trophy('Hips', [0.085, -0.01, 0.075], 0.55); k.weapon('axe', 0.42, 0x9aa0a8); k.eyes(0x9fe8ff, 0.8); },
    rimegolem(k) {
      const G = { c0: '#0e1a24', c1: '#bfe8f8' }; k.add('Spine2', 'ice', [k.D.fan(8, -1.4, 1.4, [0, 0.06, -0.12], 0.26, 0.032, { ...G, back: -0.6, gap: 0.07, seed: 21 }), k.D.fan(5, -0.9, 0.9, [0, -0.04, -0.13], 0.18, 0.026, { ...G, back: -1.1, gap: 0.05, seed: 8 })]);
      for (const s of [-1, 1]) { k.add(s < 0 ? 'RightArm' : 'LeftArm', 'ice', [0, 1, 2].map(i => k.D.shard([s * (0.04 * i - 0.02), 0.06, -0.02], [s * (0.2 + 0.35 * i), 1, -0.3], 0.2 - 0.03 * i, 0.03, G))); k.add(s < 0 ? 'RightForeArm' : 'LeftForeArm', 'ice', [0, 1].map(i => k.D.shard([s * (0.05 + 0.07 * i), 0.05, 0], [s * 0.6, 1, -0.2], 0.12, 0.022, G))); } k.eyes(0x9ff0ff, 1.2); },
    prismshade(k) {
      const V = { c0: '#24143a', c1: '#ecc8ff' }; k.float = 0.22; k.halo('Spine2', [0, 0.05, -0.07], 0.15, 7, 0.12, V, 'violet', true); for (const s of [-1, 1]) { k.add('Head', 'violet', k.D.shard([s * 0.02, 0.09, -0.01], [s * 0.5, 1, -0.3], 0.13, 0.014, V)); k.add(s < 0 ? 'RightHand' : 'LeftHand', 'violet', k.D.claws(s, 0.08, { c0: '#3a2050', c1: '#f0d0ff' })); } k.eyes(0xe8a8ff, 0.8); },
    rimefang(k) {
      const G = { c0: '#16222c', c1: '#d0eef8' }, row = (b, n, z0, z1, y, L) => k.add(b, 'ice', Array.from({ length: n }, (_, i) => [-1, 1].map(s => k.D.shard([s * 0.045, y, lerp(z0, z1, i / Math.max(1, n - 1))], [s * 0.35, 1, -0.75], L * (0.8 + 0.4 * ((i * 3) % 4) / 4), 0.022, G))));
      row('chest', 3, -0.1, 0.08, 0.06, 0.24); row('spine2', 2, -0.05, 0.08, 0.06, 0.18); for (const s of [-1, 1]) k.add('head', 'bone', k.D.horn([[s * 0.05, 0.1, 0.0], [s * 0.1, 0.17, -0.08], [s * 0.1, 0.2, -0.2]], 0.02, 0.002, { c0: '#1a1c20', c1: '#b8c0c0', seg: 9, rad: 5 })); k.eyes(0x9ff0ff, 1); },
  },
  // how bright the repainted textures are under the game's light
  BR: { sovereign: 1.8, riftmother: 1.5, maelis: 1.9, riftguard: 1.7, matriarch: 1.9, hollowking: 1.7, morrow: 1.8, regent: 1.4, frostraider: 1.7, abbess: 1.9, unwept: 1.15, huntress: 1.6, rimegolem: 1.3, rimefang: 1.5, prismshade: 1.1, salthag: 1.15 },
  async load() {
    try {
      const t0 = performance.now(); while (!(MM.ready && GLBM.SU) && performance.now() - t0 < 20000) await new Promise(r => setTimeout(r, 50));
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]); const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      for (const [k, s] of Object.entries(DREAD_DATA)) { try { const g = await new Promise((res, rej) => L.parse(b64buf(s), '', res, rej)), clips = {}; for (const a of g.animations) clips[a.name] = a; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material.roughness = 0.6; o.material.metalness = /sword|hammer|axe/.test(k) ? 0.35 : 0.05; } }); this.tpl[k] = { scene: g.scene, clips }; } catch (e) { console.warn('dread part', k, e); } }
      for (const [k, b] of Object.entries(this.BR)) { const T = MM.tpl['mm_' + k]; if (T) T.scene.traverse(o => { if (o.isMesh) { o.material.color.multiplyScalar(b); if (o.material.emissiveMap) o.material.emissiveIntensity = 1.4; } }); if (KK.MAP[k]) KK.MAP[k].eyes = null; }
      if (BEAST.REUSE.bogcrone) Object.assign(BEAST.REUSE.bogcrone, { eyes: null, tint: '#d0e09a' });
    } catch (e) { console.warn('dread parts unavailable', e); }
    this.ready = true;
  },
  tinted(src, key, f) { const id = src + '|' + key; this._tm = this._tm || new Map(); return o => { if (!o.isMesh) return; const m0 = o.material, k = id + m0.uuid; if (!this._tm.has(k)) { const m = m0.clone(); f(m); this._tm.set(k, m); } o.material = this._tm.get(k); }; },
  dress(rig, key) {
    const D = this, fn = this.KIT[key]; if (!fn || !this.ready) return rig; const inner = rig.inner, h = rig.C.h, keep = [];
    inner.traverse(o => { keep.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); }); inner.traverse(o => { if (o.isSkinnedMesh) o.skeleton.pose(); }); rig.root.updateMatrixWorld(true);
    // the T-pose size of this figure
    let H = this.cache[key + '#H']; if (!H) { const bx = new THREE.Box3(); inner.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); bx.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } }); H = this.cache[key + '#H'] = bx.max.y - bx.min.y; }
    const X = rig.dread = { t: Math.random() * 9, limbs: [], cloth: [], mix: [], halo: [], hit: 0 }, bone = n => inner.getObjectByName('mixamorig' + n) || inner.getObjectByName(n), pending = {}, P = new THREE.Vector3();
    // place an object by its T-pose position, then let the bone carry it
    const hang = (o, b, at, s = 1) => { b.getWorldPosition(P); o.position.set(P.x + at[0] * H, P.y + at[1] * H, P.z + at[2] * H); o.scale.setScalar(s); rig.root.add(o); o.updateMatrixWorld(true); b.attach(o); return o; };
    const L = []; let limbBone = {};
    const k = { D, rig, H, float: 0,
      add(b, mat, list) { const id = b + '|' + mat; (pending[id] = pending[id] || []).push(list); },
      limb(b, o) { (limbBone[b] = limbBone[b] || []).push(o); },
      cloth(b, at, o) { const B = bone(b); if (!B) return; const m = D.cloth(H, o); hang(m, B, at); X.cloth.push(m); },
      halo(b, at, r, n, len, col, mat, flat) { const B = bone(b); if (!B) return; const G = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; const d = flat ? [Math.sin(a), Math.cos(a), 0] : [Math.sin(a), 0.35, Math.cos(a)]; G.push(D.shard(d.map(v => v * r), d, len * (i % 2 ? 0.65 : 1), 0.009, { n: 4, mid: 0.4, ...col })); G.push(D.shard(d.map(v => v * r), d.map(v => -v), len * 0.3, 0.009, { n: 4, mid: 0.2, ...col })); }
        const m = new THREE.Mesh(D.cache[key + '#halo'] = D.cache[key + '#halo'] || D.merge(G), D.mat(mat)); hang(m, B, at, H); X.halo.push([m, flat ? 'z' : 'y', m.quaternion.clone()]); },
      eyes(col, f = 1) { const B = bone('Head') || bone('head'); if (!B) return; const wolf = key === 'rimefang', y = wolf ? 0.075 : key === 'rimegolem' ? 0.0 : 0.048, z = wolf ? 0.1 : key === 'rimegolem' ? 0.12 : 0.058, x = wolf ? 0.05 : key === 'rimegolem' ? 0.03 : 0.0155; for (const s of [-1, 1]) { const g = glowSprite(col, 1, rig.root, 0); g.material.opacity = 0.95; hang(g, B, [s * x, y, z], 0.027 * H * f); } },
      weapon(name, len, tint, glow) { const T = D.tpl[name], slot = rig.handR; if (!T || !slot) return; if (rig.weapon && rig.weapon.parent) rig.weapon.parent.remove(rig.weapon); const g = new THREE.Group(), o = T.scene.clone(); let zl = D.cache[name + '#z']; if (!zl) { const b = new THREE.Box3().setFromObject(T.scene); zl = D.cache[name + '#z'] = b.max.z - b.min.z; }
        o.traverse(D.tinted(name, key, m => { m.color.set(tint); m.color.multiplyScalar(1.5); if (glow) { m.emissive = new THREE.Color(glow); m.emissiveMap = m.map; m.emissiveIntensity = 0.35; } })); g.add(o); const ws = slot.getWorldScale(new THREE.Vector3()).x; g.scale.setScalar(len * H / zl / ws); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), KK.axis); slot.add(g); rig.weapon = g; rig.staff = false; rig.two = false; },
      skull(s, tint) { const T = D.tpl.skull, B = bone('Head'); if (!T || !B) return; const g = new THREE.Group(), o = T.scene.clone(); o.traverse(D.tinted('skull', key, m => { m.color.set(tint); m.color.multiplyScalar(1.25); m.side = THREE.DoubleSide; })); g.add(o); hang(g, B, [0, -0.04, 0.05], s * 0.25 * H); g.userData.skull = 1; },
      trophy(b, at, s) { const T = D.tpl.skull, B = bone(b); if (!T || !B) return; const o = T.scene.clone(), g = new THREE.Group(); o.traverse(D.tinted('skull', 'trophy', m => { m.color.set('#b8a888'); })); g.add(o); hang(g, B, at, s * 0.25 * H); },
      wings(b, at, s, tint, glow) { const T = D.tpl.wings, B = bone(b); if (!T || !B) return; const o = GLBM.SU.clone(T.scene), g = new THREE.Group(); o.traverse(q => { if (q.isMesh) D.tinted('wings', key, m => { m.color.set(tint); m.color.multiplyScalar(1.6); m.emissive = new THREE.Color(glow); m.emissiveMap = m.map; m.side = THREE.DoubleSide; })(q); });
        const a = o.getObjectByName('Upperarm_Left'), c = o.getObjectByName('Upperarm_Right'), v = new THREE.Vector3(), w = new THREE.Vector3(); const mx = new THREE.AnimationMixer(o); mx.clipAction(T.clips.Idle).play(); mx.update(0.01); o.updateMatrixWorld(true); a.getWorldPosition(v); c.getWorldPosition(w); v.add(w).multiplyScalar(0.5); o.position.sub(v); g.add(o); hang(g, B, at, s * H / 2.2); X.mix.push(mx); X.wings = { mx, act: { Idle: mx.existingAction(T.clips.Idle), Flap: mx.clipAction(T.clips.Flap) }, cur: 'Idle' }; },
      spider(s, tint) { const T = D.tpl.spider; if (!T) return; const o = GLBM.SU.clone(T.scene); o.traverse(q => { if (q.isMesh) D.tinted('spider', key, m => { m.color.set(tint); m.color.multiplyScalar(2.6); m.emissive = new THREE.Color(0xa03080); m.emissiveMap = m.map; })(q); }); const b = new THREE.Box3().setFromObject(T.scene), w = b.max.x - b.min.x, sc = 1.15 * h * s / w; o.scale.setScalar(sc); o.position.y = -b.min.y * sc; rig.body.add(o); const mx = new THREE.AnimationMixer(o), act = {}; for (const [n, c] of Object.entries(T.clips)) { act[n] = mx.clipAction(c); } act.Idle.play(); X.spider = { mx, act, o, sc, cur: 'Idle', lift: h * 0.52 - (b.max.y - b.min.y) * sc * 0.62, z: h * 0.07 }; },
    };
    fn(k);
    for (const [id, list] of Object.entries(pending)) { const [b, mat] = id.split('|'), B = bone(b); if (!B) continue; const g = this.cache[key + '#' + id] = this.cache[key + '#' + id] || this.merge(list), m = new THREE.Mesh(g, this.mat(mat)); m.castShadow = !rig.C.mob; hang(m, B, [0, 0, 0], H); } // packs of common monsters skip the extra shadow work
    for (const [b, list] of Object.entries(limbBone)) { const B = bone(b); if (!B) continue; const m = this.limbs(H, list, this.mat('flesh')); hang(m, B, [0, 0, 0]); X.limbs.push(m); }
    X.float = k.float * 1; X.y0 = inner.position.y; X.z0 = inner.position.z;
    if (X.spider) X.hips = bone('Hips'); if (X.spider) X.legs = ['LeftUpLeg', 'RightUpLeg'].map(bone).filter(Boolean);
    for (const [o, p, q, s] of keep) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); } rig.root.updateMatrixWorld(true); this.anim(rig, { state: 'idle' }, 0.016); return rig;
  },
  _q: new THREE.Quaternion(),
  anim(rig, st, dt) {
    const X = rig.dread; X.t += dt; const t = X.t, atk = st.state === 'attack' || st.state === 'cast', s = atk ? Math.sin(clamp((st.state === 'cast' ? st.cast : st.atk) || 0, 0, 1) * Math.PI) : 0; X.hit = lerp(X.hit, s, Math.min(1, dt * 12)); X.die = st.dead ? Math.min(1, (X.die || 0) + dt * 1.6) : 0; const live = 1 - X.die;
    for (const m of X.limbs) for (const c of m.userData.chains) { const n = c.ch.length; for (let i = 0; i < n - 1; i++) { const b = c.ch[i], w = Math.sin(t * 1.7 + c.ph - i * 0.75) * 0.09 * live, a = i ? c.L.bend * (1 - 0.35 * X.hit) + w + X.die * 0.35 : w * 0.7 + X.hit * 0.45; this._q.setFromAxisAngle(c.ax, a); if (i) b.quaternion.copy(this._q); else b.quaternion.copy(c.q0).multiply(this._q); } }
    for (const m of X.cloth) { const u = m.userData, p = m.geometry.attributes.position, mv = (st.state === 'walk' || st.state === 'run') ? 1 : 0; X.mv = lerp(X.mv || 0, mv, Math.min(1, dt * 4)); for (let j = 1; j < u.ny; j++) for (let i = 0; i < u.nx; i++) { const k = (j * u.nx + i) * 3, f = j / (u.ny - 1); p.array[k] = u.P0[k] + Math.sin(t * 1.3 + j * 0.6) * 0.012 * f * u.H; p.array[k + 2] = u.P0[k + 2] + (Math.sin(t * 2.1 + i * 0.9 - j * 0.8) * 0.018 * f - X.mv * 0.16 * f * f) * u.H * live; } p.needsUpdate = true; }
    for (const [m, ax, q0] of X.halo) { this._q.setFromAxisAngle(ax === 'z' ? this._z : this._y, t * 0.35); m.quaternion.copy(q0).multiply(this._q); }
    if (X.wings) { const W = X.wings, want = atk && !st.dead ? 'Flap' : 'Idle'; if (want !== W.cur) { W.act[want].reset().play(); W.act[want].crossFadeFrom(W.act[W.cur], 0.25, false); W.cur = want; } W.act.Idle.timeScale = 0.55; W.act.Flap.timeScale = 2; }
    for (const m of X.mix) m.update(dt * live);
    const I = rig.inner; let y = X.y0;
    if (X.float) y += (X.float + Math.sin(t * 1.9) * 0.06) * live * (rig.C.h > 3 ? 1.4 : 1);
    if (X.spider) { const S = X.spider, mv = st.state === 'walk' || st.state === 'run', want = st.dead ? 'Idle' : atk ? 'Attack' : mv ? 'Run' : 'Idle'; if (want !== S.cur) { S.act[want].reset().play(); S.act[want].crossFadeFrom(S.act[S.cur], 0.2, false); S.cur = want; } if (want === 'Run') S.act.Run.timeScale = clamp((st.speed || 3) / 3, 0.6, 1.8); S.mx.update(dt * live); S.o.scale.y = S.sc * (1 - 0.62 * X.die); for (const b of X.legs) b.scale.setScalar(0.02); if (!st.dead && X.hips) { X.hp = X.hp || X.hips.position.clone(); X.hips.position.copy(X.hp); } y += -S.lift * live; I.position.z = X.z0 + S.z * live; }
    I.position.y = y;
  },
  _y: new THREE.Vector3(0, 1, 0), _z: new THREE.Vector3(0, 0, 1),
};
KK.build = wrap(KK.build, function (orig, key, preset) { const rig = orig.call(this, key, preset); try { if (rig && DREAD.KIT[key]) DREAD.dress(rig, key); } catch (e) { console.warn('dread kit', key, e); } return rig; });
KK.anim = wrap(KK.anim, function (orig, rig, st, dt) { orig.call(this, rig, st, dt); if (rig && rig.dread) DREAD.anim(rig, st, dt); });
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!DREAD.ready && performance.now() - t0 < 9000) await new Promise(r => setTimeout(r, 50)); return orig(data); });
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.creddrd) { h.dataset.creddrd = 1; h.insertAdjacentHTML('beforeend', L2(' Boss parts: ', ' Piese pentru bossi: ') + 'Clint Bellanger (Flare, CC BY 3.0), Summoning Wars (CC BY-SA 3.0), AriseAgain (CC BY-SA), XAHE, GESY (CC BY), Quandtum, YD (CC0). ' + L2('Recoloured and simplified for Hollowmarch.', 'Recolorate și simplificate pentru Hollowmarch.')); } });
window.__DREAD = DREAD;
DREAD.load();
