// ===================== v56: dungeon furnishings (KayKit Dungeon Remastered, CC0) =====================
// Crates, barrels, kegs, bookcases, broken tables, chests and buckets stand against room walls; banners, shelves
// with candles and broken shields hang on them; candles and stones lie about. One small embedded model file
// (about 200 KB), one material, one instanced draw per kind of prop, no extra lights: cheap enough for phones.
const DPROPS = {
  // kind: [scale, place] place: 'wall' stands against a wall and fills the tile, 'hang' is mounted on the wall, 'floor' is loose clutter
  KIND: {
    crates_stacked: [0.72, 'wall'], barrel_large: [0.55, 'wall'], barrel_small_stack: [0.68, 'wall'], keg: [0.55, 'wall'],
    bookcase_single_decoratedA: [0.8, 'wall'], table_medium_broken: [0.72, 'wall'], trunk_medium_A: [1.0, 'wall'], bucket_pickaxes: [0.85, 'wall'],
    banner_patternA_red: [0.85, 'hang'], shelf_small_candles: [1.0, 'hang'], sword_shield_broken: [0.9, 'hang'],
    candle_triple: [1.0, 'floor'], rocks_small: [0.6, 'floor'],
  },
  geos: null, mat: null, loading: null, pending: new Set(),
  load() {
    if (this.loading || typeof DPROPS_GLB === 'undefined') return this.loading;
    return this.loading = (async () => {
      try {
        const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
        const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
        const g = await new Promise((res, rej) => L.parse(b64buf(DPROPS_GLB), '', res, rej));
        let map = null; const geos = {};
        for (const node of g.scene.children) {
          node.updateMatrixWorld(true); const parts = [];
          node.traverse(o => { if (o.isMesh) { if (!map && o.material && o.material.map) map = o.material.map; const gg = o.geometry.clone(); gg.applyMatrix4(o.matrixWorld); for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k); parts.push(gg.index ? gg.toNonIndexed() : gg); } });
          if (!parts.length) continue; geos[node.name] = parts.length === 1 ? parts[0] : this.merge(parts); geos[node.name].computeBoundingSphere();
        }
        // a touch darker and warmer than the bright originals so they sit in the gloom of the crypts
        this.mat = new THREE.MeshLambertMaterial({ map, color: 0xdcd4c8 }); this.geos = geos;
        for (const z of this.pending) this.attach(z); this.pending.clear();
      } catch (e) { console.warn('dungeon props', e); }
    })();
  },
  merge(parts) { // positions, normals and uvs of non-indexed geometries into one
    const out = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const sz = k === 'uv' ? 2 : 3, n = parts.reduce((s, p) => s + (p.attributes[k] ? p.attributes[k].count : p.attributes.position.count), 0), a = new Float32Array(n * sz); let o = 0;
      for (const p of parts) { const at = p.attributes[k], c = p.attributes.position.count; if (at) for (let i = 0; i < c; i++) for (let j = 0; j < sz; j++) a[(o + i) * sz + j] = at.getComponent(i, j); o += c; } out.setAttribute(k, new THREE.BufferAttribute(a, sz)); }
    return out;
  },
  // choose spots: deterministic per world seed and zone, so co-op partners and return visits see the same rooms
  plan(z) {
    if (!z.rooms || z._dp) return; const W = z.W, r = RNG((G.seed || 1) * 53 + [...z.id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7)), list = [], blk = [];
    const used = new Set(), mark = (x, y, rad = 1) => { for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) used.add((y + dy) * W + x + dx); };
    for (const o of [...z.spec.objects, ...z.spec.decor]) mark(wt(o.x), wt(o.z), o.k === 'exit' || o.prop || o.k === 'waypoint' ? 2 : 1);
    for (const e of Object.values(z.entries)) if (e) mark(wt(e[0]), wt(e[1]), 2);
    for (const p of z.spec.packs) if (p.boss) mark(wt(p.x), wt(p.z), 3);
    const walk = (x, y) => isWalk(z, x, y), WALL = Object.keys(this.KIND).filter(k => this.KIND[k][1] === 'wall'), HANG = Object.keys(this.KIND).filter(k => this.KIND[k][1] === 'hang');
    const torchAt = new Set(z.spec.torches.map(t => Math.round(t.x * 10) + ',' + Math.round(t.z * 10)));
    z.rooms.forEach((o, ri) => {
      if (o.w < 5 || o.h < 5) return;
      // each side: tiles along it, the outward step to the wall, the lateral step, and the yaw that faces into the room
      const sides = [], add = (tiles, ox, oy, rot) => sides.push({ tiles, ox, oy, rot });
      const row = (y) => { const a = []; for (let x = o.x + 1; x < o.x + o.w - 1; x++) a.push([x, y]); return a; }, col = (x) => { const a = []; for (let y = o.y + 1; y < o.y + o.h - 1; y++) a.push([x, y]); return a; };
      add(row(o.y), 0, -1, 0); add(row(o.y + o.h - 1), 0, 1, Math.PI); add(col(o.x), -1, 0, Math.PI / 2); add(col(o.x + o.w - 1), 1, 0, -Math.PI / 2);
      // a tile is a safe nook when it, its neighbours along the wall and the tile in front are floor, and the wall behind is solid (no corridor mouth)
      const nook = ([x, y], s) => { const lx = s.oy ? 1 : 0, ly = s.ox ? 1 : 0; return walk(x, y) && !walk(x + s.ox, y + s.oy) && walk(x - s.ox, y - s.oy) && walk(x + lx, y + ly) && walk(x - lx, y - ly) && !walk(x + lx + s.ox, y + ly + s.oy) && !walk(x - lx + s.ox, y - ly + s.oy) && !used.has(y * W + x); };
      const nStand = Math.min(4, 1 + Math.floor((o.w + o.h) / 7) + (r() < 0.5 ? 1 : 0)); let placed = 0;
      for (let t = 0; t < 20 && placed < nStand; t++) {
        const s = sides[Math.floor(r() * 4)], tile = s.tiles[Math.floor(r() * s.tiles.length)]; if (!tile || !nook(tile, s)) continue;
        const [x, y] = tile, k = WALL[Math.floor(r() * WALL.length)], sc = this.KIND[k][0];
        const push = k === 'table_medium_broken' ? 0.1 : k.startsWith('bookcase') ? 0.62 : 0.4; // nudged toward the wall
        list.push({ k, x: tw(x) + s.ox * push, z: tw(y) + s.oy * push, rot: s.rot + (k.startsWith('bookcase') ? 0 : (r() - 0.5) * 0.5), s: sc, y: 0 });
        blk.push(y * W + x); used.add(y * W + x); mark(x, y, 0); placed++;
        // the odd candle on the floor beside it
        if (r() < 0.35) { const lx = s.oy ? 1 : 0, ly = s.ox ? 1 : 0, sx = x + (r() < 0.5 ? lx : -lx), sy = y + (r() < 0.5 ? ly : -ly); if (walk(sx, sy) && !used.has(sy * W + sx)) { list.push({ k: 'candle_triple', x: tw(sx) + s.ox * 0.6, z: tw(sy) + s.oy * 0.6, rot: r() * 6, s: 0.9, y: 0, flame: 1 }); used.add(sy * W + sx); } }
      }
      // things hung on the walls, kept clear of the torches
      const nHang = 1 + (r() < 0.6 ? 1 : 0);
      for (let t = 0, n = 0; t < 14 && n < nHang; t++) {
        const s = sides[Math.floor(r() * 4)], tile = s.tiles[Math.floor(r() * s.tiles.length)]; if (!tile) continue; const [x, y] = tile;
        if (!walk(x, y) || walk(x + s.ox, y + s.oy) || used.has(y * W + x) && blk.includes(y * W + x)) continue;
        const fx = tw(x) + s.ox * T / 2, fz = tw(y) + s.oy * T / 2, key = Math.round((s.oy ? tw(x) : fx - s.ox * 0.15) * 10) + ',' + Math.round((s.oy ? fz - s.oy * 0.15 : tw(y)) * 10);
        if (torchAt.has(key) || z.spec.torches.some(q => Math.hypot(q.x - fx, q.z - fz) < 1.4)) continue;
        const k = HANG[Math.floor(r() * HANG.length)], back = k === 'banner_patternA_red' ? 0.38 : k === 'sword_shield_broken' ? -0.08 : 0, sc = this.KIND[k][0];
        list.push({ k, x: fx + s.ox * (back * sc - 0.03), z: fz + s.oy * (back * sc - 0.03), rot: s.rot, s: sc, y: k === 'banner_patternA_red' ? 0 : k === 'shelf_small_candles' ? 1.35 : 1.55, flame: k === 'shelf_small_candles' ? 2 : 0 });
        torchAt.add(key); n++;
      }
      // loose stones in the room
      if (r() < 0.6) { const x = o.x + 1 + Math.floor(r() * (o.w - 2)), y = o.y + 1 + Math.floor(r() * (o.h - 2)); if (walk(x, y) && !used.has(y * W + x)) list.push({ k: 'rocks_small', x: tw(x) + (r() - 0.5), z: tw(y) + (r() - 0.5), rot: r() * 6, s: 0.45 + r() * 0.25, y: 0 }); }
    });
    z._dp = list; z._dpBlk = blk; for (const i of blk) z.grid[i] = 0;
  },
  attach(z) {
    if (!z.group || !z._dp || z._dpOn) return; if (!this.geos) { this.pending.add(z); this.load(); return; } z._dpOn = true;
    const by = {}; for (const d of z._dp) (by[d.k] || (by[d.k] = [])).push(d); const o3 = new THREE.Object3D(), grp = new THREE.Group(); grp.name = 'dprops';
    for (const [k, L] of Object.entries(by)) { const g = this.geos[k]; if (!g) continue; const im = new THREE.InstancedMesh(g, this.mat, L.length);
      L.forEach((d, i) => { o3.position.set(d.x, d.y, d.z); o3.rotation.set(0, d.rot, 0); o3.scale.setScalar(d.s); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); });
      im.computeBoundingSphere(); im.receiveShadow = true; im.castShadow = ['crates_stacked', 'bookcase_single_decoratedA', 'barrel_small_stack'].includes(k); im.matrixAutoUpdate = false; grp.add(im); }
    // little flames on the candles (sprites only, no lights)
    for (const d of z._dp) if (d.flame) { const c = Math.cos(d.rot), s = Math.sin(d.rot);
      if (d.flame === 1) flameSprite(grp, d.x, 0.92 * d.s, d.z, 0.28); else for (const ox of [-0.28, 0.28]) flameSprite(grp, d.x + c * ox * d.s + s * 0.25, d.y + 0.72 * d.s, d.z - s * ox * d.s + c * 0.25, 0.22); }
    z.group.add(grp); collectFlames(grp, z);
  },
};
generateZone = wrap(generateZone, function (orig, id) { const z = orig(id); try { DPROPS.plan(z); } catch (e) { console.warn('dprops plan', e); } return z; });
// the walls are built from the grid, so the props' tiles are opened again while that happens and closed after
buildZone = wrap(buildZone, function (orig, z) {
  const b = z && z._dpBlk || []; for (const i of b) z.grid[i] = 1;
  try { orig(z); } finally { for (const i of b) z.grid[i] = 0; }
  try { DPROPS.attach(z); } catch (e) { console.warn('dprops', e); }
});
setTimeout(() => DPROPS.load(), 1500);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred6) { h.dataset.cred6 = 1; h.insertAdjacentHTML('beforeend', ' Dungeon furnishings: <b>KayKit Dungeon Remastered</b> by Kay Lousberg (CC0, kaylousberg.com).'); } });
window.__DPROPS = DPROPS;
