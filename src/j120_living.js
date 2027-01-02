// ===================== v144: the last things that were drawn by code, made in Blender =====================
// Adrian (2027-01-02): "Toate cele 9", and the pet should walk or run on the ground like a real animal.
// Pictures of the story, lava, sea and ice, fire, danger marks, stains, light shafts, the blood orb, the pad's three buttons,
// shrine crystals, the map, the gulls, and Cinderkit as a young ember fox. Sources: assets_embed/gothic/blender/living.py,
// story.py, relic_models.py (y_), glyphs.py and assets_embed/foes/blender/c_e.py. What a picture cannot give falls back to the older drawing.
const LV = {
  img: {}, tex_: {}, ok: k => !!LV.img[k], done: false,
  load() { const L = Object.keys(GOTHIC_DATA).filter(k => /^(l|st)_/.test(k) && typeof GOTHIC_DATA[k] === 'string' && GOTHIC_DATA[k].startsWith('data:image')); return Promise.all(L.map(k => new Promise(res => { const i = new Image(); i.onload = () => { this.img[k] = i; res(); }; i.onerror = res; i.src = GOTHIC_DATA[k]; }))).then(() => { this.done = true; }); },
  // one GPU texture per picture; copies made with own() share its pixels and keep their own place and size
  tex(k, o = {}) { const id = k + (o.raw ? '!' : ''); let t = this.tex_[id]; if (t) return t; if (!this.img[k]) return null; t = new THREE.Texture(this.img[k]); if (!o.raw) t.colorSpace = THREE.SRGBColorSpace; if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return this.tex_[id] = t; },
  own(k, o) { const s = this.tex(k, o); if (!s) return null; const t = s.clone(); t.needsUpdate = true; return t; },
  now: () => performance.now() / 1000,
};
LV.ready = typeof GOTHIC_DATA === 'undefined' ? Promise.resolve() : LV.load();
boot = wrap(boot, async function (orig, data) { await Promise.race([LV.ready, new Promise(r => setTimeout(r, 9000))]); LV.marks(); return orig(data); });

// ---- 1. the pictures of the story ----
STORY.paint = wrap(STORY.paint, function (orig, cv, art) {
  const im = LV.img['st_' + art]; if (!im) return orig.call(this, cv, art === 'maelis' ? 'crown' : art);
  cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, 0, 0); cv.dataset.art = art;
});

// on a phone held sideways the picture fills the screen and the words stand on it, as in a film
{ const st = document.createElement('style'); st.textContent = `@media (max-height:520px) and (orientation:landscape){#story:not(.cred){padding:0;background:#050302}#story:not(.cred) .sbox{width:100%;height:100%;max-height:none;justify-content:flex-end;gap:5px;padding:0 max(18px,env(safe-area-inset-left)) 10px;box-sizing:border-box;position:relative}#story:not(.cred) canvas{position:absolute;inset:0;width:100%;height:100%;max-height:none;object-position:50% 35%;border:0;border-radius:0;box-shadow:none}#story:not(.cred) .sbox::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(5,3,2,.55),rgba(5,3,2,0) 22%,rgba(5,3,2,0) 42%,rgba(5,3,2,.82) 68%,rgba(5,3,2,.96));pointer-events:none}#story:not(.cred) .sbox>*{position:relative;z-index:2}#story:not(.cred) .sbox>canvas{position:absolute;z-index:0}#story:not(.cred) .sh{position:absolute;top:10px;text-shadow:0 2px 8px #000}#story:not(.cred) .st{min-height:0;text-shadow:0 1px 4px #000;line-height:1.35;font-size:15px}}`; document.head.appendChild(st); }

