// ===================== GRAPHICS QUALITY, DYNAMIC RESOLUTION, FPS =====================
const GFX_PRESETS = {
  low: { name: 'Low', pr: 0.85, shadow: false, shadowSize: 512, torches: 2, part: 0.45 },
  medium: { name: 'Medium', pr: 1.25, shadow: true, shadowSize: 1024, torches: 4, part: 0.75 },
  high: { name: 'High', pr: 1.75, shadow: true, shadowSize: 2048, torches: 6, part: 1 },
};
const GFX = {
  mode: 'auto', fpsOn: false, dyn: 1, part: 1, torches: 6, P: GFX_PRESETS.high,
  acc: 0, n: 0, last: 0, worst: 0, fps: 0, el: null, slowRuns: 0,
  init() {
    const m = lsGet('hollowmarch_gfx'); if (m && (m === 'auto' || GFX_PRESETS[m])) this.mode = m;
    this.fpsOn = lsGet('hollowmarch_fps') === '1';
    const d = lsGet('hollowmarch_dyn'); if (d && this.mode === 'auto') this.dyn = clamp(+d || 1, 0.5, 1);
    this.el = document.createElement('div'); this.el.id = 'fpsbox'; this.el.hidden = !this.fpsOn; $('#app').appendChild(this.el);
    this.apply();
  },
  base() { if (this.mode !== 'auto') return GFX_PRESETS[this.mode]; return (TOUCH && TOUCH.on) || (navigator.hardwareConcurrency || 8) <= 4 ? GFX_PRESETS.medium : GFX_PRESETS.high; },
  apply() {
    const P = this.base(); this.P = P; this.part = P.part; this.torches = P.torches;
    const pr = Math.max(0.5, Math.min(devicePixelRatio || 1, P.pr) * (this.mode === 'auto' ? this.dyn : 1));
    if (Math.abs(renderer.getPixelRatio() - pr) > 0.01) { renderer.setPixelRatio(pr); renderer.setSize(VW(), VH()); }
    sun.castShadow = P.shadow;
    if (sun.shadow.mapSize.x !== P.shadowSize) { sun.shadow.mapSize.set(P.shadowSize, P.shadowSize); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    // particle sprites are sized in framebuffer pixels: keep them proportional to the screen at any resolution
    const sc = 400 * (VH() * pr) / 800; for (const s of [FX.add, FX.norm]) if (s) s.points.material.uniforms.scale.value = sc;
    torchLights.forEach((L, i) => { if (i >= this.torches) { L.intensity = 0; L.userData.off = true; } else L.userData.off = false; });
  },
  set(mode) { this.mode = mode; this.dyn = 1; lsSet('hollowmarch_gfx', mode); lsSet('hollowmarch_dyn', '1'); this.apply(); },
  toggleFps(on) { this.fpsOn = on; lsSet('hollowmarch_fps', on ? '1' : '0'); this.el.hidden = !on; },
  frame(now) {
    if (!this.last) { this.last = now; return; } const ms = now - this.last; this.last = now; if (ms > 250) return; // tab was hidden
    this.acc += ms; this.n++; this.worst = Math.max(this.worst, ms);
    if (this.acc < 2000) return;
    const avg = this.acc / this.n; this.fps = Math.round(1000 / avg);
    if (this.fpsOn) this.el.textContent = `${this.fps} fps · ${Math.round(renderer.getPixelRatio() * 100)}% res · ${this.P.name}${this.mode === 'auto' ? ' (auto)' : ''}`;
    if (this.mode === 'auto' && !inTitle && !G.paused && document.visibilityState === 'visible') {
      if (avg > 24 && this.dyn > 0.55) { this.slowRuns++; if (this.slowRuns >= 2 || avg > 34) { this.dyn = Math.max(0.5, this.dyn - (avg > 34 ? 0.15 : 0.1)); this.slowRuns = 0; this.apply(); lsSet('hollowmarch_dyn', this.dyn.toFixed(2)); } }
      else if (avg < 17.6 && this.dyn < 1) { this.slowRuns = 0; this.dyn = Math.min(1, this.dyn + 0.05); this.apply(); lsSet('hollowmarch_dyn', this.dyn.toFixed(2)); }
      else this.slowRuns = 0;
    }
    this.acc = 0; this.n = 0; this.worst = 0;
  },
  menuHTML() { return `<div class="vol">Graphics<select id="gfxSel">${['auto', 'low', 'medium', 'high'].map(k => `<option value="${k}"${this.mode === k ? ' selected' : ''}>${k === 'auto' ? 'Auto (adapts to your device)' : GFX_PRESETS[k].name}</option>`).join('')}</select></div><label class="vol"><input type="checkbox" id="fpsChk"${this.fpsOn ? ' checked' : ''} style="flex:0">Show FPS</label>`; },
  bindMenu() { const s = $('#gfxSel'), c = $('#fpsChk'); if (s) s.onchange = () => this.set(s.value); if (c) c.onchange = () => this.toggleFps(c.checked); },
};
// static scenery never moves: stop three.js from recomposing thousands of matrices every frame
function freezeStatic(grp, z) {
  const live = new Set(z.flameSprites || []);
  try { mergeStatic(grp, live); } catch (e) { console.warn('mergeStatic', e); }
  grp.traverse(o => { if (live.has(o)) return; o.matrixAutoUpdate = false; o.updateMatrix(); });
  grp.updateMatrixWorld(true);
}
// merge small static meshes that share a material into one mesh per 24x24 chunk: far fewer draw calls on phones
function mergeStatic(grp, live) {
  grp.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(grp.matrixWorld).invert(), buckets = new Map(), CH = 24;
  grp.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || live.has(o) || o.parent === grp && o.geometry.attributes.position.count > 20000) return;
    const m = o.material; if (!m || Array.isArray(m) || m.transparent || o.userData.noMerge || !o.visible) return;
    let hidden = false; for (let q = o.parent; q && q !== grp; q = q.parent) if (!q.visible) { hidden = true; break; } if (hidden) return;
    const names = Object.keys(o.geometry.attributes).sort().join(','); if (names !== 'normal,position,uv' && names !== 'normal,position') return;
    if (o.geometry.morphAttributes && Object.keys(o.geometry.morphAttributes).length) return;
    const wp = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
    const key = m.uuid + '|' + o.castShadow + o.receiveShadow + '|' + names + '|' + Math.floor(wp.x / CH) + ',' + Math.floor(wp.z / CH);
    (buckets.get(key) || buckets.set(key, []).get(key)).push(o);
  });
  let saved = 0;
  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    const geos = list.map(o => o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)));
    const g = mergeGeometries(geos); geos.forEach(x => x.dispose()); g.computeBoundingSphere(); g.computeBoundingBox();
    const mesh = new THREE.Mesh(g, list[0].material); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow; mesh.userData.merged = true;
    for (const o of list) o.parent.remove(o); grp.add(mesh); saved += list.length - 1;
  }
  return saved;
}
// keep memory flat on long sessions: only the most recent wilderness/dungeon levels stay built
const ZONE_KEEP = 6; let zoneLRU = [];
function trimZones(cur) {
  zoneLRU = zoneLRU.filter(id => id !== cur.id); zoneLRU.push(cur.id);
  const built = Object.keys(G.zones).filter(id => !ZONES[id].safe && id !== cur.id && !(G.portal && G.portal.zone === id) && !(G.event && G.event.zoneId === id));
  if (built.length <= ZONE_KEEP) return;
  const order = built.sort((a, b) => zoneLRU.indexOf(a) - zoneLRU.indexOf(b)); // never-visited-in-LRU (-1) first
  const cached = new Set(Object.values(GEO));
  for (const id of order.slice(0, built.length - ZONE_KEEP)) {
    const z = G.zones[id]; if (z.group) { scene.remove(z.group); z.group.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && o.geometry && !cached.has(o.geometry) && (o.userData.merged || o.parent === z.group && !o.isInstancedMesh)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
    delete G.zones[id]; zoneLRU = zoneLRU.filter(x => x !== id);
  }
}
