// ===================== v114: custom Meshy models for the four classes and the act bosses (v115: town folk, named foes) =====================
// Made for Hollowmarch with Meshy (image -> low-poly smart topology ~6-8k triangles, auto-rig, Meshy animation library).
// Each model is one slim GLB (meshopt + 1K/768 JPEG texture) with its own clips. They plug into the KayKit rig code
// (rig.kind 'kk'): the KayKit clip names the game asks for are mapped to the model's own clips, and hand slots are
// added to the Mixamo hand bones so every weapon and shield still mounts. The old KayKit heroes stay as hero looks.
const MM = {
  ready: false, tpl: {}, axisFix: new THREE.Quaternion(),
  HEROES: {
    warden: { h: 1.95 },
    emberwitch: { h: 1.85, glow: 0xff6a20 },
    bonebinder: { h: 1.9, glow: 0x9dffb0 },
    tidecaller: { h: 1.85, glow: 0x5ad8ff },
  },
  BOSSES: {
    matriarch: { h: 3.7, eyes: 0x8aff40 },
    regent: { h: 3.9, glow: 0x9fe8ff },
    hollowking: { h: 4.0 },
    unwept: { h: 3.8, glow: 0x9fc8ff },
    sovereign: { h: 4.4, glow: 0xff7a20 },
    maelis: { h: 2.9, glow: 0xa070ff },
    riftmother: { h: 5.6, glow: 0xe070ff },
    // v115: named foes that borrowed a common monster's body (their spawn scales them up further)
    abbess: { h: 1.9, eyes: 0x9fefff, swap: true },
    salthag: { h: 1.7, eyes: 0x9ad8ff, swap: true },
    huntress: { h: 1.85, glow: 0x9fe8ff, swap: true },
    riftguard: { h: 2.1, glow: 0xb070ff, swap: true },
    morrow: { h: 1.9, glow: 0x9affc0, swap: true },
  },
  // v115: town folk (every act's town uses the same roles)
  NPCS: { smith: { h: 1.95 }, healer: { h: 1.75 }, elder: { h: 1.8 }, guard: { h: 1.95 }, captain: { h: 1.85 }, peddler: { h: 1.6 } },
  // v116: Act V monsters (the wolf is a four-legged rig; the others have no idle clip of their own)
  MOBS: { frostraider: { h: 2.05, eyes: 0x9fe8ff }, rimegolem: { h: 3.0, glow: 0xbfffff }, prismshade: { h: 2.0, glow: 0xd09aff }, rimefang: { h: 1.45, quad: true } },
  // v119: Edrin the Scout, the hired archers' body too (the model's file name -> the game key it replaces)
  MERCS: { edrin: { key: 'merc_archer', h: 1.85 } },
  // spawn tag (or name) -> the model of that named foe
  SWAP: { abbess: 'abbess', salthag: 'salthag', huntress: 'huntress', guardian: 'riftguard' },
  // KayKit clip asked for -> this model's clips, first one it has wins
  NAMES: {
    Idle: ['Idle'], '2H_Melee_Idle': ['Idle'], Walking_A: ['Walk'], Walking_D_Skeletons: ['Walk'], Running_A: ['Run', 'Walk'],
    '1H_Ranged_Shoot': ['Bow', 'Cast'], Spellcast_Shoot: ['Cast'], Spellcast_Raise: ['Raise', 'Slam', 'Cast'],
    '2H_Melee_Attack_Stab': ['Thrust', 'Attack'], '1H_Melee_Attack_Stab': ['Thrust', 'Attack'], Unarmed_Melee_Attack_Punch_A: ['Slash', 'Attack'],
    '2H_Melee_Attack_Chop': ['Heavy', 'Slam', 'Attack'], '2H_Melee_Attack_Slice': ['Slash', 'Attack'], '1H_Melee_Attack_Chop': ['Attack'],
    '2H_Melee_Attack_Spinning': ['Spin', 'Slash'], Death_A: ['Death'], Death_C_Skeletons: ['Death'], Hit_A: ['Hit'], Spawn_Ground_Skeletons: ['Idle'],
  },
  on() { return true; }, // v117: the custom models are the only ones (the classic switch is gone)
  clip(src, name) { const T = this.tpl[src]; if (!T) return null; for (const n of this.NAMES[name] || [name, 'Idle']) if (T.clips[n]) return T.clips[n]; return T.clips.Idle; },
  async load() {
    try {
      while (!KK.ready) await new Promise(r => setTimeout(r, 50));
      if (!KK.SU || typeof MM_DATA === 'undefined') throw new Error('no data');
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      // the KayKit hand slot in its bind pose (T-pose): weapons were placed for that frame and size
      let kkSlot = null; const kt = KK.tpl.Knight;
      if (kt) { const c = KK.SU.clone(kt.scene); c.traverse(o => { if (o.isSkinnedMesh) o.skeleton.pose(); }); c.updateMatrixWorld(true); const R = c.getObjectByName('handslotr'), Lh = c.getObjectByName('handslotl');
        if (R && Lh) kkSlot = { qR: R.getWorldQuaternion(new THREE.Quaternion()), qL: Lh.getWorldQuaternion(new THREE.Quaternion()), s: (kt.scene.updateMatrixWorld(true), kt.scene.getObjectByName('handslotr').getWorldScale(new THREE.Vector3()).x / kt.h) }; }
      this.W = this.slotFrames();
      for (const [k, s] of Object.entries(MM_DATA)) {
        try {
          const g = await new Promise((res, rej) => L.parse(b64buf(s), '', res, rej)), sc = g.scene;
          const clips = {}; for (const a of g.animations) clips[a.name] = a; this.fillClips(clips);
          sc.updateMatrixWorld(true);
          // standing height from the idle pose
          const rest = []; sc.traverse(o => rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]));
          const mx = new THREE.AnimationMixer(sc); if (clips.Idle) { mx.clipAction(clips.Idle).play(); mx.update(0.3); } sc.updateMatrixWorld(true);
          const box = new THREE.Box3(); sc.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
          mx.stopAllAction(); mx.uncacheRoot(sc); for (const [o, p, q, s] of rest) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); } sc.updateMatrixWorld(true);
          const h = box.max.y - box.min.y;
          // hand slots under the Mixamo hand bones, matching the KayKit slot frame in the T-pose
          for (const [side, bn, q] of [['r', 'mixamorigRightHand', this.W.r], ['l', 'mixamorigLeftHand', this.W.l]]) {
            const hand = sc.getObjectByName(bn); if (!hand) continue; const slot = new THREE.Object3D(); slot.name = 'handslot' + side;
            const child = hand.children.find(o => o.isBone); if (child) slot.position.copy(child.position).multiplyScalar(0.55); hand.add(slot);
            const hq = hand.getWorldQuaternion(new THREE.Quaternion());
            if (q) slot.quaternion.copy(hq.clone().invert().multiply(q));
            // weapons were sized for the big chibi hands of the KayKit heroes: 0.62 of that suits these proportions
            sc.updateMatrixWorld(true); const want = (kkSlot ? kkSlot.s : 0.44) * h * 0.62, got = slot.getWorldScale(new THREE.Vector3()).x || 1; slot.scale.multiplyScalar(want / got);
          }
          sc.traverse(o => {
            if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const m = o.material;
            if (m && m.isMeshStandardMaterial) { m.roughness = Math.max(m.roughness, 0.82); m.metalness = Math.min(m.metalness, 0.12); m.color && m.color.multiplyScalar(1.0); }
          });
          this.tpl['mm_' + k] = { scene: sc, clips, minY: box.min.y, h };
          KK.tpl['mm_' + k] = this.tpl['mm_' + k];
          await new Promise(r => setTimeout(r, 0));
        } catch (e) { console.warn('meshy model', k, e); }
      }
      this.install();
    } catch (e) { console.warn('Meshy models unavailable, keeping the older ones', e); }
    this.ready = true;
  },
  // the hand slot frames, in the T-pose: a blade points forward with its flat side up, a shield's face looks up
  // (the back of the hand), so with the arms lowered the blade still points ahead and the shield faces outwards
  slotFrames() {
    const axes = (o, wantCenter) => { const g = o.geometry; g.computeBoundingBox(); const bb = g.boundingBox, sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
      const ax = ['x', 'y', 'z'].sort((a, b) => sz[b] - sz[a]); const v = k => { const u = new THREE.Vector3(); u[k] = Math.sign(c[k]) || 1; return u.applyQuaternion(o.quaternion).normalize(); }; return ax.map(v); };
    const frame = (u1, u2, v1, v2) => { u2 = u2.clone().sub(u1.clone().multiplyScalar(u2.dot(u1))).normalize(); const u3 = u1.clone().cross(u2), v3 = v1.clone().cross(v2);
      const U = new THREE.Matrix4().makeBasis(u1, u2, u3), V = new THREE.Matrix4().makeBasis(v1, v2, v3); return new THREE.Quaternion().setFromRotationMatrix(V.multiply(U.transpose())); };
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1); const out = { r: null, l: null };
    try { const sw = KK.lib['1H_Sword']; if (sw) { const [len, wid] = axes(sw); out.r = frame(len, wid, Z, X); } } catch (e) { }
    try { const sh = KK.lib.Badge_Shield || KK.lib.Round_Shield; if (sh) { const [a, b, n] = axes(sh); out.l = frame(n, a, Y, X); } } catch (e) { }
    return out;
  },
  // KK.MAP entries for the new models; heroes move their KayKit figure to a hero look
  install() {
    if (!this.on()) return;
    for (const [k, c] of Object.entries(this.HEROES)) {
      if (!this.tpl['mm_' + k]) continue; const old = KK.MAP[k];
      if (old && !old.mm) KK.MAP['lk_kk_' + k] = Object.assign({}, old, { keep: old.keep });
      KK.MAP[k] = { src: 'mm_' + k, h: c.h, keep: [], hero: true, mm: true, headS: 1, glow: c.glow };
      // v117: only the Hollowmarch model is left for each class (older looks saved on a hero fall back to it)
      if (LOOKS.BY[k]) LOOKS.BY[k] = [[k, 'Hollowmarch']];
    }
    for (const [k, c] of Object.entries(this.BOSSES)) {
      if (!this.tpl['mm_' + k]) continue;
      KK.MAP[k] = { src: 'mm_' + k, h: c.h, keep: [], mm: true, boss: true, headS: 1, glow: c.glow, eyes: c.eyes };
      if (GLBM.MAP[k]) GLBM.MAP[k].qm = false; // the Quaternius stand-in steps aside
    }
    for (const [k, c] of Object.entries(this.NPCS)) {
      if (!this.tpl['mm_' + k]) continue;
      KK.MAP[k] = { src: 'mm_' + k, h: c.h, keep: [], mm: true, npc: true, headS: 1 };
      if (GLBM.MAP[k]) GLBM.MAP[k].qm = false;
    }
    for (const [k, c] of Object.entries(this.MOBS)) {
      if (!this.tpl['mm_' + k]) continue;
      KK.MAP[k] = { src: 'mm_' + k, h: c.h, keep: [], mm: true, mob: true, quad: c.quad, headS: 1, glow: c.glow, eyes: c.eyes };
      if (GLBM.MAP[k]) GLBM.MAP[k].qm = false;
    }
    for (const [k, c] of Object.entries(this.MERCS)) {
      if (!this.tpl['mm_' + k]) continue;
      KK.MAP[c.key] = { src: 'mm_' + k, h: c.h, keep: [], mm: true, merc: true, headS: 1 };
      if (GLBM.MAP[c.key]) GLBM.MAP[c.key].qm = false;
    }
    KK.byPreset = null;
  },
  // v119: Edrin draws with the left hand (the Meshy archery clips hold the bow there), so the bow moves to that hand
  bow(rig) {
    try {
      for (const k of ['weapon', 'shieldMesh', 'bowMesh']) if (rig[k]) { rig[k].parent && rig[k].parent.remove(rig[k]); rig[k] = null; }
      rig.bow = true; rig.two = true; const hand = rig.inner.getObjectByName('mixamorigLeftHand'); if (!hand) return;
      rig.mixer.stopAllAction(); const keep = []; rig.inner.traverse(o => keep.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()])); rig.inner.traverse(o => { if (o.isSkinnedMesh) o.skeleton.pose(); }); rig.root.updateMatrixWorld(true); const holder = new THREE.Group(); hand.add(holder);
      const ws = hand.getWorldScale(new THREE.Vector3()).x || 1; holder.scale.setScalar(1 / ws);
      // the bow stands upright along the arm's up axis, string towards the archer
      const hq = hand.getWorldQuaternion(new THREE.Quaternion()), want = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.BOWYAW || 0).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), this.BOWROLL ?? 1.5708));
      holder.quaternion.copy(hq.invert().multiply(want)); const w = buildWeapon('bow', '#6a4a2a'); w.scale.setScalar(this.BOWS || 1.4); holder.add(w); holder.position.set(0, (this.BOWY || 0.06) / ws, 0);
      for (const [o, p, q, sc] of keep) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(sc); } rig.root.updateMatrixWorld(true);
      rig.bowMesh = holder; rig.cur = null; rig.act = {}; KK.go(rig, 'Idle'); rig.mixer.update(Math.random() * 2);
    } catch (e) { console.warn('mm bow', e); }
  },
  // models without an idle stand in the first pose of their attack (a slow breath on the hips); a beast without an attack lunges with its stride
  fillClips(clips) {
    const T = THREE;
    if (!clips.Idle) { const src = clips.Attack || clips.Cast || clips.Walk; if (src) { const D = 2.4, tr = [];
      for (const t of src.tracks) { const n = t.getValueSize(), v0 = Array.from(t.values.slice(0, n));
        if (/Hips\.position$|^hips\.position$/.test(t.name)) { const ts = [], vs = []; for (let i = 0; i <= 8; i++) { ts.push(i / 8 * D); const y = Math.sin(i / 8 * Math.PI * 2) * 0.012 * Math.abs(v0[1] || 1); vs.push(v0[0], v0[1] + y, v0[2]); } tr.push(new t.constructor(t.name, ts, vs)); }
        else tr.push(new t.constructor(t.name, [0, D], v0.concat(v0))); }
      clips.Idle = new T.AnimationClip('Idle', D, tr); } }
    if (!clips.Attack && !clips.Cast && clips.Walk) { const w = clips.Walk.clone(); w.name = 'Attack'; clips.Attack = w; }
  },
};
// clips: the game keeps asking for KayKit names, the Meshy rig plays its own
KK.go = wrap(KK.go, function (orig, rig, name, fade = 0.18) {
  if (!rig || !rig.C || !rig.C.mm) return orig.call(this, rig, name, fade);
  if (rig.cur === name) return; const clip = MM.clip(rig.C.src, name); if (!clip) return;
  let a = rig.act[name]; if (!a) { a = rig.act[name] = rig.mixer.clipAction(clip); if (/^(Death|Spawn|Hit)/.test(name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } }
  const prev = rig.cur && rig.act[rig.cur]; a.reset(); a.setEffectiveWeight(1); a.timeScale = 1; a.play(); if (prev && prev !== a) a.crossFadeFrom(prev, fade, false); else if (prev === a) a.reset(); rig.cur = name;
});
// bosses swing in turn: a cut, a backhand slash, an overhead slam
KK.attackClip = wrap(KK.attackClip, function (orig, rig, st) {
  if (rig && rig.C && rig.C.mm && rig.C.boss && st.style !== 'cast') { rig.bswing = ((rig.bswing || 0) + 1) % 3; return ['1H_Melee_Attack_Chop', '2H_Melee_Attack_Slice', '2H_Melee_Attack_Chop'][rig.bswing]; }
  return orig.call(this, rig, st);
});
// no eye glow on a head bone the Meshy rig does not have; a soft glow in the off hand where the class has one
KK.build = wrap(KK.build, function (orig, key, preset) {
  const rig = orig.call(this, key, preset); const C = this.MAP[key];
  if (rig && C && C.mm) {
    rig.mm = true;
    if (C.merc) MM.bow(rig);
    if (C.eyes) { const hd = rig.inner.getObjectByName('mixamorigHead') || rig.inner.getObjectByName('head'); if (hd) { rig.inner.updateMatrixWorld(true); const ws = hd.getWorldScale(new THREE.Vector3()).x || 1; const gs = glowSprite(C.eyes, 0.5 / ws, hd, 0); gs.material.opacity = 0.45; gs.position.set(0, 0.12 / ws, 0.1 / ws); } }
  }
  return rig;
});
// walking and running speed of the Meshy cycles
KK.anim = wrap(KK.anim, function (orig, rig, st, dt) {
  orig.call(this, rig, st, dt);
  if (rig && rig.mm && !st.dead) { const a = rig.act[rig.cur]; if (a && /Running|Walking/.test(rig.cur) && !(KK.runTs && KK.runTs(rig, st, a))) { const ref = (rig.cur === 'Running_A' && a.getClip().name === 'Run') ? 4.6 : 1.9; a.timeScale = clamp((st.speed || 3) / ref * (1.9 / (rig.C.h || 1.9)), 0.5, 2.0); } }
});
// bosses: the Meshy model wins over the Quaternius / KayKit stand-ins
buildModel = wrap(buildModel, function (orig, key) { const C = KK.MAP[key]; if (C && C.mm && (C.boss || C.npc || C.mob || C.merc) && KK.has(key)) { try { return KK.build(key, MODEL_PRESETS[key]); } catch (e) { console.warn('mm build', e); } } return orig(key); });
// wait for the models before the title line-up is built
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!MM.ready && performance.now() - t0 < 9000) await new Promise(r => setTimeout(r, 50)); window.__MM = MM; return orig(data); });
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.credmm) { h.dataset.credmm = 1; h.insertAdjacentHTML('beforeend', ' Class and act boss models: made for Hollowmarch with <b>Meshy</b>.'); } });
MM.T = THREE; window.__MM = MM;
MM.load();

// v115: named foes (Abbess Morwen, the Salt-Hag, Hroda, Rift Guardians, Captain Morrow) get their own body after spawning
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o = {}) {
  const m = orig(z, kind, x, y, lvl, o);
  try {
    const key = (o && (MM.SWAP[o.tag] || (/Captain Morrow|Căpitanul Morrow/.test(o.name || '') ? 'morrow' : null)));
    if (m && key && KK.MAP[key] && KK.MAP[key].mm && KK.has(key)) {
      const r = KK.build(key, null), old = m.rig.root;
      r.root.position.copy(old.position); r.root.rotation.y = old.rotation.y; r.root.scale.copy(old.scale);
      for (const c of [...old.children]) if (c.isSprite) r.root.add(c); // the unique / champion halo
      if (old.parent) old.parent.add(r.root), old.parent.remove(old);
      m.rig = r; m.mesh = r.root; m.mmKey = key;
    }
  } catch (e) { console.warn('mm swap', e); }
  return m;
});
