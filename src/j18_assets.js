// ===================== v9: EMBEDDED CC0 ASSETS (recorded sfx, battle music) =====================
// Sources (all CC0 1.0): Kenney sound packs via @netforge/asset-library-files, "Battle Theme A" by
// cynicmusic (OpenGameArt), UI chime from uisfx. Everything is optional: if decoding or loading fails the procedural
// sound or model is used, exactly as before.
const b64buf = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };

// ---- recorded sound effects ----
const REC_SFX = { hit: { gain: 0.42, layer: true }, gold: { gain: 0.55 }, drop: { gain: 0.5 }, level: { gain: 0.6 }, click: { gain: 0.4 }, pickup: { gain: 0.5 }, phurt: { gain: 0.55, layer: true }, quest: { gain: 0.7 } };
AudioSys.decodeBuiltins = async function () {
  if (this._decoding || !this.ctx) return; this._decoding = true;
  for (const [k, list] of Object.entries(ASSET_DATA.sfx)) {
    const bufs = []; for (const s of list) { try { bufs.push(await this.ctx.decodeAudioData(b64buf(s))); } catch (e) { } }
    if (bufs.length) this.builtin[k] = { bufs, gain: REC_SFX[k] ? REC_SFX[k].gain : 0.5, layer: !!(REC_SFX[k] && REC_SFX[k].layer) };
  }
};
AudioSys.init = wrap(AudioSys.init, function (orig) { orig.call(this); if (this.ctx) this.decodeBuiltins(); });

// ---- battle music: an orchestral loop for boss arenas and boss fights, procedural score everywhere else ----
AudioSys.musOn = lsGet('hollowmarch_bmus') !== '0';
AudioSys.trackT = 0;
AudioSys.wantTrack = function () {
  if (!this.musOn || !this.mood || this.mood === 'title') return false; if (this.mood === 'boss') return true;
  const p = G.player, z = G.zone; if (!p || !z || !z.monsters) return false;
  return z.monsters.some(m => !m.dead && (m.boss || m.tag === 'guardian' || m.riftBoss) && m.state === 'chase' && Math.abs(m.x - p.x) < 22 && Math.abs(m.z - p.z) < 22);
};
AudioSys.startTrack = async function () {
  if (this.trackSrc || this._trackLoading) return; const c = this.ctx;
  if (!this.trackBuf) { this._trackLoading = true; try { this.trackBuf = await c.decodeAudioData(b64buf(ASSET_DATA.music.battle)); } catch (e) { this.trackBuf = null; this.musOn = false; } this._trackLoading = false; if (!this.trackBuf || !this.wantTrack()) return; }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.trackBuf; s.loop = true; g.gain.value = 0.0001; g.gain.setTargetAtTime(1.5, c.currentTime, 1.2); s.connect(g); g.connect(this.mus); s.start();
  this.trackSrc = s; this.trackG = g;
  this.drones.forEach(d => { try { d.g.gain.setTargetAtTime(0.03, c.currentTime, 1.5); } catch (e) { } });
};
AudioSys.stopTrack = function (fast) {
  if (!this.trackSrc) return; const c = this.ctx, t = c.currentTime, s = this.trackSrc; this.trackG.gain.setTargetAtTime(0.0001, t, fast ? 0.15 : 1.2); try { s.stop(t + (fast ? 0.8 : 5)); } catch (e) { } this.trackSrc = null; this.trackG = null;
};
AudioSys.tickMusic = wrap(AudioSys.tickMusic, function (orig, dt) {
  if (!this.ctx || !this.enabled) return orig.call(this, dt);
  if (this.wantTrack()) { this.trackT = 7; this.startTrack(); } else if (this.trackSrc && (this.trackT -= dt) <= 0) this.stopTrack();
  if (this.trackSrc) { if (this.mood && this.mood !== 'title') this.tickAmb(dt); return; } // the score carries the fight: no procedural drums on top
  orig.call(this, dt);
});
AudioSys.setMood = wrap(AudioSys.setMood, function (orig, m) { if (this.mood !== m && this.trackSrc && m !== 'boss') this.stopTrack(m === 'title'); orig.call(this, m); });

