// ===================== v139: heroes, weapons and town folk made in Blender =====================
// The bodies replace the older files of the same name in MM_DATA (same skeletons and clips). Every weapon and shield in the
// hand is the one on the item's picture (names as in BL.icon.key: b_<base>, u_<unique>, s_<set>_<piece>). Town folk share one
// body per role; each town adds its own clothes (bone pieces role_town_Bone) and dyes the cloth through a mask.
const FOLK = {
  ready: false, gear: {}, wear: {}, masks: {}, skins: {}, want: null, lootKey: null,
  // standing height of the plain body in the model's own units: hats, horns and plumes must not shrink the figure
  H: { warden: [0.9347, -0.0034], emberwitch: [0.9543, -0.0014], bonebinder: [0.8855, -0.0008], tidecaller: [0.9102, -0.0017], edrin: [0.916, -0.0046], smith: [0.8424, -0.0083], healer: [0.9139, -0.0116], elder: [0.9282, -0.0018], guard: [0.9044, -0.0019], captain: [0.9133, -0.0019], peddler: [1.0415, -0.0055], leviathan: [0.8424, -0.0083] },
  TOWN: { town: 1, saltreach: 2, stillhold: 3, emberfall: 4, lastlight: 5 },
  // main cloth, second cloth per town (Cinderwatch, Saltreach, Stillhold, Emberfall, Lastlight)
  DYE: {
    smith: [['#5a4030', '#6e2f1e'], ['#35545a', '#8a7a5a'], ['#6a6656', '#4a4a3c'], ['#33291f', '#8a3a16'], ['#56606c', '#8a8f96']],
    healer: [['#c9b596', '#7a2a22'], ['#8fb6ae', '#2c5a60'], ['#b9b39c', '#5c5a44'], ['#6a5148', '#9c3a18'], ['#b4c6d6', '#4a6688']],
    elder: [['#6a2a24', '#b08a3c'], ['#2a4358', '#a8925a'], ['#8f8a76', '#6b6a3e'], ['#2e2526', '#b0481a'], ['#4a6078', '#c6d4de']],
    guard: [['#641f1a', '#b08a3c'], ['#1f5a62', '#a07a3e'], ['#8e8870', '#4d4c38'], ['#2c2020', '#a83e14'], ['#3a5068', '#bccbd8']],
    captain: [['#6c211b', '#4a2a22'], ['#22384e', '#3a5a5e'], ['#a39c84', '#55523c'], ['#3a1c18', '#a0380f'], ['#415a74', '#9fb4c6']],
  },
  // what town folk hold: [item picture name, size]
  HOLD: { smith: ['b_warmaul', 0.72], healer: ['u_lullaby', 'b_choirstaff', 'u_greycrook', 'u_bellowsong', 'u_cu_starfire'], elder: ['u_kilnheart', 'b_tidespear', 'u_greycrook', 'u_eg_kiln', 'u_prismeye'], guard: ['b_halberd', 'b_harpoon', 'b_billhook', 'b_glaive', 'b_kingsglaive'] },
  VIS: { sword: 'b_longblade', axe: 'b_bearded', mace: 'b_flanged', club: 'b_cudgel', hammer: 'b_warmaul', polearm: 'b_glaive', staff: 'b_ashstaff', wand: 'b_bonewand', bow: 'b_huntbow', dagger: 'b_notched' },
  SH: { buckler: 'b_buckler', heater: 'b_kite', kite: 'b_kite', tower: 'b_tower' },
  SIZE: { sword: 1.05, axe: 1.0, mace: 1.0, hammer: 1.0, club: 1.0, polearm: 1.25, staff: 1.15, wand: 1.0, bow: 1.15 },
  GLOW: { b_ashstaff: 0xff9a50, b_sigilstaff: 0xff7a30, u_kilnheart: 0xff7a20, u_eg_kiln: 0xff6a10, u_cu_tinderbrand: 0xff8a30, b_starstaff: 0xa0c8ff, u_cu_starfire: 0xffb060, u_prismeye: 0xd0a0ff, b_choirstaff: 0xffe0a0, s_choir_2: 0xffe0a0, u_cu_choirflame: 0xffa040 },

  async load() {
    try {
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      for (const kind of ['gear', 'wear']) {
        const g = await new Promise((res, rej) => L.parse(b64buf(FOLK_DATA[kind]), '', res, rej)); g.scene.updateMatrixWorld(true); let mat = null;
        g.scene.traverse(o => { if (!o.isMesh) return; mat = mat || o.material; o.material = mat; o.castShadow = true; this[kind][o.name] = o; });
        mat.roughness = 0.82; mat.metalness = 0.1; this[kind + 'Mat'] = mat;
        if (kind === 'gear') { this.heroMat = mat.clone(); // the hero's rim light goes on this one only
          for (const o of Object.values(this.gear)) { const b = new THREE.Box3().setFromObject(o); o.userData.box = [b.min.y, b.max.y]; } }
      }
      await Promise.all(Object.entries(FOLK_DATA.mask).map(async ([k, s]) => { const im = new Image(); im.src = 'data:image/webp;base64,' + s; await im.decode(); this.masks[k] = im; }));
    } catch (e) { console.warn('folk models', e); }
    this.ready = true;
  },
  keyFor(vis, tint) { const k = vis && Object.keys(BASES).find(b => BASES[b].vis === vis && BASES[b].tint === tint && this.gear['b_' + b]); return k ? 'b_' + k : this.VIS[vis]; },
  itemKey(it) { if (!it || !BASES[it.base]) return null; if (it.look && BASES[it.look] && this.gear['b_' + it.look]) return 'b_' + it.look; const k = BL.icon.key(it); return k && this.gear[k] ? k : this.gear['b_' + it.base] ? 'b_' + it.base : null; },
  mesh(key, hero) { const s = this.gear[key]; if (!s) return null; const o = s.clone(); o.castShadow = true; if (hero) o.material = this.heroMat; return o; },

  // put a piece in a hand slot; the slots were framed in the T-pose (MM.slotFrames), q is how the piece stands there
  hold(rig, side, key, size, q) {
    const slot = side === 'l' ? rig.handL : rig.handR, o = this.mesh(key, rig.C && rig.C.hero), W = MM.W && MM.W[side]; if (!slot || !o || !W) return null;
    const h = new THREE.Group(); slot.add(h); rig.root.updateMatrixWorld(true);
    const ws = slot.getWorldScale(new THREE.Vector3()).x / (rig.root.getWorldScale(new THREE.Vector3()).x || 1) || 1;
    o.scale.multiplyScalar(size); o.position.multiplyScalar(size); h.scale.setScalar(1 / ws); h.quaternion.copy(W).invert().multiply(q); h.add(o); h.userData.ws = ws; h.userData.size = size; h.userData.key = key;
    const gl = this.GLOW[key]; if (gl) { const gs = glowSprite(new THREE.Color(gl), 0.55, h, this.gear[key].userData.box[1] * size - 0.08); gs.material.opacity = 0.5; }
    return h;
  },
  basis(x, y, z) { return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z))); },
  weapon(rig, vis, key) {
    const size = this.SIZE[vis] || 1;
    if (vis === 'bow') return this.hold(rig, 'l', key, size, this.Q.bow);
    return this.hold(rig, 'r', key, size, this.Q.blade);
  },
  // at rest a staff or spear stands upright with its foot near the ground and a shield shows its face; moving, they sit in the fist.
  // Worked out every frame, since the idle clips turn the hands about; the piece eases over to it
  rest(rig, h, kind) {
    const slot = h.parent, u = h.userData; slot.updateWorldMatrix(true, false); const T = THREE, qs = slot.getWorldQuaternion(new T.Quaternion()).invert(), qr = rig.root.getWorldQuaternion(new T.Quaternion()), v = new T.Vector3();
    const e = kind === 'shield' ? new T.Euler(-0.12, 0.75, 0.08, 'YXZ') : new T.Euler(0.1, rig.C.hero ? 0.5 : 0.15, rig.C.hero ? -0.1 : -0.04);
    u.qt = qs.multiply(qr).multiply(new T.Quaternion().setFromEuler(e)); u.pt = new T.Vector3();
    if (kind !== 'shield') { const p = rig.root.worldToLocal(slot.getWorldPosition(v)), b = this.gear[u.key].userData.box, drop = clamp(-(p.y + b[0] * u.size - 0.04), -0.75, 0.3); u.pt.set(0, drop / u.ws, 0).applyQuaternion(u.qt); }
  },
  settle(rig, dt) {
    const a = rig.act[rig.cur], idle = (rig.cur === '2H_Melee_Idle' || rig.cur === 'Idle'), k = 1 - Math.exp(-14 * Math.min(dt, 0.1));
    for (const [h, kind] of [[rig.long && rig.weapon, 'long'], [rig.shieldMesh, 'shield']]) {
      if (!h || !h.userData.key) continue; const u = h.userData;
      if (!u.q0) { u.q0 = h.quaternion.clone(); u.p0 = h.position.clone(); }
      if (!idle) { if (u.qt) { u.qt = null; u.back = 1; } } else if (a) this.rest(rig, h, kind);
      if (u.qt && !u.set) { h.quaternion.copy(u.qt); h.position.copy(u.pt); } u.set = 1; // just put in the hand: no easing
      if (u.qt) { h.quaternion.slerp(u.qt, k); h.position.lerp(u.pt, k); } else if (u.back > 0.01) { u.back *= 1 - k; h.quaternion.slerp(u.q0, k); h.position.lerp(u.p0, k); }
    }
  },

  // the same clip on another Mixamo body: world turns away from the T-pose carry over, hips travel scales with the leg
  retarget(src, clip, dst) {
    const T = THREE, S = src.scene, D = dst.scene, sb = [], db = []; S.updateMatrixWorld(true); D.updateMatrixWorld(true);
    D.traverse(o => { if (!o.isBone) return; const s = S.getObjectByName(o.name); if (s && s.isBone) { sb.push(s); db.push(o); } });
    const wq = o => o.getWorldQuaternion(new T.Quaternion()), s0 = sb.map(b => wq(b).invert()), d0 = db.map(wq), par = db.map(b => db.indexOf(b.parent)), pw0 = db.map(b => wq(b.parent));
    const hi = db.findIndex(b => /Hips$/.test(b.name)), sh0 = sb[hi].getWorldPosition(new T.Vector3()), dh0 = db[hi].getWorldPosition(new T.Vector3()), k = dh0.y / sh0.y, inv = db[hi].parent.matrixWorld.clone().invert();
    const keep = []; S.traverse(o => keep.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]));
    const mx = new T.AnimationMixer(S), a = mx.clipAction(clip); a.setLoop(T.LoopOnce); a.clampWhenFinished = true; a.play();
    const n = Math.max(2, Math.round(clip.duration * 20) + 1), ts = [], q = db.map(() => []), pv = [], W = db.map(() => new T.Quaternion()), l = new T.Quaternion(), v = new T.Vector3();
    for (let f = 0; f < n; f++) {
      const t = clip.duration * f / (n - 1); ts.push(t); a.paused = false; a.enabled = true; mx.setTime(Math.min(t, clip.duration - 1e-4)); S.updateMatrixWorld(true);
      for (let i = 0; i < db.length; i++) { W[i].copy(wq(sb[i])).multiply(s0[i]).multiply(d0[i]); l.copy(par[i] >= 0 ? W[par[i]] : pw0[i]).invert().multiply(W[i]); q[i].push(l.x, l.y, l.z, l.w); }
      sb[hi].getWorldPosition(v).sub(sh0).multiplyScalar(k).add(dh0).applyMatrix4(inv); pv.push(v.x, v.y, v.z);
    }
    mx.stopAllAction(); mx.uncacheRoot(S); for (const [o, p, r, s] of keep) { o.position.copy(p); o.quaternion.copy(r); o.scale.copy(s); } S.updateMatrixWorld(true);
    const c = new T.AnimationClip(clip.name, clip.duration, db.map((b, i) => new T.QuaternionKeyframeTrack(b.name + '.quaternion', ts, q[i])).concat(new T.VectorKeyframeTrack(db[hi].name + '.position', ts, pv)));
    if (clip.run103) { c.run103 = clip.run103; c.userData_damped = true; } return c;
  },
  // bodies that borrow their moves: the hired spearman (the guard with the Warden's clips), the leviathan (the Tidecaller's)
  extras() {
    const t = MM.tpl;
    for (const [k, [h, y]] of Object.entries(this.H)) if (t['mm_' + k]) { t['mm_' + k].h = h; t['mm_' + k].minY = y; }
    const moves = (from, to, list) => { const o = {}; for (const c of list) if (from.clips[c]) o[c] = this.retarget(from, from.clips[c], to); return o; };
    if (t.mm_guard && t.mm_warden) {
      const g = t.mm_guard; t.mm_spearman = { ...g, clips: { ...g.clips, ...moves(t.mm_warden, g, ['Idle', 'Attack', 'Thrust', 'Heavy', 'Slash', 'Spin', 'Hit', 'Death', 'Run', 'Walk']) } };
      KK.tpl.mm_spearman = t.mm_spearman; KK.MAP.merc_guard = { src: 'mm_spearman', h: 1.9, keep: [], mm: true, npc: true, spear: true, headS: 1 };
    }
    if (t.mm_leviathan && t.mm_tidecaller) {
      const g = t.mm_leviathan; Object.assign(g.clips, moves(t.mm_tidecaller, g, ['Idle', 'Attack', 'Slash', 'Heavy', 'Spin', 'Cast', 'Raise', 'Hit', 'Death', 'Run', 'Walk', 'Thrust']));
      KK.MAP.leviathan = { src: 'mm_leviathan', h: 2.45, keep: [], mm: true, hero: true, headS: 1, glow: 0x5ad8ff };
    }
    KK.byPreset = null;
  },

  // ---- town folk ----
  skin(role, t, src) {
    const id = role + t; if (this.skins[id]) return this.skins[id]; const m = src.clone(), D = this.DYE[role], M = this.masks[role]; if (!D || !M || !src.map) return this.skins[id] = src; const one = role === 'elder' ? [0] : [0, 1]; // the elder's second mask is the beard too
    const im = src.map.image, w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(M, 0, 0, w, h); const k = x.getImageData(0, 0, w, h).data; x.drawImage(im, 0, 0, w, h); const I = x.getImageData(0, 0, w, h), p = I.data, rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    const cols = D[t - 1].map(rgb), mean = [0, 0], sum = [0, 0]; const lum = i => 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
    for (let i = 0; i < p.length; i += 4) for (const j of [0, 1]) if (k[i + j] > 140) { mean[j] += lum(i); sum[j]++; }
    for (const j of [0, 1]) mean[j] = Math.max(18, sum[j] ? mean[j] / sum[j] : 80);
    for (let i = 0; i < p.length; i += 4) for (const j of one) { const a = k[i + j] / 255 * 0.9; if (a < 0.06) continue; const l = Math.min(1.7, Math.pow(lum(i) / mean[j], 0.75)) * 0.8; for (let n = 0; n < 3; n++) p[i + n] = p[i + n] * (1 - a) + Math.min(255, cols[j][n] * l) * a; }
    x.putImageData(I, 0, 0); const tx = new THREE.CanvasTexture(c); tx.flipY = src.map.flipY; tx.colorSpace = src.map.colorSpace; tx.wrapS = src.map.wrapS; tx.wrapT = src.map.wrapT; tx.channel = src.map.channel; tx.anisotropy = src.map.anisotropy;
    m.map = tx; return this.skins[id] = m;
  },
  dress(rig, role, t) {
    if (!rig || !rig.mm || rig.dressed) return; rig.dressed = role + t;
    if (t) rig.inner.traverse(o => { if (o.isSkinnedMesh) o.material = this.skin(role, t, o.material); });
    const pre = `${role}_${t}_`; for (const [n, src] of Object.entries(this.wear)) { if (!n.startsWith(pre)) continue; const b = rig.inner.getObjectByName('mixamorig' + n.slice(pre.length)); if (!b) continue; const m = src.clone(); m.frustumCulled = false; b.add(m); }
    const H = this.HOLD[role]; if (!H) return;
    const key = role === 'smith' ? H[0] : H[(t || 1) - 1], vis = role === 'smith' ? 'hammer' : role === 'guard' ? 'polearm' : 'staff'; if (!this.gear[key]) return;
    if (rig.weapon && rig.weapon.parent) rig.weapon.parent.remove(rig.weapon);
    rig.weapon = this.weapon(rig, vis, key); if (role === 'smith' && rig.weapon) rig.weapon.children[0].scale.multiplyScalar(H[1]); rig.two = rig.long = vis !== 'hammer'; rig.staff = false;
  },
};
FOLK.Q = { blade: FOLK.basis([1, 0, 0], [0, 0, 1], [0, -1, 0]), bow: FOLK.basis([-1, 0, 0], [0, 0, 1], [0, 1, 0]), shield: FOLK.basis([0, 0, -1], [-1, 0, 0], [0, 1, 0]) };
Object.assign(MM_DATA, FOLK_DATA.glb);
// the hero's rim light was set for smooth bodies; spikes, feathers and fur catch far more of it
THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace('* rf * 0.45', '* rf * 0.2');
MM.install = wrap(MM.install, function (orig, ...a) { const r = orig.apply(this, a); try { FOLK.extras(); } catch (e) { console.warn('folk extras', e); } return r; });
FOLK.load();
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!FOLK.ready && performance.now() - t0 < 9000) await new Promise(r => setTimeout(r, 50)); window.__FOLK = FOLK; return orig(data); });

