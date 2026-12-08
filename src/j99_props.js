// ===================== v120: Meshy treasure chest and shrine altar =====================
// Two textured low-poly props made for Hollowmarch with Meshy (text to 3D, smart topology, Meshy 7 texture), each a
// slim GLB (meshopt + 512 JPEG). The chest's lid is cut from the body at load so it still swings open; the shrine keeps
// its glowing runes, crystal, ring and beam around the new carved altar. Falls back to the procedural props.
const MPROP = {
  tpl: {}, ready: false,
  async load() {
    try {
      if (typeof MPROP_DATA === 'undefined') throw new Error('no data');
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      for (const [k, s] of Object.entries(MPROP_DATA)) {
        try {
          const g = await new Promise((res, rej) => L.parse(b64buf(s), '', res, rej)), sc = g.scene; sc.updateMatrixWorld(true);
          // one mesh in model space, standing on y = 0, centred
          let mesh = null; sc.traverse(o => { if (o.isMesh && !mesh) mesh = o; }); if (!mesh) continue;
          const geom = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); geom.computeBoundingBox(); const bb = geom.boundingBox, c = bb.getCenter(new THREE.Vector3());
          geom.translate(-c.x, -bb.min.y, -c.z); geom.computeBoundingBox(); const sz = geom.boundingBox.getSize(new THREE.Vector3());
          const m = mesh.material; if (m && m.isMeshStandardMaterial) { m.roughness = Math.max(m.roughness, 0.8); m.metalness = Math.min(m.metalness, 0.3); }
          const T = { geom, mat: m, h: sz.y, w: Math.max(sz.x, sz.z), sx: sz.x, sz: sz.z };
          if (k === 'chest' && T.mat) { T.mat = T.mat.clone(); T.mat.color.set(this.CHESTC || '#ffe2c4').multiplyScalar(this.CHESTB || 1.7); }
          if (k === 'chest') this.splitLid(T);
          this.tpl[k] = T; await new Promise(r => setTimeout(r, 0));
        } catch (e) { console.warn('meshy prop', k, e); }
      }
    } catch (e) { console.warn('Meshy props unavailable, keeping the older ones', e); }
    this.ready = true;
  },
  // the altar's Meshy paint is nearly flat grey: its light and dark are kept as vertex shading under the game's own
  // rock texture, wrapped around the altar like a cylinder
  stoneSkin(T) {
    const g = T.geom, map = T.mat && T.mat.map, uv = g.attributes.uv, pos = g.attributes.position, n = pos.count; if (!uv || !TEX.rock) return;
    const col = new Float32Array(n * 3).fill(1);
    try { const img = map && map.image, S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.drawImage(img, 0, 0, S, S); const px = c.getImageData(0, 0, S, S).data;
      const lum = new Float32Array(n); let sum = 0; for (let i = 0; i < n; i++) { const x = Math.min(S - 1, Math.max(0, Math.floor(uv.getX(i) * S))), y = Math.min(S - 1, Math.max(0, Math.floor((map.flipY ? 1 - uv.getY(i) : uv.getY(i)) * S))), o = (y * S + x) * 4;
        lum[i] = 0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]; sum += lum[i]; }
      const mean = sum / n || 1; for (let i = 0; i < n; i++) { const v = Math.min(1.5, Math.max(0.35, Math.pow(lum[i] / mean, 1.2))); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v; } } catch (e) { console.warn('altar shade', e); }
    const nu = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); nu[i * 2] = (Math.atan2(z, x) / (2 * Math.PI) + 0.5) * 3; nu[i * 2 + 1] = y / (T.h || 1) * 1.6 + Math.hypot(x, z) * (y > T.h * 0.9 ? 1.2 : 0); }
    g.setAttribute('uv', new THREE.BufferAttribute(nu, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    T.mat = new THREE.MeshStandardMaterial({ map: TEX.rock, normalMap: TEX.rock_n || null, vertexColors: true, color: new THREE.Color(this.ALTARC || '#e0d6c4'), roughness: 0.95, metalness: 0 });
  },
  // triangles above the lid line become the lid, hinged on the back edge
  splitLid(T) {
    const g = T.geom.index ? T.geom.toNonIndexed() : T.geom, p = g.attributes.position, n = p.count / 3, cut = T.h * (this.LID ?? 0.6);
    const keepA = [], keepB = []; for (let t = 0; t < n; t++) { const y = (p.getY(3 * t) + p.getY(3 * t + 1) + p.getY(3 * t + 2)) / 3; (y > cut ? keepB : keepA).push(t); }
    const part = tris => { const out = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(g.attributes)) { const sz = a.itemSize, arr = new a.array.constructor(tris.length * 3 * sz);
        tris.forEach((t, i) => { for (let v = 0; v < 3; v++) for (let j = 0; j < sz; j++) arr[(i * 3 + v) * sz + j] = a.array[(t * 3 + v) * sz + j]; }); out.setAttribute(name, new THREE.BufferAttribute(arr, sz, a.normalized)); }
      out.computeBoundingBox(); out.computeBoundingSphere(); return out; };
    if (!keepB.length || !keepA.length) return;
    const lid = part(keepB); lid.computeBoundingBox(); const hz = lid.boundingBox.min.z, hy = cut; lid.translate(0, -hy, -hz);
    T.base = part(keepA); T.lid = lid; T.hinge = [hy, hz];
  },
  // a fresh copy at the wanted width (chest) or height (altar)
  build(k, size, byW) {
    const T = this.tpl[k]; if (!T) return null; if (k === 'altar' && !T.skinned && TEX.rock) { T.skinned = true; this.stoneSkin(T); } const s = size / (byW ? T.w : T.h), g = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(s); g.add(inner);
    const mesh = (geom, parent) => { const o = new THREE.Mesh(geom, T.mat); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
    if (T.lid) { mesh(T.base, inner); const hinge = new THREE.Group(); hinge.position.set(0, T.hinge[0], T.hinge[1]); inner.add(hinge); mesh(T.lid, hinge); g.userData.lid = hinge; }
    else mesh(T.geom, inner);
    g.userData.mprop = k; return g;
  },
};
buildProp = wrap(buildProp, function (orig, kind, opt = {}) {
  const g = orig(kind, opt);
  try {
    if ((kind === 'chest' || kind === 'stash') && MPROP.tpl.chest && g) {
      const ch = MPROP.build('chest', kind === 'stash' ? 1.3 : 1.0, true); if (!ch) return g;
      for (const c of [...g.children]) if (!c.isSprite) g.remove(c);
      g.add(ch); g.userData.lid = ch.userData.lid; g.userData.mprop = 'chest';
    }
    if (kind === 'shrine' && MPROP.tpl.altar && g) {
      // the stepped base, pedestal and cap give way to the carved altar; the four rune stones and the magic stay
      const drop = new Set(['shs1', 'shs2', 'shpd', 'shcp'].map(k => GEO[k]).filter(Boolean));
      for (const c of [...g.children]) if (c.isMesh && drop.has(c.geometry)) g.remove(c);
      const al = MPROP.build('altar', MPROP.ALTARH || 1.45, false); if (al) { g.add(al); g.userData.mprop = 'altar'; }
    }
  } catch (e) { console.warn('mprop', e); }
  return g;
});
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!MPROP.ready && performance.now() - t0 < 6000) await new Promise(r => setTimeout(r, 50)); return orig(data); });
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.credmp) { h.dataset.credmp = 1; h.insertAdjacentHTML('beforeend', ' Chest and shrine altar models: made for Hollowmarch with <b>Meshy</b>.'); } });
window.__MPROP = MPROP; MPROP.load();