// ---- 2. lava, sea, ice ----
A4G.lavaTex = wrap(A4G.lavaTex, function (orig) { return this.tex && this.tex._lv ? this.tex : LV.ok('l_lava') ? (this.tex = Object.assign(LV.own('l_lava', { wrap: true }), { _lv: 1 })) : orig.call(this); });
TWN.lavaTex = wrap(TWN.lavaTex, orig => LV.tex('l_lava', { wrap: true }) || orig());
TWN.iceTex = wrap(TWN.iceTex, orig => LV.tex('l_ice', { wrap: true }) || orig());
TWN.ripple = wrap(TWN.ripple, orig => LV.tex('l_sean', { raw: true, wrap: true }) || orig());
TWN.surface = wrap(TWN.surface, function (orig, z) {
  const n0 = z.group.children.length, r = orig(z), add = z.group.children.slice(n0), P = 64, S = z.W * T, size = S + 2 * P, x0 = -P;
  for (const m of add) { const t = m.material; if (!t || !t.map && !t.normalMap) continue;
    if (t.map && t.map.image === LV.img.l_ice) { t.map.repeat.set(size / 11, size / 11); t.color.set(0xffffff); t.roughness = 0.42; t.emissiveIntensity = 0.3; }
    if (t.map && t.map.image === LV.img.l_lava) { t.map.repeat.set(S / 5, S / 5); t.color.setScalar(0.82); }
    if (t.normalMap && LV.ok('l_sea')) { // the sea: rendered water, a second layer of foam that slides the other way, and surf along the shore
      const a = LV.own('l_sea', { wrap: true }), f = LV.own('l_foam', { raw: true, wrap: true }), g = LV.own('l_foam', { raw: true, wrap: true }); a.repeat.set(size / 12, size / 12); t.normalMap.repeat.copy(a.repeat); t.normalScale.set(0.5, 0.5); t.map = a; t.color.set(0x88a6b0); t.roughness = 0.34; t.metalness = 0.05; t.opacity = 0.97; t.needsUpdate = true;
      const was = m.onBeforeRender; m.onBeforeRender = function (...q) { was.apply(this, q); const c = G.time || 0; a.offset.set(c * 0.010, c * 0.017); t.normalMap.offset.copy(a.offset); m.position.y = Math.sin(c * 0.7) * 0.025; };
      f.repeat.set(size / 13, size / 13); g.repeat.set(size / 5.5, size / 5.5); const sea = (x, y) => z._twSea(x / T - 0.5, y / T - 0.5);
      const far = TWN.sheet(x0, size, 0.10, new THREE.MeshBasicMaterial({ map: f, color: 0x6f8f92, alphaMap: t.alphaMap, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false })); far.renderOrder = 3; far.receiveShadow = false;
      const shore = TWN.mask(x0, size, 1, (x, y) => { if (!sea(x, y)) return false; for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; if (!sea(x + Math.cos(w) * 2.2, y + Math.sin(w) * 2.2)) return true; } return false; }, 1);
      const surf = TWN.sheet(x0, size, 0.12, new THREE.MeshBasicMaterial({ map: g, color: 0xcfe2e4, alphaMap: shore, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })); surf.renderOrder = 4; surf.receiveShadow = false;
      far.onBeforeRender = () => { const c = G.time || 0; f.offset.set(-c * 0.008, c * 0.011); }; surf.onBeforeRender = () => { const c = G.time || 0; g.offset.set(Math.sin(c * 0.5) * 0.10, c * 0.012); surf.material.opacity = 0.24 + 0.14 * Math.sin(c * 0.9); };
      z.group.add(far, surf); z._surf = surf; } }
  // the gulls: a body with two jointed wings; they beat, then glide
  if (GEO.twGullW && RL.ok && RL.get('y_gull')) z.group.traverse(b => { const [L, R] = b.children || []; if (!L || !R || L.geometry !== GEO.twGullW) return; (z._gulls || (z._gulls = [])).push(b); });
  for (const b of z._gulls || []) { const [L, R] = b.children, mt = RL.mat('loot'), k = 0.95; b.add(new THREE.Mesh(RL.get('y_gull'), mt)); b.scale.setScalar(k); L.scale.x = 1; R.scale.x = -1;
    const tip = [L, R].map(w => { w.geometry = RL.get('y_gulla'); w.material = mt; w.position.set(w === L ? 0.06 : -0.06, 0.03, 0.02); const o = new THREE.Mesh(RL.get('y_gullb'), mt); o.position.set(0.43, 0.004, 0); w.add(o); return o; }); for (const c of b.children) c.frustumCulled = false;
    const drive = L.onBeforeRender, ph = Math.random() * 9; L.onBeforeRender = (...q) => { drive(...q); b.position.y *= 0.55; const t = (G.time || 0) + ph, beat = clamp(Math.sin(t * 0.55) * 2.2 + 0.6, 0, 1), a = t * 8.5, up = Math.sin(a) * 0.55 * beat + 0.12, fold = (Math.sin(a - 0.9) * 0.45 - 0.1) * beat - 0.13; L.rotation.z = up; R.rotation.z = -up; tip[0].rotation.z = tip[1].rotation.z = fold; b.rotation.z = -0.28; b.updateMatrixWorld(true); }; }
  return r;
});

// ---- 3. fire: one sheet of 16 pictures, every flame stands at its own moment of it ----
LV.frame = (t, n) => t.offset.set((n % 4) / 4, 1 - (Math.floor(n / 4) + 1) / 4);
flameTexture = wrap(flameTexture, orig => { const t = LV.tex('l_flame'); if (!t) return orig(); t.repeat.set(0.25, 0.25); LV.frame(t, 0); return t; });
flameSprite = wrap(flameSprite, function (orig, parent, x, y, z, s = 1) {
  const sp = orig(parent, x, y, z, s), t = LV.tex('l_flame'); if (!t) return sp;
  TEX.flame = sp.material.map = t; sp.material.color.setScalar(0.74); t.repeat.set(0.25, 0.25); sp.userData.flame = s * 1.3; sp.scale.set(0.45 * s * 1.3, 0.9 * s * 1.3, 1); sp.center.set(0.5, 0.4); sp.renderOrder = 5; { const gl = parent.children[parent.children.length - 1]; if (gl && gl !== sp && gl.isSprite) gl.renderOrder = 4; } /* after the see-through layers of the ground, or those paint over the fire */ const ph = Math.random() * 16, v = 15 + Math.random() * 5 - Math.min(s, 3) * 1.6;
  sp.onBeforeRender = () => LV.frame(t, Math.floor(LV.now() * v + ph) % 16); return sp;
});

