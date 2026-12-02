// ===================== v69: dungeon walls from KayKit Dungeon Remastered (CC0) =====================
// The flat brick faces of the crypts, vaults, cloisters and forges are replaced by modelled wall pieces (stone blocks,
// cracks, arches, candle niches, shelves, shuttered windows), tinted with each zone's old wall colour. Collision is
// unchanged (it still comes from the grid). Pieces are instanced per kind and per 32-unit chunk, so the camera skips
// what is off screen. Until the model file is parsed (or with "Animated 3D models" off) the old faces stay.
const DWALLS = {
  // kind: weight among full (two-tile) pieces
  FULL: { wall: 58, wall_cracked: 12, wall_inset: 8, wall_inset_candles: 6, wall_inset_shelves: 5, wall_window_closed: 6, wall_arched: 5 },
  H: 3.4, CH: 40, geos: null, map: null, mats: {}, loading: null, pending: new Set(),
  load() {
    if (this.loading || typeof DWALLS_GLB === 'undefined') return this.loading;
    return this.loading = (async () => {
      try {
        const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
        const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
        const g = await new Promise((res, rej) => L.parse(b64buf(DWALLS_GLB), '', res, rej));
        const geos = {};
        for (const node of g.scene.children) {
          node.updateMatrixWorld(true); const parts = [];
          node.traverse(o => { if (o.isMesh) { if (!this.map && o.material && o.material.map) this.map = o.material.map; const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, gg = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(src.attributes)) { if (!['position', 'normal', 'uv'].includes(k)) continue; const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j); gg.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize)); } gg.applyMatrix4(o.matrixWorld); /* float copy: quantized int16 would clamp to [-1, 1] if transformed in place */ parts.push(gg); } });
          if (!parts.length) continue; const gm = parts.length === 1 ? parts[0] : DPROPS.merge(parts); gm.computeBoundingSphere(); geos[node.name] = gm;
        }
        this.geos = geos;
        for (const z of this.pending) this.attach(z); this.pending.clear();
      } catch (e) { console.warn('dungeon walls', e); }
    })();
  },
  mat(z, base) {
    const k = z.id; if (this.mats[k]) return this.mats[k];
    // the old wall colour, a little darker: the atlas is already light grey stone
    const c = base && base.color ? base.color.clone().multiplyScalar(0.78) : new THREE.Color(0x8a8478);
    const m = new THREE.MeshLambertMaterial({ map: this.map, color: c }); addOcclusion(m); return this.mats[k] = m;
  },
  // wall faces exactly as wallGeo makes them: runs of faces along one line become two-tile pieces, an odd one a half piece
  plan(z) {
    const W = z.W, faces = new Map(), r = RNG((G.seed || 1) * 71 + [...z.id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 11));
    const add = (dir, line, at) => { const key = dir + ':' + line; (faces.get(key) || faces.set(key, []).get(key)).push(at); };
    for (let ty = 0; ty < z.H; ty++) for (let tx = 0; tx < W; tx++) {
      if (z.grid[ty * W + tx] !== 0) continue; let adj = false; for (let dy = -1; dy <= 1 && !adj; dy++) for (let dx = -1; dx <= 1; dx++) if (isWalk(z, tx + dx, ty + dy)) { adj = true; break; } if (!adj) continue;
      if (z.decorBlocked && z.decorBlocked.has(ty * W + tx)) continue;
      if (isWalk(z, tx, ty - 1)) add('n', ty, tx); if (isWalk(z, tx, ty + 1)) add('s', ty, tx);
      if (isWalk(z, tx - 1, ty)) add('w', tx, ty); if (isWalk(z, tx + 1, ty)) add('e', tx, ty);
    }
    const FK = Object.keys(this.FULL), FW = FK.map(k => this.FULL[k]), FS = FW.reduce((a, b) => a + b, 0);
    const pick = () => { let v = r() * FS; for (let i = 0; i < FK.length; i++) { v -= FW[i]; if (v < 0) return FK[i]; } return 'wall'; };
    const out = [];
    for (const [key, L] of faces) {
      const [dir, ls] = key.split(':'), line = +ls; L.sort((a, b) => a - b);
      for (let i = 0; i < L.length;) {
        const two = i + 1 < L.length && L[i + 1] === L[i] + 1, a = L[i], len = two ? 2 : 1;
        // face midpoint along the run, the outward normal (toward the floor) and the yaw that turns the piece's front to it
        let mx, mz, nx = 0, nz = 0, rot;
        const mid = a * T + len * T / 2;
        if (dir === 'n') { mx = mid; mz = line * T; nz = -1; rot = Math.PI; }
        else if (dir === 's') { mx = mid; mz = line * T + T; nz = 1; rot = 0; }
        else if (dir === 'w') { mz = mid; mx = line * T; nx = -1; rot = -Math.PI / 2; }
        else { mz = mid; mx = line * T + T; nx = 1; rot = Math.PI / 2; }
        out.push({ k: two ? pick() : 'wall_half', x: mx - nx * 0.5, z: mz - nz * 0.5, rot, half: !two });
        i += len;
      }
    }
    return out;
  },
  attach(z) {
    if (!z.group || z._dwOn || !z._dwMesh) return; if (!GLBM.on) return;
    if (!this.geos) { this.pending.add(z); this.load(); return; }
    // DPROPS closes the tiles its furniture stands on after the walls were built: open them while we read the grid
    const b = z._dpBlk || []; for (const i of b) z.grid[i] = 1; let list;
    try { list = this.plan(z); } finally { for (const i of b) z.grid[i] = 0; }
    if (!list.length) return; z._dwOn = true;
    const old = z._dwMesh, m = this.mat(z, Array.isArray(old.material) ? old.material[0] : null), sy = this.H / 4;
    const by = new Map(), CH = this.CH; for (const d of list) { const key = d.k + '|' + Math.floor(d.x / CH) + ',' + Math.floor(d.z / CH); (by.get(key) || by.set(key, []).get(key)).push(d); }
    const o3 = new THREE.Object3D(), grp = new THREE.Group(); grp.name = 'dwalls';
    for (const [key, L] of by) {
      const k = key.split('|')[0], g = this.geos[k]; if (!g) continue; const im = new THREE.InstancedMesh(g, m, L.length);
      L.forEach((d, i) => {
        // the half piece runs from its origin along +x for one tile: shift it back by half a tile along the face
        const c = Math.cos(d.rot), s = Math.sin(d.rot), off = d.half ? -1 : 0;
        o3.position.set(d.x + c * off, 0, d.z - s * off); o3.rotation.set(0, d.rot, 0); o3.scale.set(1, sy, 1); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix);
      });
      im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.matrixAutoUpdate = false; grp.add(im);
    }
    // keep only the dark caps of the old walls, lifted a hair so they cover the tops of the pieces
    const og = old.geometry, top = og.groups.find(q => q.materialIndex === 1);
    if (top) { og.clearGroups(); og.addGroup(top.start, top.count, 1); old.position.y = 0.02; }
    z.group.add(grp);
  },
};
// find the wall mesh as buildZone made it (the one whose second material is the dark 'walltop' cap)
buildZone = wrap(buildZone, function (orig, z) {
  orig(z);
  try {
    if (!z || !z.group) return; let wm = null; const isCap = m => m && m.color && !m.map && m.color.r < 0.03 && m.color.g < 0.03 && m.color.b < 0.03;
    z.group.children.forEach(o => { if (!wm && o.isMesh && Array.isArray(o.material) && o.material.length === 2 && isCap(o.material[1])) wm = o; });
    if (wm) { z._dwMesh = wm; z._dwOn = false; DWALLS.attach(z); }
  } catch (e) { console.warn('dwalls', e); }
});
setTimeout(() => DWALLS.load(), 1800);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred10) { h.dataset.cred10 = 1; h.insertAdjacentHTML('beforeend', ' Dungeon walls: <b>KayKit Dungeon Remastered</b> (CC0).'); } });
window.__DW = DWALLS; DWALLS.T3 = THREE;
