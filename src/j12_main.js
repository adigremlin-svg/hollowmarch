
// ===================== ASSET LOADER (procedural-first, never blocks) =====================
const AssetLoader = {
  // Remote CC0 meshes/textures are optional. The artifact sandbox only allows scripts from a few CDNs and blocks
  // other fetches, so every asset below is generated in the browser. Add {name,url} entries here to try remote
  // textures first when hosting elsewhere; any failure silently keeps the procedural version.
  remoteTextures: [],
  async tryRemote() {
    for (const r of this.remoteTextures) { try { const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 2500); const res = await fetch(r.url, { signal: ctl.signal, mode: 'cors' }); clearTimeout(tm); if (!res.ok) continue; const bmp = await createImageBitmap(await res.blob()); const t = new THREE.Texture(bmp); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; TEX[r.name] = t; } catch (e) { /* keep procedural */ } }
  },
  async init(progress) {
    const steps = [['Carving flagstones', () => texPair('flag', 512, GEN.flag, 5)], ['Laying crypt bricks', () => texPair('brick', 256, GEN.brick, 5)], ['Churning the mire', () => texPair('mud', 512, GEN.mud, 4)], ['Packing camp earth', () => texPair('dirt', 256, GEN.dirt, 3)],
      ['Planing ashwood', () => texPair('wood', 256, GEN.wood, 3)], ['Weaving wool', () => texPair('cloth', 128, GEN.cloth, 1.5)], ['Forging iron', () => texPair('metal', 256, GEN.metal, 2)], ['Bleaching bone', () => texPair('bone', 128, GEN.bone, 2)],
      ['Tanning hides', () => { texPair('skin', 128, GEN.skin, 1); texPair('leather', 128, GEN.leather, 2.5); }], ['Splitting stone', () => texPair('rock', 256, GEN.rock, 4)], ['Combing fur', () => texPair('fur', 128, GEN.fur, 2)],
      ['Kindling flames', () => { TEX.flame = flameTexture(); TEX.dot = softDotTexture(); TEX.ring = ringTexture(); }], ['Seeking remote relics', () => this.tryRemote()]];
    for (let i = 0; i < steps.length; i++) { progress(i / steps.length, steps[i][0]); await new Promise(r => setTimeout(r, 0)); try { await steps[i][1](); } catch (e) { console.warn('asset step failed, using fallback', e); } }
    progress(1, 'Ready');
  }
};

