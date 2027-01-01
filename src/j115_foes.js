// ===================== v140: every creature of the realm, sculpted in Blender for Hollowmarch =====================
// One GLB per creature (assets_embed/foes/*.glb, sources in assets_embed/foes/blender). Two-legged ones share one clip
// library (FOE_CLIPS: rotations per bone, hip path in leg lengths), bent by each creature's own stance; beasts, crawlers
// and floating things carry their own clips. Capes, hair, tails, tentacles and wings are bone chains swayed here.
// The file's scene extras describe all that: h, pose, carry, swap, chains, spin, legs, float, run, cast, orb, boss.
const FOE = {
  ready: false, tpl: {},
  // model key asked for by the game -> file, when they differ
  ALIAS: {},
  // named foes: spawn tag (or name) -> their own body
  SWAP: { abbess: 'abbess', salthag: 'salthag', huntress: 'huntress', guardian: 'riftguard' },
  GHOST: { wraith: 0.8, ashwraith: 0.86, prismshade: 0.86 },
  BR: 1.4, BRK: { unwept: 1.35, regent: 1.4, maelis: 1.6, abbess: 1.45 }, // brightness of the painted light under the game's own lamps, and per creature
  EM: 1.15,
  SIZE: { scuttler: 1.25, slagcrawler: 1.35, basilisk: 1.3 }, // wide, low things are sized by hand, the rest by standing height
  has(key) { return !!(this.tpl[this.ALIAS[key] || key] && GLBM.SU); },
  async load() {
    try {
      const t0 = performance.now(); while (!GLBM.SU && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 50));
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); this.lib = this.unpack();
      const one = async ([k, s]) => {
        try {
          const g = await new Promise((res, rej) => L.parse(b64buf(s), '', res, rej)), sc = g.scene, D = sc.userData, own = {}; for (const a of g.animations) own[a.name] = a;
          sc.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const m = o.material; m.roughness = 0.86; m.metalness = 0.05; m.side = THREE.FrontSide; m.color.multiplyScalar(this.BRK[k] || this.BR); if (m.emissiveMap) { m.emissive.set(0xffffff); m.emissiveIntensity = this.EM; } if (m.map) m.map.anisotropy = 2;
            if (this.GHOST[k]) { m.transparent = true; m.opacity = this.GHOST[k]; m.depthWrite = true; } });
          // the index holds the full triangles, then a coarse set for the shadow map, so a pack costs little twice
          sc.traverse(o => { if (o.isMesh && D.n) o.geometry.setDrawRange(0, D.n); });
          const leg = D.rig === 'human' ? sc.getObjectByName('LeftUpLeg').position.y + sc.getObjectByName('LeftLeg').position.y + sc.getObjectByName('LeftFoot').position.y : 0;
          this.tpl[k] = { scene: sc, D, own, made: {}, leg: Math.abs(leg - (D.rig === 'human' ? sc.getObjectByName('LeftUpLeg').position.y : 0)) };
        } catch (e) { console.warn('creature', k, e); }
      };
      const list = Object.entries(FOE_DATA); for (let i = 0; i < list.length; i += 6) { await Promise.all(list.slice(i, i + 6).map(one)); await new Promise(r => setTimeout(r, 0)); } // keeps the page responsive
    } catch (e) { console.warn('creatures unavailable, keeping the older figures', e); }
    this.ready = true;
  },
  unpack() { const b = atob(FOE_CLIPS.data), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); },
  // the clip of a creature, built the first time it is needed
  clip(key, n) {
    const T = this.tpl[key], D = T.D; if (n in T.made) return T.made[n]; if (D.rig !== 'human') return T.made[n] = T.own[n] || null;
    const src = FOE_CLIPS.clips[n]; if (!src) return T.made[n] = null;
    const [dur, N, off] = src, B = FOE_CLIPS.bones, d = this.lib, times = new Float32Array(N), tr = [], q = new THREE.Quaternion(), e = new THREE.Quaternion(), E = new THREE.Euler(), R = Math.PI / 180; for (let i = 0; i < N; i++) times[i] = i / (N - 1) * dur;
    // (the Rift-Mother sinks on her spider's body, she does not roll over)
    const still = D.legs && n === 'Death', move = n === 'Idle' || n === 'Walk' || n === 'Run';
    B.forEach((b, j) => { if (!T.scene.getObjectByName(b)) return; const v = new Float32Array(N * 4), f = [D.pose && D.pose[b], move && D.carry && D.carry[b]].filter(Boolean);
      for (let i = 0; i < N; i++) { const o = off + (i * B.length + j) * 4; q.set(d[o] / 32767, d[o + 1] / 32767, d[o + 2] / 32767, d[o + 3] / 32767).normalize(); for (const a of f) q.premultiply(this.euler(e, E, a, R)); if (still && b === 'Hips') q.identity(); q.toArray(v, i * 4); }
      tr.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', times, v)); });
    const h = T.scene.getObjectByName('Hips').position, P = new Float32Array(N * 3), po = off + N * B.length * 4; for (let i = 0; i < N * 3; i++) P[i] = h.getComponent(i % 3) + d[po + i] / 16000 * T.leg * (still ? 0.3 : 1);
    tr.push(new THREE.VectorKeyframeTrack('Hips.position', times, P)); return T.made[n] = new THREE.AnimationClip(n, dur, tr);
  },
  coarse(r, o, c, sc, g) { g.setDrawRange(o.userData.n0 || (o.userData.n0 = g.drawRange.count), Infinity); },
  full(r, o, c, sc, g) { g.setDrawRange(0, o.userData.n0); },
  // degrees about the fixed axes x, then y, then z
  euler(q, E, a, R) { return q.setFromEuler(E.set(a[0] * R, a[1] * R, a[2] * R, 'ZYX')); },
  build(key0) {
    const key = this.ALIAS[key0] || key0, T = this.tpl[key], D = T.D, inner = GLBM.SU.clone(T.scene), root = new THREE.Group(), body = new THREE.Group(), k = this.SIZE[key] || D.s || (D.rig === 'human' ? D.h / 1.9 : 1); inner.scale.setScalar(k); body.add(inner); root.add(body);
    if (D.n) inner.traverse(o => { if (o.isMesh) { o.onBeforeShadow = this.coarse; o.onAfterShadow = this.full; } });
    const H = D.h / k, bone = n => inner.getObjectByName(n), rig = { kind: 'foe', key, root, body, inner, T, D, mixer: new THREE.AnimationMixer(inner), act: {}, cur: null, C: { h: D.h }, extra: [], ph: Math.random() * 6.28, t: Math.random() * 9, swing: 0, last: 0, mv: 0, hit: 0, die: 0 };
    rig.chains = (D.chains || []).map(c => ({ c, b: Array.from({ length: c.c }, (_, i) => bone(c.n + i)).filter(Boolean) })); for (const c of rig.chains) c.q0 = c.b.map(b => b.quaternion.clone());
    rig.spin = (D.spin || []).map(s => [bone(s[0]), s[1], s[2]]).filter(s => s[0]); rig.legs = (D.legs || []).map(l => [bone(l[0]), bone(l[1]), l[2], l[3]]); rig.bobs = (D.bobs || []).map(bone).filter(Boolean).map(b => [b, b.position.y]);
    if (D.orb) { const b = bone('RightHand') || body, g = glowSprite(D.orb[0], 0.26 * H, b, 0); g.material.opacity = 0.55; g.position.set(0, -0.03 * H, 0.06 * H); rig.orb = g; rig.orbS = 0.26 * H; }
    this.go(rig, 'Idle', 0); rig.mixer.update(Math.random() * 2); this.sway(rig, {}, 0.016); root.updateMatrixWorld(true); return rig;
  },
  act(rig, n) { let a = rig.act[n]; if (a !== undefined) return a; const c = this.clip(rig.key, n); if (!c) return rig.act[n] = null; a = rig.act[n] = rig.mixer.clipAction(c); if (n === 'Death' || n === 'Hit') { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } return a; },
  go(rig, n, fade = 0.16) { if (rig.cur === n) return; const a = this.act(rig, n); if (!a) return; const p = rig.act[rig.cur]; a.reset(); a.timeScale = 1; a.setEffectiveWeight(1); a.play(); if (p && fade) a.crossFadeFrom(p, fade, false); rig.cur = n; },
  // the blow for this swing: most keep to their own, every third one differs; bosses go round all of theirs
  blow(rig, st) {
    const D = rig.D, S = D.swap || {}, base = S.Attack || 'Attack', k = rig.swing++; if (D.rig !== 'human') return 'Attack';
    if (D.cast || st.state === 'cast' || st.style === 'cast' || st.style === 'bow') return S.Cast || (D.boss && k % 2 ? 'Raise' : 'Cast');
    if (D.boss) return [base, base === 'Slash' ? 'Attack' : 'Slash', 'Slam'][k % 3];
    return k % 3 === 2 ? (base === 'Attack' ? 'Slash' : base === 'Thrust' ? 'Thrust' : 'Attack') : base;
  },
  anim(rig, st, dt) {
    const D = rig.D, S = D.swap || {}, b = rig.body, h = D.h; rig.ph += dt;
    if (st.dead) {
      if (rig.cur !== 'Death') { this.go(rig, 'Death', 0.08); const a = rig.act.Death; if (a) a.timeScale = Math.max(1, a.getClip().duration / (D.boss ? 1.6 : 0.9)); }
      if (D.float || b.position.y) b.position.y = lerp(b.position.y, 0, Math.min(1, dt * 5)); b.rotation.x = lerp(b.rotation.x, 0, Math.min(1, dt * 5)); if (this.GHOST[rig.key]) b.scale.y = lerp(b.scale.y, 0.25, Math.min(1, dt * 3)); // a spirit sinks into a rag
      if (rig.orb) rig.orb.visible = false; rig.mixer.update(dt); this.sway(rig, st, dt); return;
    }
    if (rig.cur === 'Death') { this.go(rig, 'Idle', 0.05); b.scale.y = 1; rig.die = 0; if (rig.orb) rig.orb.visible = true; }
    if (rig.orb) rig.orb.scale.setScalar(rig.orbS * (1 + 0.16 * Math.sin(rig.ph * 5)));
    b.position.y = D.float ? D.float + Math.sin(rig.ph * 1.9) * 0.05 * Math.min(h, 2.6) : 0;
    const atk = st.state === 'attack' || st.state === 'cast', mv = st.state === 'walk' || st.state === 'run', v = st.speed || 3;
    if (atk) {
      const t = clamp((st.state === 'cast' ? st.cast : st.atk) || 0, 0, 0.999); if (!rig.atk || t < rig.last - 0.2) rig.atk = this.blow(rig, st); rig.last = t;
      this.go(rig, rig.atk, 0.07); const a = rig.act[rig.atk]; if (a) { a.timeScale = 0; a.time = t * a.getClip().duration; }
    } else {
      rig.atk = null; let want = 'Idle', ts = 1;
      if (mv) {
        if (D.rig === 'human') { const w = 1.75 * h / 1.9, r = 4.3 * h / 1.9, run = (S.Run || 'Run') === 'Run' && v > w * 1.55; want = run ? 'Run' : S.Walk || 'Walk'; ts = want === 'Idle' ? 1 : clamp(v / (run ? r : w), 0.55, 1.9); }
        else { const r = D.run || 3, run = v > r * 0.7 && this.act(rig, 'Run'); want = run ? 'Run' : 'Walk'; ts = clamp(v / (run ? r : r * 0.45), 0.55, 1.9); }
      } else if (!D.boss && ((st.hurt > 0.5 && rig.cur !== 'Hit') || (rig.cur === 'Hit' && rig.act.Hit && rig.act.Hit.isRunning()))) want = 'Hit';
      this.go(rig, want); const a = rig.act[rig.cur]; if (a && mv) a.timeScale = ts; else if (a && want === 'Hit') a.timeScale = 1.5;
    }
    b.rotation.x = lerp(b.rotation.x, D.float && mv ? 0.2 : 0, Math.min(1, dt * 5));
    rig.mixer.update(dt); this.sway(rig, st, dt);
  },
  _q: new THREE.Quaternion(), _e: new THREE.Euler(),
  // whatever hangs, curls or beats: a travelling wave, pushed back by speed, thrown forward by a blow
  sway(rig, st, dt) {
    if (!rig.chains.length && !rig.spin.length && !rig.legs.length && !rig.bobs.length) return;
    rig.t += dt; const t = rig.t, R = Math.PI / 180, atk = st.state === 'attack' || st.state === 'cast', s = atk ? Math.sin(clamp((st.state === 'cast' ? st.cast : st.atk) || 0, 0, 1) * Math.PI) : 0, go = !st.dead && (st.state === 'walk' || st.state === 'run') ? clamp((st.speed || 3) / 4, 0.4, 1.2) : 0;
    rig.hit = lerp(rig.hit, s, Math.min(1, dt * 12)); rig.mv = lerp(rig.mv, go, Math.min(1, dt * 4)); rig.die = st.dead ? Math.min(1, rig.die + dt * 1.6) : 0; const live = 1 - rig.die, q = this._q, e = this._e;
    for (const { c, b, q0 } of rig.chains) for (let i = 0; i < b.length; i++) {
      const f = (i + 1) / b.length, w = Math.sin(t * c.freq * 2 - i * 0.85 + (c.sgn || 1)) * c.amp * R * (0.35 + 0.65 * f) * live, push = (c.trail || 0) * rig.mv * (1.1 / b.length), blow = (c.atk || 0) * rig.hit * R * (0.4 + 0.6 * f);
      if (c.ax === 'y') e.set(blow, w, 0); else if (c.ax === 'z') e.set(0, 0, (c.sgn || 1) * (w - blow - rig.die * 0.3)); else e.set((c.ax === 'x' ? w : w * 0.6) + push + blow, 0, c.ax === 'x' ? 0 : Math.cos(t * c.freq * 1.6 - i * 0.7 + i) * c.amp * 0.6 * R * live);
      b[i].quaternion.copy(q0[i]).premultiply(q.setFromEuler(e));
    }
    for (const [b, ax, sp] of rig.spin) b.rotation[ax] = t * sp * 2 * live; for (const [b, y] of rig.bobs) b.position.y = y + Math.sin(t * 2.2) * 0.05 * live;
    if (rig.legs.length) { const g = rig.gait = (rig.gait || 0) + dt * (st.speed || 3) * 1.9 * (go ? 1 : 0); rig.legs.forEach(([a, b, sd, ph], i) => { const k = g + ph * Math.PI + (i % 4) * 0.35, sw = Math.sin(k) * 0.32 * rig.mv, up = Math.max(0, Math.cos(k)) * 0.34 * rig.mv + Math.sin(t * 1.6 + i) * 0.02 * live, strike = i % 4 === 0 ? rig.hit : 0;
      a.rotation.set(0, -sd * (sw + strike * 0.35), sd * (up + strike * 0.55 - rig.die * 0.35)); b.rotation.z = sd * (-up * 0.5 - strike * 0.5 + rig.die * 0.9); }); rig.body.position.y = -rig.die * 0.2 * rig.D.h + Math.abs(Math.sin(g * 2)) * 0.04 * rig.mv; }
  },
};
buildModel = wrap(buildModel, function (orig, key) { if (FOE.has(key)) { try { return FOE.build(key); } catch (e) { console.warn('creature build', key, e); } } return orig(key); });
animRig = wrap(animRig, function (orig, rig, st, dt) { if (rig && rig.kind === 'foe') return FOE.anim(rig, st, dt); return orig(rig, st, dt); });
setRigWeapon = wrap(setRigWeapon, function (orig, rig, ...a) { if (rig && rig.kind === 'foe') return; return orig(rig, ...a); }); // their weapons are part of the body
// named foes (Abbess Morwen, the Salt-Hag, Hroda, Rift Guardians, Captain Morrow) get their own body after spawning
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o = {}) {
  const m = orig(z, kind, x, y, lvl, o);
  try {
    const key = o && (FOE.SWAP[o.tag] || (/Captain Morrow|Căpitanul Morrow/.test(o.name || '') ? 'morrow' : null));
    if (m && key && FOE.has(key)) {
      const r = FOE.build(key), old = m.rig.root; r.root.position.copy(old.position); r.root.rotation.y = old.rotation.y; r.root.scale.copy(old.scale);
      for (const c of [...old.children]) if (c.isSprite) r.root.add(c); // the unique / champion halo
      if (old.parent) old.parent.add(r.root), old.parent.remove(old); m.rig = r; m.mesh = r.root; m.mmKey = key;
    }
  } catch (e) { console.warn('named foe', e); }
  return m;
});
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!FOE.ready && performance.now() - t0 < 9000) await new Promise(r => setTimeout(r, 50)); return orig(data); });
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.credfoe) { h.dataset.credfoe = 1; h.insertAdjacentHTML('beforeend', L2(' Monsters and bosses: sculpted for Hollowmarch in <b>Blender</b>.', ' Monștri și boși: sculptați pentru Hollowmarch în <b>Blender</b>.')); } });
window.__FOE = FOE;
FOE.load();