// ---- 4. marks of battle ----
LV.stain = (() => { const C = {}; return kind => { if (C[kind]) return C[kind]; if (!LV.ok('l_stain')) return null; const at = { blood: [0, 1, 2, 3], ichor: [4, 5, 6], scorch: [7, 8] }[kind]; if (!at) return null; return C[kind] = at.map(i => { const t = LV.own('l_stain'); t.repeat.set(0.25, 1 / 3); t.offset.set((i % 4) / 4, 1 - (Math.floor(i / 4) + 1) / 3); return t; }); }; })();
FX.decal = wrap(FX.decal, function (orig, x, z, kind) {
  const S = LV.stain(kind); if (S) TEX['decal_' + kind] = S[0]; const r = orig.call(this, x, z, kind), m = this.decals[this.decals.length - 1];
  if (S && m) { m.material.map = pick(S); m.material.opacity = kind === 'scorch' ? 0.8 : 0.92; m.material.color.setScalar(kind === 'scorch' ? 1 : 0.8); m.scale.multiplyScalar(kind === 'scorch' ? 1.5 : 1.2); } return r;
});
FX.telegraph = wrap(FX.telegraph, function (orig, ...a) { const r = orig.apply(this, a), E = this.tele[this.tele.length - 1], d = LV.tex('l_tele_disc', { raw: true }), e = LV.tex('l_tele_rim', { raw: true });
  if (E && d && e) { E.m.material.map = d; E.m.material.needsUpdate = true; E.m.rotation.y = Math.random() * TAU; E.edge.geometry = LV.rimG || (LV.rimG = new THREE.PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2)); E.edge.material.map = e; E.edge.material.needsUpdate = true; E.lv = 1; } return r; });
FX.update = wrap(FX.update, function (orig, dt) { const r = orig.call(this, dt); for (const E of this.tele) if (E.lv) { const k = E.t / E.dur; E.m.material.opacity = 0.26 + k * 0.5; E.edge.rotation.y += dt * 0.5; } return r; });
// a shaft of light: veils climb in it and it thins out at the top
LV.shaft = (r0, r1, h) => { const g = new THREE.CylinderGeometry(r0, r1, h, 18, 7, true).translate(0, h / 2, 0), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = p.getY(i) / h, k = Math.pow(1 - u, 1.25) * Math.min(1, 0.35 + u * 5); c.fill(k, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
// its edges are soft: what is seen from the side fades away
LV.soft = sh => { sh.vertexShader = 'varying float vLv;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec3 lvn = normalize(normalMatrix * normal); vLv = abs(dot(lvn.xz, normalize(mvPosition.xz + vec2(1e-4))) / max(length(lvn.xz), 1e-3));'); sh.fragmentShader = 'varying float vLv;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vLv * vLv * vLv;'); };
LV.beam = (m, geom, op) => { const t = LV.own('l_beam', { raw: true, wrap: true }); if (!t) return false; t.repeat.set(1, 0.5); m.geometry = geom; m.material.map = t; m.material.vertexColors = true; m.material.opacity = op; m.material.onBeforeCompile = LV.soft; m.material.customProgramCacheKey = () => 'lvshaft'; m.material.needsUpdate = true; const ph = Math.random() * 9; m.onBeforeRender = () => { const c = LV.now(); t.offset.set((c * 0.03 + ph) % 1, (ph - c * 0.16) % 1); }; return true; };
FX.beam = wrap(FX.beam, function (orig, ...a) { const m = orig.apply(this, a); LV.beam(m, GEO.lvShaft || (GEO.lvShaft = LV.shaft(0.24, 0.46, 6)), 0.55); return m; });
// the red orb: glass, a slow storm of blood, four gold claws
spawnGlobe = wrap(spawnGlobe, function (orig, x, z) { const r = orig(x, z), L = G.zone && G.zone.globes, o = L && L[L.length - 1], t = LV.tex('l_orb'); if (!o || !t || o.lv) return r; o.lv = 1; t.repeat.set(0.25, 0.25);
  for (const c of [...o.mesh.children]) { if (c.isMesh) o.mesh.remove(c); else if (c.isSprite) { c.material.opacity = 0.42; c.scale.setScalar(1.25); } }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })), ph = Math.random() * 16; s.scale.setScalar(0.66); s.renderOrder = 6; s.onBeforeRender = () => LV.frame(t, Math.floor(LV.now() * 11 + ph) % 16); o.mesh.add(s); return r; });

