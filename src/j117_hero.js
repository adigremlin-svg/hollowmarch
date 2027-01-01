// ===================== v142: hero bodies, worn armour and moves made in Blender =====================
// Each class has its own body, head, headgear and shoulders (<class>_body, _head, _hat, _shd). Whatever the hero wears
// on the head, chest, hands, feet and waist is drawn over it: a piece is skinned to the same bones, brings its own hanging
// chains, and hides the part of the body it covers. Every move except the run comes from one clip library (HERO_CLIPS,
// turns away from the T-pose), laid on any body with Mixamo bone names, so the town folk move with it too.
const HERO = {
  CLS: { warden: 'm', emberwitch: 'f', bonebinder: 'm', tidecaller: 'f' }, ROBE: { emberwitch: 1, tidecaller: 1 },
  CLOSED: { visor: 1, hollowhelm: 1, warden_hat: 1 }, // helms that hide the whole face
  SLOTS: ['head', 'torso', 'gloves', 'boots', 'belt'], LIGHT: { jerkin: 1, ringmail: 1 }, // light chest armour leaves the class shoulders on
  BR: 1.3, WALK: 1.38, // brightness under the game's lamps; metres a second of the walk for a body 1.9 tall
  // clip names the game asks for -> one-handed, two-handed
  PICK: { Idle: ['Idle', 'Idle2'], '2H_Melee_Idle': ['Idle', 'Idle2'], Walking_A: ['Walk', 'Walk2'], Running_A: ['Run', 'Run'], '1H_Ranged_Shoot': ['Bow', 'Bow'], Spellcast_Shoot: ['Cast', 'Cast2'], Spellcast_Raise: ['Raise', 'Raise'],
    '2H_Melee_Attack_Stab': ['Thrust', 'Thrust2'], '1H_Melee_Attack_Stab': ['Thrust', 'Thrust2'], Unarmed_Melee_Attack_Punch_A: ['Claw', 'Claw'], '2H_Melee_Attack_Chop': ['Heavy', 'Heavy2'], '2H_Melee_Attack_Slice': ['Slash', 'Slash2'], '1H_Melee_Attack_Chop': ['Attack', 'Slash2'],
    '2H_Melee_Attack_Spinning': ['Spin', 'Spin'], Death_A: ['Death', 'Death'], Death_C_Skeletons: ['Death', 'Death'], Hit_A: ['Hit', 'Hit'], Spawn_Ground_Skeletons: ['Idle', 'Idle2'] },
  REST: { mm_smith: 'Smith', mm_healer: 'Stand', mm_elder: 'Stand', mm_guard: 'Guard', mm_captain: 'Talk', mm_peddler: 'Talk' }, // what town folk do all day
  NPC: { peddler: ['peddler_head', 'peddler_pack'] }, BENT: { mm_peddler: { Spine1: 11, Spine2: 9, Neck: -9, Head: -9 } }, // town folk with pieces of their own; degrees of stoop
  parts: {}, wait: {}, cuts: {}, L: null,

  // ---- clips ----
  lib() { if (this._d) return this._d; const b = atob(HERO_CLIPS.data), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return this._d = new Int16Array(u.buffer); },
  // one clip on one body: turns away from the T-pose carry over, the travel of the hips scales with the leg
  clip(T, n) {
    const src = HERO_CLIPS.clips[n], R = T.rest142 || (T.rest142 = this.frame(T.scene)); if (!src || !R) return null; const bent = this.BENT[T.name142] || {}, X = new THREE.Vector3(1, 0, 0), bq = HERO_CLIPS.bones.map(b => bent[b] ? new THREE.Quaternion().setFromAxisAngle(X, bent[b] * Math.PI / 180) : null);
    const [dur, N, off] = src, nb = HERO_CLIPS.bones.length, d = this.lib(), ts = new Float32Array(N), Q = R.b.map(() => new Float32Array(N * 4)), P = new Float32Array(N * 3), q = new THREE.Quaternion(), l = new THREE.Quaternion(), v = new THREE.Vector3(), D = R.b.map(() => new THREE.Quaternion()), W = R.b.map(() => new THREE.Quaternion()), po = off + N * nb * 4;
    for (let f = 0; f < N; f++) {
      ts[f] = f / (N - 1) * dur;
      for (let j = 0; j < nb; j++) { const o = off + (f * nb + j) * 4, p = HERO_CLIPS.par[j]; q.set(d[o] / 32767, d[o + 1] / 32767, d[o + 2] / 32767, d[o + 3] / 32767).normalize(); if (bq[j]) q.premultiply(bq[j]); if (p >= 0) D[j].copy(D[p]).multiply(q); else D[j].copy(q);
        W[j].copy(D[j]).multiply(R.w[j]); l.copy(R.up[j] >= 0 ? W[R.up[j]] : R.pw[j]).invert().multiply(W[j]); if (f && l.x * Q[j][f * 4 - 4] + l.y * Q[j][f * 4 - 3] + l.z * Q[j][f * 4 - 2] + l.w * Q[j][f * 4 - 1] < 0) l.set(-l.x, -l.y, -l.z, -l.w); l.toArray(Q[j], f * 4); }
      v.set(d[po + f * 3], d[po + f * 3 + 1], d[po + f * 3 + 2]).multiplyScalar(R.leg / 16000).add(R.hip).applyMatrix4(R.inv).toArray(P, f * 3);
    }
    const c = new THREE.AnimationClip(n, dur, R.b.map((b, j) => new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', ts, Q[j])).concat(new THREE.VectorKeyframeTrack(R.b[0].name + '.position', ts, P))); c.own142 = true; return c;
  },
  frame(sc) {
    sc.updateMatrixWorld(true); const b = HERO_CLIPS.bones.map(n => sc.getObjectByName('mixamorig' + n)); if (b.some(x => !x)) return null; const wq = o => o.getWorldQuaternion(new THREE.Quaternion()), wp = o => o.getWorldPosition(new THREE.Vector3()), at = n => wp(b[HERO_CLIPS.bones.indexOf(n)]);
    return { b, w: b.map(wq), up: b.map(x => b.indexOf(x.parent)), pw: b.map(x => wq(x.parent)), hip: wp(b[0]), inv: b[0].parent.matrixWorld.clone().invert(), leg: at('LeftUpLeg').y - at('LeftFoot').y };
  },
  // built the first time a move is needed; the Run stays the one from j109
  get(src, n) { const T = MM.tpl[src]; if (!T) return null; if (n === 'Run') return T.clips.Run || this.get(src, 'Walk'); T.name142 = src; const M = T.made142 || (T.made142 = {}); if (!(n in M)) M[n] = this.clip(T, n); return M[n]; },
  pick(rig, name) {
    const P = this.PICK[name]; if (!P) return null; const src = rig.C.src; let n = P[rig.two && !rig.bow ? 1 : 0];
    if (/^Idle/.test(n)) n = rig.C.npc && this.REST[src] || (rig.bow ? 'IdleBow' : n); return this.get(src, n);
  },

  // ---- bodies and pieces ----
  async loader() { if (this.L) return this.L; const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]); const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); return this.L = L; },
  finish(sc, rimless) {
    const n = sc.userData.n; sc.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const m = o.material; m.roughness = 0.84; m.metalness = 0.06; m.color.setScalar(this.BR); m.side = THREE.FrontSide; if (m.emissiveMap) { m.emissive.set(0xffffff); m.emissiveIntensity = 1.1; } if (m.map) m.map.anisotropy = 4; if (!rimless) (m.defines || (m.defines = {})).HM_RIM = '';
      if (n) { o.geometry.setDrawRange(0, n); o.userData.n0 = n; } });
  },
  part(k) { // a piece, read the first time somebody wears it
    if (this.parts[k] || !HERO_DATA[k]) return Promise.resolve(this.parts[k]); if (this.wait[k]) return this.wait[k];
    return this.wait[k] = this.loader().then(L => new Promise((res, rej) => L.parse(b64buf(HERO_DATA[k]), '', res, rej))).then(g => { const sc = g.scene; sc.updateMatrixWorld(true); this.finish(sc, /^peddler/.test(k)); let m = null; sc.traverse(o => { if (o.isSkinnedMesh) m = o; }); delete HERO_DATA[k]; return this.parts[k] = { m, chains: sc.userData.chains || [], n: sc.userData.n }; }).catch(e => { console.warn('armour piece', k, e); return null; });
  },
  // the same mesh without the triangles that something worn on top covers
  cut(key, m, n, drop) {
    if (this.cuts[key]) return this.cuts[key]; const g = m.geometry, I = g.index.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, name = m.skeleton.bones.map(b => b.name), v = new THREE.Vector3(), gone = new Uint8Array(si.count);
    for (let i = 0; i < si.count; i++) { let b = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, b)) b = k; gone[i] = drop(name[si.getComponent(i, b)], () => m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld)) ? 1 : 0; }
    const out = []; let n1 = 0; for (let i = 0; i < I.length; i += 3) { if (i === n) n1 = out.length; if (gone[I[i]] && gone[I[i + 1]] && gone[I[i + 2]]) continue; out.push(I[i], I[i + 1], I[i + 2]); }
    const c = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) c.setAttribute(k, a); c.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)); c.boundingBox = g.boundingBox; c.boundingSphere = g.boundingSphere; c.setDrawRange(0, n1 || out.length); return this.cuts[key] = { g: c, n: n1 || out.length };
  },
  // the sculpted robe is solid: its flat underside would show as a pale sheet when the legs part, so it goes
  hem(m) {
    const g = m.geometry, n = m.userData.n0, I = g.index.array, v = [0, 1, 2].map(() => new THREE.Vector3()), a = new THREE.Vector3(), b = new THREE.Vector3(), out = []; let n1 = 0;
    for (let i = 0; i < I.length; i += 3) { if (i === n) n1 = out.length; if (i < n) { v.forEach((p, k) => m.getVertexPosition(I[i + k], p).applyMatrix4(m.matrixWorld)); a.subVectors(v[1], v[0]).cross(b.subVectors(v[2], v[0])).normalize(); const y = (v[0].y + v[1].y + v[2].y) / 3; if (a.y < -0.55 && y > 0.06 && y < 0.5 && Math.hypot(v[0].x, v[0].z) > 0.02) continue; } out.push(I[i], I[i + 1], I[i + 2]); }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)); g.setDrawRange(0, n1); m.userData.n0 = n1;
  },
  // what hero of a class shows for a set of worn things ({slot: [base, tint]})
  list(cls, W) {
    const s = this.CLS[cls], o = [], h = W.head && W.head[0], t = W.torso && W.torso[0], k = b => t && HERO_HAS.has(`${b}_${s}`) ? `${b}_${s}` : b;
    const hat = h || cls + '_hat'; if (!this.CLOSED[hat]) o.push([cls + '_head']); o.push([hat, h && W.head[1]]);
    if (!t || this.LIGHT[t]) o.push([cls + '_shd']); if (t) o.push([k(t), W.torso[1]]); for (const q of ['gloves', 'boots', 'belt']) if (W[q]) o.push([W[q][0], W[q][1]]); return o.filter(x => HERO_HAS.has(x[0]));
  },
  TINT: [null, [1.16, 1.02, 0.78], [0.86, 1.1, 0.9], [0.84, 0.98, 1.18], [1.16, 0.84, 0.8], [1.02, 0.88, 1.16], [1.14, 1.1, 1.02]], mats: {}, // plain, unique, and a hue for each set
  tint(it) { return !it ? 0 : it.rarity === 'set' || it.set ? 2 + Math.max(0, Object.keys(SETS).indexOf(it.set)) % 5 : it.rarity === 'unique' ? 1 : 0; },
  worn(e) { const W = {}; for (const s of this.SLOTS) { const it = e && e[s]; if (!it || !BASES[it.base]) continue; W[s] = [it.look && BASES[it.look] ? it.look : it.base, it.t142 ?? this.tint(it)]; } return W; },
  wear(rig, W) {
    const cls = rig && rig.key, N = this.NPC[cls]; if (!rig || !rig.mm || !(N || this.CLS[cls])) return; const L = N ? N.map(k => [k]) : this.list(cls, W), sig = JSON.stringify(L); if (rig.sig142 === sig) return; rig.sig142 = sig; const go = () => { if (rig.sig142 === sig) this.put(rig, W, L); };
    if (L.every(x => this.parts[x[0]])) go(); else Promise.all(L.map(x => this.part(x[0]))).then(go);
  },
  put(rig, W, L) {
    const cls = rig.key, inner = rig.inner; for (const o of rig.worn142 || []) o.parent && o.parent.remove(o); rig.worn142 = []; rig.chains = rig.chains.filter(c => !c.worn);
    for (const [k, tn] of L) {
      const P = this.parts[k]; if (!P) continue; const own = new Map(), bones = P.m.skeleton.bones.map(function bone(b) { if (own.has(b)) return own.get(b); const f = /\d$/.test(b.name) && !/Spine|Hand/.test(b.name) ? null : inner.getObjectByName(b.name); if (f) return f; const n = new THREE.Bone(); n.name = k + '_' + b.name; n.position.copy(b.position); n.quaternion.copy(b.quaternion); n.scale.copy(b.scale); own.set(b, n); const up = bone(b.parent); up.add(n); if (!own.has(b.parent)) rig.worn142.push(n); return n; });
      let g = P.m.geometry, n = P.n, mat = P.m.material; if (this.ROBE[cls] && W.boots && W.boots[0] === k) { const c = this.cut(k + '|robe', P.m, n, (b, at) => at().y > 0.17); g = c.g; n = c.n; } // under a robe, no greave may push through at the knee
      if (tn) { const id = k + tn; mat = this.mats[id] || (this.mats[id] = (() => { const m = mat.clone(), t = this.TINT[tn]; m.defines = { ...mat.defines }; m.color.setRGB(this.BR * t[0], this.BR * t[1], this.BR * t[2]); return m; })()); }
      const m = new THREE.SkinnedMesh(g, mat); m.name = k; m.castShadow = true; m.frustumCulled = false; m.userData.n0 = n; m.onBeforeShadow = FOE.coarse; m.onAfterShadow = FOE.full; inner.add(m); m.bind(new THREE.Skeleton(bones, P.m.skeleton.boneInverses), new THREE.Matrix4()); rig.worn142.push(m);
      for (const c of P.chains) { const b = bones.filter(x => x.name.startsWith(`${k}_mixamorig${c.n}`) && /^\d+$/.test(x.name.slice(`${k}_mixamorig${c.n}`.length))).slice(0, c.c); if (b.length) rig.chains.push({ c, b, q0: b.map(x => x.quaternion.clone()), worn: 1 }); }
    }
    const B = rig.skin142, f = (W.gloves ? 'g' : '') + (W.boots ? 'b' : ''); if (B) { if (!f) { B.geometry = B.userData.g0; B.userData.n0 = B.userData.n1; } else { const c = this.cut(cls + f, B.userData.src, B.userData.n1, b => (W.gloves && /Hand/.test(b)) || (W.boots && /Foot|Toe/.test(b))); B.geometry = c.g; B.userData.n0 = c.n; } }
  },
  dress(rig) { // a new figure: its chains, its body, the class look
    rig.chains = ((rig.T142 && rig.T142.scene.userData.chains) || []).map(c => ({ c, b: Array.from({ length: c.c }, (_, i) => rig.inner.getObjectByName('mixamorig' + c.n + i)).filter(Boolean) })); for (const c of rig.chains) c.q0 = c.b.map(b => b.quaternion.clone());
    Object.assign(rig, { spin: [], legs: [], bobs: [], t: Math.random() * 9, mv: 0, hit: 0, die: 0 }); rig.inner.traverse(o => { if (o.isSkinnedMesh && !rig.skin142) { rig.skin142 = o; let s = null; rig.T142.scene.traverse(x => { if (x.isSkinnedMesh) s = x; }); o.userData = { ...o.userData, g0: o.geometry, n1: s.userData.n0, n0: s.userData.n0, src: s }; o.onBeforeShadow = FOE.coarse; o.onAfterShadow = FOE.full; } });
  },
};
// the rim light follows the cloth's own colour: a dark cape seen edge-on must not turn white
THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace('* rf * 0.2', '* rf * ( 0.05 + 0.75 * dot( diffuseColor.rgb, vec3( 0.333 ) ) )');
const HERO_HAS = new Set(Object.keys(HERO_DATA));
for (const k of [...Object.keys(HERO.CLS), 'peddler']) { MM_DATA[k] = HERO_DATA[k + '_body']; delete HERO_DATA[k + '_body']; FOLK.H[k] = [k === 'peddler' ? 1.72 : HERO.CLS[k] === 'f' ? 1.84 : 1.9, 0]; }
// the older bodies' own clips are not used any more; fighters that borrow a body get the same library
MM.install = wrap(MM.install, function (orig, ...a) {
  for (const [k, T] of Object.entries(MM.tpl)) { if (!T.scene) continue; const run = T.clips.Run; T.clips = {}; if (run) T.clips.Run = run; if (HERO.CLS[k.slice(3)] || HERO.NPC[k.slice(3)]) HERO.finish(T.scene, HERO.NPC[k.slice(3)]); if (HERO.ROBE[k.slice(3)]) { T.scene.updateMatrixWorld(true); T.scene.traverse(o => { if (o.isSkinnedMesh) HERO.hem(o); }); } }
  const r = orig.apply(this, a); for (const s of ['mm_spearman', 'mm_leviathan']) if (MM.tpl[s]) MM.tpl[s].made142 = null; return r;
});
MM.clip = wrap(MM.clip, function (orig, src, name) { const P = HERO.PICK[name]; return (P && HERO.get(src, P[0])) || orig.call(this, src, name); });
KK.go = wrap(KK.go, function (orig, rig, name, fade = 0.18) {
  const clip = rig && rig.C && rig.C.mm && HERO.pick(rig, name); if (!clip) return orig.call(this, rig, name, fade); const a = rig.mixer.clipAction(clip); if (rig.cur === name && rig.a142 === a) return;
  if (/^(Death|Hit)/.test(name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } const prev = rig.a142; a.reset(); a.setEffectiveWeight(1); a.timeScale = 1; a.play(); if (prev && prev !== a && prev.isRunning !== undefined && rig.cur) a.crossFadeFrom(prev, fade, false); rig.act[name] = a; rig.a142 = a; rig.cur = name;
});
// one hand: three cuts by turns; two hands: overhead, then sideways
KK.attackClip = wrap(KK.attackClip, function (orig, rig, st) { if (!rig.mm || rig.two || rig.bow || /bow|cast|thrust|claw/.test(st.style || '')) return orig.call(this, rig, st); rig.n142 = ((rig.n142 ?? -1) + 1) % 3; return ['1H_Melee_Attack_Chop', '2H_Melee_Attack_Slice', '2H_Melee_Attack_Chop'][rig.n142]; });
KK.runTs = wrap(KK.runTs, function (orig, rig, st, a) { const c = a && a.getClip(); if (c && c.own142 && /^Walk/.test(c.name)) return clamp((st.speed || 1.4) / (HERO.WALK * (rig.C.h || 1.9) / 1.9), 0.55, 1.9); return orig(rig, st, a); });
KK.build = wrap(KK.build, function (orig, key, preset) {
  const rig = orig.call(this, key, preset); if (rig && rig.mm && (HERO.CLS[key] || HERO.NPC[key])) try { rig.T142 = MM.tpl['mm_' + key]; HERO.dress(rig); HERO.wear(rig, {}); } catch (e) { console.warn('hero look', e); } return rig;
});
KK.anim = wrap(KK.anim, function (orig, rig, st, dt) { const r = orig.call(this, rig, st, dt); if (rig && rig.skin142) FOE.sway(rig, st, dt); return r; });
refreshPlayerGear = wrap(refreshPlayerGear, function (orig, p) { const r = orig(p); try { if (p && p.rig && p.rig.skin142 && !p.bare142) HERO.wear(p.rig, HERO.worn(p.equip)); } catch (e) { console.warn('worn armour', e); } return r; });
// comrades see each other's armour: the gear text they already send gets five more fields, which older versions skip
netMe = wrap(netMe, function (orig) { const m = orig(), W = HERO.worn(G.player.equip); m.gr += HERO.SLOTS.map(s => '|' + (W[s] ? W[s][0] + (W[s][1] ? '*' + W[s][1] : '') : '')).join(''); return m; });
netGhostGear = wrap(netGhostGear, function (orig, g, gr) { orig(g, gr); try { const f = String(gr || '').split('|').slice(2), e = {}; HERO.SLOTS.forEach((s, i) => { const [b, t] = (f[i] || '').split('*'); if (b && BASES[b] && BASES[b].slot === s) e[s] = { base: b, t142: clamp(t | 0, 0, HERO.TINT.length - 1) }; }); if (g.rig) HERO.wear(g.rig, HERO.worn(e)); } catch (e) { } });
// the class looks are ready before the title is shown
HERO.ready = Promise.all([...Object.keys(HERO.CLS).flatMap(c => ['_head', '_hat', '_shd'].map(s => c + s)), ...Object.values(HERO.NPC).flat()].map(k => HERO.part(k)));
boot = wrap(boot, async function (orig, data) { await Promise.race([HERO.ready, new Promise(r => setTimeout(r, 9000))]); window.__HERO = HERO; return orig(data); });
window.__HERO = HERO;
