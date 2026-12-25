// ===================== v131: dark fantasy models for every common monster =====================
// Models from three open games in the old isometric ARPG manner: Flare (Clint Bellanger and others), OpenDungeons and
// Summoning Wars. Licences and authors per file: assets_embed/beasts/LICENSE.txt. They replace the cartoon models
// (KayKit, Quaternius) for all monsters that do not have a Meshy model of their own. A rig here has kind 'bst'.
const BEAST = {
  ready: false, tpl: {},
  BR: { skeleton: 1.15, weak: 1, archer: 1.05, knight: 1.5, mage: 1.35, glass: 1, louse: 1, lava: 1.2, antlion: 1, lich: 1.3 }, // brightness of each texture under the game's light
  // monster model key -> { src: file, h: standing height, tint, eyes: colour, eyeY: how far above the head bone (metres),
  //   glow: emissive colour of the bright parts of the texture, veins: glowing cracks, float: hover height, ghost: opacity,
  //   run: ground speed at which the run cycle looks right }
  MAP: {
    // act I
    ashling: { src: 'imp', h: 1.25, eyes: 0xffc040, run: 3.2 },
    hexer: { src: 'imp', h: 1.5, tint: '#9a78e0', eyes: 0xd080ff, orb: 0x8040c0, run: 3.2 },
    mirelurch: { src: 'zombie', h: 1.85, tint: '#86a878', eyes: 0xb8ff60, run: 1.6 },
    spinehog: { src: 'rat', h: 0.8, tint: '#d8c0a8', run: 4 },
    gravebound: { src: 'skeleton', h: 1.8, eyes: 0xff4a20, run: 3.4 },
    wraith: { src: 'lich', cast: true, h: 2.0, tint: '#7fa8d8', eyes: 0x9fe0ff, float: 0.35, ghost: 0.72, glow: 0x1c3c66, run: 3 },
    bloat: { src: 'bloat', h: 1.8, tint: '#b0b070', run: 1.5 },
    stalker: { src: 'hound', h: 1.15, tint: '#9a9a8c', eyes: 0xffd060, run: 5 },
    cinderhound: { src: 'hound', h: 1.1, tint: '#7a4034', eyes: 0xff7a20, veins: 0xff4a10, veinK: 0.35, run: 5 },
    cryptwarden: { src: 'knight', h: 2.15, eyes: 0xffb030, run: 3.6 },
    // act II
    saltwight: { src: 'weak', h: 1.8, tint: '#b8c4cc', eyes: 0x9ad8ff, run: 3.4 },
    saltarcher: { src: 'archer', cast: true, h: 1.8, tint: '#d8d4c8', eyes: 0x9ad8ff, run: 3.4 },
    glassling: { src: 'glass', h: 1.3, float: 0.3, glow: 0x163a55, run: 3.5 },
    scuttler: { src: 'antlion', h: 0.8, tint: '#a09888', run: 3.4 },
    brinelurker: { src: 'kreatur', h: 1.5, tint: '#c8e0e0', eyes: 0x60ffd8, run: 3.4 },
    // act III
    stonehusk: { src: 'troll', h: 2.35, tint: '#c8c8bc', run: 3 },
    lichenseer: { src: 'skull', h: 1.35, tint: '#a8b890', float: 0.55, eyes: 0xaaff44, run: 3 },
    basilisk: { src: 'lizard', h: 1.7, eyes: 0xd0ff60, run: 3.6 },
    briarstag: { src: 'minotaur', h: 2.25, tint: '#98a878', eyes: 0xaaff44, run: 5 },
    hollowmonk: { src: 'mage', h: 1.85, tint: '#a8b8a0', eyes: 0x9affd0, run: 3.4 },
    rootcaller: { src: 'forest', h: 1.95, tint: '#a8a888', eyes: 0xaaff44, run: 2.4 },
    // act IV
    ashwalker: { src: 'zombie', h: 1.9, tint: '#5a4a44', eyes: 0xff7a20, veins: 0xff5010, veinK: 0.5, run: 1.6 },
    pyrehound: { src: 'hound', h: 1.25, tint: '#4a3028', eyes: 0xffa030, veins: 0xff5a10, veinK: 1.0, run: 5 },
    magmaborn: { src: 'lava', h: 1.9, eyes: 0xffb030, glow: 0x804020, run: 2.6 },
    cinderwitch: { src: 'cultist', h: 2.0, eyes: 0xffa030, orb: 0xff6a20, run: 2.4 },
    cindergolem: { src: 'troll', h: 2.8, tint: '#6a544c', eyes: 0xff7a20, veins: 0xff5a14, veinK: 1.1, run: 3 },
    slagcrawler: { src: 'louse', h: 0.7, glow: 0x603018, run: 3.4 },
    ashwraith: { src: 'lich', cast: true, h: 2.0, tint: '#6a5a54', eyes: 0xff8a30, float: 0.35, ghost: 0.8, veins: 0xff4a10, veinK: 0.5, run: 3 },
    // everywhere
    orcraider: { src: 'orc', h: 1.95, tint: '#d8d0b8', eyes: 0xffb030, run: 3.4 },
    werewolf: { src: 'werewolf', h: 2.15, tint: '#c0bab4', eyes: 0xffd040, run: 4.6 },
    hoardling: { src: 'goblin', h: 1.35, tint: '#ffd890', eyes: 0xffe060, glow: 0x302008, run: 3.4 },
    // the Bonebinder's raised dead
    thrall: { src: 'weak', h: 1.75, tint: '#a8d0b0', eyes: 0x66ff99, run: 3.6 },
  },
  // models that already exist (Meshy) and suit another monster in a new colour
  REUSE: { bogcrone: { src: 'mm_salthag', h: 1.75, tint: '#8a9a68', eyes: 0xc8ff40 } },
  has(key) { const C = this.MAP[key]; return !!(C && this.tpl[C.src] && GLBM.SU); },
  // glowing cracks: a tiling ridge pattern used as an emissive map
  veinTex() {
    if (this._vt) return this._vt; const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), r = RNG(77), P = [];
    for (let i = 0; i < 26; i++) P.push([r() * S, r() * S]);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let a = 1e9, b = 1e9; for (const [px, py] of P) { let dx = Math.abs(px - i), dy = Math.abs(py - j); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const v = Math.pow(clamp(1 - (b - a) / 2.2, 0, 1), 2.2) * 255, k = (j * S + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return this._vt = t;
  },
  async load() {
    try {
      const t0 = performance.now(); while (!GLBM.SU && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 50));
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      for (const [k, s] of Object.entries(BEAST_DATA)) {
        try {
          const g = await new Promise((res, rej) => L.parse(b64buf(s), '', res, rej)), sc = g.scene, clips = {}; for (const a of g.animations) clips[a.name] = a;
          const mx = new THREE.AnimationMixer(sc); if (clips.Idle) { mx.clipAction(clips.Idle).play(); mx.update(0.3); }
          sc.updateMatrixWorld(true); const box = new THREE.Box3(); sc.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
          mx.stopAllAction(); mx.uncacheRoot(sc);
          sc.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const m = o.material; m.roughness = 0.88; m.metalness = 0.04; if (m.map) m.map.anisotropy = 2; });
          this.tpl[k] = { scene: sc, clips, minY: box.min.y, h: box.max.y - box.min.y, cx: (box.min.x + box.max.x) / 2, cz: (box.min.z + box.max.z) / 2 };
          await new Promise(r => setTimeout(r, 0)); // keep the page responsive while parsing
        } catch (e) { console.warn('beast model', k, e); }
      }
    } catch (e) { console.warn('beast models unavailable, keeping the older figures', e); }
    this.ready = true;
  },
  material(C, m0) {
    const cache = C._m = C._m || new Map(); if (cache.has(m0)) return cache.get(m0); const m = m0.clone();
    if (C.tint) m.color.multiply(new THREE.Color(C.tint)); m.color.multiplyScalar(C.br || this.BR[C.src] || 1.7);
    if (C.glow) { m.emissive = new THREE.Color(C.glow); m.emissiveMap = m.map; m.emissiveIntensity = 1; }
    if (C.veins) { m.emissive = new THREE.Color(C.veins); m.emissiveMap = this.veinTex(); m.emissiveIntensity = C.veinK || 1; }
    if (C.ghost) { m.transparent = true; m.opacity = C.ghost; m.depthWrite = true; }
    cache.set(m0, m); return m;
  },
  build(key) {
    const C = this.MAP[key], T = this.tpl[C.src], inner = GLBM.SU.clone(T.scene), k = C.h / T.h; inner.scale.setScalar(k); inner.position.set(C.src === 'skull' ? -T.cx * k : 0, -T.minY * k, C.src === 'skull' ? -T.cz * k : 0);
    inner.traverse(o => { if (o.isMesh) o.material = this.material(C, o.material); });
    const root = new THREE.Group(), body = new THREE.Group(); body.add(inner); root.add(body);
    const mixer = new THREE.AnimationMixer(inner), act = {};
    for (const [n, clip] of Object.entries(T.clips)) { const a = act[n] = mixer.clipAction(clip); if (n === 'Death' || n === 'Hit') { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } }
    const rig = { kind: 'bst', key, root, body, inner, mixer, act, cur: null, C, extra: [], ph: Math.random() * 6.28, swing: 0, last: 0 };
    act.Idle.play(); rig.cur = 'Idle'; mixer.update(Math.random() * 2); root.updateMatrixWorld(true);
    let head = null; inner.traverse(o => { if (!head && o.isBone && /^(head|crown)$/i.test(o.name)) head = o; });
    if (head && C.eyes) { const s = head.getWorldScale(new THREE.Vector3()).x || 1, p = head.getWorldPosition(new THREE.Vector3()); p.y += C.h * (head.name === 'crown' ? -0.02 : 0.045); p.z += C.h * 0.06; const g = glowSprite(C.eyes, 0.15 * C.h / s, head, 0); g.material.opacity = 0.5; g.position.copy(head.worldToLocal(p)); }
    if (C.orb) { const g = glowSprite(C.orb, 0.5, body, 0); g.position.set(-0.32 * C.h, C.h * 0.55, 0.22 * C.h); g.material.opacity = 0.7; rig.orb = g; }
    return rig;
  },
  go(rig, n, fade = 0.16) { if (rig.cur === n || !rig.act[n]) return; const a = rig.act[n], p = rig.act[rig.cur]; a.reset(); a.timeScale = 1; a.setEffectiveWeight(1); a.play(); if (p) a.crossFadeFrom(p, fade, false); rig.cur = n; },
  anim(rig, st, dt) {
    const A = rig.act, C = rig.C, b = rig.body; rig.ph += dt;
    if (st.dead) {
      if (A.Death) { if (rig.cur !== 'Death') { this.go(rig, 'Death', 0.08); A.Death.timeScale = Math.max(1, A.Death.getClip().duration / 0.8); } }
      else { b.rotation.z = lerp(b.rotation.z, 1.4, Math.min(1, dt * 6)); }
      if (C.float) b.position.y = lerp(b.position.y, C.src === 'skull' ? 0.1 : -0.15, Math.min(1, dt * 7)); if (rig.orb) rig.orb.visible = false;
      if (C.ghost) b.scale.y = lerp(b.scale.y, 0.06, Math.min(1, dt * 5)); // a spirit collapses into a rag
      rig.mixer.update(dt); return;
    }
    if (rig.cur === 'Death') { this.go(rig, 'Idle', 0.05); } b.rotation.z = 0; if (b.scale.y !== 1) b.scale.y = 1; if (rig.orb) { rig.orb.visible = true; rig.orb.scale.setScalar(0.42 + 0.08 * Math.sin(rig.ph * 5)); }
    b.position.y = C.float ? C.float + Math.sin(rig.ph * 2.1) * 0.09 : 0;
    const atk = st.state === 'attack' || st.state === 'cast'; let want = 'Idle';
    if (atk) {
      const t = clamp((st.state === 'cast' ? st.cast : st.atk) || 0, 0, 0.999);
      if (!rig.atk || t < rig.last - 0.2) { rig.swing++; rig.atk = (C.cast || st.state === 'cast' || st.style === 'cast' || st.style === 'bow') && A.Cast ? 'Cast' : A.Slam && rig.swing % 3 === 0 ? 'Slam' : A.Attack ? 'Attack' : 'Idle'; }
      rig.last = t; want = rig.atk; this.go(rig, want, 0.07); const a = A[want]; if (want !== 'Idle') { a.timeScale = 0; a.time = t * a.getClip().duration; }
    } else {
      rig.atk = null; const mv = st.state === 'walk' || st.state === 'run', v = st.speed || 3;
      if (mv) want = A.Run && (!A.Walk || v > C.run * 0.8) ? 'Run' : A.Walk ? 'Walk' : 'Idle';
      else if ((st.hurt > 0.5 && A.Hit) || (rig.cur === 'Hit' && A.Hit.isRunning())) want = 'Hit';
      this.go(rig, want);
      if (mv && want !== 'Idle') A[want].timeScale = clamp(v / (want === 'Run' ? C.run : C.run * (A.Run ? 0.5 : 1)), 0.55, 1.9);
      if (C.float) b.rotation.x = lerp(b.rotation.x, mv ? 0.22 : 0, Math.min(1, dt * 5));
    }
    rig.mixer.update(dt);
  },
};
buildModel = wrap(buildModel, function (orig, key) {
  if (GLBM.on) {
    try { if (BEAST.has(key)) return BEAST.build(key); const R = BEAST.REUSE[key]; if (R && KK.tpl[R.src]) { KK.MAP[key] = KK.MAP[key] && KK.MAP[key].mm ? KK.MAP[key] : Object.assign({ keep: [], mm: true, mob: true, headS: 1 }, R); return KK.build(key, null); } } catch (e) { console.warn('beast build', key, e); }
  }
  return orig(key);
});
animRig = wrap(animRig, function (orig, rig, st, dt) { if (rig && rig.kind === 'bst') return BEAST.anim(rig, st, dt); return orig(rig, st, dt); });
setRigWeapon = wrap(setRigWeapon, function (orig, rig, ...a) { if (rig && rig.kind === 'bst') return; return orig(rig, ...a); }); // their weapons are part of the model
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!BEAST.ready && performance.now() - t0 < 9000) await new Promise(r => setTimeout(r, 50)); return orig(data); });
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.credbst) { h.dataset.credbst = 1; h.insertAdjacentHTML('beforeend', L2(' Monster models: ', ' Modele de monștri: ') + '<b>Clint Bellanger</b>, VWolfdog (Flare, CC BY 3.0); Skorpio, Danimal, Andrew Buck, Dm3d, CDmir, piacenti, hwoarangmy, Gabriel Verdon, Katarzyna Zalecka, Dread Knight, xGhostx7 (OpenDungeons, CC BY-SA 3.0 / CC0); Andreas and Steffen Schönefeldt, Christian Wittmann, Francesco Miglietta, Adam Preisler, Simeon Dear (<b>Summoning Wars</b>, CC BY-SA 3.0). ' + L2('Recoloured, simplified and partly rebuilt for Hollowmarch.', 'Recolorate, simplificate și parțial refăcute pentru Hollowmarch.')); } });
window.__BEAST = BEAST;
BEAST.load();