// ---- 5. the three buttons of the pad ----
{ const css = document.createElement('style'), R = k => SIG.R[k] ? `url("${SIG.R[k]}")` : null; css.textContent = [['#troll span.lvi', 'u_roll', 74], ['.tbtn.ed', 'u_edit', 72], ['.tbtn.sw', 'u_swap', 78]].filter(a => R(a[1])).map(([s, k, p]) => s.startsWith('#') ? `#troll span.lvi{display:block;width:100%;height:100%;background:${R(k)} center/${p}% no-repeat;font-size:0}` : `body .tbtn${s.slice(5)}{font-size:0!important;position:absolute}body .tbtn${s.slice(5)}::after{content:"";position:absolute;inset:0;background:${R(k)} center/${p}% no-repeat;pointer-events:none}`).join('') + (R('u_swap') ? `#skbSwap i{display:inline-block;width:1.5em;height:1.5em;margin:-.35em .3em -.35em -.2em;background:${R('u_swap')} center/contain no-repeat}` : ''); document.head.appendChild(css); }
buildRollButton = wrap(buildRollButton, function (orig, ...a) { const r = orig(...a), s = $('#troll span'); if (s && SIG.R.u_roll) { s.className = 'lvi'; s.textContent = ''; } return r; });
UI.renderSkills = wrap(UI.renderSkills, function (orig, ...a) { const r = orig.apply(this, a), b = $('#skbSwap'); if (b && SIG.R.u_swap && b.textContent.includes('⇄')) b.innerHTML = '<i></i>' + esc(b.textContent.replace('⇄', '').trim()); return r; });

// ---- 6. shrines: a grown crystal in gold bands, a woven circle, a living beam ----
ringTexture = wrap(ringTexture, orig => LV.tex('l_circle', { raw: true }) || orig());
buildProp = wrap(buildProp, function (orig, kind, opt = {}) {
  const g = orig(kind, opt); if (!g || !RL.ok) return g; const u = g.userData, hot = c => RL.mat(RL.hot(c, 'loot', 0.95));
  try {
    if (kind === 'shrine' && u.crystal && RL.get('y_cry')) { const c = opt.color || '#66aaff', o = u.crystal; o.geometry = RL.get('y_cry'); o.material = hot(c); o.castShadow = false; for (const q of u.runes || []) { q.geometry = GEO.lvRune || (GEO.lvRune = RL.get('y_gem').clone().scale(0.55, 1.5, 0.55).translate(0, 1.13, 0)); q.material = hot(c); } if (u.beam) { LV.beam(u.beam, GEO.lvShaft2 || (GEO.lvShaft2 = LV.shaft(0.42, 0.62, 4.2).translate(0, 0.36, 0)), 0.3); u.lvBeam = 1; } if (u.ring) u.ring.scale.setScalar(1.08); if (u.glow) u.glow.material.opacity = 0.55; }
    if (kind === 'wayshrine' && GEO.wpg && RL.get('y_gem')) g.traverse(o => { if (o.isMesh && o.geometry === GEO.wpg) { o.geometry = GEO.lvGem || (GEO.lvGem = RL.get('y_gem').clone().scale(1.35, 1.35, 1.35)); o.material = hot('#5a9aff'); } });
  } catch (e) { console.warn('shrine light', e); }
  return g;
});
simStep = wrap(simStep, function (orig, dt) { orig(dt); if (!G.zone || inTitle) return; for (const o of G.zone.objects) if (o.k === 'shrine' && !o.used && o.mesh && o.mesh.userData.lvBeam) o.mesh.userData.beam.material.opacity = 0.3 + Math.sin(G.time * 1.7 + o.x) * 0.08; });