// ===================== RENDERER, CAMERA, INPUT, LOOP =====================
let titleScene, titleCam, titleRigs = [], titleSel = 'warden', inTitle = true, last = performance.now(), camDist = 24, hoverRing, raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), gpt = new THREE.Vector3();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
const SAVE_KEY = 'hollowmarch_save_v1';
let hotData = null;
function initRenderer() {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(VW(), VH());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'gl'; $('#app').prepend(renderer.domElement); renderer.domElement.style.cursor = cursorURL(); document.body.style.cursor = cursorURL();
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x050505); scene.fog = new THREE.FogExp2(0x000000, 0.02);
  camera = new THREE.PerspectiveCamera(30, VW() / VH(), 0.5, 400);
  hemi = new THREE.HemisphereLight(0x8090b0, 0x302018, 0.6); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xa0b0ff, 0.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
  playerLight = new THREE.PointLight(0xffc890, 10, 15, 1.4); scene.add(playerLight);
  for (let i = 0; i < 6; i++) { const L = new THREE.PointLight(0xff8a3a, 0, 12, 1.5); scene.add(L); torchLights.push(L); }
  const rm = new THREE.MeshBasicMaterial({ map: TEX.ring, color: 0xff3030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  hoverRing = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), rm); hoverRing.visible = false; scene.add(hoverRing);
  FX.init();
  addEventListener('resize', onResize); onResize();
}
function onResize() { applyRot(); renderer.setSize(VW(), VH()); camera.aspect = VW() / VH(); camera.updateProjectionMatrix(); if (GFX.el) GFX.apply(); if (titleCam) { titleCam.aspect = VW() / VH(); titleCam.updateProjectionMatrix(); } const land = VW() > VH(); const s = TOUCH.on && land ? Math.min(1, VW() / 1250, VH() / 620) : Math.min(1, VW() / 880, VH() / 560); $('#hud').style.transform = `translateX(-50%) scale(${s})`; TOUCH.layout(s); }
// ---- title scene ----
function buildTitle() {
  titleScene = new THREE.Scene(); titleScene.background = new THREE.Color(0x050404); titleScene.fog = new THREE.FogExp2(0x070505, 0.045);
  titleCam = new THREE.PerspectiveCamera(32, VW() / VH(), 0.3, 120);
  titleScene.add(new THREE.HemisphereLight(0x5a6080, 0x201410, 0.5));
  const fire = buildProp('campfire'); titleScene.add(fire); const fl = new THREE.PointLight(0xff8a3a, 30, 22, 1.4); fl.position.set(0, 1.4, 0); fl.castShadow = true; titleScene.add(fl); titleScene.userData.fire = fl; collectFlames(fire, titleScene.userData.zfl = { flames: [] });
  const fm = new THREE.Mesh(new THREE.CircleGeometry(14, 48).rotateX(-Math.PI / 2), M('floor_flag_title', { tex: 'flag', color: '#cfc6b8' })); fm.receiveShadow = true; fm.material.map = TEX.flag.clone(); fm.material.map.repeat.set(6, 6); fm.material.map.needsUpdate = true; if (TEX.flag_n) { fm.material.normalMap = TEX.flag_n.clone(); fm.material.normalMap.repeat.set(6, 6); fm.material.normalMap.needsUpdate = true; } titleScene.add(fm);
  [[-5, -4], [5.5, -3], [-3, -7], [3, -7.5], [7, 2], [-7, 1.5]].forEach(([x, z], i) => { const p = buildProp(i % 2 ? 'brokenpillar' : 'pillar'); p.position.set(x, 0, z); p.rotation.y = i; titleScene.add(p); });
  const gr = buildProp('grave'); gr.position.set(-4, 0, 3); titleScene.add(gr); const bo = buildProp('bones'); bo.position.set(3.5, 0, 2.5); titleScene.add(bo);
  Object.keys(CLASSES).forEach((c, i, all) => { const rig = buildHumanoid(MODEL_PRESETS[c]); const a = -1.2 + i * 2.4 / Math.max(1, all.length - 1); rig.root.position.set(Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6 - 0.4); rig.root.rotation.y = a + Math.PI; const w = BASES[CLASSES[c].start[0]]; const s = CLASSES[c].start.find(b => BASES[b].slot === 'shield'); setRigWeapon(rig, w.vis, w.tint, s ? BASES[s].shieldVis : null); rig.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); titleScene.add(rig.root); titleRigs.push({ c, rig, anim: newAnim(), a }); });
  const spot = new THREE.SpotLight(0xffe0b0, 0, 14, 0.35, 0.6, 1.2); spot.position.set(0, 7, 4); titleScene.add(spot, spot.target); titleScene.userData.spot = spot;
}
function updateTitle(dt) {
  const t = performance.now() / 1000; titleCam.position.set(Math.sin(t * 0.05) * 1.5, 3.2, 7.6); titleCam.lookAt(0, 1.0, -0.5);
  const fl = titleScene.userData.fire; fl.intensity = 30 * (0.85 + Math.sin(t * 9) * 0.06 + Math.random() * 0.08);
  titleRigs.forEach(T_ => { T_.anim.t += dt; const sel = T_.c === titleSel; T_.anim.state = sel && Math.floor(t / 3) % 3 === 0 ? 'cast' : 'idle'; T_.anim.cast = (t % 3) / 3; animRig(T_.rig, T_.anim, dt); T_.rig.root.rotation.y = angleLerp(T_.rig.root.rotation.y, sel ? Math.atan2(titleCam.position.x - T_.rig.root.position.x, titleCam.position.z - T_.rig.root.position.z) : T_.a + Math.PI, dt * 3);
    if (sel) { const s = titleScene.userData.spot; s.intensity = 40; s.target.position.copy(T_.rig.root.position); s.position.set(T_.rig.root.position.x, 7, T_.rig.root.position.z + 3); } });
  if (Math.random() < 0.6) FX.add.emit(rnd(-.3, .3), 0.6, rnd(-.3, .3), rnd(-.4, .4), rnd(1, 2.5), rnd(-.4, .4), 0xff7a20, 0.12, rnd(1, 2.5), -0.3, 0.3);
  if (titleScene.userData.zfl.flameSprites) for (const s of titleScene.userData.zfl.flameSprites) { const ph = s.userData.ph + t * 9, f = 1 + Math.sin(ph) * 0.08; if (s.userData.flame) s.scale.set(0.45 * s.userData.flame * f, 0.9 * s.userData.flame * (2 - f), 1); }
}
function showTitle() {
  inTitle = true; G.paused = true; document.body.classList.remove('ingame'); $('#title').hidden = false; $('#hud').hidden = true; $('#topbar').hidden = true; UI.closeAll && UI.closeAll();
  if (FX.add.points.parent !== titleScene) titleScene.add(FX.add.points);
  const cards = $('#cards'); cards.innerHTML = Object.entries(CLASSES).map(([k, C]) => `<div class="card ${k === titleSel ? 'sel' : ''}" data-c="${k}"><h3>${C.name}</h3><p>${esc(C.blurb)}</p><div class="sk">${Object.values(SKILLS).filter(s => s.cls === k && s.type === 'active').map(s => s.name).join(' · ')}</div></div>`).join('');
  cards.querySelectorAll('.card').forEach(c => c.onclick = () => { AudioSys.init(); AudioSys.setMood('title'); titleSel = c.dataset.c; AudioSys.play('click'); cards.querySelectorAll('.card').forEach(x => x.classList.toggle('sel', x === c)); });
  const raw = (hotData && hotData.save) || lsGet(SAVE_KEY); let d = null; try { d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
  $('#cont').innerHTML = d ? `<button class="btn" id="bCont" style="font-size:16px;padding:10px 18px">Continue as ${esc(d.player.name)}, level ${d.player.level}${d.player.paragon ? ' (Paragon ' + d.player.paragon + ')' : ''} ${CLASSES[d.player.cls].name}${d.player.hardcore ? ' (Hardcore)' : ''}${d.player.season ? ' · Seasonal' : ''}</button>` : '';
  if (d) $('#bCont').onclick = () => { AudioSys.init(); loadGame(d); };
}
function startNew() { AudioSys.init(); const name = ($('#hname').value || 'Wanderer').trim().slice(0, 16) || 'Wanderer'; G.seed = Math.floor(Math.random() * 1e9); const p = createPlayer(titleSel, name); p.hardcore = !!($('#hcChk') && $('#hcChk').checked); p.season = $('#seasonChk') && $('#seasonChk').checked ? currentSeason().id : null; p.riftKeys = 3; p.tut = 0; ensureStash(p); beginGame(p); setTimeout(() => toast('Speak with Elder Corvin by the fire. Press ? for controls.', '#c9a463'), 2800); }
function loadGame(d) { G.seed = d.seed || 1; const p = playerFromSave(d.player); beginGame(p); toast(ZONES[G.zone && G.zone.id] && !ZONES[G.zone.id].safe ? 'Welcome back. You are where you left off.' : 'Welcome back to ' + (ZONES[G.zone ? G.zone.id : 'town'] || ZONES.town).name + '.', '#c9a463'); }
function beginGame(p) {
  inTitle = false; tryLandscape(); scene.add(FX.add.points); restoreDeathScreen(); if (p.tut >= 0) tutStart(p);
  if (G.player && G.player.mesh) scene.remove(G.player.mesh); G.summons.forEach(s => scene.remove(s.mesh)); G.summons = [];
  for (const k in G.zones) { const z = G.zones[k]; if (z.group) scene.remove(z.group); } G.zones = {}; G.zone = null; G.portal = null;
  G.player = p; recalc(p); p.life = p.S.maxLife; p.mana = p.S.maxMana; p.stam = p.S.maxStam; attachPlayerModel(p);
  $('#title').hidden = true; document.body.classList.add('ingame'); $('#hud').hidden = false; $('#topbar').hidden = false; G.paused = false; UI.dirty = true;
  changeZone('town', 'start'); spawnMerc(); spawnPet();
}
function saveGame() { if (!G.player || inTitle || G.player.hcDead) return; const d = { v: 1, seed: G.seed, player: savePlayer(G.player), t: Date.now() }; const s = JSON.stringify(d); lsSet(SAVE_KEY, s); hotData = { save: s }; }
// ---- input ----
const keys = {}; let mouseL = false, mouseR = false, leftMode = null, holdT = 0;
function groundAt(mx, my) { ndc.set(mx / VW() * 2 - 1, -(my / VH()) * 2 + 1); raycaster.setFromCamera(ndc, camera); return raycaster.ray.intersectPlane(ground, gpt) ? [gpt.x, gpt.z] : null; }
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
function detectHover() {
  const [mx, my] = UI.mouse, z = G.zone, p = G.player; let best = null, bd = 1e9; const scale = 24 / camDist * (TOUCH.on ? 1.7 : 1);
  const test = (e, h, rpx) => { if (Math.abs(e.x - p.x) > 30 || Math.abs(e.z - p.z) > 30) return; const a = UI.toScreen(e.x, 0.1, e.z), b = UI.toScreen(e.x, h, e.z); if (!a || !b) return; const d = segDist(mx, my, a[0], a[1], b[0], b[1]); if (d < rpx * scale && d < bd) { bd = d; best = e; } };
  for (const m of z.monsters) if (!m.dead && m.mesh.visible) test(m, (m.boss ? 3.8 : m.kind === 'spinehog' ? 0.8 : 1.6) * (m.unique ? 1.2 : 1), m.boss ? 46 : 26);
  for (const n of z.npcs) test(n, 1.8, 24); for (const s of G.summons) if (!s.dead) test(s, 1.6, 18);
  for (const o of z.objects) { if ((o.k === 'chest' && o.used) || (o.k === 'exit' && o.edge)) { if (o.k === 'exit') test(o, 1.5, 40); continue; } test(o, o.k === 'shrine' ? 2.2 : o.k === 'portal' ? 2.5 : o.k === 'waypoint' ? 0.4 : 1.0, o.k === 'waypoint' ? 46 : 28); }
  const g = groundAt(mx, my); if (g) for (const L of z.loot) { if (L.t < L.flight || L.hidden) continue; const d = Math.hypot(L.x - g[0], L.z - g[1]); if (d < 0.6) { best = L; L.type = 'loot'; break; } }
  if (document.elementFromPoint(...spt(mx, my)) !== renderer.domElement) best = null;
  G.hover = best;
  if (best) { const col = best.type === 'monster' ? 0xff3030 : best.type === 'npc' || best.type === 'ally' ? 0x40ff60 : 0xffc040; hoverRing.visible = true; hoverRing.material.color.setHex(col); hoverRing.position.set(best.x, 0.07, best.z); const r = best.type === 'loot' ? 0.9 : (best.rad || 0.6) * 2.6 + 0.4; hoverRing.scale.set(r, 1, r); hoverRing.rotation.y += 0.02; }
  else hoverRing.visible = false;
}
function leftAction(initial) {
  const p = G.player; if (p.dead) return; const h = G.hover, sk = p.binds.L; const g = groundAt(UI.mouse[0], UI.mouse[1]); if (!g) return;
  if (keys.Shift) { if (p.busy > 0 || p.spin) return; if (sk === 'attack' || sk === 'cleave') { p.cmd = null; startAttack(p, h && h.type === 'monster' ? h : null, sk, g[0], g[1]); } else startCast(p, sk, h && h.type === 'monster' ? h.x : g[0], h && h.type === 'monster' ? h.z : g[1], h); return; }
  if (initial) {
    if (h && h.type === 'monster') { leftMode = 'attack'; if (sk === 'attack' || sk === 'cleave') p.cmd = { type: 'attack', target: h, skill: sk, hold: true }; else if (!(p.busy > 0)) startCast(p, sk, h.x, h.z, h); return; }
    if (h && h.type === 'npc') { p.cmd = { type: 'talk', target: h }; leftMode = 'none'; return; }
    if (h && h.type === 'obj') { p.cmd = h.breakable ? { type: 'attack', target: h, skill: 'attack' } : { type: 'interact', target: h }; leftMode = 'none'; return; }
    if (h && h.type === 'loot') { p.cmd = { type: 'pickup', target: h }; leftMode = 'none'; return; }
    leftMode = 'move';
  }
  if (leftMode === 'move') { if (!p.cmd || p.cmd.type !== 'move' || Math.hypot(p.cmd.x - g[0], p.cmd.z - g[1]) > 0.5) p.cmd = { type: 'move', x: g[0], z: g[1] }; }
  else if (leftMode === 'attack' && !(sk === 'attack' || sk === 'cleave') && !(p.busy > 0) && h && h.type === 'monster') startCast(p, sk, h.x, h.z, h);
}
function rightAction() {
  const p = G.player; if (p.dead || p.busy > 0 || p.spin) return; const h = G.hover, sk = p.binds.R; const g = groundAt(UI.mouse[0], UI.mouse[1]); if (!g) return;
  const tm = h && h.type === 'monster' ? h : null;
  if (sk === 'attack' || sk === 'cleave') { if (tm) p.cmd = { type: 'attack', target: tm, skill: sk }; else { p.cmd = null; startAttack(p, null, sk, g[0], g[1]); } return; }
  p.cmd = null; startCast(p, sk, tm ? tm.x : g[0], tm ? tm.z : g[1], tm);
}
function initInput() {
  const cv = renderer.domElement;
  document.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mousedown', e => {
    AudioSys.init(); if (inTitle || G.paused) return; $('#skpick').hidden = true; const p = G.player;
    if (G.held && e.button === 0) { spawnLoot(G.held.it, p.x, p.z, 0, 1); UI.setHeld(null); UI.dirty = true; return; }
    if (e.button === 0) { mouseL = true; holdT = 0; leftAction(true); } else if (e.button === 2) { mouseR = true; rightAction(); }
  });
  addEventListener('mouseup', e => { if (e.button === 0) mouseL = false; if (e.button === 2) mouseR = false; });
  addEventListener('blur', () => { mouseL = mouseR = false; for (const k in keys) keys[k] = false; G.showLabels = false; });
  cv.addEventListener('wheel', e => { e.preventDefault(); camDist = clamp(camDist + Math.sign(e.deltaY) * 2, 14, 40); }, { passive: false });
  addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return; keys[e.key] = true; if (e.key === 'Shift') keys.Shift = true;
    if (e.key === 'Alt') { e.preventDefault(); G.showLabels = true; return; }
    if (e.key === 'Tab') e.preventDefault(); if (/^F[1-8]$/.test(e.key)) e.preventDefault();
    if (inTitle) { if (e.key === 'Enter') startNew(); return; }
    if (G.paused && e.key !== 'Escape') return; const p = G.player, k = e.key.toLowerCase();
    if (/^F[1-8]$/.test(e.key)) { const n = +e.key.slice(1); if (!$('#skpick').hidden && UI.pickHover) { for (const f in p.binds.F) if (p.binds.F[f] === UI.pickHover) delete p.binds.F[f]; p.binds.F[n] = UI.pickHover; UI.skillPick(UI.pickHover && $('#skpick').dataset.side || 'R'); toast(`${SKILLS[UI.pickHover].name} bound to F${n}.`); return; } if (p.binds.F[n]) { p.binds.R = p.binds.F[n]; AudioSys.play('click'); } return; }
    if (e.repeat) return;
    if (k === 'i') UI.toggle('inv'); else if (k === 'c') UI.toggle('char'); else if (k === 't') UI.toggle('skill'); else if (k === 'q') UI.toggle('quest'); else if (e.key === 'Tab') G.mapOn = !G.mapOn; else if (k === 'h' || e.key === '?') UI.toggle('help');
    else if (k === 'r') { } else if (k === 'z') G.keepLabels = !G.keepLabels; else if (k === 'k') togglePet(); else if (e.key === ' ') UI.closeAll();
    else if (k === 'w') { }
    else if ('1234'.includes(k)) drinkBelt(+k - 1);
    else if (e.key === 'Escape') { if (G.held) return; if (!$('#menu').hidden) { $('#menu').hidden = true; G.paused = false; } else if (!UI.closeAll()) { $('#menu').hidden = false; G.paused = true; $('#mConfirm').hidden = true; } }
  });
  addEventListener('keyup', e => { keys[e.key] = false; if (e.key === 'Shift') keys.Shift = false; if (e.key === 'Alt') { e.preventDefault(); G.showLabels = false; } });
  $('#bBegin').onclick = startNew; $('#bRespawn').onclick = respawn;
  $('#bRun').onclick = () => { G.run = !G.run; $('#bRun').textContent = G.run ? 'Run' : 'Walk'; };
  $('#bAudio').onclick = () => { AudioSys.init(); const on = AudioSys.toggle(); $('#bAudio').textContent = 'Sound: ' + (on ? 'on' : 'off'); lsSet('hollowmarch_audio', on ? '1' : '0'); };
  $('#bMenu').onclick = () => { $('#menu').hidden = false; G.paused = true; $('#mConfirm').hidden = true; };
  [['#vMaster', 'master'], ['#vMusic', 'music'], ['#vSfx', 'sfx']].forEach(([s, k]) => { const el = $(s); el.value = AudioSys.vol[k]; el.oninput = () => { AudioSys.init(); AudioSys.setVol(k, +el.value); }; });
  $('#mPack').onclick = () => $('#packIn').click(); $('#packIn').onchange = async e => { const fs = [...e.target.files]; $('#packMsg').textContent = 'Decoding…'; const n = await AudioSys.loadPack(fs); $('#packMsg').textContent = n ? `${n} sounds loaded: ${Object.keys(AudioSys.samples).join(', ')}` : 'No playable files found.'; e.target.value = ''; };
  $('#mPackClear').onclick = () => { AudioSys.clearPack(); $('#packMsg').textContent = 'Using the built-in procedural sounds.'; };
  $('#mResume').onclick = () => { $('#menu').hidden = true; G.paused = false; };
  $('#mSave').onclick = () => { saveGame(); toast('Your hero is saved.'); $('#menu').hidden = true; G.paused = false; };
  $('#mQuit').onclick = () => { saveGame(); $('#menu').hidden = true; if (G.zone) scene.remove(G.zone.group); showTitle(); };
  let delArm = false; $('#mNew').onclick = () => { if (!delArm) { delArm = true; $('#mConfirm').hidden = false; setTimeout(() => delArm = false, 3000); return; } lsDel(SAVE_KEY); hotData = null; $('#menu').hidden = true; if (G.zone) scene.remove(G.zone.group); G.player = null; showTitle(); };
  // skill picker side tracking
  $('#skL').addEventListener('mousedown', () => $('#skpick').dataset.side = 'L'); $('#skR').addEventListener('mousedown', () => $('#skpick').dataset.side = 'R');
}
// ---- camera & frame ----
let lastTile = -1, torchT = 0, saveT = 0;
function revealMap() { const p = G.player, z = G.zone, tx = wt(p.x), tz = wt(p.z), k = tz * z.W + tx; if (k === lastTile) return; lastTile = k; const R = z.id === 'wild' || z.id === 'town' ? 11 : 9; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (dx * dx + dy * dy > R * R) continue; const x = tx + dx, y = tz + dy; if (x >= 0 && y >= 0 && x < z.W && y < z.H) z.explored[y * z.W + x] = 1; } }
function updateCamera(dt) {
  const p = G.player, D = camDist; const tx = p.x, tz = p.z; camLook.set(tx, 0.8, tz);
  const want = new THREE.Vector3(tx + D * 0.5, D * 0.7071, tz + D * 0.5);
  if (G.camSnap) { camPos.copy(want); G.camSnap = false; } else camPos.lerp(want, Math.min(1, dt * 8));
  camera.position.copy(camPos); camera.lookAt(camPos.x - D * 0.5, camPos.y - D * 0.7071 + 0.8, camPos.z - D * 0.5);
  OCC.uPlayer.value.set(p.x, 0, p.z); OCC.uCam.value.copy(camera.position);
  sun.position.set(p.x - 14, 30, p.z - 8); sun.target.position.set(p.x, 0, p.z); playerLight.position.set(p.x, 3.2, p.z + 0.4);
  playerLight.intensity = (playerLight.userData.base || 10) * (0.96 + Math.sin(G.time * 7) * 0.03);
}
function simStep(dt) {
  G.time += dt; runTimers(); TOUCH.update(dt); updateExtras(dt);
  if (mouseL) { holdT -= dt; if (holdT <= 0) { holdT = 0.1; leftAction(false); } }
  if (mouseR) rightAction();
  updatePlayer(dt);
  for (const m of G.zone.monsters) updateMonster(m, dt);
  updateSummons(dt); updateProjectiles(dt); updateWorldBits(dt); FX.update(dt);
  revealMap(); torchT -= dt; if (torchT <= 0) { torchT = 0.4; assignTorchLights(); } flickerLights();
  saveT += dt; if (saveT > 30) { saveT = 0; saveGame(); }
}
function loop(now) {
  requestAnimationFrame(loop); GFX.frame(now); const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (inTitle) { updateTitle(dt); FX.add.update(dt); AudioSys.tickMusic(dt); renderer.render(titleScene, titleCam); return; }
  if (!G.player || !G.zone) return;
  if (!G.paused) simStep(dt);
  updateCamera(dt); detectHover(); UI.update(dt); AudioSys.tickMusic(dt);
  renderer.render(scene, camera);
}
async function boot(data) {
  hotData = data && data.save ? data : null;
  try { if (lsGet('hollowmarch_audio') === '0') { AudioSys.enabled = false; $('#bAudio').textContent = 'Sound: off'; } } catch (e) { }
  await AssetLoader.init((k, label) => { $('#loading .lb i').style.width = (k * 100) + '%'; $('#loading .t').textContent = label + '…'; });
  initRenderer(); UI.init(); buildTitle(); initInput(); TOUCH.init(); GFX.init(); $('#gfxRow').innerHTML = GFX.menuHTML() + lootFilterHTML() + manaMenuHTML() + rotMenuHTML() + petSkinHTML() + assetMenuHTML(); GFX.bindMenu(); bindAssetMenu(); bindLootFilter(); bindManaMenu(); bindRotMenu(); bindPetSkin();
  $('#loading').hidden = true; showTitle(); requestAnimationFrame(loop);
  if (window.claude?.hot?.snapshot) window.claude.hot.snapshot(() => { if (G.player && !inTitle) saveGame(); return hotData || {}; });
  window.__G = G; window.__SK = SKILLS; window.__xpNeed = xpNeed; window.__spawn = spawnMonster; window.__rift = startRift; window.__diff = setDifficulty; window.__A = AudioSys; window.__set = makeSetItem; window.__X = { makeShard, makeRune, newItem, makeMagic, makeRare, transmute, spawnMerc, itemName, Grid }; window.__kill = killMonster; window.__R = () => renderer; window.__H = { changeZone, spawnLoot, genGear, UI, useObject, gainXP, castSkillEffect, startCast, recalc, saveGame, makeRune, newItem, findPath, step: (sec) => { for (let t = 0; t < sec; t += 1 / 30) simStep(1 / 30); } }; // debugging hooks
}
{ const h = window.claude?.hot; if (h && h.ready) h.ready(boot); else boot(h?.data ?? {}); }
