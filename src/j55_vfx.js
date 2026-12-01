// ===================== v57: richer effects from the Kenney Particle Pack (CC0) =====================
// Soft shock rings, danger circles with a glowing rim, a flash and rolling smoke on explosions, impact stars and
// sword slashes on hits, and real scorch marks. A small pool of sprites (no lights, no new shaders) keeps it cheap.
const KVFX = {
  tex: {}, ready: false, pool: [], live: [], lastHit: new WeakMap(), MAX: 48,
  init() {
    if (typeof KVFX_DATA === 'undefined') return; const keys = Object.keys(KVFX_DATA); let n = 0;
    for (const k of keys) { const img = new Image(); img.onload = () => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; this.tex[k] = t; if (++n === keys.length) this.done(); }; img.onerror = () => { if (++n === keys.length) this.done(); }; img.src = 'data:image/png;base64,' + KVFX_DATA[k]; }
  },
  done() { this.ready = !!(this.tex.ring && this.tex.star); if (this.tex.scorch) TEX.decal_scorch = this.tex.scorch; },
  plane: null,
  planeGeo() { return this.plane || (this.plane = new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2)); },
  // a short-lived billboard: grows, fades, may rise and spin
  sprite(x, y, z, k, color, size, dur, o = {}) {
    const t = this.tex[k]; if (!t || !G.zone) return null; if (GFX && GFX.part < 1 && Math.random() > GFX.part + 0.2) return null;
    let s = this.pool.pop(); if (!s) { if (this.live.length >= this.MAX) { s = this.live.shift(); } else { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); } }
    const m = s.material; m.map = t; m.color.set(color); m.blending = o.normal ? THREE.NormalBlending : THREE.AdditiveBlending; m.rotation = o.rot ?? Math.random() * TAU; m.opacity = o.op ?? 1; m.needsUpdate = true;
    s.position.set(x, y, z); s.scale.setScalar(size * (o.from ?? 0.5)); s.renderOrder = o.normal ? 2 : 3; s.visible = true; if (!s.parent) scene.add(s);
    s.userData.k = { t: 0, dur, size, from: o.from ?? 0.5, op: o.op ?? 1, rise: o.rise || 0, spin: o.spin || 0, vx: o.vx || 0, vz: o.vz || 0 };
    if (!this.live.includes(s)) this.live.push(s); return s;
  },
  tick(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) { const s = this.live[i], d = s.userData.k; d.t += dt; const k = d.t / d.dur;
      if (k >= 1) { s.visible = false; this.live.splice(i, 1); this.pool.push(s); continue; }
      const e = 1 - (1 - k) * (1 - k); s.scale.setScalar(d.size * (d.from + (1 - d.from) * e)); s.material.opacity = d.op * (k < 0.15 ? 1 : 1 - (k - 0.15) / 0.85);
      s.position.y += d.rise * dt; s.position.x += d.vx * dt; s.position.z += d.vz * dt; if (d.spin) s.material.rotation += d.spin * dt; }
  },
  clear() { for (const s of this.live) { s.visible = false; this.pool.push(s); } this.live = []; for (const s of this.pool) if (s.parent) s.parent.remove(s); },
  explosion(x, z, r, color) {
    this.sprite(x, 0.9, z, 'flash', color, r * 2.2, 0.32, { from: 0.3 });
    this.sprite(x, 0.6, z, 'spark', 0xffe0a0, r * 1.6, 0.25, { from: 0.6 });
    for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; this.sprite(x + Math.cos(a) * r * 0.3, 0.5 + i * 0.3, z + Math.sin(a) * r * 0.3, 'smoke', 0x6a625a, r * (0.55 + Math.random() * 0.3), 1.0 + Math.random() * 0.4, { normal: true, op: 0.38, rise: 0.9, spin: (Math.random() - 0.5) * 1.2, from: 0.4, vx: Math.cos(a) * 0.4, vz: Math.sin(a) * 0.4 }); }
  },
};
FX.ring = wrap(FX.ring, function (orig, x, z, color, maxR, dur, o = {}) {
  if (!KVFX.ready) return orig.call(this, x, z, color, maxR, dur, o);
  const m = new THREE.Mesh(KVFX.planeGeo(), new THREE.MeshBasicMaterial({ map: KVFX.tex.ring, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, o.y ?? 0.15, z); scene.add(m); this.rings.push({ m, t: 0, dur, maxR, r0: o.r0 || 0.3 });
  const c = TMPC.set(color); if (maxR >= 1.8 && c.r > 0.6 && c.b < 0.55 && !o.y) KVFX.explosion(x, z, Math.min(maxR, 6), color);
});
FX.telegraph = wrap(FX.telegraph, function (orig, ...a) {
  orig.apply(this, a); if (!KVFX.ready) return; const E = this.tele[this.tele.length - 1]; if (!E) return;
  E.m.material.map = KVFX.tex.disc; E.m.material.needsUpdate = true;
  E.edge.geometry = new THREE.PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2); E.edge.material.map = KVFX.tex.ring; E.edge.material.side = THREE.DoubleSide; E.edge.material.needsUpdate = true;
});
FX.update = wrap(FX.update, function (orig, dt) { orig.call(this, dt); KVFX.tick(dt); });
FX.clearZoneFX = wrap(FX.clearZoneFX, function (orig) { orig.call(this); KVFX.clear(); });
// impacts: a star where the blow lands, a slash for weapon blows, tinted by element
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) {
  const l0 = m.life, r = orig(m, pkt, src);
  try { if (KVFX.ready && pkt && m.life < l0 && m.mesh && m.mesh.visible) { const last = KVFX.lastHit.get(m) || 0; if (G.time - last > 0.12) { KVFX.lastHit.set(m, G.time);
    const col = pkt.fire ? 0xff9a4a : pkt.cold ? 0x9ad8ff : pkt.light ? 0xfff07a : pkt.magic ? 0xd8c8ff : pkt.pois ? 0x9adf5a : 0xfff0d8, h = (m.boss ? 2.2 : 1.1) * (m.scale || 1);
    KVFX.sprite(m.x, h, m.z, 'star', col, m.boss ? 3 : 2.1, 0.24, { from: 0.5 }); KVFX.sprite(m.x, h, m.z, 'flash', col, m.boss ? 2 : 1.3, 0.18, { from: 0.6, op: 0.7 });
    if ((pkt.phys || 0) > (pkt.fire || 0) + (pkt.cold || 0) + (pkt.light || 0) + (pkt.magic || 0) && src === G.player) KVFX.sprite(m.x, h, m.z, 'slash', 0xffffff, m.boss ? 2.8 : 1.9, 0.2, { from: 0.8, op: 0.85 });
  } } } catch (e) { }
  return r;
});
KVFX.init();
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred7) { h.dataset.cred7 = 1; h.insertAdjacentHTML('beforeend', ' Spell rings, smoke, sparks and scorch marks: <b>Kenney</b> Particle Pack (CC0).'); } });
window.__KVFX = KVFX; window.__FXT = { FX, dmg: (...a) => damageMonster(...a) };
