// ===================== v57: wild-land dressing (Kenney Nature Kit, CC0) =====================
// Grass tufts, bushes, mushrooms, pebbles and fallen branches on the open ground; stumps, logs, standing stones and
// broken statues along the edges of the wilds. Recoloured per region, baked into a few merged chunks (one draw each,
// skipped when off screen), no textures and no lights.
const NATURE = {
  ZONES: {
    wild: { pal: { woodBark: '#3e2e22', woodInner: '#7a6248', grass: '#4a5a2a', stone: '#6e6c62', stoneDark: '#4e4c46', colorRed: '#7a2a20', colorTan: '#8a7050', _defaultMat: '#b8ae98' },
      clutter: { grass_large: 5, grass_leafs: 4, plant_bush: 3, mushroom_red: 2, mushroom_tan: 2, rock_smallA: 2, stone_smallB: 1, flower_redA: 1, log: 1 },
      edge: { stump_old: 3, stump_round: 2, log_large: 2, statue_head: 1, statue_ring: 1, rock_tallA: 1, stone_tallB: 1 } },
    barrens: { pal: { woodBark: '#6a5a48', woodInner: '#a08c70', grass: '#7a7650', stone: '#b8b0a0', stoneDark: '#8a8478', colorRed: '#8a5a40', colorTan: '#a08a6a', _defaultMat: '#d8d0c0' },
      clutter: { rock_smallA: 4, stone_smallB: 4, grass_leafs: 2, plant_bush: 1, log: 1 },
      edge: { stone_tallB: 3, stone_largeA: 3, rock_tallE: 2, statue_block: 2, statue_ring: 1, stump_old: 1 } },
    weald: { pal: { woodBark: '#3a3028', woodInner: '#7a6a52', grass: '#3e5034', stone: '#7a807a', stoneDark: '#565c58', colorRed: '#6a3a5a', colorTan: '#9a8a6a', _defaultMat: '#c0b8a8' },
      clutter: { grass_large: 4, grass_leafs: 3, plant_bush: 3, mushroom_red: 3, mushroom_tan: 3, stone_smallB: 2, log: 1 },
      edge: { stump_old: 3, stump_round: 2, log_large: 2, statue_head: 2, statue_ring: 1, statue_block: 1, rock_tallA: 1 } },
    steppe: { pal: { woodBark: '#241a16', woodInner: '#5a3a26', grass: '#3a3426', stone: '#4a4440', stoneDark: '#2e2a28', colorRed: '#b04a1a', colorTan: '#6a5040', _defaultMat: '#8a8078' },
      clutter: { rock_smallA: 4, stone_smallB: 3, grass_leafs: 2, log: 2, mushroom_red: 1 },
      edge: { stump_old: 3, log_large: 2, stone_tallB: 2, rock_tallE: 2, statue_head: 1, statue_block: 1 } },
  },
  SCALE: { grass_large: 3, grass_leafs: 3.2, plant_bush: 3.2, mushroom_red: 3, mushroom_tan: 3, rock_smallA: 3, stone_smallB: 3, flower_redA: 3, log: 3, stump_old: 3.4, stump_round: 3.2, log_large: 2.6, statue_head: 2.6, statue_ring: 2.6, statue_block: 2.6, rock_tallA: 2.6, rock_tallE: 3, stone_tallB: 2.6, stone_largeA: 2.4 },
  parts: null, loading: null, pending: new Set(),
  load() {
    if (this.loading || typeof NATURE_GLB === 'undefined') return this.loading;
    return this.loading = (async () => {
      try {
        const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
        const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const g = await new Promise((res, rej) => L.parse(b64buf(NATURE_GLB), '', res, rej));
        const parts = {};
        for (const node of g.scene.children) { node.updateMatrixWorld(true); const list = [];
          node.traverse(o => { if (!o.isMesh) return; const mats = Array.isArray(o.material) ? o.material : [o.material]; let gg = o.geometry.clone(); gg.applyMatrix4(o.matrixWorld); if (gg.index) gg = gg.toNonIndexed();
            const groups = gg.groups.length ? gg.groups : [{ start: 0, count: gg.attributes.position.count, materialIndex: 0 }];
            for (const gr of groups) { const P = gg.attributes.position, N = gg.attributes.normal, n = gr.count, p = new Float32Array(n * 3), nn = new Float32Array(n * 3);
              for (let i = 0; i < n; i++) { const j = gr.start + i; p[i * 3] = P.getX(j); p[i * 3 + 1] = P.getY(j) + 0.05; p[i * 3 + 2] = P.getZ(j); if (N) { nn[i * 3] = N.getX(j); nn[i * 3 + 1] = N.getY(j); nn[i * 3 + 2] = N.getZ(j); } }
              list.push({ p, n: nn, mat: (mats[gr.materialIndex] || mats[0]).name || '_defaultMat' }); } });
          parts[node.name] = list; }
        this.parts = parts; this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
        for (const z of this.pending) this.attach(z); this.pending.clear();
      } catch (e) { console.warn('nature', e); }
    })();
  },
  pickW(r, w) { let s = 0; for (const k in w) s += w[k]; let t = r() * s; for (const k in w) { t -= w[k]; if (t <= 0) return k; } return Object.keys(w)[0]; },
  plan(z) {
    const C = this.ZONES[z.id]; if (!C || z._nat) return; const W = z.W, r = RNG((G.seed || 1) * 71 + z.id.length * 977 + z.id.charCodeAt(0)), list = [];
    const walk = (x, y) => isWalk(z, x, y), floor = [], edge = [];
    for (let y = 1; y < z.H - 1; y++) for (let x = 1; x < W - 1; x++) { if (walk(x, y)) floor.push([x, y]); else if (z.grid[y * W + x] === 0) { let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (walk(x + dx, y + dy)) n++; if (n) edge.push([x, y, n]); } }
    const nC = Math.min(300, Math.round(floor.length * 0.05)), nE = Math.min(110, Math.round(edge.length * 0.1));
    for (let i = 0; i < nC; i++) { const [x, y] = floor[Math.floor(r() * floor.length)], k = this.pickW(r, C.clutter); list.push({ k, x: tw(x) + (r() - 0.5) * 1.6, z: tw(y) + (r() - 0.5) * 1.6, rot: r() * TAU, s: this.SCALE[k] * (0.8 + r() * 0.4) }); }
    for (let i = 0; i < nE; i++) { const [x, y] = edge[Math.floor(r() * edge.length)], k = this.pickW(r, C.edge); list.push({ k, x: tw(x) + (r() - 0.5) * 0.8, z: tw(y) + (r() - 0.5) * 0.8, rot: r() * TAU, s: this.SCALE[k] * (0.8 + r() * 0.35), tilt: k.startsWith('statue') ? (r() - 0.5) * 0.35 : 0 }); }
    z._nat = list;
  },
  attach(z) {
    if (!z.group || !z._nat || z._natOn) return; if (!this.parts) { this.pending.add(z); this.load(); return; } z._natOn = true;
    const pal = {}; for (const [k, v] of Object.entries(this.ZONES[z.id].pal)) pal[k] = new THREE.Color(v); const def = pal._defaultMat;
    const chunks = new Map(), CH = 32; for (const d of z._nat) { const key = Math.floor(d.x / CH) + ',' + Math.floor(d.z / CH); (chunks.get(key) || chunks.set(key, []).get(key)).push(d); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), grp = new THREE.Group(); grp.name = 'nature';
    for (const L of chunks.values()) {
      let n = 0; for (const d of L) for (const pt of this.parts[d.k] || []) n += pt.p.length / 3; if (!n) continue;
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
      for (const d of L) { const parts = this.parts[d.k]; if (!parts) continue; e.set(d.tilt || 0, d.rot, 0); q.setFromEuler(e); m4.compose(v.set(d.x, 0, d.z), q, new THREE.Vector3(d.s, d.s, d.s)); nm.getNormalMatrix(m4);
        const sh = 0.85 + ((d.x * 7.3 + d.z * 3.1) % 1 + 1) % 1 * 0.3; // a little shade variation between copies
        for (const pt of parts) { const c = pal[pt.mat] || def; for (let i = 0; i < pt.p.length; i += 3) { v.set(pt.p[i], pt.p[i + 1], pt.p[i + 2]).applyMatrix4(m4); P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; v.set(pt.n[i], pt.n[i + 1], pt.n[i + 2]).applyMatrix3(nm).normalize(); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; Cc[o] = c.r * sh; Cc[o + 1] = c.g * sh; Cc[o + 2] = c.b * sh; o += 3; } } }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(P, 3)); gg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); gg.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); gg.computeBoundingSphere();
      const mesh = new THREE.Mesh(gg, this.mat); mesh.receiveShadow = true; mesh.castShadow = false; mesh.matrixAutoUpdate = false; grp.add(mesh);
    }
    z.group.add(grp);
  },
};
generateZone = wrap(generateZone, function (orig, id) { const z = orig(id); try { NATURE.plan(z); } catch (e) { console.warn('nature plan', e); } return z; });
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { NATURE.attach(z); } catch (e) { console.warn('nature', e); } });
setTimeout(() => NATURE.load(), 1800);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred8) { h.dataset.cred8 = 1; h.insertAdjacentHTML('beforeend', ' Grass, stumps, standing stones and statues in the wilds: <b>Kenney</b> Nature Kit (CC0).'); } });
window.__NATURE = NATURE;
