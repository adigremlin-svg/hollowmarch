// ===================== v71: houses in the towns (KayKit Medieval Hexagon, CC0) =====================
// The five canvas tents of each town become buildings on the same footprint: a tavern, two homes, a chapel and a
// watchtower, turned to face the town fire. Roof colours by act (red, blue, green, then dark red), darkened to sit in
// the night. Collision is unchanged: the tents already blocked a 3x3 patch of tiles.
const HOUSES = {
  SET: ['tavern', 'home_A', 'church', 'home_B', 'watchtower'],
  TOWN: { town: ['red', '#8c8278'], saltreach: ['blue', '#8e8c86'], stillhold: ['green', '#86887c'], emberfall: ['red', '#7c685e'] },
  FIT: 5.6, geos: null, map: null, mats: {}, loading: null, pending: new Set(),
  load() {
    if (this.loading || typeof HOUSES_GLB === 'undefined') return this.loading;
    return this.loading = (async () => {
      try {
        const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
        const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
        const g = await new Promise((res, rej) => L.parse(b64buf(HOUSES_GLB), '', res, rej)); const geos = {};
        for (const node of g.scene.children) {
          node.updateMatrixWorld(true); const parts = [];
          node.traverse(o => { if (!o.isMesh) return; if (!this.map && o.material && o.material.map) this.map = o.material.map;
            const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, gg = new THREE.BufferGeometry();
            for (const [k, a] of Object.entries(src.attributes)) { if (!['position', 'normal', 'uv'].includes(k)) continue; const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j); gg.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize)); }
            gg.applyMatrix4(o.matrixWorld); parts.push(gg); });
          if (!parts.length) continue; const gm = parts.length === 1 ? parts[0] : DPROPS.merge(parts); gm.computeBoundingBox(); gm.computeBoundingSphere(); geos[node.name] = gm;
        }
        this.map = this.mute(this.map); this.geos = geos; for (const z of this.pending) this.attach(z); this.pending.clear();
      } catch (e) { console.warn('houses', e); }
    })();
  },
  // the pack's toy-bright roofs and walls, pulled 40% toward grey so they belong to a dark world
  mute(t) {
    try { const im = t && t.image; if (!im || !im.width) return t; const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const c = cv.getContext('2d'); c.drawImage(im, 0, 0);
      const d = c.getImageData(0, 0, cv.width, cv.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const l = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]; for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * 0.6 + l * 0.4; } c.putImageData(d, 0, 0);
      const nt = new THREE.CanvasTexture(cv); nt.colorSpace = THREE.SRGBColorSpace; nt.flipY = t.flipY; nt.wrapS = t.wrapS; nt.wrapT = t.wrapT; nt.magFilter = t.magFilter; nt.minFilter = t.minFilter; return nt;
    } catch (e) { return t; }
  },
  mat(zid) { if (this.mats[zid]) return this.mats[zid]; const m = new THREE.MeshLambertMaterial({ map: this.map, color: new THREE.Color(this.TOWN[zid][1]) }); addOcclusion(m); return this.mats[zid] = m; },
  // the tents of a town, in the order genTown placed them, are tagged with the building that replaces them
  plan(z) { if (!this.TOWN[z.id]) return; let i = 0; for (const d of z.spec.decor) if (d.k === 'tent') d.house = this.SET[i++ % this.SET.length]; },
  attach(z) {
    if (!z.group || !this.TOWN[z.id] || z._hsOn) return; if (!GLBM.on) return;
    if (!this.geos) { this.pending.add(z); this.load(); return; }
    const tents = z.group.children.filter(o => o.userData && o.userData.house); if (!tents.length) return; z._hsOn = true;
    const [col] = this.TOWN[z.id], m = this.mat(z.id), cx = tw(22), cz = tw(22);
    for (const t of tents) {
      const g = this.geos['building_' + t.userData.house + '_' + col]; if (!g) continue;
      const b = g.boundingBox, s = this.FIT / Math.max(b.max.x - b.min.x, b.max.z - b.min.z), mesh = new THREE.Mesh(g, m);
      mesh.scale.setScalar(s); mesh.position.set(t.position.x, 0, t.position.z); mesh.rotation.y = Math.atan2(cx - t.position.x, cz - t.position.z);
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.name = 'house'; z.group.add(mesh); t.visible = false;
    }
  },
};
generateZone = wrap(generateZone, function (orig, id) { const z = orig(id); try { HOUSES.plan(z); } catch (e) { console.warn('houses plan', e); } return z; });
buildProp = wrap(buildProp, function (orig, k, d) { const p = orig(k, d); if (k === 'tent' && d && d.house && p) p.userData.house = d.house; return p; });
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { if (z) { z._hsOn = false; HOUSES.attach(z); } } catch (e) { console.warn('houses', e); } });
setTimeout(() => HOUSES.load(), 0);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred12) { h.dataset.cred12 = 1; h.insertAdjacentHTML('beforeend', ' Town buildings: <b>KayKit Medieval Hexagon</b> (CC0).'); } });
window.__HS = HOUSES;