// ---- animated GLB monsters ----
const GLBM = {
  on: lsGet('hollowmarch_glb') !== '0', tpl: {}, ready: false, SU: null,
  // model key -> template, target height, tint, eye glow, clip names
  MAP: {
    stalker: { src: 'wolf', h: 1.05, tint: '#7c8472', clips: { idle: 'Idle', run: 'Gallop', walk: 'Walk', attack: 'Attack', death: 'Death', hit: 'Idle_HitReact_Left' }, runRef: 5 },
    thrall: { src: 'skeleton', h: 1.75, tint: '#cfe8d4', eyes: 0x66ff99, clips: { idle: 'Skeleton_Idle', run: 'Skeleton_Running', attack: 'Skeleton_Attack', death: 'Skeleton_Death', spawn: 'Skeleton_Spawn' }, runRef: 4 },
  },
  async load() {
    try {
      const [{ GLTFLoader }, { MeshoptDecoder }, SU] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js'), import('three/addons/utils/SkeletonUtils.js')]);
      this.SU = SU; const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      for (const [k, s] of Object.entries(ASSET_DATA.glb)) {
        try {
          const g = await new Promise((res, rej) => L.parse(b64buf(s), '', res, rej));
          const clips = {}; for (const a of g.animations) { const n = a.name.split('|').pop(); if (!clips[n] || a.name.includes('|')) clips[n] = a; }
          // measure the posed height (bind poses of these rigs are not upright, so sample the idle frame)
          const idle = Object.values(clips).find(a => /idle/i.test(a.name)) || g.animations[0]; const mx = new THREE.AnimationMixer(g.scene); if (idle) { mx.clipAction(idle).play(); mx.update(0.3); }
          g.scene.updateMatrixWorld(true); const box = new THREE.Box3(); g.scene.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } else if (o.isMesh) box.expandByObject(o, true); });
          mx.stopAllAction(); mx.uncacheRoot(g.scene);
          g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; const m = o.material; if (m && m.isMeshStandardMaterial) { m.roughness = Math.max(m.roughness, 0.75); m.metalness = Math.min(m.metalness, 0.1); } } });
          this.tpl[k] = { scene: g.scene, clips, minY: box.min.y, h: box.max.y - box.min.y };
        } catch (e) { console.warn('glb', k, e); }
      }
    } catch (e) { console.warn('GLB loader unavailable, keeping procedural monsters', e); }
    this.ready = true;
  },
  build(key) {
    const C = this.MAP[key], T = C && this.tpl[C.src]; if (!T || !this.SU) return null;
    const inner = this.SU.clone(T.scene), k = C.h / T.h; inner.scale.setScalar(k); inner.position.y = -T.minY * k;
    if (C.tint) { const tint = new THREE.Color(C.tint); const cache = new Map(); inner.traverse(o => { if (!o.isMesh) return; const m0 = o.material; if (!cache.has(m0)) { const m = m0.clone(); m.color.multiply(tint); cache.set(m0, m); } o.material = cache.get(m0); }); }
    const root = new THREE.Group(), body = new THREE.Group(); body.add(inner); root.add(body);
    const mixer = new THREE.AnimationMixer(inner), act = {};
    for (const [slot, name] of Object.entries(C.clips)) { const clip = T.clips[name]; if (!clip) continue; const a = mixer.clipAction(clip); if (slot === 'death' || slot === 'spawn' || slot === 'hit') { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } act[slot] = a; }
    if (C.eyes) { let head = null; inner.traverse(o => { if (o.isBone && o.name === 'Head') head = o; }); if (head) { inner.updateMatrixWorld(true); const ws = head.getWorldScale(new THREE.Vector3()).x || 1; const gs = glowSprite(C.eyes, 0.3 / ws, head, 0); gs.material.opacity = 0.55; gs.position.set(0, 0.08 / ws, 0.1 / ws); } }
    const rig = { kind: 'glb', key, root, body, mixer, act, cur: null, C, extra: [] };
    if (act.idle) { act.idle.play(); rig.cur = 'idle'; } mixer.update(Math.random() * 2);
    return rig;
  },
  go(rig, slot, fade = 0.18) {
    if (rig.cur === slot || !rig.act[slot]) return; const next = rig.act[slot], prev = rig.cur && rig.act[rig.cur];
    next.reset(); next.setEffectiveWeight(1); next.play(); if (prev) next.crossFadeFrom(prev, fade, false); rig.cur = slot;
  },
  anim(rig, st, dt) {
    const A = rig.act, C = rig.C;
    if (st.dead) { if (A.death && rig.cur !== 'death') { this.go(rig, 'death', 0.1); A.death.timeScale = Math.max(1, A.death.getClip().duration / 0.8); } else if (!A.death) rig.body.rotation.z = lerp(rig.body.rotation.z, Math.PI / 2, Math.min(1, dt * 8)); rig.mixer.update(dt); return; }
    if (rig.cur === 'death') rig.body.rotation.z = 0;
    let want = 'idle';
    if (st.state === 'attack' || st.state === 'cast') want = A.attack ? 'attack' : 'idle';
    else if (st.state === 'walk' || st.state === 'run') want = (st.speed || 3) < C.runRef * 0.55 && A.walk ? 'walk' : A.run ? 'run' : 'idle';
    else if (rig.cur === 'spawn' && A.spawn.isRunning()) want = 'spawn';
    else if (st.hurt > 0.5 && A.hit && rig.cur !== 'attack') want = 'hit';
    else if (rig.cur === 'hit' && A.hit.isRunning()) want = 'hit';
    this.go(rig, want, want === 'attack' ? 0.08 : 0.18);
    if (want === 'attack') { const a = A.attack, d = a.getClip().duration; a.timeScale = 0; a.time = clamp(st.atk ?? st.cast ?? 0, 0, 0.999) * d; }
    else if (want === 'run' || want === 'walk') A[want].timeScale = clamp((st.speed || 3) / (want === 'run' ? C.runRef : C.runRef * 0.5), 0.5, 1.8);
    rig.mixer.update(dt);
  },
};
GLBM.load();
buildModel = wrap(buildModel, function (orig, key) { if (GLBM.on && GLBM.ready && GLBM.MAP[key]) { try { const r = GLBM.build(key); if (r) return r; } catch (e) { console.warn('glb build', e); } } return orig(key); });
animRig = wrap(animRig, function (orig, rig, st, dt) { if (rig.kind === 'glb') return GLBM.anim(rig, st, dt); return orig(rig, st, dt); });
// raised thralls climb out of the ground
spawnThrall = wrap(spawnThrall, function (orig, ...a) { const t = orig(...a); const rig = t && t.rig; if (rig && rig.kind === 'glb' && rig.act.spawn) { GLBM.go(rig, 'spawn', 0.01); rig.act.spawn.timeScale = 1.8; } return t; });
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!GLBM.ready && performance.now() - t0 < 6000) await new Promise(r => setTimeout(r, 50)); const r = await orig(data); window.__GLB = { GLBM, spawnThrall: (...a) => spawnThrall(...a), buildModel: k => buildModel(k) }; return r; });