// ---- gear in the hand ----
KK.setWeapon = wrap(KK.setWeapon, function (orig, rig, vis, tint, shield) {
  const W = FOLK.want; if (!rig || !rig.mm || !MM.W || !Object.keys(FOLK.gear).length) return orig.call(this, rig, vis, tint, shield);
  for (const k of ['weapon', 'shieldMesh', 'bowMesh']) if (rig[k]) { rig[k].parent && rig[k].parent.remove(rig[k]); rig[k] = null; }
  if (rig.key === 'leviathan') { rig.two = rig.bow = rig.staff = false; return; } // it fights with its claws
  const wk = (W && W.r && FOLK.gear[W.r] ? W.r : null) || FOLK.keyFor(vis, tint), sk = (W && W.l && FOLK.gear[W.l] ? W.l : null) || FOLK.SH[shield];
  if (vis && wk) rig.weapon = FOLK.weapon(rig, vis, wk);
  rig.two = vis === 'staff' || vis === 'polearm' || vis === 'bow'; rig.bow = vis === 'bow'; rig.staff = vis === 'staff'; rig.long = vis === 'staff' || vis === 'polearm';
  if (shield && sk) rig.shieldMesh = FOLK.hold(rig, 'l', sk, 1, FOLK.Q.shield);
  if (rig.handGlow) rig.handGlow.visible = !rig.shieldMesh && !rig.bow;
});
refreshPlayerGear = wrap(refreshPlayerGear, function (orig, p) { const e = p && p.equip || {}; FOLK.want = { r: FOLK.itemKey(e.rh), l: FOLK.itemKey(e.lh) }; try { return orig(p); } finally { FOLK.want = null; } });
// the older upright fix knows nothing of the new holders
KK.anim = wrap(KK.anim, function (orig, rig, st, dt) {
  if (!rig || !rig.mm || !(rig.weapon && rig.weapon.userData.key || rig.shieldMesh)) return orig.call(this, rig, st, dt);
  const was = rig.staff; rig.staff = false; orig.call(this, rig, st, dt); rig.staff = was; if (!st.dead) FOLK.settle(rig, dt);
});
MM.bow = wrap(MM.bow, function (orig, rig) {
  if (!FOLK.gear.b_recurve) return orig.call(this, rig); for (const k of ['weapon', 'shieldMesh', 'bowMesh']) if (rig[k]) { rig[k].parent && rig[k].parent.remove(rig[k]); rig[k] = null; }
  rig.bow = rig.two = true; rig.staff = false; rig.bowMesh = FOLK.weapon(rig, 'bow', 'b_recurve');
});
// weapons on the ground and in the hands of the older figures
buildWeapon = wrap(buildWeapon, function (orig, vis, tint) { const k = FOLK.lootKey || FOLK.keyFor(vis, tint), o = k && FOLK.mesh(k); if (!o) return orig(vis, tint); const g = new THREE.Group(); g.add(o); return g; });
buildShield = wrap(buildShield, function (orig, kind, tint) { const k = FOLK.lootKey || FOLK.SH[kind], o = k && FOLK.mesh(k); if (!o) return orig(kind, tint); const g = new THREE.Group(); g.add(o); return g; });
lootMesh = wrap(lootMesh, function (orig, it, gold) { if (!gold && it) FOLK.lootKey = FOLK.itemKey(it); try { return orig(it, gold); } finally { FOLK.lootKey = null; } });

