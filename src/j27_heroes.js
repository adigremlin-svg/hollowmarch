// ===================== v26: KayKit animated heroes, skeletons and guards (CC0, Kay Lousberg) =====================
// Every class gets its own rigged model with 25+ shared animations; weapons come from the same packs when one fits,
// otherwise the procedural weapon is mounted in the model's hand. Falls back to the procedural figures if loading fails.
const KK = {
  HEAD: 0.8, slimClips: {}, tpl: {}, clips: {}, lib: {}, ready: false, SU: null, byPreset: null, axis: new THREE.Vector3(0, 1, 0),
  MAP: {
    warden: { src: 'Knight', h: 1.9, keep: ['Knight_Helmet', 'Knight_Cape'], hero: true },
    emberwitch: { src: 'Mage', h: 1.8, keep: ['Mage_Hat', 'Mage_Cape'], tint: '#ffd6c8', glow: 0xff6a20, hero: true },
    bonebinder: { src: 'Rogue_Hooded', h: 1.8, keep: ['Rogue_Cape'], tint: '#9fb8a6', eyes: 0x9dffb0, glow: 0x9dffb0, hero: true },
    tidecaller: { src: 'Rogue', h: 1.78, keep: ['Rogue_Cape'], tint: '#9fd4ee', glow: 0x5ad8ff, hero: true },
    gravebound: { src: 'Skeleton_Warrior', h: 1.85, keep: ['Skeleton_Warrior_Helmet'], eyes: 0xff5a30, skel: true },
    saltwight: { src: 'Skeleton_Rogue', h: 1.85, keep: ['Skeleton_Rogue_Hood', 'Skeleton_Rogue_Cape'], tint: '#b8c4cc', eyes: 0x9ad8ff, skel: true },
    thrall: { src: 'Skeleton_Minion', h: 1.7, keep: [], tint: '#d2ecd8', eyes: 0x66ff99, skel: true },
    golem: { src: 'Skeleton_Golem', h: 2.75, keep: ['Skeleton_Golem_Head'], tint: '#e4eadf', eyes: 0x66ff99, skel: true, headS: 1, slim: true },
    chanter: { src: 'Skeleton_Mage', h: 1.75, keep: ['Skeleton_Mage_Hat'], tint: '#d2ecd8', eyes: 0x66ff99, skel: true, weapon: 'staff' },
  },
  // game weapon look -> model from the packs (anything missing uses the procedural weapon)
  WEAP: { sword: '1H_Sword', axe: '1H_Axe', staff: '2H_Staff', wand: '1H_Wand', bow: '1H_Crossbow' },
  SHIELD: { buckler: 'Round_Shield', heater: 'Badge_Shield', tower: 'Rectangle_Shield', kite: 'Badge_Shield' },
  async load() {
    try {
      const [{ GLTFLoader }, { MeshoptDecoder }, SU] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js'), import('three/addons/utils/SkeletonUtils.js')]);
      this.SU = SU; const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      const parse = s => new Promise((res, rej) => L.parse(b64buf(s), '', res, rej));
      for (const k of ['anims', 'anims2']) { if (!KK_DATA[k]) continue; const g = await parse(KK_DATA[k]); for (const a of g.animations) this.clips[a.name] = a; }
      if (!this.clips.Idle) throw new Error('no clips');
      for (const [k, s] of Object.entries(KK_DATA)) {
        if (k.startsWith('anims')) continue;
        try {
          const g = await parse(s), sc = g.scene;
          sc.traverse(o => {
            if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const m = o.material; if (m && m.isMeshStandardMaterial) { m.roughness = Math.max(m.roughness, 0.7); m.metalness = Math.min(m.metalness, 0.15); }
            if (!o.isSkinnedMesh && o.parent && /^handslot/.test(o.parent.name) && !this.lib[o.name]) this.lib[o.name] = o;
          });
          const mx = new THREE.AnimationMixer(sc), have = new Set(); sc.traverse(o => have.add(o.name)); const idle = this.clips.Idle; mx.clipAction(new THREE.AnimationClip('Idle', idle.duration, idle.tracks.filter(t => have.has(t.name.split('.')[0])))).play(); mx.update(0.3); sc.updateMatrixWorld(true);
          const box = new THREE.Box3(); sc.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
          mx.stopAllAction(); mx.uncacheRoot(sc);
          this.tpl[k] = { scene: sc, minY: box.min.y, h: box.max.y - box.min.y };
        } catch (e) { console.warn('kk', k, e); }
      }
      // which way a blade points inside the hand slot, so procedural weapons can be mounted the same way
      const sw = this.lib['1H_Sword']; if (sw) { sw.geometry.computeBoundingBox(); const bb = sw.geometry.boundingBox, sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3()); const ax = sz.x > sz.y && sz.x > sz.z ? 'x' : sz.y > sz.z ? 'y' : 'z'; const v = new THREE.Vector3(); v[ax] = Math.sign(c[ax]) || 1; v.applyQuaternion(sw.quaternion).normalize(); this.axis.copy(v); }
    } catch (e) { console.warn('KayKit models unavailable, keeping procedural figures', e); }
    this.ready = true;
  },
  has(key) { const C = this.MAP[key]; return !!(GLBM.on && this.SU && C && this.tpl[C.src]); },
  keyOf(o) {
    if (!this.byPreset) { this.byPreset = new Map(); for (const k of Object.keys(this.MAP)) if (MODEL_PRESETS[k]) this.byPreset.set(MODEL_PRESETS[k], k); }
    return this.byPreset.get(o);
  },
  build(key, preset) {
    const C = this.MAP[key], T = this.tpl[C.src];
    const inner = this.SU.clone(T.scene), k = C.h / T.h; inner.scale.setScalar(k); inner.position.y = -T.minY * k;
    const hide = []; inner.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !C.keep.includes(o.name)) hide.push(o); }); hide.forEach(o => o.parent.remove(o));
    if (C.tint) { const tint = new THREE.Color(C.tint), cache = new Map(); inner.traverse(o => { if (!o.isMesh) return; const m0 = o.material; if (!cache.has(m0)) { const m = m0.clone(); m.color.multiply(tint); cache.set(m0, m); } o.material = cache.get(m0); }); }
    const root = new THREE.Group(), body = new THREE.Group(); body.add(inner); root.add(body);
    const handR = inner.getObjectByName('handslotr'), handL = inner.getObjectByName('handslotl');
    const head = inner.getObjectByName('head'), hs = C.headS || KK.HEAD; if (head) head.scale.setScalar(hs);
    const rig = { kind: 'kk', key, root, body, inner, head, hs, mixer: new THREE.AnimationMixer(inner), act: {}, cur: null, C, extra: [], handR, handL, elL: handL, two: false, skel: !!C.skel };
    if (C.eyes) { const head = inner.getObjectByName('head'); if (head) { inner.updateMatrixWorld(true); const ws = head.getWorldScale(new THREE.Vector3()).x || 1; const gs = glowSprite(C.eyes, 0.34 / ws, head, 0); gs.material.opacity = 0.5; gs.position.set(0, 0.42 / ws * (C.skel ? 1 : 0.9), 0.16 / ws); } }
    if (C.glow && handL) { inner.updateMatrixWorld(true); const ws = handL.getWorldScale(new THREE.Vector3()).x || 1; const gs = glowSprite(C.glow, 0.45 / ws, handL, 0); gs.material.opacity = 0.65; rig.handGlow = gs; }
    const w = C.weapon || (preset && preset.weapon); if (w || (preset && preset.shield)) this.setWeapon(rig, w, preset && preset.wtint, preset && preset.shield);
    this.go(rig, 'Idle'); rig.mixer.update(Math.random() * 2); if (head) head.scale.setScalar(hs);
    return rig;
  },
  mount(rig, slot, vis, tint) {
    const name = this.WEAP[vis], src = name && this.lib[name];
    if (src) { const o = src.clone(); slot.add(o); if (vis === 'staff') { const gs = glowSprite(new THREE.Color(tint || '#9fe8ff'), 0.6, o, 0.85); gs.material.opacity = 0.55; } return o; }
    const holder = new THREE.Group(); slot.add(holder); rig.root.updateMatrixWorld(true);
    const ws = slot.getWorldScale(new THREE.Vector3()).x / (rig.root.getWorldScale(new THREE.Vector3()).x || 1) || 1; holder.scale.setScalar(1 / ws);
    holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.axis);
    const w = buildWeapon(vis, tint); w.position.y = -0.08; holder.add(w); return holder;
  },
  setWeapon(rig, vis, tint, shield) {
    for (const k of ['weapon', 'shieldMesh', 'bowMesh']) if (rig[k]) { rig[k].parent && rig[k].parent.remove(rig[k]); rig[k] = null; }
    if (vis && rig.handR) rig.weapon = this.mount(rig, rig.handR, vis, tint);
    rig.two = vis === 'staff' || vis === 'polearm' || vis === 'bow';
    rig.bow = vis === 'bow'; rig.staff = vis === 'staff'; rig.staffFix = false;
    if (shield && rig.handL) { const src = this.lib[this.SHIELD[shield] || 'Round_Shield']; if (src) { const o = src.clone(); rig.handL.add(o); rig.shieldMesh = o; } }
    if (rig.handGlow) rig.handGlow.visible = !rig.shieldMesh;
    rig.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  },
  go(rig, name, fade = 0.18) {
    if (rig.cur === name) return; let clip = this.clips[name]; if (!clip) return;
    // models with fewer bones (the golem) get copies of the clips without the tracks they cannot use
    if (rig.C && rig.C.slim) { const src = rig.C.src, cc = (this.slimClips[src] = this.slimClips[src] || {}); if (!cc[name]) { const have = new Set(); rig.inner.traverse(o => have.add(o.name)); cc[name] = new THREE.AnimationClip(clip.name, clip.duration, clip.tracks.filter(t => have.has(t.name.split('.')[0]))); } clip = cc[name]; }
    let a = rig.act[name]; if (!a) { a = rig.act[name] = rig.mixer.clipAction(clip); if (/^(Death|Spawn|Hit)/.test(name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } }
    const prev = rig.cur && rig.act[rig.cur]; a.reset(); a.setEffectiveWeight(1); a.timeScale = 1; a.play(); if (prev) a.crossFadeFrom(prev, fade, false); rig.cur = name;
  },
  attackClip(rig, st) {
    if (st.style === 'bow' || rig.bow) return '1H_Ranged_Shoot';
    if (st.style === 'cast') return 'Spellcast_Shoot';
    if (st.style === 'thrust') return rig.two ? '2H_Melee_Attack_Stab' : '1H_Melee_Attack_Stab';
    if (st.style === 'claw') return 'Unarmed_Melee_Attack_Punch_A';
    if (rig.two || rig.key === 'warden') return (rig.swing = !rig.swing) ? '2H_Melee_Attack_Chop' : '2H_Melee_Attack_Slice';
    return '1H_Melee_Attack_Chop';
  },
  anim(rig, st, dt) {
    if (st.dead) {
      const d = rig.skel ? 'Death_C_Skeletons' : 'Death_A';
      if (!rig.cur || !rig.cur.startsWith('Death')) { this.go(rig, this.clips[d] ? d : 'Death_A', 0.1); const a = rig.act[rig.cur]; if (a) a.timeScale = Math.max(1, a.getClip().duration / 1.0); }
      rig.mixer.update(dt); if (rig.head) rig.head.scale.setScalar(rig.hs); return;
    }
    let want = rig.two && !rig.bow ? '2H_Melee_Idle' : 'Idle', scrub = -1;
    if (st.state === 'attack') { const fresh = rig.prevState !== 'attack' || st.atk < (rig.prevAtk ?? 0) - 0.2 || !rig.atkClip; if (fresh) rig.atkClip = this.attackClip(rig, st); want = rig.atkClip; rig.prevAtk = st.atk; scrub = st.atk; }
    else if (st.state === 'cast') { want = rig.key === 'bonebinder' || rig.key === 'chanter' ? 'Spellcast_Raise' : 'Spellcast_Shoot'; scrub = st.cast; }
    else if (st.state === 'spin') want = '2H_Melee_Attack_Spinning';
    else if (st.state === 'walk' || st.state === 'run') { const sp = st.speed || 3; want = sp < 2.6 ? (rig.skel && this.clips.Walking_D_Skeletons ? 'Walking_D_Skeletons' : 'Walking_A') : 'Running_A'; }
    else if (rig.cur === 'Spawn_Ground_Skeletons' && rig.act[rig.cur].isRunning()) want = rig.cur;
    else if (st.hurt > 0.5 && !rig.C.hero) want = 'Hit_A';
    else if (rig.cur === 'Hit_A' && rig.act.Hit_A.isRunning()) want = 'Hit_A';
    rig.prevState = st.state; this.go(rig, want, scrub >= 0 ? 0.08 : 0.18);
    const a = rig.act[rig.cur];
    if (a && scrub >= 0) { const d = a.getClip().duration; a.timeScale = 0; a.time = clamp(scrub, 0, 0.999) * d * 0.85; }
    else if (a && /Running|Walking/.test(rig.cur)) a.timeScale = (KK.runTs && KK.runTs(rig, st, a)) || clamp((st.speed || 3) / (rig.cur === 'Running_A' ? 5.2 : 2.2), 0.5, 1.9);
    else if (a && rig.cur === '2H_Melee_Attack_Spinning') a.timeScale = 1.6;
    rig.mixer.update(dt); if (rig.head) rig.head.scale.setScalar(rig.hs);
    // a staff stands upright, crystal on top, in the two-handed idle pose instead of pointing forward like a spear
    if (rig.staff && rig.weapon && !rig.staffFix && rig.cur === '2H_Melee_Idle' && rig.act[rig.cur] && rig.act[rig.cur].time > 0.25) { rig.staffFix = true; try { const w = rig.weapon; rig.root.updateMatrixWorld(true);
      const qh = rig.handR.getWorldQuaternion(new THREE.Quaternion()), qr = rig.root.getWorldQuaternion(new THREE.Quaternion()); w.quaternion.copy(qh.invert().multiply(qr).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.25)));
      const v = new THREE.Vector3(0, -0.35, 0).applyQuaternion(w.quaternion); w.position.add(v); } catch (e) { } }
  },
  // swap an existing creature's figure (used for the Grave Chanter)
  reskin(a, key) {
    if (!this.has(key) || !a || !a.rig) return; const old = a.rig.root, rig = this.build(key);
    rig.root.position.copy(old.position); rig.root.rotation.copy(old.rotation); rig.root.scale.copy(old.scale);
    old.children.filter(o => o.isSprite).forEach(s => rig.root.add(s)); if (old.parent) { old.parent.add(rig.root); old.parent.remove(old); }
    a.rig = rig; a.mesh = rig.root;
  },
};
KK.load();
buildHumanoid = wrap(buildHumanoid, function (orig, o) { const key = KK.keyOf(o); if (key && KK.has(key)) { try { return KK.build(key, o); } catch (e) { console.warn('kk build', e); } } return orig(o); });
// thralls now use the skeleton pack instead of the older skeleton model
buildModel = wrap(buildModel, function (orig, key) { if (KK.has(key)) { try { return KK.build(key, MODEL_PRESETS[key]); } catch (e) { console.warn('kk build', e); } } return orig(key); });
setRigWeapon = wrap(setRigWeapon, function (orig, rig, vis, tint, shield) { if (rig && rig.kind === 'kk') return KK.setWeapon(rig, vis, tint, shield); return orig(rig, vis, tint, shield); });
animRig = wrap(animRig, function (orig, rig, st, dt) { if (rig && rig.kind === 'kk') return KK.anim(rig, st, dt); return orig(rig, st, dt); });
spawnThrall = wrap(spawnThrall, function (orig, ...a) { const t = orig(...a); const rig = t && t.rig; if (rig && rig.kind === 'kk') { KK.go(rig, 'Spawn_Ground_Skeletons', 0.01); const s = rig.act.Spawn_Ground_Skeletons; if (s) s.timeScale = 2.2; } return t; });
if (EXTRA_SKILLS.gravechanter) EXTRA_SKILLS.gravechanter = wrap(EXTRA_SKILLS.gravechanter, function (orig, ...a) { const r = orig(...a); const c = G.summons.filter(s => s.chanter && !s.dead).pop(); if (c && !c.kkSkin) { c.kkSkin = true; KK.reskin(c, 'chanter'); } return r; });
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!KK.ready && performance.now() - t0 < 8000) await new Promise(r => setTimeout(r, 50)); window.__KK = KK; return orig(data); });
