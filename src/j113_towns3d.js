// ===================== v138: the towns rebuilt in Blender =====================
// Adrian (2026-12-31): the last toy-like thing next to the v137 scenery were the town houses. 67 models made for Hollowmarch
// replace them, a style per town: dark fen timber and thatch (Cinderwatch), white harbour stone under blue slate (Saltreach),
// a gothic monastery (Stillhold), black stone and riveted iron (Emberfall), Norse halls under snow (Lastlight).
// Sources: assets_embed/gothic/blender/town_kit.py (walls, roofs, windows), town_models.py (buildings), town_tex.py (surfaces).
// One material per town: a stack of nine tiling surfaces, the surface and its shade are stored per corner, occlusion is baked.
// Every model is one instanced draw per quarter of the town; windows glow by themselves, chimneys smoke in one draw.
const TH = { on: typeof GOTHIC_DATA !== 'undefined' && !!GOTHIC_DATA.towns && typeof DecompressionStream !== 'undefined', geo: {}, man: {}, mats: {}, tex: null, ready: null, pending: new Set(), LAY: ['masonry', 'plaster', 'planks', 'shingle', 'iron', 'cloth', 'thatch', 'window', 'snow', 'ashlar', 'gilt', 'bone', 'ember'] };
// colour of every surface per town, multiplied over the grey pictures, and how brightly the windows burn
TH.TINT = {
  town: { masonry: [0.8, 0.8, 0.84], plaster: [0.95, 0.84, 0.68], planks: [0.86, 0.72, 0.6], shingle: [0.56, 0.57, 0.64], thatch: [0.86, 0.76, 0.56], iron: [0.7, 0.68, 0.68], cloth: [0.34, 0.12, 0.09], glow: 1.5 },
  saltreach: { masonry: [1.6, 1.5, 1.34], plaster: [1.4, 1.33, 1.2], planks: [0.72, 0.64, 0.55], shingle: [0.36, 0.47, 0.6], thatch: [0.9, 0.85, 0.7], iron: [0.6, 0.72, 0.7], cloth: [0.4, 0.52, 0.66], glow: 0.9, fill: 0.3, joint: 0.5 },
  stillhold: { masonry: [0.92, 0.98, 0.88], plaster: [1.0, 1.0, 0.92], planks: [0.7, 0.6, 0.48], shingle: [0.46, 0.58, 0.5], thatch: [0.8, 0.76, 0.6], iron: [0.62, 0.7, 0.62], cloth: [0.22, 0.42, 0.28], glow: 1.5 },
  emberfall: { masonry: [0.44, 0.39, 0.4], plaster: [1.1, 0.98, 0.84], planks: [0.62, 0.46, 0.38], shingle: [0.5, 0.4, 0.4], thatch: [0.6, 0.5, 0.4], iron: [0.5, 0.43, 0.42], cloth: [0.25, 0.1, 0.085], glow: 1.7 },
  lastlight: { masonry: [0.72, 0.78, 0.88], plaster: [1, 1, 1], planks: [0.66, 0.55, 0.48], shingle: [0.46, 0.49, 0.56], thatch: [0.8, 0.76, 0.66], iron: [0.62, 0.66, 0.74], cloth: [0.2, 0.32, 0.56], snow: [0.72, 0.77, 0.85], glow: 1.5 },
};
TH.inflate = async b64 => new Uint8Array(await new Response(new Blob([b64buf(b64)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
// see bake() in town_kit.py: differences split into low and high bytes; positions in 2.5 mm steps, a texture repeat is 512
TH.read = function (u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset), hl = dv.getUint32(0, true), base = 4 + hl; this.man = JSON.parse(new TextDecoder().decode(u8.subarray(4, base))); this.raw = u8; this.base = base;
};
TH.get = function (m) { // a model is unpacked the first time a town asks for it
  if (this.geo[m]) return this.geo[m]; const d = this.man[m]; if (!d) return null; const u8 = this.raw, n = d.n; let o = this.base + d.o;
  const plane = (k, out, st, off, sc) => { let v = 0; for (let i = 0; i < k; i++) { v = (v + (u8[o + i] | u8[o + k + i] << 8)) << 16 >> 16; out[i * st + off] = v * sc; } o += 2 * k; };
  const P = new Float32Array(n * 3), U = new Float32Array(n * 2), N = new Int8Array(n * 3), S = new Uint8Array(n * 2), I = new Uint16Array(d.i);
  for (let c = 0; c < 3; c++) plane(n, P, 3, c, 1 / 400); for (let c = 0; c < 2; c++) plane(n, U, 2, c, 1 / 512);
  for (let c = 0; c < 3; c++) { for (let i = 0; i < n; i++) N[i * 3 + c] = (u8[o + i] << 24 >> 24) * 4; o += n; } for (let c = 0; c < 2; c++) { for (let i = 0; i < n; i++) S[i * 2 + c] = u8[o + i]; o += n; }
  plane(d.i, I, 1, 0, 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('aS', new THREE.BufferAttribute(S, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
  return this.geo[m] = g;
};
TH.load = function () {
  if (this.ready || !this.on) return this.ready;
  return this.ready = (async () => { try {
    const [u8, im] = await Promise.all([this.inflate(GOTHIC_DATA.towns), new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = GOTHIC_DATA.towntex; })]); this.read(u8);
    const w = im.width, L = this.LAY.length, h = im.height / L, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }), px = new Uint8Array(w * h * 4 * L);
    for (let k = 0; k < L; k++) { c.clearRect(0, 0, w, h); c.save(); c.translate(0, h); c.scale(1, -1); c.drawImage(im, 0, k * h, w, h, 0, 0, w, h); c.restore(); px.set(c.getImageData(0, 0, w, h).data, k * w * h * 4); }
    const t = this.tex = new THREE.DataArrayTexture(px, w, h, L); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    this.up = true; for (const z of this.pending) this.attach(z); this.pending.clear();
  } catch (e) { console.warn('town models', e); this.on = false; } })();
};
TH.mat = function (id) {
  if (this.mats[id]) return this.mats[id]; const T_ = this.TINT[id] || this.TINT.town, m = new THREE.MeshLambertMaterial({ color: 0xffffff }); addOcclusion(m); const prev = m.onBeforeCompile;
  const U = { tA: { value: this.tex }, tT: { value: this.LAY.map(k => new THREE.Vector3(...(T_[k] || [1, 1, 1])).multiplyScalar(1.55)) }, tF: { value: T_.fill || 0.14 }, tJ: { value: T_.joint || 0.18 }, tG: { value: T_.glow }, tS: { value: T_.snowy || id === 'lastlight' ? 1 : 0 }, tW: { value: new THREE.Vector3(...(T_.warm || [1, 0.72, 0.42])) }, tE: { value: new THREE.Vector3(...(T_.hot || [0, 0, 0])) } };
  m.onBeforeCompile = sh => { prev(sh); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec2 aS; varying vec2 vTu; varying float vTa, vTn; flat varying float vTl, vTs;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTu = uv; vTa = aS.x / 248.0; vTl = floor(aS.y / 16.0 + 0.01); vTs = mod(aS.y, 16.0) / 15.0; vTn = normal.y;');
    sh.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray tA; uniform vec3 tT[13], tW, tE; uniform float tG, tS, tF, tJ; varying vec2 vTu; varying float vTa, vTn; flat varying float vTl, vTs; float tH;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `vec3 tc = texture(tA, vec3(vTu, vTl)).rgb; tH = dot(tc, vec3(0.3, 0.59, 0.11)); int tl = int(vTl + 0.5); if (tl == 0) tc = mix(tc, texture(tA, vec3(vTu, 0.0), 9.0).rgb, tJ);
        float ta = vTa * vTa * 1.05 + 0.12; bool tw = tl == 7 || tl == 12;
        if (tl == 4 && vTs < 0.01) ta = 0.0; // iron with no shade at all is a hole
        diffuseColor.rgb = tw ? tc * 0.06 : tc * tT[tl] * (0.45 + 1.1 * vTs) * ta;
        if (tS > 0.5 && !tw && tl != 8) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.47, 0.55) * ta, smoothstep(0.55, 0.95, vTn) * 0.7);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (!tw) totalEmissiveRadiance += diffuseColor.rgb * tF * (0.75 + 0.25 * vTn);\n if (tw && tW.b > 0.44) tc = vec3(tH * 1.25); // cold fires: the picture of the warm one in grey, coloured below\n if (tw) totalEmissiveRadiance += tc * tc * tW * tG * (0.02 + 1.5 * vTs * vTs);\n if (tl == 1 || tl == 9) totalEmissiveRadiance += tE * (0.25 + tH * 1.5);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 qx = dFdx(vViewPosition), qy = dFdy(vViewPosition); float hx = dFdx(tH), hy = dFdy(tH); vec3 r1 = cross(qy, normal), r2 = cross(normal, qx); float dt = dot(qx, r1); vec3 gr = sign(dt) * (hx * r1 + hy * r2); normal = normalize(abs(dt) * normal + gr * (tl == 5 ? 0.012 : 0.045)); }`); };
  m.customProgramCacheKey = () => 'th138'; return this.mats[id] = m;
};
// smoke over the chimneys: soft points that rise, lean with the wind and thin out
TH.smoke = function (z, L) {
  if (!L.length) return; const K = 7, n = L.length * K, P = new Float32Array(n * 3), A = new Float32Array(n * 2); L.forEach((c, i) => { for (let k = 0; k < K; k++) { P.set(c, (i * K + k) * 3); A.set([(k + (i * 0.37) % 1) / K, (i * 7 + k * 3) % 11], (i * K + k) * 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.BufferAttribute(A, 2)); g.computeBoundingSphere(); g.boundingSphere.radius += 6;
  const cd = z._tw === 'saltreach' ? 0x8a8c90 : z._tw === 'lastlight' ? 0x8e98a6 : z._tw === 'emberfall' ? 0x3a2a26 : 0x4a4a50, m = this.smk || (this.smk = {}); const mt = m[z._tw] || (m[z._tw] = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(cd) }, uH: { value: 400 } },
    vertexShader: `attribute vec2 aP; uniform float uT, uH; varying float vA; varying vec2 vR; void main() { float t = fract(aP.x + uT * 0.11); vec3 p = position + vec3(t * t * 2.4 + sin(uT * 0.6 + aP.y) * 0.25 * t, t * 4.6, t * 0.9 + sin(aP.y * 2.0) * 0.3 * t);
      vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uH * projectionMatrix[1][1] * (0.35 + t * 1.25) / -mv.z; vA = smoothstep(0.0, 0.12, t) * (1.0 - t) * 0.42; float a = aP.y + t * 1.5; vR = vec2(cos(a), sin(a)); }`,
    fragmentShader: `uniform vec3 uC; varying float vA; varying vec2 vR; void main() { vec2 q = (gl_PointCoord - 0.5) * 2.0; q = vec2(q.x * vR.x - q.y * vR.y, q.x * vR.y + q.y * vR.x); float r = length(q); float n = 0.5 + 0.25 * sin(q.x * 5.0 + 1.3) * sin(q.y * 4.0) + 0.25 * sin(q.x * 3.0 - q.y * 7.0); float a = smoothstep(1.0, 0.15, r + (n - 0.5) * 0.5) * vA; if (a < 0.004) discard; gl_FragColor = vec4(uC, a); }` }));
  const p = new THREE.Points(g, mt); p.name = 'chimneys'; p.renderOrder = 4; const sz = new THREE.Vector2(); p.onBeforeRender = r => { r.getDrawingBufferSize(sz); mt.uniforms.uT.value = (G.time || 0) % 9000; mt.uniforms.uH.value = sz.y; mt.uniformsNeedUpdate = true; }; z.group.add(p);
};
TH.attach = function (z) {
  if (!z.group || !z._tw || z._thOn || !this.on) return; if (!this.up) { this.pending.add(z); this.load(); return; } z._thOn = true;
  const list = z.spec.decor.filter(d => d.k === 'kkm').concat(HOUSES.models(z)), by = new Map(), chim = [], grp = new THREE.Group(), v = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), mid = z.W * T / 2; grp.name = 'town3d'; const mt = this.mat(z._tw);
  const spot = (d, x, y, zz) => { v.set(x * (d.sx ?? d.s), y * d.s, zz * d.s).applyAxisAngle(Y, d.rot || 0); return [v.x + d.x, v.y, v.z + d.z]; };
  for (const d of list) { if (d.m === 'well') { for (const k of ['wellstone', 'wellwood']) if (G3.geo[k]) { const q = G3.mesh(k, z.id); q.position.set(d.x, 0, d.z); q.scale.setScalar(1.35); grp.add(q); } continue; } const M_ = this.man[d.m]; if (!M_) continue;
    const k = d.m + '|' + (d.x < mid ? 0 : 1) + (d.z < mid ? 0 : 1); (by.get(k) || by.set(k, { m: d.m, L: [] }).get(k)).L.push(d); for (const c of M_.c || []) chim.push(spot(d, ...c));
    const fire = /_smithy$/.test(d.m) ? [1, 1.35, -0.95, 0.75] : d.m === 'd_church' ? [0, 2.2, 0.2, 2.4] : null; if (fire) { const p = spot(d, fire[0], fire[1], fire[2]); flameSprite(grp, p[0], p[1], p[2], fire[3]); const f = spot(d, fire[0], 1.6, fire[2] + (d.m === 'd_church' ? 0 : 1.6)); (z.flames || (z.flames = [])).push({ x: f[0], z: f[2], y: 1.8, ph: d.x % 10 }); } }
  const o = new THREE.Object3D();
  for (const { m, L } of by.values()) { const g = this.get(m), im = new THREE.InstancedMesh(g, mt, L.length); L.forEach((d, i) => { o.position.set(d.x, 0, d.z); o.rotation.set(0, d.rot || 0, 0); o.scale.set(d.sx ?? d.s, d.s, d.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.computeBoundingSphere(); im.castShadow = !/^p_(arrows|bucket|pallet|target|sacks)$/.test(m); im.receiveShadow = true; im.userData.kkm = im.userData.noMerge = true; im.name = 'townModel'; grp.add(im); }
  z.group.add(grp); collectFlames(grp, z); this.smoke(z, chim);
};
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { if (z && z._tw) { z._thOn = false; TH.attach(z); } } catch (e) { console.warn('town houses', e); } });
setTimeout(() => TH.load(), 0);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred138) { h.dataset.cred138 = 1; h.insertAdjacentHTML('beforeend', ' More Flare soundtrack pieces in the towns (CC-BY-SA 3.0).'); } });
window.__TH = TH;