// ---- town folk, the hired spearman, Cinderkit ----
buildModel = wrap(buildModel, function (orig, key) { const r = orig(key); if (key === 'merc_guard' && r && r.mm) try { FOLK.dress(r, 'guard', 0); } catch (e) { console.warn('spearman', e); } return r; });
makeNPC = wrap(makeNPC, function (orig, z, s) { const n = orig(z, s); try { const t = FOLK.TOWN[z.id]; if (t && n && n.rig && FOLK.DYE[s.k]) FOLK.dress(n.rig, s.k, t); } catch (e) { console.warn('folk', s.k, e); } return n; });
spawnPet = wrap(spawnPet, function (orig, ...a) {
  const r = orig(...a), src = FOLK.wear.kit_0_K, P = G.pet; if (!P || !src) return r;
  try {
    const S = SEASONS.find(s => s.id === (G.player && G.player.petSkin)), skin = S && P.mesh.children.some(o => o.isMesh && o.material && o.material.emissive && '#' + o.material.emissive.getHexString() === S.skin[1]);
    for (const o of P.mesh.children.filter(o => o.isMesh)) P.mesh.remove(o);
    const m = src.clone(); if (skin) { m.material = m.material.clone(); m.material.color.set(S.skin[0]); m.material.emissive.set(S.skin[1]); }
    const b = new THREE.Box3().setFromObject(src); m.position.y -= (b.min.y + b.max.y) / 2; P.mesh.add(m); P.mesh.children.filter(o => o.isSprite).forEach(o => { o.material.opacity = 0.35; });
  } catch (e) { console.warn('pet', e); }
  return r;
});
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.credfolk) { h.dataset.credfolk = 1; h.insertAdjacentHTML('beforeend', ' Armour, clothes, weapons and shields of heroes and town folk: made for Hollowmarch in <b>Blender</b>.'); } });
window.__FOLK = FOLK; window.__BASES = BASES; FOLK.refresh = p => refreshPlayerGear(p); FOLK.loot = it => lootMesh(it);
