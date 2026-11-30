// ===================== v31: visual polish =====================
// 1. Bloom and a soft vignette (three.js post-processing; on for High graphics, toggle in the menu)
// 2. Ambient particles per zone: fireflies in the fens, embers in town, dust in crypts, salt glitter, spores
// 3. Low drifting mist in marshes and drowned places
// 4. Dust puffs under running feet outdoors
const POST = {
  composer: null, bloom: null, ok: false, pref: lsGet('hollowmarch_bloom'), w: 0, h: 0, pr: 0,
  enabled() { if (this.pref === '1') return true; if (this.pref === '0') return false; return GFX.P === GFX_PRESETS.high; },
  async init() {
    try {
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { ShaderPass }] = await Promise.all([
        import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'), import('three/addons/postprocessing/UnrealBloomPass.js'),
        import('three/addons/postprocessing/OutputPass.js'), import('three/addons/postprocessing/ShaderPass.js')]);
      const c = new EffectComposer(renderer); c.addPass(new RenderPass(scene, camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(VW(), VH()), 0.6, 0.55, 0.78); c.addPass(this.bloom); c.addPass(new OutputPass());
      const vig = new ShaderPass({ uniforms: { tDiffuse: { value: null }, amt: { value: 0.42 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D tDiffuse; uniform float amt; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; float v = smoothstep(0.85, 0.25, length(d * vec2(1.0, 0.9))); c.rgb *= mix(1.0 - amt, 1.0, v); gl_FragColor = c; }' });
      c.addPass(vig); this.composer = c; this.ok = true; this.sync();
      const raw = renderer.render.bind(renderer); let inside = false;
      renderer.render = (s, cam) => { if (!inside && s === scene && cam === camera && this.ok && this.enabled() && !inTitle) { inside = true; try { this.sync(); this.composer.render(); } catch (e) { console.warn('post', e); this.ok = false; } finally { inside = false; } return; } raw(s, cam); };
    } catch (e) { console.warn('post-processing unavailable', e); }
  },
  sync() { const pr = renderer.getPixelRatio(), w = VW(), h = VH(); if (pr !== this.pr || w !== this.w || h !== this.h) { this.pr = pr; this.w = w; this.h = h; this.composer.setPixelRatio(pr); this.composer.setSize(w, h); } },
};
// ---- ambient particles ----
const AMB_STYLE = {
  fireflies: { n: 70, col: 0xc8ff70, size: 0.32, rise: 0.05, wander: 0.9, blink: 1, y: [0.4, 2.4] },
  embers: { n: 55, col: 0xffa040, size: 0.2, rise: 0.7, wander: 0.4, blink: 0.4, y: [0, 5] },
  dust: { n: 80, col: 0xffe8c8, size: 0.12, rise: 0.04, wander: 0.25, blink: 0.2, y: [0.2, 3.5], op: 0.45 },
  salt: { n: 70, col: 0xffffff, size: 0.14, rise: -0.1, wander: 0.6, blink: 1, y: [0.2, 3] },
  spores: { n: 70, col: 0xb8ffb0, size: 0.18, rise: -0.15, wander: 0.35, blink: 0.3, y: [0.3, 4] },
  wisps: { n: 50, col: 0x9ad8ff, size: 0.22, rise: 0.1, wander: 0.6, blink: 0.8, y: [0.3, 2.6] },
};
const AMB_ZONE = id => id === 'wild' ? 'fireflies' : id === 'town' || id === 'saltreach' || id === 'stillhold' || id === 'sanctum' || id === 'emberfall' || id === 'steppe' || (id || '').startsWith('forge') || id === 'pyre' ? 'embers' : id === 'barrens' ? 'salt' : id === 'weald' || (id || '').startsWith('cloister') || id === 'apex' ? 'spores' : id === 'chapel' || (id || '').startsWith('glass') || id === 'throne' ? 'wisps' : 'dust';
const AMB = {
  pts: null, style: null, R: 16,
  build(styleKey) {
    const S = AMB_STYLE[styleKey]; this.drop(); this.style = S; const n = Math.round(S.n * (GFX.part || 1)); if (!n) return;
    const pos = new Float32Array(n * 3), ph = new Float32Array(n), p = G.player || { x: 0, z: 0 };
    for (let i = 0; i < n; i++) { pos[i * 3] = p.x + rnd(-this.R, this.R); pos[i * 3 + 1] = rnd(S.y[0], S.y[1]); pos[i * 3 + 2] = p.z + rnd(-this.R, this.R); ph[i] = Math.random() * 100; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: TEX.dot }, col: { value: new THREE.Color(S.col) }, t: { value: 0 }, size: { value: S.size }, scale: { value: 400 }, blink: { value: S.blink }, op: { value: S.op ?? 0.9 } },
      vertexShader: 'attribute float ph; uniform float t, size, scale, blink; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float b = 0.5 + 0.5 * sin(t * (1.3 + fract(ph) * 2.0) + ph); vA = mix(1.0, b * b, blink); gl_PointSize = size * scale / -mv.z * (0.7 + 0.3 * b); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 col; uniform float op; varying float vA; void main(){ vec4 c = texture2D(map, gl_PointCoord); gl_FragColor = vec4(col * c.rgb, c.a * vA * op); }' });
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; this.pts.renderOrder = 5; scene.add(this.pts);
  },
  drop() { if (this.pts) { scene.remove(this.pts); this.pts.geometry.dispose(); this.pts.material.dispose(); this.pts = null; } },
  update(dt) {
    if (!this.pts || !G.player) return; const S = this.style, p = G.player, a = this.pts.geometry.attributes.position, ph = this.pts.geometry.attributes.ph.array, A = a.array, R = this.R, t = G.time;
    this.pts.material.uniforms.t.value = t; this.pts.material.uniforms.scale.value = 400 * (VH() * renderer.getPixelRatio()) / 800;
    for (let i = 0; i < a.count; i++) { const k = i * 3, w = ph[i];
      A[k] += Math.sin(t * 0.7 + w) * S.wander * dt; A[k + 2] += Math.cos(t * 0.6 + w * 1.3) * S.wander * dt; A[k + 1] += S.rise * dt + Math.sin(t + w) * 0.08 * dt;
      if (A[k + 1] > S.y[1]) A[k + 1] = S.y[0]; if (A[k + 1] < S.y[0]) A[k + 1] = S.y[1];
      if (A[k] - p.x > R) A[k] -= 2 * R; else if (p.x - A[k] > R) A[k] += 2 * R; if (A[k + 2] - p.z > R) A[k + 2] -= 2 * R; else if (p.z - A[k + 2] > R) A[k + 2] += 2 * R; }
    a.needsUpdate = true;
  },
};
// ---- low mist ----
const MIST = {
  list: [], zones: new Set(['wild', 'chapel', 'weald', 'glass1', 'glass2']),
  build(id) { this.drop(); if (!this.zones.has(id) || !KFX.tex.smoke_07) return; const p = G.player || { x: 0, z: 0 }, n = Math.round(14 * (GFX.part || 1)), col = id === 'wild' ? 0x9ab0a0 : id === 'weald' ? 0xb0b8a8 : 0x8ab0c8;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo('kfxQuad', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: KFX.tex[i % 2 ? 'smoke_07' : 'smoke_02'], color: col, transparent: true, opacity: 0.1, depthWrite: false }));
      const s = rnd(7, 12); m.scale.set(s, 1, s); m.position.set(p.x + rnd(-18, 18), rnd(0.25, 0.7), p.z + rnd(-18, 18)); m.rotation.y = Math.random() * TAU; m.userData.v = [rnd(-0.25, 0.25), rnd(-0.25, 0.25), rnd(-0.08, 0.08), Math.random() * 10]; m.renderOrder = 3; scene.add(m); this.list.push(m); } },
  drop() { for (const m of this.list) { scene.remove(m); m.material.dispose(); } this.list = []; },
  update(dt) { const p = G.player; if (!p) return; for (const m of this.list) { const v = m.userData.v; m.position.x += v[0] * dt; m.position.z += v[1] * dt; m.rotation.y += v[2] * dt; m.material.opacity = 0.09 + 0.04 * Math.sin(G.time * 0.3 + v[3]);
    if (m.position.x - p.x > 20) m.position.x -= 40; else if (p.x - m.position.x > 20) m.position.x += 40; if (m.position.z - p.z > 20) m.position.z -= 40; else if (p.z - m.position.z > 20) m.position.z += 40; } },
};
const AMB_ON = () => lsGet('hollowmarch_amb') !== '0';
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); try { if (AMB_ON()) { AMB.build(AMB_ZONE(G.zone && G.zone.id)); MIST.build(G.zone && G.zone.id); } else { AMB.drop(); MIST.drop(); } } catch (e) { console.warn('ambient', e); } return r; });
let dustT = 0;
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt);
  try { AMB.update(dt); MIST.update(dt);
    const p = G.player; dustT += dt; if (p && !p.dead && KFX.on && dustT > 0.24 && (p.anim.state === 'run' || p.anim.state === 'walk') && OUTDOOR.has(G.zone.id)) { dustT = 0; KFX.add({ tex: 'smoke_02', x: p.x + rnd(-0.2, 0.2), y: 0.15, z: p.z + rnd(-0.2, 0.2), col: G.zone.id === 'barrens' ? 0xd8d0c0 : 0x6a5a48, normal: true, s0: 0.4, s1: 1.1, life: 0.6, op: 0.35, vy: 0.3, fadeIn: 0.1 }); }
  } catch (e) { }
  return r; });
boot = wrap(boot, async function (orig, data) { const r = await orig(data); POST.init(); return r; });
// menu toggles
{ const prev = assetMenuHTML; assetMenuHTML = function () { return prev() + `<label class="vol"><input type="checkbox" id="bloomChk"${POST.enabled() ? ' checked' : ''} style="flex:0">Glow and vignette (bloom)</label><label class="vol"><input type="checkbox" id="ambChk"${AMB_ON() ? ' checked' : ''} style="flex:0">Ambient particles and mist</label>`; };
  document.addEventListener('change', e => { const id = e.target && e.target.id;
    if (id === 'bloomChk') { POST.pref = e.target.checked ? '1' : '0'; lsSet('hollowmarch_bloom', POST.pref); }
    if (id === 'ambChk') { lsSet('hollowmarch_amb', e.target.checked ? '1' : '0'); if (e.target.checked && G.zone) { AMB.build(AMB_ZONE(G.zone.id)); MIST.build(G.zone.id); } else { AMB.drop(); MIST.drop(); } } }); }
window.__POST = POST; window.__AMB = AMB;
