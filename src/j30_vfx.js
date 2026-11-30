// ===================== v30: spell and skill effects from the Kenney Particle Pack (CC0) =====================
// Flame puffs, smoke, shock rings, rune circles under casters, slash arcs on melee swings, lightning sprites and
// textured projectile trails. Everything is additive sprites/quads from one small pool, capped so phones keep up.
const KFX = {
  tex: {}, list: [], on: lsGet('hollowmarch_kfx') !== '0', max: 220,
  CLASS_COL: { warden: 0xffc060, emberwitch: 0xff7a30, bonebinder: 0x8dff9a, tidecaller: 0x5ad8ff },
  init() { const L = new THREE.TextureLoader(); for (const [k, u] of Object.entries(KFX_DATA)) { const t = L.load(u); t.colorSpace = THREE.SRGBColorSpace; this.tex[k] = t; } },
  // o: { tex, x, y, z, col, s0, s1, life, ground, rot, spin, op, vy, fadeIn, grow }
  add(o) {
    if (!this.on || !scene) return null; if (this.list.length >= this.max) { const old = this.list.shift(); old.m.parent && old.m.parent.remove(old.m); old.m.material.dispose(); }
    const map = this.tex[o.tex]; if (!map) return null; let m;
    const mat = (o.ground ? THREE.MeshBasicMaterial : THREE.SpriteMaterial); const mt = new mat({ map, color: o.col ?? 0xffffff, transparent: true, opacity: 0, blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    if (o.ground) { m = new THREE.Mesh(geo('kfxQuad', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), mt); m.position.set(o.x, o.y ?? 0.08, o.z); m.rotation.y = o.rot ?? Math.random() * TAU; }
    else { m = new THREE.Sprite(mt); m.position.set(o.x, o.y ?? 1, o.z); mt.rotation = o.rot ?? Math.random() * TAU; }
    m.renderOrder = 4; scene.add(m); const e = { m, o, t: 0 }; this.list.push(e); this.apply(e, 0); return e;
  },
  apply(e, k) {
    const o = e.o, s = lerp(o.s0 ?? 1, o.s1 ?? o.s0 ?? 1, o.ease === 'in' ? k * k : 1 - (1 - k) * (1 - k));
    if (o.ground) e.m.scale.set(s * (o.sx || 1), 1, s); else e.m.scale.set(s * (o.sx || 1), s * (o.sy || 1), 1);
    const fi = o.fadeIn ?? 0.12, a = k < fi ? k / fi : 1 - (k - fi) / (1 - fi); e.m.material.opacity = Math.max(0, a) * (o.op ?? 1);
  },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) { const e = this.list[i], o = e.o; e.t += dt; const k = Math.min(1, e.t / (o.life || 0.5));
      if (o.spin) { if (o.ground) e.m.rotation.y += o.spin * dt; else e.m.material.rotation += o.spin * dt; }
      if (o.vy) e.m.position.y += o.vy * dt; if (o.vx) { e.m.position.x += o.vx * dt; e.m.position.z += o.vz * dt; }
      if (o.follow) e.m.position.set(o.follow.x, o.y ?? 0.08, o.follow.z);
      this.apply(e, k); if (k >= 1) { scene.remove(e.m); e.m.material.dispose(); this.list.splice(i, 1); } }
  },
  clear() { for (const e of this.list) { scene.remove(e.m); e.m.material.dispose(); } this.list = []; },
  // colour family of an effect, from its hex colour
  family(col) { const c = TMPC.setHex(col), hsl = {}; c.getHSL(hsl); if (hsl.s < 0.25) return hsl.l > 0.6 ? 'bone' : 'dust'; const h = hsl.h * 360; if (h < 45 || h > 330) return 'fire'; if (h < 70) return 'light'; if (h < 160) return 'poison'; if (h < 250) return 'cold'; return 'arcane'; },
  // ---- effect recipes ----
  explode(x, y, z, col, big) {
    const f = this.family(col), s = big ? 1.6 : 1;
    this.add({ tex: 'light_01', x, y, z, col, s0: 0.6 * s, s1: 3.2 * s, life: 0.35, op: 0.8 });
    if (f === 'fire') { for (let i = 0; i < (big ? 4 : 2); i++) this.add({ tex: pick(['flame_01', 'flame_02', 'flame_04', 'fire_01']), x: x + rnd(-0.4, 0.4) * s, y: y + rnd(0, 0.5), z: z + rnd(-0.4, 0.4) * s, col: pick([0xffa040, 0xff6a20, 0xffd080]), s0: 1.1 * s, s1: 2.8 * s, life: rnd(0.45, 0.7), vy: 1.4, spin: rnd(-2, 2), fadeIn: 0.05 });
      this.add({ tex: 'smoke_07', x, y: y + 0.6, z, col: 0x3a3030, normal: true, s0: 1.2 * s, s1: 3 * s, life: 1.1, vy: 0.9, op: 0.45, fadeIn: 0.25 });
      if (big) this.add({ tex: 'scorch_02', x, y: 0.05, z, col: 0x000000, normal: true, ground: true, s0: 2.6, s1: 2.8, life: 4, op: 0.55, fadeIn: 0.02 }); }
    else if (f === 'cold') { this.add({ tex: 'star_09', x, y, z, col: 0xd8f4ff, s0: 1.4 * s, s1: 0.4, life: 0.45, spin: 3 }); for (let i = 0; i < 3; i++) this.add({ tex: 'star_06', x: x + rnd(-0.6, 0.6), y: y + rnd(-0.2, 0.6), z: z + rnd(-0.6, 0.6), col: 0x9ae0ff, s0: 0.6, s1: 0.1, life: rnd(0.4, 0.7), spin: rnd(-4, 4) }); }
    else if (f === 'poison') { for (let i = 0; i < 2; i++) this.add({ tex: 'smoke_02', x: x + rnd(-0.4, 0.4), y, z: z + rnd(-0.4, 0.4), col: 0x6aff40, s0: 1 * s, s1: 2.6 * s, life: 0.9, vy: 0.4, op: 0.55, spin: rnd(-1, 1) }); }
    else if (f === 'arcane') this.add({ tex: 'twirl_02', x, y, z, col, s0: 0.6 * s, s1: 2.4 * s, life: 0.5, spin: 6 });
    else if (f === 'light') this.add({ tex: 'magic_05', x, y, z, col, s0: 0.6 * s, s1: 2.6 * s, life: 0.4, spin: 2 });
    else this.add({ tex: 'smoke_02', x, y: y * 0.6, z, col: 0x8a8070, normal: true, s0: 0.8 * s, s1: 2 * s, life: 0.7, vy: 0.5, op: 0.5 });
  },
  shock(x, z, col, r, dur) {
    this.add({ tex: 'circle_02', x, z, y: 0.12, col, ground: true, s0: 0.6, s1: r * 2.2, life: dur, op: 0.9, fadeIn: 0.05 });
    this.add({ tex: 'light_01', x, z, y: 0.1, col, ground: true, s0: r * 0.5, s1: r * 1.2, life: dur * 0.6, op: 0.3, fadeIn: 0.05 });
    if (this.family(col) !== 'bone') this.add({ tex: 'dirt_02', x, z, y: 0.09, col: 0x2a2420, normal: true, ground: true, s0: r * 0.8, s1: r * 1.5, life: dur * 1.4, op: 0.45, fadeIn: 0.05 });
  },
  castCircle(p, col) {
    this.add({ tex: pick(['magic_01', 'magic_02']), x: p.x, z: p.z, y: 0.1, col, ground: true, s0: 2.2, s1: 3.6, life: 0.8, spin: 2.5, op: 1, follow: p, fadeIn: 0.15 });
    this.add({ tex: 'light_01', x: p.x, z: p.z, y: 0.09, col, ground: true, s0: 2.0, s1: 3.0, life: 0.6, op: 0.5, follow: p, fadeIn: 0.2 });
    this.add({ tex: 'magic_03', x: p.x, y: 1.4, z: p.z, col, s0: 0.3, s1: 1.4, life: 0.35, spin: 3, op: 0.8 });
  },
  slash(p, col) {
    const a = p.rot, d = 1.0, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
    const e = this.add({ tex: pick(['slash_01', 'slash_02']), x, z, y: 1.0, col, ground: true, s0: 2.4, s1: 3.4, life: 0.26, op: 1, fadeIn: 0.12, rot: a + Math.PI });
    if (e) e.m.rotation.x = 0.0;
  },
  lightning(x1, y1, z1, x2, y2, z2, col) {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, len = Math.hypot(dx, dy, dz) || 1;
    const e = this.add({ tex: pick(['spark_05']), x: (x1 + x2) / 2, y: (y1 + y2) / 2, z: (z1 + z2) / 2, col, s0: len, s1: len, sx: 0.25, life: 0.2, op: 1, fadeIn: 0.05 });
    if (e && typeof camera !== 'undefined') { const v = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1).project(camera), o0 = new THREE.Vector3(0, 0, 0).project(camera); e.m.material.rotation = Math.atan2(v.y - o0.y, v.x - o0.x) - Math.PI / 2; e.m.scale.set(len * 0.25, len, 1); e.o.s0 = e.o.s1 = len; }
    this.add({ tex: pick(['spark_01', 'spark_02']), x: x2, y: y2, z: z2, col, s0: 1.6, s1: 2.2, life: 0.25 });
  },
};
KFX.init(); window.__KFXn = () => KFX.list.length; window.__KFX = KFX;
FX.update = wrap(FX.update, function (orig, dt) { orig.call(this, dt); KFX.update(dt); });
FX.clearZoneFX = wrap(FX.clearZoneFX, function (orig) { orig.call(this); KFX.clear(); });
// explosions: big bursts get a flash plus element-specific flame, frost, smoke or arcane swirl
let kfxBurstBudget = 0;
FX.burst = wrap(FX.burst, function (orig, x, y, z, color, n, spd, o = {}) { const r = orig.call(this, x, y, z, color, n, spd, o);
  if (!o.normal && n >= 18 && kfxBurstBudget < 8) { kfxBurstBudget++; try { KFX.explode(x, y, z, color, n >= 40 || spd >= 5); } catch (e) { } } return r; });