// ---- menu: toggles for the new assets ----
function assetMenuHTML() { return `<label class="vol"><input type="checkbox" id="recChk"${AudioSys.recOn ? ' checked' : ''} style="flex:0">Recorded sound effects</label><label class="vol"><input type="checkbox" id="bmusChk"${AudioSys.musOn ? ' checked' : ''} style="flex:0">Orchestral boss music</label><label class="vol"><input type="checkbox" id="giChk"${(()=>{try{return localStorage.getItem('hollowmarch_gicons')!=='0'}catch(e){return true}})() ? ' checked' : ''} style="flex:0">Painted icons (skills and items)</label><label class="vol"><input type="checkbox" id="glbChk"${GLBM.on ? ' checked' : ''} style="flex:0">Animated 3D models (heroes, skeletons, wolves)</label>`; }
function bindAssetMenu() {
  const r = $('#recChk'), m = $('#bmusChk'), g = $('#glbChk');
  if (r) r.onchange = () => { AudioSys.recOn = r.checked; lsSet('hollowmarch_rec', r.checked ? '1' : '0'); };
  if (m) m.onchange = () => { AudioSys.musOn = m.checked; lsSet('hollowmarch_bmus', m.checked ? '1' : '0'); if (!m.checked && AudioSys.ctx) AudioSys.stopTrack(); };
  const gi = $('#giChk'); if (gi) gi.onchange = () => { lsSet('hollowmarch_gicons', gi.checked ? '1' : '0'); if (typeof UI !== 'undefined') { UI._ks = ''; try { TOUCH.padKey = ''; } catch (e) {} try { UI.renderSkills && UI.renderSkills(); } catch (e) {} } toast(gi.checked ? 'Painted icons on' : 'Classic icons on'); };
  if (g) g.onchange = () => { GLBM.on = g.checked; lsSet('hollowmarch_glb', g.checked ? '1' : '0'); toast(g.checked ? 'New monsters use the animated models' : 'New monsters use the classic models'); };
}
const CREDITS_HTML = () => L2(`<br><br><b>Credits</b>. Everything you see (heroes, town folk, monsters, places, objects, spells, frames, icons) was drawn, modelled and animated for this game in <b>Blender</b>; the sound effects were worked out for it too. Borrowed, with thanks: the run of the heroes is a <b>Mixamo</b> cycle (Adobe) and part of the monsters' movements come from <b>Meshy</b>; music from the <b>Flare</b> soundtrack (flarerpg.org, CC BY-SA 3.0) and "Battle Theme A" by <b>cynicmusic</b> (OpenGameArt, CC0). The older recorded sounds in the menu are from <b>Flare</b> (CC BY-SA 3.0), <b>Kenney</b> (kenney.nl, CC0) and <b>uisfx</b> (CC0).`, `<br><br><b>Mulțumiri</b>. Tot ce vezi (eroi, orășeni, monștri, locuri, obiecte, vrăji, rame, iconițe) a fost desenat, modelat și animat pentru jocul acesta în <b>Blender</b>; și efectele sonore au fost construite pentru el. Împrumutate, cu mulțumiri: alergarea eroilor este un ciclu <b>Mixamo</b> (Adobe), iar o parte din mișcările monștrilor vin de la <b>Meshy</b>; muzica este din coloana sonoră <b>Flare</b> (flarerpg.org, CC BY-SA 3.0) și "Battle Theme A" de <b>cynicmusic</b> (OpenGameArt, CC0). Sunetele vechi, înregistrate, din meniu sunt de la <b>Flare</b> (CC BY-SA 3.0), <b>Kenney</b> (kenney.nl, CC0) și <b>uisfx</b> (CC0).`);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred) { h.dataset.cred = 1; h.insertAdjacentHTML('beforeend', CREDITS_HTML()); } });