// ---- 7. the map: vellum floors, stone walls, enamel tokens ----
LV.TOK = ['mon', 'champ', 'uniq', 'boss', 'ally', 'npc', 'pet', 'party', 'online', 'dead', 'you']; LV.tk = {};
LV.marks = function () { const im = this.img.l_marks; if (!im) return; const h = im.naturalHeight; this.TOK.forEach((k, i) => { const c = document.createElement('canvas'); c.width = c.height = h; c.getContext('2d').drawImage(im, i * h, 0, h, h, 0, 0, h, h); this.tk[k] = c; }); };
LV.K = 8; // pixels of the drawn map per tile
LV.mapBase = function (z) { // drawn once, and again when more has been explored
  const now = performance.now(); let B = z._lvMap; if (B && now - B.t < 350) return B; let n = 0; for (let i = 0; i < z.explored.length; i++) if (z.explored[i]) n++; if (B && B.n === n) { B.t = now; return B; }
  const K = this.K, W = z.W, H = z.H; if (!B) { const mk = () => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; return c; }; B = z._lvMap = { floor: mk(), wall: mk() }; } B.t = now; B.n = n;
  const f = B.floor.getContext('2d'), w = B.wall.getContext('2d'), pat = (c, k, s) => { const p = c.createPattern(this.img[k], 'repeat'); p.setTransform(new DOMMatrix().scale(s)); return p; }; f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, W * K, H * K); w.clearRect(0, 0, W * K, H * K);
  const E = new Path2D(), F = new Path2D(), L = new Path2D(); let lava = false;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!z.explored[i]) continue; const X = x * K, Y = y * K; if (z._lava && z._lava.has && z._lava.has(i)) { L.rect(X, Y, K, K); lava = true; } if (z.grid[i] !== 1) continue; F.rect(X, Y, K, K);
    if (!isWalk(z, x, y - 1)) { E.moveTo(X, Y); E.lineTo(X + K, Y); } if (!isWalk(z, x, y + 1)) { E.moveTo(X, Y + K); E.lineTo(X + K, Y + K); } if (!isWalk(z, x - 1, y)) { E.moveTo(X, Y); E.lineTo(X, Y + K); } if (!isWalk(z, x + 1, y)) { E.moveTo(X + K, Y); E.lineTo(X + K, Y + K); } }
  f.fillStyle = pat(f, 'l_vellum', 0.5); f.fill(F); f.globalCompositeOperation = 'source-atop'; f.lineJoin = f.lineCap = 'round'; for (const [q, a] of [[13, 0.16], [8, 0.2], [4, 0.28]]) { f.strokeStyle = `rgba(38,16,4,${a})`; f.lineWidth = q; f.stroke(E); } f.globalCompositeOperation = 'source-over'; if (lava) { f.fillStyle = pat(f, 'l_lava', 0.13); f.fill(L); }
  w.lineJoin = w.lineCap = 'round'; w.strokeStyle = 'rgba(8,5,3,.9)'; w.lineWidth = 4.6; w.stroke(E); w.strokeStyle = pat(w, 'l_wallst', 0.22); w.lineWidth = 3; w.stroke(E); w.strokeStyle = 'rgba(255,226,170,.42)'; w.lineWidth = 2.6; w.stroke(E); return B;
};
map2Draw = wrap(map2Draw, function (orig, c, o) {
  const z = G.zone, p = G.player; if (!LV.ok('l_vellum') || !LV.tk.mon || !z || !z.explored) return orig(c, o); const S = o.S, B = LV.mapBase(z), s = S / LV.K, full = !o.mini;
  c.save(); c.translate(o.cx, o.cy); c.scale(1, 0.5); c.rotate(Math.PI / 4); c.scale(s, s); c.translate(-p.x / T * LV.K, -p.z / T * LV.K); c.globalAlpha = full ? 0.5 : 0.9; c.drawImage(B.floor, 0, 0); c.globalAlpha = full ? 0.88 : 1; c.drawImage(B.wall, 0, 0); c.restore();
  const q = S / T * Math.SQRT1_2, at = (x, y) => [o.cx + (x - p.x - y + p.z) * q, o.cy + (x - p.x + y - p.z) * q * 0.5], R = o.mini ? o.cx * 1.45 : 1e9, k = o.mini ? 0.78 : 1;
  const tok = (n, x, y, d, a = 1) => { const [X, Y] = at(x, y); if (Math.abs(X - o.cx) > R || Math.abs(Y - o.cy) > R) return null; d *= k; c.globalAlpha = a; c.drawImage(LV.tk[n], X - d / 2, Y - d / 2, d, d); c.globalAlpha = 1; return [X, Y]; };
  const seen = ob => z.explored[wt(ob.z) * z.W + wt(ob.x)], sz = o.mini ? 15 : 27;
  for (const ob of z.objects) { const im = SIG.M[ob.k]; if (!im || (ob.k === 'chest' && ob.used) || !seen(ob)) continue; const [X, Y] = at(ob.x, ob.z), d = ob.k === 'chest' ? sz * 0.8 : ob.k === 'exit' ? sz * 1.15 : sz; c.globalAlpha = ob.k === 'shrine' && ob.used ? 0.45 : 1; c.drawImage(im, X - d / 2, Y - d * 0.62, d, d); } c.globalAlpha = 1;
  for (const n of z.npcs) if (seen(n)) tok('npc', n.x, n.z, 15);
  for (const m of z.monsters) { if (m.dead || m.hidden) continue; if (m.thrall || m.team === 'p') tok('ally', m.x, m.z, 10); else if (m.boss) tok('boss', m.x, m.z, 30); else if (m.unique) tok('uniq', m.x, m.z, 18); else if (m.champ) tok('champ', m.x, m.z, 16); else tok('mon', m.x, m.z, 10.5); }
  for (const a of G.summons) if (!a.dead) tok('ally', a.x, a.z, 11); if (G.pet && G.pet.x != null) tok('pet', G.pet.x, G.pet.z, 13);
  const heroes = map2Heroes(), lab = []; for (const [hx, hz, name, party, dead] of heroes) { const P = tok(dead ? 'dead' : party ? 'party' : 'online', hx, hz, 20); if (P && full) lab.push([P, name, party]); }
  { const a = p.rot || 0, dx = Math.sin(a), dz = Math.cos(a), d = 26 * k; c.save(); c.translate(o.cx, o.cy); c.rotate(Math.atan2((dx + dz) * 0.5, dx - dz) + Math.PI / 2); c.drawImage(LV.tk.you, -d / 2, -d / 2, d, d); c.restore(); }
  if (lab.length) { c.font = '600 13px Grenze, serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.85)'; for (const [[X, Y], name, party] of lab) { c.fillStyle = party ? '#9eeaff' : '#c5d6ff'; c.strokeText(name, X, Y - 13); c.fillText(name, X, Y - 13); } }
  return heroes.length;
});
// the legend stands on a sheet of the same vellum, with the same tokens
UI.drawMap = wrap(UI.drawMap, function (orig) {
  const ok = LV.ok('l_vellum') && LV.tk.mon; if (!ok || MAP2.mode !== 2) return orig.call(this);
  const c = this.amc, cv = this.am, ft = c.fillText, fr = c.fillRect, RO = MAP2.ro(), L = [['you', RO ? 'Tu' : 'You'], ['party', RO ? 'Grup' : 'Party'], ['online', RO ? 'Jucători online' : 'Online heroes'], ['mon', RO ? 'Monștri' : 'Monsters'], ['champ', RO ? 'Campioni' : 'Champions'], ['uniq', RO ? 'Unici' : 'Uniques'], ['boss', 'Boss'], ['npc', RO ? 'Localnici' : 'Townsfolk'], ['pet', 'Cinderkit']];
  let leg = false; c.fillRect = function (...a) { if (a[2] === 128) { leg = true; return; } return fr.apply(c, a); }; c.fillText = function (...a) { if (!leg) ft.apply(c, a); }; const arc = c.arc; c.arc = function (...a) { if (!leg) arc.apply(c, a); };
  try { orig.call(this); } finally { delete c.fillRect; delete c.fillText; delete c.arc; }
  const small = cv.height < 520, rh = small ? 13.6 : 17, w = small ? 104 : 132, h = L.length * rh + (small ? 8 : 14), x = small ? 9 : 12, y = small ? 80 : Math.max(96, cv.height - 164 - h); c.save(); c.shadowColor = '#000'; c.shadowBlur = 12; const pt = (k, s) => { const q = c.createPattern(LV.img[k], 'repeat'); q.setTransform(new DOMMatrix().scale(s)); return q; };
  c.globalAlpha = 0.94; c.fillStyle = pt('l_wallst', 0.35); c.fillRect(x - 4, y - 4, w + 8, h + 8); c.shadowBlur = 0; c.fillStyle = pt('l_vellum', 0.6); c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(30,14,5,.75)'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2); c.globalAlpha = 1; c.textAlign = 'left'; c.font = `600 ${small ? 12 : 14}px 'Grenze', serif`;
  L.forEach(([k, t], i) => { const Y = y + (small ? 4 : 7) + i * rh, q = small ? 13 : 16; c.drawImage(LV.tk[k], x + (small ? 4 : 7), Y, q, q); c.fillStyle = '#1c0d04'; c.fillText(t, x + (small ? 21 : 30), Y + q * 0.78); }); c.restore();
});

