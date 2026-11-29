// ===================== v27: loot drops in the style of modern ARPGs =====================
// Legendary and set items get a wide soft pillar of light with sparks rising through it; rares, magic items and runes
// get a coloured pool of light on the ground instead of a thin beam. Notable drops always show their name.
const LOOTFX = {
  tex: null, glowTex: null,
  make() {
    if (this.tex) return;
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(64, 256);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) {
      const u = (i - 31.5) / 32, v = j / 255; // v: 0 top, 1 bottom
      const across = Math.exp(-u * u * 7), up = Math.pow(v, 1.6) * (1 - Math.pow(Math.max(0, v - 0.92) / 0.08, 2) * 0.5);
      const a = Math.max(0, Math.min(1, across * up)); const k = (j * 64 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.round(a * 255);
    }
    x.putImageData(im, 0, 0); this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace;
    const g = document.createElement('canvas'); g.width = g.height = 128; const y = g.getContext('2d'); const rg = y.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(255,255,255,.65)'); rg.addColorStop(0.6, 'rgba(255,255,255,.32)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    y.fillStyle = rg; y.fillRect(0, 0, 128, 128); this.glowTex = new THREE.CanvasTexture(g); this.glowTex.colorSpace = THREE.SRGBColorSpace;
  },
  sprite(color, w, h, op) { const m = new THREE.SpriteMaterial({ map: this.tex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }); const s = new THREE.Sprite(m); s.center.set(0.5, 0.02); s.scale.set(w, h, 1); s.renderOrder = 3; return s; },
  pool(color, size, op) { const m = new THREE.Mesh(geo('lootpool', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: this.glowTex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.set(size, 1, size); m.position.y = 0.03; m.renderOrder = 2; return m; },
  // style per rarity: [colour, pillar?, pool size, pool opacity]
  style(it) {
    if (!it) return null;
    if (it.rarity === 'set') return { col: 0x46f05a, beam: true, pool: 3.0, po: 1 };
    if (it.rarity === 'unique' || it.rw) return { col: 0xff8a1a, beam: true, pool: 3.2, po: 1 };
    if (it.rarity === 'rare') return { col: 0xffe040, beam: false, pool: 2.2, po: 1 };
    if (it.rarity === 'rune' || it.shard) return { col: 0xff8a20, beam: false, pool: 1.6, po: 0.8, spark: true };
    if (it.rarity === 'magic') return { col: 0x5a7cff, beam: false, pool: 1.4, po: 0.6 };
    return null;
  },
  dress(g, it) {
    this.make(); const S = this.style(it); if (!S) return;
    const fx = new THREE.Group(); fx.name = 'lootfx'; g.add(fx); const parts = { fx, S, sparks: [], pool: this.pool(S.col, S.pool, S.po) }; fx.add(parts.pool);
    if (S.beam) {
      parts.wide = this.sprite(S.col, 3.2, 10, 0.7); parts.core = this.sprite(0xffffff, 0.45, 8, 0.7); parts.mid = this.sprite(S.col, 1.3, 9, 1);
      fx.add(parts.wide, parts.mid, parts.core);
    }
    if (S.beam || S.spark) for (let i = 0; i < (S.beam ? 7 : 3); i++) { const sp = glowSprite(S.col, 0.22, fx, 0); sp.userData.ph = Math.random(); sp.userData.r = Math.random() * 0.35; sp.userData.a = Math.random() * TAU; parts.sparks.push(sp); }
    // animate whenever the pool is drawn (keeps it free when off screen)
    parts.pool.onBeforeRender = () => {
      const t = G.time || performance.now() / 1000, k = 0.82 + Math.sin(t * 2.4 + fx.id) * 0.18;
      fx.rotation.y = -g.rotation.y; parts.pool.material.opacity = S.po * k; parts.pool.scale.set(S.pool * (0.95 + 0.05 * k), 1, S.pool * (0.95 + 0.05 * k));
      if (parts.wide) { parts.wide.material.opacity = 0.6 * k; parts.mid.material.opacity = 0.95 * k; parts.core.material.opacity = 0.6 + 0.25 * k; }
      const top = S.beam ? 5 : 1.2;
      for (const sp of parts.sparks) { const u = (t * (S.beam ? 0.35 : 0.6) + sp.userData.ph) % 1; sp.position.set(Math.cos(sp.userData.a + t) * sp.userData.r, 0.1 + u * top, Math.sin(sp.userData.a + t) * sp.userData.r); sp.material.opacity = Math.sin(u * Math.PI) * 0.9; }
    };
  },
};
lootMesh = wrap(lootMesh, function (orig, it, gold) {
  const g = orig(it, gold); if (gold) return g;
  // drop the old thin beam
  g.children.filter(o => o.isMesh && o.geometry && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.height === 7 && o.material.blending === THREE.AdditiveBlending).forEach(o => g.remove(o));
  // gear reads better a little larger on the ground
  const B = BASES[it.base]; if (B && B.slot !== 'potion' && B.slot !== 'scroll' && B.slot !== 'key') g.children.forEach(o => o.scale.multiplyScalar(1.5));
  try { LOOTFX.dress(g, it); } catch (e) { console.warn('lootfx', e); }
  return g;
});
// names of notable drops are always shown (all names with Alt or the menu toggle)
const lootNotable = L => !L.gold && L.it && (L.it.rarity === 'unique' || L.it.rarity === 'set' || L.it.rarity === 'rare' || L.it.rarity === 'rune' || L.it.rw || L.it.shard);
UI.updateLootLabels = function () {
  const all = G.showLabels || G.keepLabels; const lbl = $('#labels'), seen = new Set(); const p = G.player;
  const placed = []; const loot = G.zone.loot.filter(L => !L.hidden && L.t >= L.flight && (all || lootNotable(L)) && Math.abs(L.x - p.x) < 22 && Math.abs(L.z - p.z) < 22).sort((a, b) => b.z - a.z);
  for (const L of loot) {
    let el = this.lootLbls.get(L);
    if (!el) {
      el = document.createElement('div'); el.className = 'lbl'; el.textContent = L.gold ? `${L.gold} Gold` : itemName(L.it); el.style.color = L.gold ? '#e8e0d0' : itemColor(L.it);
      const S = !L.gold && LOOTFX.style(L.it); if (S) { const hex = '#' + S.col.toString(16).padStart(6, '0'); el.style.borderColor = hex + '99'; el.style.boxShadow = `0 0 8px ${hex}55`; }
      el.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); if (G.held) return; G.player.cmd = { type: 'pickup', target: L }; });
      lbl.appendChild(el); this.lootLbls.set(L, el);
    }
    const v = this.toScreen(L.x, 0.4, L.z); if (!v) continue; let y = v[1]; const w = el.offsetWidth || 80;
    for (let k = 0; k < 8; k++) { const hit = placed.find(q => Math.abs(q[0] - v[0]) < (q[2] + w) / 2 && Math.abs(q[1] - y) < 19); if (!hit) break; y = hit[1] - 20; }
    placed.push([v[0], y, w]); el.style.left = v[0] + 'px'; el.style.top = y + 'px'; el.hidden = false; seen.add(L);
  }
  for (const [L, el] of this.lootLbls) if (!seen.has(L)) { if (!G.zone.loot.includes(L)) { el.remove(); this.lootLbls.delete(L); } else el.hidden = true; }
};