FX.ring = wrap(FX.ring, function (orig, x, z, color, maxR, dur, o = {}) { const r = orig.call(this, x, z, color, maxR, dur, o); try { if (maxR >= 1.5) KFX.shock(x, z, color, maxR, dur); } catch (e) { } return r; });
FX.bolt = wrap(FX.bolt, function (orig, x1, y1, z1, x2, y2, z2, color) { const r = orig.call(this, x1, y1, z1, x2, y2, z2, color); try { KFX.lightning(x1, y1, z1, x2, y2, z2, color); } catch (e) { } return r; });
// casters draw a rune circle, melee swings leave an arc of light
startCast = wrap(startCast, function (orig, p, skill, x, z, target) {
  const st0 = p.anim && p.anim.state, r = orig(p, skill, x, z, target);
  try { if (r && p === G.player && KFX.on) { const S = SKILLS[skill], col = KFX.CLASS_COL[p.cls] || 0xffffff;
    if (p.anim.state === 'cast' && S && S.type === 'active') KFX.castCircle(p, col);
    else if (p.anim.state === 'attack' && p.anim.style !== 'bow') p.kfxSlash = col; } } catch (e) { }
  return r;
});
playerMeleeHit = wrap(playerMeleeHit, function (orig, t, skill) { const r = orig(t, skill); const p = G.player;
  try { if (p && KFX.on && (G.time - (p.kfxSlashT || -9)) > 0.2) { p.kfxSlashT = G.time; KFX.slash(p, skill && skill !== 'attack' ? (KFX.CLASS_COL[p.cls] || 0xffffff) : 0xfff4dc); if (t) KFX.add({ tex: 'star_06', x: t.x, y: 1.1, z: t.z, col: 0xffffff, s0: 1.1, s1: 0.2, life: 0.18, op: 0.9, fadeIn: 0.05 }); } } catch (e) { }
  return r; });