// ---- 8. Cinderkit, a young ember fox: it trots beside the hero, runs when the hero runs, fetches, and sits down when nothing happens ----
const KIT = {
  key: 'cinderkit', H: 0.95, skins: {},
  has() { return typeof FOE !== 'undefined' && FOE.has(this.key); },
  // a season's coat: the same fur, dyed; the glow takes the season's light
  dye(mesh, id) { const S = SEASONS.find(s => s.id === id); if (!S) return; let m = this.skins[id];
    if (!m) { m = this.skins[id] = mesh.material.clone(); const paint = (t, hex, k) => { if (!t || !t.image) return t; const im = t.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const c = cv.getContext('2d'); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, cv.width, cv.height), a = d.data, h = new THREE.Color(hex).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
        for (let i = 0; i < a.length; i += 4) { const M = Math.max(a[i], a[i + 1], a[i + 2]), s = M ? (M - Math.min(a[i], a[i + 1], a[i + 2])) / M : 0, q = clamp((s - 0.25) * 3, 0, 1), l = Math.min(255, M * k); a[i] = lerp(a[i], h.r * l, q); a[i + 1] = lerp(a[i + 1], h.g * l, q); a[i + 2] = lerp(a[i + 2], h.b * l, q); } c.putImageData(d, 0, 0); const n = t.clone(); n.source = new THREE.Source(cv); n.needsUpdate = true; return n; };
      m.map = paint(m.map, S.skin[0], 1.05); m.emissiveMap = paint(m.emissiveMap, S.skin[1], 1.1); m.emissiveIntensity *= 0.6; m.needsUpdate = true; }
    mesh.material = m; },
  make(skin) { const rig = buildModel(this.key), g = rig.root, k = this.H / FOE.tpl[this.key].D.h; rig.inner.scale.multiplyScalar(k); rig.D = { ...rig.D, run: 4.2 }; const S = SEASONS.find(s => s.id === skin); let body = null; g.traverse(o => { if (o.isMesh) { body = o; o.receiveShadow = false; } }); if (S && body) this.dye(body, skin);
    const gl = glowSprite(S ? S.skin[1] : 0xff8a30, 1.1, g, 0.5); gl.material.opacity = 0.16; rig.tail = g.getObjectByName('tail4'); rig.glow = gl; rig.skin = S ? skin : ''; rig.emb = S ? new THREE.Color(S.skin[1]).getHex() : 0xff9a40; rig.st = { state: 'idle', speed: 0, t: 0 }; rig.rest = 0; return rig; },
  skin(p) { return p && p.petSkin && cosmetics()['pet_' + p.petSkin] ? p.petSkin : ''; },
  _v: new THREE.Vector3(),
  // v: how fast it really moves; face: where it looks (the way it goes while it moves)
  pose(rig, v, dt) { const A = rig.st; A.speed = v; A.state = v > 0.25 ? (v > 2.4 ? 'run' : 'walk') : 'idle'; rig.rest = A.state === 'idle' ? rig.rest + dt : 0;
    if (rig.rest > 3.2 && FOE.act(rig, 'Sit')) { FOE.go(rig, 'Sit', 0.45); rig.mixer.update(dt); FOE.sway(rig, A, dt); } else FOE.anim(rig, A, dt);
    if (rig.tail && Math.random() < dt * 9) { rig.tail.getWorldPosition(this._v); FX.add.emit(this._v.x + rnd(-.05, .05), this._v.y + rnd(0, .08), this._v.z + rnd(-.05, .05), rnd(-.15, .15), rnd(0.3, 0.8), rnd(-.15, .15), rig.emb, 0.09, 0.55, -0.3); } },
};
window.__KIT = KIT;
spawnPet = wrap(spawnPet, function (orig, ...a) { const p = G.player; if (!KIT.has()) return orig(...a); if (G.pet) { scene.remove(G.pet.mesh); G.pet = null; } if (!p || !p.petOn) return;
  const rig = KIT.make(KIT.skin(p)), g = rig.root, [x, z] = KIT.near(p, 1.1); g.position.set(x, 0, z); scene.add(g); G.pet = { mesh: g, rig, x, z, t: 0, target: null, rot: p.rot || 0, v: 0, side: Math.random() < 0.5 ? 1 : -1, rad: 0.26, hx: p.x, hz: p.z, hv: 0 }; });
