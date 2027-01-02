// ===================== v145: light, warnings, faces: what was still a plain shape =====================
// Adrian (2027-01-02): "toate". The light in portals, the rift and the road gates; the strips that warn of a boss's blow; the
// shield; the oath altars; lava cracks; the burning trail; the crucible; light under loot; snow, leaves, ash; the lighthouse;
// the cells of the bag, sliders and lists; and a painted face for everyone who talks. Sources: assets_embed/gothic/blender/
// veil.py, portraits.py, veil_pack.py. Where a picture is missing the older drawing stays.
const VEIL = {
  flat: w => geo('veilFlat' + w, () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)),
  raw(k) { const id = 'v|' + k; let t = LV.tex_[id]; if (t || !LV.img[k]) return t || null; t = new THREE.Texture(LV.img[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return LV.tex_[id] = t; }, // sampled by angle: small copies would leave a seam
  // ---- portals: threads of light that turn and sink into the deep, with a torn edge ----
  mat(col, arch) {
    return new THREE.ShaderMaterial({ uniforms: { t: { value: Math.random() * 50 }, col: { value: new THREE.Color(col) }, map: { value: this.raw('l_vortex') } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true,
      vertexShader: 'varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform float t; uniform vec3 col; uniform sampler2D map; varying vec2 vUv; varying vec3 vP;
        float S(vec2 p){ return texture2D(map, p).r; }
        void main(){ ` + (arch ? `float y = vP.y, w = y < 2.0 ? 1.16 : 1.16*pow(max(0.0, 1.0 - pow((y-2.0)/2.0, 1.7)), 0.8); float e = 1.0 - abs(vP.x)/max(w, 0.01);
          float wob = S(vec2(vP.x*0.12, y*0.10 - t*0.02)) - 0.35; float a = S(vec2(vP.x*0.20 + wob*0.12, y*0.16 + t*0.045)), b = S(vec2(0.3 - vP.x*0.31, y*0.23 + t*0.08 + wob*0.1)), s = a*0.75 + b*0.55 + a*b*0.8;
          float rim = smoothstep(0.30, 0.0, e)*smoothstep(0.0, 0.05, e), al = smoothstep(0.0, 0.12, e); float low = exp(-y*1.1);
          vec3 c = col*(0.16 + s*0.95 + rim*1.1 + low*0.45) + vec3(1.0,0.95,0.88)*(pow(s, 3.0)*0.22 + rim*0.12); gl_FragColor = vec4(c*al*0.85, al*0.42); }`
        : `vec2 p = vUv*2.0 - 1.0; float r = length(p); if (r > 1.0) discard; float an = atan(p.y, p.x)/6.2831853, d = -log(r + 0.12)*0.20;
          float edge = S(vec2(an + t*0.01, 0.2 + t*0.02))*0.6 + S(vec2(an*2.0 - t*0.02, 0.7 - t*0.02))*0.4, R = 0.80 + 0.19*edge;
          float a = S(vec2(an + d*1.1 + t*0.030, d*0.8 + t*0.028)), b = S(vec2(an + d*1.9 - t*0.02 + 0.37, d*1.3 + t*0.05)), s = a*0.7 + b*0.5 + a*b*1.1;
          float al = smoothstep(R, R - 0.10, r), rim = smoothstep(R - 0.34, R - 0.05, r)*al, eye = exp(-r*r*9.0);
          vec3 c = col*(0.10 + s*(0.55 + 0.9*r) + rim*(0.7 + 1.3*b)) + mix(col, vec3(1.0), 0.75)*(pow(s, 2.6)*0.28 + eye*(0.5 + 0.5*b) + rim*rim*a*0.55); gl_FragColor = vec4(c*al, al*0.86); }`) });
  },
};
buildPortal = wrap(buildPortal, function (orig, color = 0x2a6aff) {
  if (!LV.ok('l_vortex')) return orig(color); const g = new THREE.Group(), m = VEIL.mat(color), rift = color === 0x9a40ff;
  const d = new THREE.Mesh(geo('veilPortal', () => new THREE.PlaneGeometry(1.86, 2.96)), m); d.position.y = 1.46; d.rotation.y = Math.PI / 4; d.renderOrder = 6; g.add(d); // after the see-through layers of the ground
  const gl = glowSprite(new THREE.Color(color), 3.6, g, 1.4); gl.material.opacity = 0.34; gl.renderOrder = 5;
  if (!rift && LV.ok('l_shards')) { const s = new THREE.Mesh(geo('veilShards', () => new THREE.PlaneGeometry(2.12, 3.07)), new THREE.MeshBasicMaterial({ map: LV.tex('l_shards'), transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xcfd8ee })); s.position.y = 1.46; s.rotation.y = Math.PI / 4; s.renderOrder = 7; s.onBeforeRender = () => { const t = LV.now(); s.position.y = 1.46 + Math.sin(t * 1.3) * 0.03; s.rotation.z = Math.sin(t * 0.6) * 0.03; }; g.add(s); }
  g.userData.mat = m; return g;
});
buildWaygate = wrap(buildWaygate, function (orig, color) {
  const g = orig(color), sw = g.children.find(c => c.isMesh && c.geometry && (c.geometry === GEO.wgPointed)); if (!sw || !LV.ok('l_vortex')) return g;
  const m = VEIL.mat(color, true), was = sw.onBeforeRender; sw.material = m; sw.renderOrder = 6; sw.onBeforeRender = (...a) => { was && was(...a); sw.scale.set(1, 1, 1); m.uniforms.t.value = LV.now(); }; return g;
});

// ---- the strip that warns where a boss will strike ----
BMX.line = wrap(BMX.line, function (orig, x1, z1, x2, z2, w, dur, col, onDone) {
  if (!LV.ok('l_line') || !LV.ok('l_char')) return orig.call(this, x1, z1, x2, z2, w, dur, col, onDone);
  const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz) || 0.01, g = geo('bmxLine', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0)), n = Math.max(1, Math.round(L / w));
  const mk = (k, y, o) => { const t = LV.own(k, { raw: true, wrap: true }); t.repeat.set(n, 1); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x1, y, z1); m.rotation.y = -Math.atan2(dz, dx); m.scale.set(L, 1, w); m.renderOrder = o; scene.add(m); return m; };
  const base = mk('l_line', 0.08, 7), fill = mk('l_char', 0.07, 6); fill.scale.x = 0.01; this.lines.push({ base, fill, L, t: 0, dur, onDone, lv: n });
});
BMX.update = wrap(BMX.update, function (orig, dt) { const r = orig.call(this, dt); for (const E of this.lines) if (E.lv) { const k = Math.min(1, E.t / E.dur); E.fill.material.map.repeat.x = Math.max(0.01, E.lv * k); E.fill.material.opacity = 0.30 + k * 0.34; E.base.material.opacity = Math.min(1, E.t * 7) * (0.62 + 0.3 * k + 0.08 * Math.sin(E.t * 18)); } return r; });
BMX.drop = wrap(BMX.drop, function (orig, E) { if (E.lv) { E.base.material.map.dispose(); E.fill.material.map.dispose(); } return orig.call(this, E); });

// ---- the ward: a woven net of pointed arches with a belt of runes ----
AURA.mat = wrap(AURA.mat, function (orig) {
  const m = orig.call(this), t = LV.own('l_shield', { raw: true, wrap: true }); if (!t) return m; t.anisotropy = 4; m.uniforms.map = { value: t };
  m.vertexShader = 'varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec2 vU; void main(){ vU = uv; vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
  m.fragmentShader = `uniform vec3 uCol; uniform vec3 uCol2; uniform float uT; uniform float uOp; uniform float uHex; uniform float uFlash; uniform sampler2D map; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec2 vU;
    void main(){ float nv = dot(normalize(vN), normalize(vV)), fr = pow(1.0 - abs(nv), 2.0); float front = gl_FrontFacing ? 1.0 : 0.38;
      float net = texture2D(map, vec2(vU.x, vU.y)).r, run = 0.55 + 0.45*sin(vU.x*25.13 - uT*2.2 + vU.y*5.0), pole = smoothstep(0.0, 0.10, vU.y)*smoothstep(1.0, 0.90, vU.y);
      float a = fr*0.62 + net*pole*front*(0.34 + uHex*0.5)*(0.55 + 0.65*run)*(0.75 + 0.6*fr) + uFlash*(0.30 + net*0.6);
      vec3 c = mix(uCol, uCol2, clamp(fr*0.7 + net*0.55 + uFlash, 0.0, 1.0)); gl_FragColor = vec4(c, a*uOp); }`;
  return m;
});

// ---- oath altars and the two sigils ----
VEIL.oath = function (ring, size) { const t = LV.tex('l_oath', { raw: true }); if (!t || !ring) return; ring.geometry = geo('veilOath', () => new THREE.PlaneGeometry(1, 1)); ring.scale.setScalar(size); ring.material.map = t; ring.material.blending = THREE.AdditiveBlending; ring.material.opacity = 0.95; ring.material.needsUpdate = true; ring.renderOrder = 6; };
extraObject = wrap(extraObject, function (orig, o, s) { const g = orig(o, s); if (s.k === 'ev_altar' && g && g.userData.ring) { const r = g.userData.ring; VEIL.oath(r, 4.1); r.onBeforeRender = () => { r.rotation.z = LV.now() * 0.18; }; } return g; });
ptySigDraw = wrap(ptySigDraw, function (orig, ...a) { const r = orig(...a), S = PTY.sigMesh; if (S && LV.ok('l_oath')) for (const s of S.grp.children) { const u = s.userData; VEIL.oath(u.ring, 3.7); u.disc.geometry = geo('veilOath', () => new THREE.PlaneGeometry(1, 1)); u.disc.scale.setScalar(3.2); u.disc.material.map = LV.tex('l_tele_disc', { raw: true }); u.disc.material.blending = THREE.AdditiveBlending; u.disc.material.needsUpdate = true; u.disc.renderOrder = 5; } return r; });

// ---- Act IV: cracks over the fire, the trail of coals; the crucible ----
A4G.build = wrap(A4G.build, function (orig, z) {
  const fresh = !z._a4On, r = orig.call(this, z), old = z._crackMesh; if (!fresh || !old || !LV.ok('l_crack')) return r;
  z.group.remove(old); old.material.dispose(); old.dispose && old.dispose(); const mats = [], up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), v = new THREE.Vector3(), one = new THREE.Vector3();
  for (const half of [0, 1]) { const L = z._cracks.filter((c, i) => i % 2 === half); if (!L.length) continue; const t = LV.own('l_crack'); t.repeat.set(1, 0.5); t.offset.set(0, half ? 0 : 0.5);
    const im = new THREE.InstancedMesh(geo('veilCrack', () => new THREE.PlaneGeometry(4.2, 1.47).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), L.length);
    L.forEach((c, i) => { m4.compose(v.set(c.x, 0.05, c.z), q.setFromAxisAngle(up, -c.rot), one.setScalar(0.85 + (c.rot * 7 % 1) * 0.35)); im.setMatrixAt(i, m4); }); im.computeBoundingSphere(); im.renderOrder = 3; im.name = 'a4cracks'; z.group.add(im); mats.push(im.material); }
  z._crackMesh = { material: { set opacity(o) { for (const m of mats) m.color.setRGB(0.72 + o * 0.5, 0.52 + o * 0.36, 0.42 + o * 0.28); }, get opacity() { return 1; } }, n: mats.length }; return r;
});
A4G.drawTrail = wrap(A4G.drawTrail, function (orig) {
  const z = G.zone; if (!LV.ok('l_coals') || !z || !z.group) return orig.call(this); let im = this.trailMesh;
  if (!im) { if (!this.trail.length) return; im = this.trailMesh = new THREE.InstancedMesh(geo('veilCoals', () => new THREE.PlaneGeometry(1.75, 1.75).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: LV.tex('l_coals'), transparent: true, depthWrite: false }), 48); im.frustumCulled = false; im.renderOrder = 4; }
  if (im.parent !== z.group) z.group.add(im); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(); let k = 0;
  for (const t of this.trail) { if (t.zone !== z || k >= 48) continue; const f = Math.min(1, t.t / 1.2); m4.compose(v.set(t.x, 0.055, t.z), q.setFromAxisAngle(up, t.x * 7 + t.z * 11), s.set(f, 1, f)); im.setMatrixAt(k++, m4); if (Math.random() < 0.05) FX.add.emit(t.x + rnd(-.4, .4), 0.1, t.z + rnd(-.4, .4), 0, rnd(0.8, 1.6), 0, 0xff8a30, rnd(0.1, 0.2), 0.7); }
  im.count = k; im.instanceMatrix.needsUpdate = true; im.material.color.setScalar(0.95 + 0.15 * Math.sin((G.time || 0) * 5));
});
makeObject = wrap(makeObject, function (orig, z, s) { const o = orig(z, s);
  if (s.k === 'crucible' && o && o.mesh && LV.ok('l_lava')) { const l = o.mesh.children.find(c => c.geometry === GEO.crucliq); if (l) { const t = LV.own('l_lava', { wrap: true }); t.repeat.set(0.42, 0.42); l.material = new THREE.MeshBasicMaterial({ map: t, color: 0xffd8c0 }); l.onBeforeRender = () => { const c = LV.now(); t.offset.set(Math.sin(c * 0.11) * 0.3, c * 0.022 % 1); }; } }
  return o; });

// ---- light under and over loot ----
LOOTFX.make = wrap(LOOTFX.make, function (orig) {
  if (this.tex) return; orig.call(this); const p = LV.tex('l_pool', { raw: true }); if (p) this.glowTex = p; const b = LV.img.l_beam, c = this.tex && this.tex.image; if (!b || !c) return;
  const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const y = k.getContext('2d', { willReadFrequently: true }), x = c.getContext('2d'); y.drawImage(b, 0, 0, k.width, k.height); const V = y.getImageData(0, 0, k.width, k.height).data, I = x.getImageData(0, 0, k.width, k.height); let mx = 1; for (let i = 0; i < V.length; i += 4) mx = Math.max(mx, V[i]);
  for (let i = 0; i < V.length; i += 4) I.data[i + 3] *= 0.45 + 0.75 * Math.pow(V[i] / mx, 0.7); x.putImageData(I, 0, 0); this.tex.needsUpdate = true;
});

// ---- what drifts in the air: flakes, drops, leaves, ash, embers, salt, spores, wisps ----
VEIL.CELL = { snow: 0, spray: 1, leaves: 2, ash: 3, dust: 3, embers: 4, salt: 5, spores: 6, wisps: 7, fireflies: 7 }; VEIL.LIT = { leaves: 1, ash: 1, snow: 1, dust: 1 }; VEIL.SIZE = { snow: 1.5, leaves: 1.6, ash: 1.05, dust: 0.4, salt: 0.7, spray: 0.6, embers: 0.75, spores: 0.8, wisps: 1, fireflies: 0.9 }; for (const [k, n, op] of [['snow', 340, 0.95], ['leaves', 130, 0.9], ['ash', 190, 0.8], ['embers', 90], ['salt', 110], ['spray', 90], ['spores', 110]]) if (AMB_STYLE[k]) { AMB_STYLE[k].n = n; if (op) AMB_STYLE[k].op = op; } AMB.R = 13;
AMB.build = wrap(AMB.build, function (orig, key) { orig.call(this, key); key = Object.keys(AMB_STYLE).find(k => AMB_STYLE[k] === this.style) || key; /* towns swap it for their own */ const c = VEIL.CELL[key], t = LV.tex('l_motes'); if (!this.pts || c === undefined || !t) return;
  const m = this.pts.material, hot = c === 4 || c === 7; m.uniforms.cells = { value: t }; m.uniforms.size.value = VEIL.SIZE[key] || 0.5; if (VEIL.LIT[key]) m.blending = THREE.NormalBlending;
  m.vertexShader = m.vertexShader.replace('varying float vA;', 'varying float vA; varying vec2 vR;').replace('gl_Position =', 'float an = ph + t * (0.25 + fract(ph * 1.7)) * (fract(ph * 3.1) > 0.5 ? 1.0 : -1.0); vR = vec2(cos(an), sin(an)); gl_Position =');
  m.fragmentShader = `uniform sampler2D map; uniform sampler2D cells; uniform vec3 col; uniform float op; varying float vA; varying vec2 vR; void main(){ vec2 p = (gl_PointCoord - 0.5) * ${hot ? '1.9' : '1.25'}; p = vec2(p.x*vR.x - p.y*vR.y, p.x*vR.y + p.y*vR.x); vec4 c = vec4(0.0);
    if (max(abs(p.x), abs(p.y)) < 0.48) c = texture2D(cells, vec2((p.x + 0.5 + ${c}.0) / 8.0, 0.5 - p.y)); float halo = ${hot ? 'texture2D(map, gl_PointCoord).a * 0.55' : 'texture2D(map, gl_PointCoord).a * 0.22'}; gl_FragColor = vec4(mix(col, ${c === 2 || c === 4 ? 'c.rgb * 1.25' : 'c.rgb * col'}, c.a), max(c.a, halo) * vA * op); }`; m.needsUpdate = true; });

// ---- the lighthouse: dust drifts through the beam and it thins out over the sea ----
buildZone = wrap(buildZone, function (orig, z) { orig(z); if (!GEO.twBeam || !z.group || !LV.ok('l_beam')) return;
  z.group.traverse(o => { if (!o.isMesh || o.geometry !== GEO.twBeam) return; const t = LV.own('l_beam', { raw: true, wrap: true }); t.repeat.set(2, 1.2); const spin = o.onBeforeRender;
    o.geometry = geo('veilHouse', () => LV.shaft(4.0, 0.3, 30).rotateZ(-Math.PI / 2)); o.renderOrder = 6; const m = o.material = o.material.clone(); m.map = t; m.vertexColors = true; m.opacity = 0.55; m.customProgramCacheKey = () => 'veilhouse';
    m.onBeforeCompile = sh => { sh.vertexShader = 'varying float vLv;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vLv = abs(dot(normalize(normalMatrix * normal), normalize(mvPosition.xyz)));'); sh.fragmentShader = 'varying float vLv;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vLv * vLv * vLv;'); };
    o.onBeforeRender = (...a) => { spin && spin.apply(o, a); const c = LV.now(); t.offset.set(c * 0.02 % 1, -c * 0.05 % 1); }; }); });

// ---- windows: the cells of the bag, sliders, lists ----
{ const U = k => typeof GOTHIC_DATA !== 'undefined' && GOTHIC_DATA[k] ? `url("${GOTHIC_DATA[k]}")` : null, st = document.createElement('style'); let c = '';
  if (U('l_cell')) c += `.grid{background:${U('l_cell')} 0 0/${CELL}px ${CELL}px!important;box-shadow:0 0 0 1px #000,0 0 0 3px #1a1512,0 0 0 4px #5b4a30,inset 0 0 22px rgba(0,0,0,.75)!important}`;
  if (U('l_thumb') && U('l_track')) { const tr = `height:20px;background:${U('l_track')} center/100% 100% no-repeat;border:0;border-radius:0`, th = `width:30px;height:30px;border:0;border-radius:0;background:${U('l_thumb')} center/contain no-repeat;box-shadow:none;cursor:pointer`;
    c += `input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;height:34px;min-width:110px;padding:0;border:0;outline-offset:2px}input[type=range]::-webkit-slider-runnable-track{${tr}}input[type=range]::-moz-range-track{${tr}}input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;${th};margin-top:-5px}input[type=range]::-moz-range-thumb{${th}}`; }
  if (U('l_arrow')) c += `.vol select,.panel select,#menu select,.party-modal select{-webkit-appearance:none!important;appearance:none!important;background:${U('l_arrow')} right 7px center/17px 17px no-repeat,linear-gradient(#1a1411,#080606)!important;border:1px solid #000!important;box-shadow:0 0 0 1px #5b4a30,inset 0 1px 0 rgba(255,226,170,.10)!important;padding:6px 32px 6px 10px!important;min-height:32px;text-overflow:ellipsis}`;
  c += `.dlg.faced{min-height:136px}.dlg .face{float:left;width:112px;height:136px;margin:0 14px 8px 0;box-sizing:border-box;border:7px solid #000;border-image:var(--g-slot) 24/9px/3px stretch;background:#070505 50% 22%/148% auto no-repeat;box-shadow:inset 0 0 18px rgba(0,0,0,.6),0 3px 12px rgba(0,0,0,.7)}.dlg.faced .who{overflow:hidden;padding-top:4px}.dlg.faced .opts{clear:both}@media (max-height:430px){.dlg .face{width:96px;height:118px}.dlg.faced{min-height:118px}}`;
  st.textContent = c; document.head.appendChild(st); }

// ---- a face for everyone who talks ----
VEIL.face = function (n) { const d = $('#pDialog .dlg'); if (!d || !n || d.querySelector('.face')) return; const t = FOLK.TOWN[G.zone && G.zone.id] || n.act || 1, im = GOTHIC_DATA[`pt_${n.role}_${t}`] || GOTHIC_DATA[`pt_${n.role}_1`]; if (!im) return;
  const f = document.createElement('div'); f.className = 'face'; f.style.backgroundImage = `url("${im}")`; if (n.role === 'guard' && /Ilsa|Wren|Maud|Isk/.test(n.name)) f.style.transform = 'scaleX(-1)'; d.insertBefore(f, d.firstChild); d.classList.add('faced'); };
UI.dialog = wrap(UI.dialog, function (orig, n) { const r = orig.call(this, n); try { VEIL.face(n); } catch (e) { console.warn('face', e); } return r; });
COMP.dialog = wrap(COMP.dialog, function (orig, n) { const r = orig.call(this, n); try { VEIL.face(n || { role: 'companion' }); } catch (e) { console.warn('face', e); } return r; });
window.__VEIL = VEIL; VEIL.has = k => typeof GOTHIC_DATA !== 'undefined' && !!GOTHIC_DATA[k];