// projectiles: a textured core that spins plus a trail of flame, frost glitter, rot smoke or bone dust
const KFX_PROJ = { fire: ['flame_02', 0xff8a30], cold: ['star_06', 0xbfe8ff], poison: ['smoke_02', 0x66ff22], light: ['spark_01', 0xfff0a0], bone: ['trace_02', 0xe8f0d0] };
spawnProjectile = wrap(spawnProjectile, function (orig, o) { const P = orig(o);
  try { if (P && P.trail && P.mesh && KFX.on && P.kind !== 'arrow') { const f = KFX.family(P.trail), d = KFX_PROJ[f]; if (d) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: KFX.tex[f === 'fire' ? 'flare_01' : f === 'cold' ? 'star_09' : f === 'poison' ? 'smoke_02' : 'star_09'], color: d[1], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(f === 'fire' ? 1.6 : 1.1); P.mesh.add(sp); sp.onBeforeRender = () => { sp.material.rotation += 0.15; }; P.kfx = d; } } } catch (e) { }
  return P; });
let kfxTrailT = 0;
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); kfxBurstBudget = Math.max(0, kfxBurstBudget - dt * 40); kfxTrailT += dt;
  if (KFX.on && kfxTrailT > 0.045) { kfxTrailT = 0; for (const P of G.projectiles) { if (!P.kfx || !P.mesh || P.dead) continue; const [tex, col] = P.kfx; KFX.add({ tex, x: P.mesh.position.x + rnd(-0.08, 0.08), y: P.mesh.position.y + rnd(-0.08, 0.08), z: P.mesh.position.z + rnd(-0.08, 0.08), col, s0: tex === 'smoke_02' ? 0.7 : 0.6, s1: tex === 'smoke_02' ? 1.4 : 0.15, life: 0.35, op: 0.8, spin: rnd(-3, 3), fadeIn: 0.05, vy: tex === 'flame_02' ? 0.8 : 0 }); } }
  return r; });
// menu toggle next to the other display options
{ const prev = typeof assetMenuHTML === 'function' ? assetMenuHTML : null; if (prev) assetMenuHTML = function () { return prev() + `<label class="vol"><input type="checkbox" id="kfxChk"${KFX.on ? ' checked' : ''} style="flex:0">Spell effects (Kenney particles)</label>`; };
  document.addEventListener('change', e => { if (e.target && e.target.id === 'kfxChk') { KFX.on = e.target.checked; lsSet('hollowmarch_kfx', KFX.on ? '1' : '0'); if (!KFX.on) KFX.clear(); } }); }
