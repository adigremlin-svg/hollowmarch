// ---- v104: free assets for the v100-v103 features
// KayKit Dungeon Remastered (CC0): gold chest for the Ember Coffer, decorated pillars around rift pylons, standing torches.
// game-icons.net (CC BY 3.0): echo stone glyphs, pylon buff icons, nemesis crown-skull, ember and bestiary marks.
const AS2 = { tpl: null, loading: null, t: 0, tex: {} };
const giSVG = (k, col, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg || ''}<g fill="${col}">${GI2[k] || ''}</g></svg>`;
const giURL = (k, col, bg) => svgURL(giSVG(k, col, bg));
AS2.load = () => AS2.loading || (AS2.loading = (async () => {
  try { const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); const L = new GLTFLoader(), tpl = {};
    for (const k in KAY2_GLB) { const g = await new Promise((res, rej) => L.parse(b64buf(KAY2_GLB[k]), '', res, rej)); g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (k === 'pillar_decorated' && o.material) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.55); } } });
      const bb = new THREE.Box3().setFromObject(g.scene), sz = new THREE.Vector3(); bb.getSize(sz); g.scene.userData.h = sz.y || 1; g.scene.userData.w = Math.max(sz.x, sz.z) || 1; tpl[k] = g.scene; }
    AS2.tpl = tpl; } catch (e) { console.warn('assets2', e); } })());
AS2.clone = (k, h) => { const t = AS2.tpl && AS2.tpl[k]; if (!t) return null; const c = t.clone(true); if (h) c.scale.setScalar(h / t.userData.h); return c; };
// sprite texture from a game-icons glyph
AS2.spriteTex = (k, col) => { const key = k + col; if (AS2.tex[key]) return AS2.tex[key]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const img = new Image(); img.onload = () => { const c = cv.getContext('2d'); c.shadowColor = '#000'; c.shadowBlur = 10; c.drawImage(img, 8, 8, 112, 112); t.needsUpdate = true; }; img.src = giURL(k, col); return (AS2.tex[key] = t); };

// ---- dressing the world objects (checked twice a second, only new objects get dressed) ----
AS2.dress = () => { const z = G.zone; if (!z || !AS2.tpl) return;
  for (const o of z.objects) { if (o._as2 || !o.mesh) continue;
    if (o.k === 'shrine' && String(o.stype || '').startsWith('pyl_')) { o._as2 = 1; const col = parseInt(SHRINE[o.stype].col.slice(1), 16);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, pl = AS2.clone('pillar_decorated', 2.3); if (!pl) break; pl.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55); pl.rotation.y = -a; o.mesh.add(pl);
        const fl = glowSprite(col, 0.9, o.mesh, 2.45); fl.position.x = Math.cos(a) * 1.55; fl.position.z = Math.sin(a) * 1.55; }
      const u = o.mesh.userData; if (u.crystal) u.crystal.scale.setScalar(1.35);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: AS2.spriteTex({ pyl_power: 'fist', pyl_storm: 'lightning-storm', pyl_haste: 'sprint', pyl_aegis: 'shield-reflect' }[o.stype], SHRINE[o.stype].col), transparent: true, depthWrite: false }));
      sp.scale.set(0.9, 0.9, 1); sp.position.y = 3.35; o.mesh.add(sp); o.mesh.userData.icon = sp; }
    else if (o.ashc) { o._as2 = 1; for (const c of o.mesh.children) if (!c.isSprite) c.visible = false;
      const ch = AS2.clone('chest_gold'); if (ch) { ch.scale.setScalar(1.15 / AS2.tpl.chest_gold.userData.w); o.mesh.add(ch); ch.traverse(n => { if (/lid/i.test(n.name || '')) o.mesh.userData.lid2 = n; }); }
      for (const s of [-1, 1]) { const tr = AS2.clone('torch_lit', 1.5); if (!tr) break; tr.position.set(s * 1.25, 0, -0.3); o.mesh.add(tr); const f = glowSprite(0xff7a20, 1.1, o.mesh, 1.55); f.position.x = s * 1.25; f.position.z = -0.3; (o.mesh.userData.flames = o.mesh.userData.flames || []).push(f); }
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: AS2.spriteTex('burning-embers', '#ff8a3a'), transparent: true, depthWrite: false })); sp.scale.set(0.7, 0.7, 1); sp.position.y = 1.9; o.mesh.add(sp); o.mesh.userData.icon = sp; }
  }
  // nemesis: a red crowned skull over its head
  for (const m of z.monsters) { if (m.tag !== 'nemesis' || m.dead || m._as2 || !m.mesh) continue; m._as2 = 1;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: AS2.spriteTex('crowned-skull', '#ff4030'), transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 997;
    const k = m.mesh.scale.x || 1; sp.scale.set(0.8 / k, 0.8 / k, 1); sp.position.y = 4.3 / k; m.mesh.add(sp); m._skull = sp; }
};
simStep = wrap(simStep, function (orig, dt, ...a) { const r = orig(dt, ...a);
  try { if (inTitle || !G.zone) return r; if (!AS2.tpl) { AS2.load(); return r; }
    AS2.t -= dt; if (AS2.t <= 0) { AS2.t = 0.5; AS2.dress(); }
    for (const o of G.zone.objects) { const u = o.mesh && o.mesh.userData; if (!u || !o._as2) continue; if (u.icon) { u.icon.position.y = (o.ashc ? 1.9 : 3.35) + Math.sin(G.time * 2.2) * 0.08; u.icon.visible = !o.used; } if (u.flames) for (const f of u.flames) f.material.opacity = 0.75 + Math.sin(G.time * 13 + f.position.x) * 0.15;
      if (u.lid2 && o._lidT !== undefined) { o._lidT -= dt; u.lid2.rotation.x = lerp(u.lid2.rotation.x, o._lidT > 0 ? -1.2 : 0, dt * 6); } }
    for (const m of G.zone.monsters) if (m._skull) { m._skull.visible = !m.dead; if (!m.dead) { AS2.nr = (AS2.nr || 0) - dt; if (AS2.nr <= 0) { AS2.nr = 1.4; FX.ring(m.x, m.z, 0xff3020, 2.2, 0.6); } } }
  } catch (e) { console.warn('assets2 tick', e); }
  return r; });
// coffer lid opens when it pays out
useObject = wrap(useObject, function (orig, o, ...a) { const e0 = G.player && G.player.embers; const r = orig(o, ...a); try { if (o && o.ashc && G.player.embers < e0) o._lidT = 1.6; } catch (e) { } return r; });

// ---- icons ----
try { const PI = { pyl_power: 'fist', pyl_storm: 'lightning-storm', pyl_haste: 'sprint', pyl_aegis: 'shield-reflect' };
  for (const e of window.SHRINE_BUFFS) if (PI[e[0]]) e[1] = giURL(PI[e[0]], SHRINE[e[0]].col, '<rect width="512" height="512" rx="64" fill="#160a12"/>'); } catch (e) { }
const ECHO_GLYPH = { heartseeker: 'heart-drop', tyrantbane: 'crown-of-thorns', farstrike: 'arrow-scope', rimeheart: 'frozen-orb', bloodwell: 'bleeding-heart', hourglass: 'sands-of-time', stormcall: 'lightning-helix' };
const ECHO_ICON2 = {};
itemIconURL = wrap(itemIconURL, function (orig, it) {
  if (!it || it.base !== 'echostone' || !ECHO[it.echo] || !GI2[ECHO_GLYPH[it.echo]]) return orig(it);
  const L = it.elvl || 1, key = it.echo + L; if (ECHO_ICON2[key]) return ECHO_ICON2[key]; const c = ECHO[it.echo].col;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><radialGradient id="eg" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="#120606"/></radialGradient></defs>`
    + `<path d="M20 2 L35 12 L32 33 L20 39 L8 33 L5 12Z" fill="url(#eg)" stroke="#ffd9a0" stroke-width="1.1"/><path d="M20 2 L20 39 M5 12 L35 12" stroke="#fff" stroke-opacity=".18" stroke-width=".8"/>`
    + `<g transform="translate(9.5 10) scale(0.041)" fill="#fff" fill-opacity=".92">${GI2[ECHO_GLYPH[it.echo]]}</g>`
    + `<text x="38" y="38" text-anchor="end" font-family="Cinzel,serif" font-weight="700" font-size="11" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${L}</text></svg>`;
  return (ECHO_ICON2[key] = svgURL(svg));
});
{ const st = document.createElement('style'); st.textContent = `#ashbar{padding-left:26px!important;background-image:url("${giURL('burning-embers', '#ff8a3a')}")!important;background-repeat:no-repeat!important;background-size:18px 18px!important;background-position:5px center!important}
#qNem h3::before,#qBest summary::after{content:'';display:inline-block;width:20px;height:20px;margin-right:6px;vertical-align:-4px;background-size:contain;background-repeat:no-repeat}
#qNem h3::before{background-image:url("${giURL('crowned-skull', '#ff5a4a')}")}#qBest summary::after{margin:0 0 0 8px;background-image:url("${giURL('evil-book', '#d8c080')}")}`; document.head.appendChild(st); }
window.__AS2 = AS2;