// a free place beside the hero
KIT.near = (p, d) => { for (let i = 0; i < 12; i++) { const a = (p.rot || 0) + Math.PI / 2 + i * 0.55 * (i % 2 ? 1 : -1), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (circleFree(x, z, 0.26)) return [x, z]; } return [p.x, p.z]; };
updatePet = wrap(updatePet, function (orig, dt) {
  const P = G.pet, p = G.player; if (!P || !p || !P.rig) return orig(dt); P.t += dt; const z = G.zone;
  if (P.target && !z.loot.includes(P.target)) P.target = null;
  if (!P.target) { P.scanT = (P.scanT || 0) - dt; if (P.scanT <= 0) { P.scanT = 0.3; let bd = 11; for (const L of z.loot) { if (L.t < L.flight || !petWants(L)) continue; const d = Math.hypot(L.x - p.x, L.z - p.z); if (d < bd) { bd = d; P.target = L; } } } }
  // how the hero moves, smoothed
  const hvx = (p.x - P.hx) / Math.max(dt, 1e-3), hvz = (p.z - P.hz) / Math.max(dt, 1e-3), hs = Math.min(16, Math.hypot(hvx, hvz)); P.hx = p.x; P.hz = p.z; P.hv = lerp(P.hv, hs, Math.min(1, dt * 6)); const going = P.hv > 1.2;
  let tx, tz, want = 0; const dh = Math.hypot(p.x - P.x, p.z - P.z);
  if (P.target) { tx = P.target.x; tz = P.target.z; }
  else if (going) { const a = p.rot || 0; tx = p.x + Math.cos(a) * 1.35 * P.side + Math.sin(a) * 0.35; tz = p.z - Math.sin(a) * 1.35 * P.side + Math.cos(a) * 0.35; P.spot = null; P.roam = rnd(7, 13); if (!circleFree(tx, tz, 0.3)) { P.side *= (P.flip = (P.flip || 0) + dt) > 0.5 ? (P.flip = 0, -1) : 1; tx = p.x - Math.sin(a) * 1.2; tz = p.z - Math.cos(a) * 1.2; } }
  else { P.roam = (P.roam || 0) - dt; if (!P.spot || Math.hypot(P.spot[0] - p.x, P.spot[1] - p.z) > 3.4 || P.roam < 0) { if (P.spot && P.roam >= 0 || !P.spot && dh > 0.9 && dh < 2) P.spot = [P.x, P.z]; else { const a = Math.random() * TAU, r = rnd(1.1, 2.1), s = [p.x + Math.sin(a) * r, p.z + Math.cos(a) * r]; P.spot = circleFree(s[0], s[1], 0.3) ? s : KIT.near(p, 1.2); } if (P.roam < 0) P.roam = rnd(9, 16); } tx = P.spot[0]; tz = P.spot[1]; }
  const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
  if (dh > 17 && !P.target || dh > 30) { [P.x, P.z] = KIT.near(p, 1.2); P.v = 0; P.stuck = 0; P.target = null; }
  else {
    want = P.target ? 11.5 : going ? clamp(P.hv + (d - 0.35) * 3.2, 0, P.hv * 1.35 + 3.5) : d > 0.22 ? clamp(d * 2.6, 1.1, 8) : 0; if (d < 0.14) want = Math.min(want, going ? P.hv : 0);
    P.v = lerp(P.v, want, Math.min(1, dt * (want > P.v ? 7 : 10))); if (P.v < 0.06) P.v = 0;
    if (P.v && d > 1e-3) { const s = Math.min(d, P.v * dt), x = P.x, y = P.z; if (P.ghost > 0 || !circleFree(P.x, P.z, P.rad)) { P.x += dx / d * s; P.z += dz / d * s; P.ghost -= dt; } else moveCircle(P, dx / d * s, dz / d * s);
      const real = Math.hypot(P.x - x, P.z - y); P.stuck = real < s * 0.35 && d > 0.5 ? (P.stuck || 0) + dt : 0; if (P.stuck > 0.45) { P.stuck = 0; P.ghost = 0.9; } // round a corner it may slip through, it never stays behind
      if (real > 1e-4) P.face = Math.atan2(P.x - x, P.z - y); P.real = lerp(P.real || 0, real / Math.max(dt, 1e-3), Math.min(1, dt * 12)); } else P.real = lerp(P.real || 0, 0, Math.min(1, dt * 12));
  }
  if (P.target && Math.hypot(P.target.x - P.x, P.target.z - P.z) < 0.45) { const L = P.target; P.target = null;
    if (L.gold) pickupLoot(L); else { const it = L.it; if (addToBelt(it) || p.inv.autoAdd(it)) { z.group.remove(L.mesh); z.loot = z.loot.filter(x => x !== L); AudioSys.play('pickup', 0.6); UI.dirty = true; } else L.petSkip = true; }
    FX.burst(P.x, 0.4, P.z, P.rig.emb, 12, 2, { size: 0.2, life: 0.4 }); }
  const look = P.v > 0.3 && P.face !== undefined ? P.face : P.rig.rest > 0.8 && dh > 0.5 ? Math.atan2(p.x - P.x, p.z - P.z) : P.rot; P.rot = angleLerp(P.rot, look, Math.min(1, dt * (P.v > 0.3 ? 11 : 3)));
  P.mesh.position.set(P.x, 0, P.z); P.mesh.rotation.y = P.rot; KIT.pose(P.rig, P.v > 0.06 ? P.real || 0 : 0, dt);
});
// ---- 9. the same animal for the other heroes one plays with: place, turn and coat travel in the message that was there already ----
netAllies = wrap(netAllies, function (orig) { const out = orig(), e = out.find(q => q[0] === '_pet'), P = G.pet; if (e && P && P.rig) { e[3] = Math.round(P.rot * 100) / 100; e[6] = P.rig.skin; } return out; });
netAllyMake = wrap(netAllyMake, function (orig, mn, sc) { if (mn !== '_pet' || !KIT.has()) return orig(mn, sc); const g = new THREE.Group(); scene.add(g); return { mn, mesh: g, pet: true, kit: null, anim: newAnim(), x: 0, z: 0, rot: 0 }; });
netAllyTick = wrap(netAllyTick, function (orig, g, dt) { const L = (g.al || []).filter(a => a && a.pet && a.mn === '_pet' && a.kit !== undefined), was = L.map(a => [a.x, a.z]); const r = orig(g, dt);
  L.forEach((a, i) => { const sk = typeof a.sy === 'string' ? a.sy : ''; if (!a.kit || a.kit.want !== sk) { if (a.kit) a.mesh.remove(a.kit.root); a.kit = KIT.make(sk); a.kit.want = sk; a.mesh.add(a.kit.root); }
    const dx = a.x - was[i][0], dz = a.z - was[i][1], s = Math.hypot(dx, dz), v = s > 4 ? 0 : s / Math.max(dt, 1e-3); a.sp = lerp(a.sp || 0, v, Math.min(1, dt * 8)); a.rot = angleLerp(a.rot, a.sp > 0.4 && s > 1e-4 ? Math.atan2(dx, dz) : a.trot || 0, Math.min(1, dt * 9)); a.mesh.position.set(a.x, 0, a.z); a.mesh.rotation.y = a.rot; KIT.pose(a.kit, a.sp < 0.2 ? 0 : a.sp, dt); });
  return r; });
window.__LV = LV; LV.T = { netGhostAllies, netAllyTick: (...a) => netAllyTick(...a), netAllies: (...a) => netAllies(...a), updatePet: dt => updatePet(dt), spawnPet: () => spawnPet(), spawnGlobe: (...a) => spawnGlobe(...a), map: () => MAP2, FX, free: (...a) => circleFree(...a), dropGold: (x, z, n) => spawnLoot(null, x, z, n) };
