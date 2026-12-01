// ===================== v53: shrines like the big ARPGs =====================
// New shrine model (stepped dais, four rune obelisks, floating crystal, light beam, turning rune circle),
// seven shrine kinds, a buff icon for each, and a glowing aura + floating sigil over the hero while one is active.
const SHRINE_GLYPH = {
  exp: '<path d="M24 6 L30 20 L44 20 L32 29 L37 43 L24 34 L11 43 L16 29 L4 20 L18 20Z" fill="#e0b040"/>',
  refill: '<path d="M24 40 C10 30 6 22 12 15 C17 10 22 12 24 16 C26 12 31 10 36 15 C42 22 38 30 24 40Z" fill="#ff4a40"/>',
  skill: '<circle cx="24" cy="24" r="14" fill="none" stroke="#9a8aff" stroke-width="4"/><path d="M24 12 V36 M12 24 H36" stroke="#cfc8ff" stroke-width="4"/>',
  frenzy: '<path d="M14 40 L26 22 L20 22 L30 6 L34 6 L28 18 L36 18 L18 42Z" fill="#ff7a30"/>',
  fortune: '<circle cx="24" cy="24" r="13" fill="#40e070"/><circle cx="24" cy="24" r="8" fill="none" stroke="#0a3a18" stroke-width="3"/><path d="M24 17 V31" stroke="#0a3a18" stroke-width="3"/>',
  protect: '<path d="M24 6 L39 12 V24 C39 33 32 39 24 42 C16 39 9 33 9 24 V12Z" fill="#5ab0ff"/><path d="M24 12 V36" stroke="#0a2440" stroke-width="3"/>',
  fleet: '<path d="M8 30 L30 30 L22 38 M10 22 L36 22 L28 14 M16 14 L26 14" stroke="#e8f0ff" stroke-width="4" fill="none" stroke-linecap="round"/>',
};
const SHRINE_BG = { exp: '#2a2008', refill: '#2a0808', skill: '#140c2a', frenzy: '#2a1206', fortune: '#06200e', protect: '#081a2a', fleet: '#141a24' };
const shrineIconURL = k => svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="6" fill="${SHRINE_BG[k] || '#111'}"/>${SHRINE_GLYPH[k] || ''}</svg>`);
window.SHRINE_BUFFS = ['frenzy', 'fortune', 'protect', 'fleet'].map(k => [k + 'shrine', shrineIconURL(k), SHRINE[k].name + ': ' + SHRINE[k].msg]);

// ---- the model ----
buildProp = wrap(buildProp, function (orig, kind, opt = {}) {
  if (kind !== 'shrine') return orig(kind, opt);
  const g = new THREE.Group(), c = opt.color || '#66aaff', col = new THREE.Color(c);
  const stone = M('shst', { color: '#6e665a', rough: 0.95 }), dark = M('shdk', { color: '#3e3830', rough: 0.95 });
  const glowM = M('shrn' + c, { color: c, emissive: c, ei: 2.2 });
  mk(geo('shs1', () => new THREE.CylinderGeometry(1.25, 1.35, 0.18, 8).translate(0, 0.09, 0)), dark, g);
  mk(geo('shs2', () => new THREE.CylinderGeometry(0.95, 1.05, 0.18, 8).translate(0, 0.27, 0)), stone, g);
  mk(geo('shpd', () => new THREE.CylinderGeometry(0.22, 0.34, 1.05, 6).translate(0, 0.88, 0)), stone, g);
  mk(geo('shcp', () => new THREE.CylinderGeometry(0.42, 0.26, 0.16, 6).translate(0, 1.46, 0)), dark, g);
  const runes = [];
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, X = Math.cos(a) * 1.0, Z = Math.sin(a) * 1.0;
    const ob = mk(geo('shob', () => new THREE.CylinderGeometry(0.07, 0.13, 1.0, 4).translate(0, 0.86, 0)), stone, g, X, 0, Z); ob.rotation.y = a;
    runes.push(mk(geo('shrr', () => new THREE.BoxGeometry(0.06, 0.32, 0.06).translate(0, 0.95, 0)), glowM, g, X * 1.08, 0, Z * 1.08)); }
  const cr = mk(geo('shcr', () => new THREE.OctahedronGeometry(0.3).scale(1, 1.45, 1)), M('shg' + c, { color: c, emissive: c, ei: 2.6 }), g, 0, 2.25, 0);
  const rm = new THREE.MeshBasicMaterial({ map: TEX.ring, color: col, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.Mesh(geo('shrg', () => new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2)), rm); ring.position.y = 0.37; g.add(ring);
  const bm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(geo('shbm', () => new THREE.CylinderGeometry(0.32, 0.5, 3.6, 12, 1, true).translate(0, 1.8 + 0.36, 0)), bm); g.add(beam);
  g.userData.crystal = cr; g.userData.glow = glowSprite(col, 1.9, g, 2.25); g.userData.ring = ring; g.userData.beam = beam; g.userData.runes = runes;
  return g;
});
// spin the rune circle, pulse the beam; dim everything once used
simStep = wrap(simStep, function (orig, dt) { orig(dt); if (!G.zone || inTitle) return;
  for (const o of G.zone.objects) { if (o.k !== 'shrine' || !o.mesh) continue; const u = o.mesh.userData; if (!u.ring) continue;
    if (o.used) { if (!u._spent) { u._spent = true; u.ring.visible = false; u.beam.visible = false; if (u.light) u.light.visible = false; for (const r of u.runes) r.material = M('shdk', { color: '#3e3830', rough: 0.95 }); } continue; }
    u.ring.rotation.y += dt * 0.6; u.beam.material.opacity = 0.16 + Math.sin(G.time * 2.4) * 0.07; }
});

// ---- the new kinds ----
useObject = wrap(useObject, function (orig, o) {
  const fresh = o && o.k === 'shrine' && !o.used; const r = orig(o);
  if (fresh && o.used) { const st = o.stype || o.type, p = G.player;
    if (['frenzy', 'fortune', 'protect', 'fleet'].includes(st)) { p.buffs[st + 'shrine'] = { until: G.time + 120 }; recalc(p); }
    try { FX.ring(p.x, p.z, parseInt(SHRINE[st].col.slice(1), 16), 3.2, 0.6); } catch (e) { } }
  return r;
});

// ---- aura over the hero while a shrine blessing lasts ----
const SAURA = { root: null, ring: null, sig: null, k: '', t: 0 };
function shrineActive() { const p = G.player; if (!p) return []; const out = []; for (const k of SHRINE_POOL) { const b = p.buffs[k + 'shrine']; if (b && b.until > G.time) out.push(k); } return out; }
function shrineAuraMake() {
  const g = new THREE.Group(); g.renderOrder = 5;
  const rm = new THREE.MeshBasicMaterial({ map: TEX.ring, color: 0xffffff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2).rotateX(-Math.PI / 2), rm); ring.position.y = 0.06; g.add(ring);
  const sm = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false }); const sig = new THREE.Sprite(sm); sig.scale.set(0.82, 0.82, 1); sig.position.y = 2.75; sig.renderOrder = 998; g.add(sig);
  const halo = glowSprite(new THREE.Color(0xffffff), 1.3, g, 2.75); scene.add(g); Object.assign(SAURA, { root: g, ring, sig, halo });
}
const SAURA_TEX = {};
function shrineAuraTex(k) { if (SAURA_TEX[k]) return SAURA_TEX[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 96; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const img = new Image(); img.onload = () => { const c = cv.getContext('2d'); c.save(); c.beginPath(); c.arc(48, 48, 46, 0, TAU); c.clip(); c.drawImage(img, 0, 0, 96, 96); c.restore(); c.lineWidth = 4; c.strokeStyle = SHRINE[k].col; c.beginPath(); c.arc(48, 48, 44, 0, TAU); c.stroke(); t.needsUpdate = true; }; img.src = shrineIconURL(k); return SAURA_TEX[k] = t; }
simStep = wrap(simStep, function (orig, dt) { orig(dt);
  try { const p = G.player, act = !inTitle && p && !p.dead ? shrineActive() : [];
    if (!act.length) { if (SAURA.root) SAURA.root.visible = false; return; }
    if (!SAURA.root) shrineAuraMake(); SAURA.root.visible = true; SAURA.t += dt;
    const k = act[Math.floor(SAURA.t / 2.5) % act.length], c = new THREE.Color(SHRINE[k].col);
    if (k !== SAURA.k) { SAURA.k = k; SAURA.sig.material.map = shrineAuraTex(k); SAURA.sig.material.needsUpdate = true; }
    SAURA.ring.material.color.copy(c); SAURA.halo.material.color.copy(c);
    const left = Math.min(...act.map(a => p.buffs[a + 'shrine'].until - G.time)), blink = left < 8 ? (Math.sin(G.time * 10) > 0 ? 1 : 0.35) : 1;
    SAURA.root.position.set(p.x, 0, p.z); SAURA.ring.rotation.y += dt * 1.2; SAURA.sig.position.y = 2.75 + Math.sin(G.time * 2.2) * 0.07;
    SAURA.sig.material.opacity = blink; SAURA.ring.material.opacity = 0.55 * blink + Math.sin(G.time * 3) * 0.12; SAURA.halo.material.opacity = 0.5 * blink;
    if (Math.random() < dt * 14) { const a = Math.random() * TAU; FX.add.emit(p.x + Math.cos(a) * 0.8, 0.2, p.z + Math.sin(a) * 0.8, 0, rnd(1.2, 2.2), 0, c.getHex(), 0.22, 0.7); }
  } catch (e) { }
});
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); if (SAURA.root) { scene.remove(SAURA.root); scene.add(SAURA.root); } return r; });

// ---- Romanian ----
try { for (const [a, b] of [
  ['Shrine of Hunger: Experience +50% for 2 minutes.', 'Altarul Foamei: experiență +50% timp de 2 minute.'],
  ['Shrine of Mercy: Life and mana restored.', 'Altarul Milei: viața și mana refăcute.'],
  ['Shrine of Echoes: +2 to all skills for 90 seconds.', 'Altarul Ecourilor: +2 la toate skill-urile timp de 90 de secunde.'],
  ['Shrine of Fury: Attack and cast speed +25% for 2 minutes.', 'Altarul Furiei: viteza de atac și de vrăji +25% timp de 2 minute.'],
  ['Shrine of Fortune: +100% gold and magic find for 2 minutes.', 'Altarul Norocului: +100% aur și șansă la iteme magice timp de 2 minute.'],
  ['Shrine of Warding: Defense doubled and +20 to all resistances for 2 minutes.', 'Altarul Ocrotirii: apărare dublă și +20 la toate rezistențele timp de 2 minute.'],
  ['Shrine of Swiftness: +30% movement speed for 2 minutes.', 'Altarul Iuțelii: viteză de mișcare +30% timp de 2 minute.'],
  ['The shrine is spent.', 'Altarul a fost deja folosit.']]) LANGX.map.set(a, b); } catch (e) { }
window.__SHR = { SAURA, shrineActive };

// ===================== v53: no button may sit on top of another =====================
// On phones the windows reach the top corners, where their × lay on top of Online / Party / Map / Menu.
// While any window, the pause menu or a dialog is open, the top bar steps aside (each window has its own ×).
{ const st = document.createElement('style');
  st.textContent = `body.winopen #topbar{visibility:hidden;pointer-events:none}
  @media (max-height:400px){#title .hcl{margin-top:3px;font-size:12px}}`;
  document.head.appendChild(st); }
function anyWindowOpen() {
  const vis = e => e && !e.hidden && e.offsetParent !== null || (e && !e.hidden && getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none');
  if (vis($('#menu'))) return true;
  for (const e of document.querySelectorAll('.panel, .party-modal, #pTrade')) if (vis(e)) return true;
  return false;
}
setInterval(() => { try { document.body.classList.toggle('winopen', !inTitle && anyWindowOpen()); } catch (e) { } }, 100);
