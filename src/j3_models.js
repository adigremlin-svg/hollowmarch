
// ===================== PROCEDURAL RIGGED MODELS =====================
const GEO = {};
const geo = (k, f) => GEO[k] || (GEO[k] = f());
function mk(g, m, parent, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; if (parent) parent.add(o); return o; }
function limb(rt, rb, len, seg = 7) { const g = new THREE.CylinderGeometry(rt, rb, len, seg, 2); g.translate(0, -len / 2, 0); return g; }
function jitterGeo(g, amt, seed) { const r = RNG(seed), p = g.attributes.position, map = {}; for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!map[k]) map[k] = [(r() - .5) * amt, (r() - .5) * amt, (r() - .5) * amt]; const j = map[k]; p.setXYZ(i, p.getX(i) + j[0], p.getY(i) + j[1], p.getZ(i) + j[2]); } g.computeVertexNormals(); return g; }
function glowSprite(color, size, parent, y = 0) {
  const m = new THREE.SpriteMaterial({ map: TEX.dot, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .9 });
  const s = new THREE.Sprite(m); s.scale.set(size, size, size); s.position.y = y; if (parent) parent.add(s); return s;
}
function flameSprite(parent, x, y, z, s = 1) {
  const m = new THREE.SpriteMaterial({ map: TEX.flame, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const sp = new THREE.Sprite(m); sp.position.set(x, y, z); sp.scale.set(0.45 * s, 0.9 * s, 1); sp.userData.flame = s; sp.userData.ph = Math.random() * 10; parent.add(sp);
  const g = glowSprite(0xff7a20, 1.6 * s, null); g.position.set(x, y, z); g.material.opacity = 0.35; parent.add(g); g.userData.glow = s; g.userData.ph = sp.userData.ph;
  return sp;
}

// ---- weapons (grip at origin, pointing +Y) ----
function buildWeapon(vis, tint) {
  const g = new THREE.Group(); const metal = M('metal', { tex: 'metal', color: tint || '#b9bec6', metal: .8, rough: .35 }), wood = M('wood', { tex: 'wood', color: '#8a6a4a' }), leather = M('leather', { tex: 'leather', color: '#4a3020' }), gold = M('gold', { tex: 'metal', color: '#c9a040', metal: .9, rough: .3 });
  const ext = (shape, depth, bevel = 0.01) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 });
  switch (vis) {
    case 'sword': {
      const blade = geo('w_blade', () => { const s = new THREE.Shape(); s.moveTo(-0.035, 0); s.lineTo(0.035, 0); s.lineTo(0.03, 0.62); s.lineTo(0, 0.72); s.lineTo(-0.03, 0.62); s.closePath(); const e = ext(s, 0.012, 0.008); e.translate(0, 0.1, -0.006); return e; });
      mk(blade, metal, g); mk(geo('w_guard', () => new THREE.BoxGeometry(0.22, 0.035, 0.05)), gold, g, 0, 0.09, 0); mk(geo('w_grip', () => new THREE.CylinderGeometry(0.018, 0.02, 0.14, 6)), leather, g, 0, 0.02, 0); mk(geo('w_pom', () => new THREE.SphereGeometry(0.03, 6, 5)), gold, g, 0, -0.06, 0); break;
    }
    case 'axe': {
      mk(geo('w_haft', () => new THREE.CylinderGeometry(0.022, 0.026, 0.75, 6).translate(0, 0.28, 0)), wood, g);
      const head = geo('w_axeh', () => { const s = new THREE.Shape(); s.moveTo(0, -0.06); s.quadraticCurveTo(0.12, -0.08, 0.2, -0.16); s.quadraticCurveTo(0.24, 0, 0.2, 0.16); s.quadraticCurveTo(0.12, 0.08, 0, 0.06); s.closePath(); const e = ext(s, 0.02, 0.01); e.translate(0.01, 0.56, -0.01); return e; });
      mk(head, metal, g); mk(geo('w_axeb', () => new THREE.BoxGeometry(0.06, 0.12, 0.05)), metal, g, 0, 0.56, 0); break;
    }
    case 'mace': {
      mk(geo('w_mhaft', () => new THREE.CylinderGeometry(0.02, 0.024, 0.6, 6).translate(0, 0.22, 0)), wood, g);
      const h = mk(geo('w_mhead', () => jitterGeo(new THREE.DodecahedronGeometry(0.08, 0), 0.02, 3)), metal, g, 0, 0.55, 0);
      for (let i = 0; i < 6; i++) { const c = mk(geo('w_spk', () => new THREE.ConeGeometry(0.025, 0.08, 5)), metal, h); const a = i / 6 * TAU; c.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08); c.rotation.set(0, 0, 0); c.lookAt(Math.cos(a) * 2, 0, Math.sin(a) * 2); c.rotateX(Math.PI / 2); } break;
    }
    case 'polearm': {
      mk(geo('w_phaft', () => new THREE.CylinderGeometry(0.022, 0.025, 1.7, 6).translate(0, 0.45, 0)), wood, g);
      const bl = geo('w_pbl', () => { const s = new THREE.Shape(); s.moveTo(-0.03, 0); s.lineTo(0.04, 0); s.quadraticCurveTo(0.18, 0.15, 0.04, 0.42); s.lineTo(0, 0.5); s.lineTo(-0.03, 0.3); s.closePath(); const e = ext(s, 0.014, 0.008); e.translate(0, 1.28, -0.007); return e; });
      mk(bl, metal, g); mk(geo('w_pcol', () => new THREE.CylinderGeometry(0.035, 0.035, 0.08, 6)), metal, g, 0, 1.28, 0); break;
    }
    case 'staff': { // a mage's staff: thick shaft, metal collars, a curled crook cradling a big glowing crystal (no blade, so it never reads as a spear)
      mk(geo('w_staff2', () => jitterGeo(new THREE.CylinderGeometry(0.034, 0.042, 1.75, 7, 8).translate(0, 0.22, 0), 0.02, 9)), wood, g);
      for (const y of [-0.62, 0.5, 1.02]) mk(geo('w_scol', () => new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8)), metal, g, 0, y, 0);
      const crook = mk(geo('w_crook', () => new THREE.TorusGeometry(0.13, 0.026, 6, 14, Math.PI * 1.55).rotateZ(-Math.PI * 0.27)), wood, g, 0, 1.2, 0);
      const cm = M('gem' + (tint || ''), { color: tint || '#ff7a30', emissive: tint || '#ff5a10', ei: 2.4, rough: .15 });
      mk(geo('w_orb2', () => new THREE.OctahedronGeometry(0.1, 1).scale(0.85, 1.25, 0.85)), cm, g, 0, 1.2, 0); glowSprite(new THREE.Color(tint || '#ff6a20'), 0.9, g, 1.2);
      mk(geo('w_sfoot', () => new THREE.ConeGeometry(0.04, 0.1, 6).rotateX(Math.PI)), metal, g, 0, -0.7, 0); break;
    }
    case 'wand': {
      mk(geo('w_wand', () => new THREE.CylinderGeometry(0.014, 0.022, 0.42, 6).translate(0, 0.12, 0)), M('bone', { tex: 'bone' }), g);
      mk(geo('w_skull', () => new THREE.SphereGeometry(0.05, 8, 6).scale(1, 1.1, 1.1)), M('bone', { tex: 'bone' }), g, 0, 0.36, 0);
      const em = M('eyeG', { color: '#9cff9c', emissive: '#55ff77', ei: 2 }); mk(geo('w_eye', () => new THREE.SphereGeometry(0.012, 4, 3)), em, g, 0.018, 0.37, 0.04); mk(GEO.w_eye, em, g, -0.018, 0.37, 0.04); break;
    }
    case 'bow': {
      const b = mk(geo('w_bow', () => new THREE.TorusGeometry(0.55, 0.02, 5, 16, Math.PI * 0.8).rotateZ(Math.PI * 0.6)), wood, g, -0.42, 0.0, 0); b.rotation.y = Math.PI / 2;
      mk(geo('w_str', () => new THREE.CylinderGeometry(0.004, 0.004, 0.94, 3)), M('str', { color: '#ddd' }), g, 0, 0, 0.12); break;
    }
    case 'club': { mk(geo('w_club', () => jitterGeo(new THREE.CylinderGeometry(0.06, 0.025, 0.55, 6, 3).translate(0, 0.22, 0), 0.02, 5)), wood, g); break; }
    case 'hammer': { mk(geo('w_hh', () => new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6).translate(0, 0.2, 0)), wood, g); mk(geo('w_hhd', () => new THREE.BoxGeometry(0.18, 0.09, 0.09)), metal, g, 0, 0.45, 0); break; }
    case 'scythe': {
      mk(geo('w_sc', () => new THREE.CylinderGeometry(0.02, 0.025, 1.5, 6).translate(0, 0.4, 0)), wood, g);
      const bl = geo('w_scb', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.35, 0.12, 0.55, -0.12); s.quadraticCurveTo(0.3, 0.02, 0, -0.05); const e = ext(s, 0.01, 0.005); e.translate(0, 1.12, 0); return e; });
      mk(bl, metal, g); break;
    }
  }
  return g;
}
function buildShield(kind, tint) {
  const g = new THREE.Group(); const metal = M('metal', { tex: 'metal', color: '#9aa0a8', metal: .7, rough: .4 }), face = M('shf', { tex: 'wood', color: tint || '#6a2a20' });
  if (kind === 'buckler') { mk(geo('s_buck', () => new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14).rotateX(Math.PI / 2)), face, g); mk(geo('s_rim', () => new THREE.TorusGeometry(0.2, 0.02, 4, 16)), metal, g); }
  else {
    const sc = kind === 'tower' ? 1.4 : 1;
    const sh = geo('s_heat' + sc, () => { const s = new THREE.Shape(); s.moveTo(-0.22 * sc, 0.25 * sc); s.lineTo(0.22 * sc, 0.25 * sc); s.lineTo(0.22 * sc, -0.05 * sc); s.quadraticCurveTo(0.18 * sc, -0.3 * sc, 0, -0.42 * sc); s.quadraticCurveTo(-0.18 * sc, -0.3 * sc, -0.22 * sc, -0.05 * sc); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 }); });
    mk(sh, face, g, 0, 0, -0.02);
  }
  mk(geo('s_boss', () => new THREE.SphereGeometry(0.06, 8, 6, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2)), metal, g, 0, 0, 0.03);
  return g;
}

// ---- humanoid rig ----
function buildHumanoid(o) {
  const b = o.bulk || 1, al = o.armLen || 1;
  const skinM = M('skin', { tex: o.skinTex || 'skin', color: o.skin || '#c9a58a', rough: .75 });
  const clothM = M('cloth', { tex: o.clothTex || 'cloth', color: o.cloth || '#553322' });
  const leatherM = M('leather', { tex: 'leather', color: o.cloth2 || '#3a2a1a' });
  const metalM = M('metal', { tex: 'metal', color: o.metalc || '#8a8f96', metal: .7, rough: .45 });
  const boneM = M('bone', { tex: 'bone', color: o.boneTint || '#ffffff' });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const rig = { root, body, kind: 'h', hunch: o.hunch || 0, float: !!o.float, extra: [] };
  const hips = new THREE.Group(); hips.position.y = 0.95; body.add(hips); rig.hips = hips;
  const sk = !!o.skeleton;
  if (!o.float) mk(geo('pelvis' + b + sk, () => sk ? new THREE.TorusGeometry(0.1, 0.035, 5, 10).rotateX(Math.PI / 2) : new THREE.CylinderGeometry(0.17 * b, 0.15 * b, 0.2, 8)), sk ? boneM : leatherM, hips, 0, 0.02, 0);
  const spine = new THREE.Group(); spine.position.y = 0.08; hips.add(spine); rig.spine = spine;
  if (sk) {
    mk(geo('spinecol', () => new THREE.CylinderGeometry(0.03, 0.035, 0.62, 6).translate(0, 0.31, 0)), boneM, spine);
    for (let i = 0; i < 4; i++) { const r = mk(geo('rib' + i, () => new THREE.TorusGeometry(0.13 - Math.abs(i - 1.5) * 0.015, 0.016, 4, 12, Math.PI * 1.6).rotateX(Math.PI / 2).rotateY(Math.PI * 0.7).scale(1, 1, 0.8)), boneM, spine, 0, 0.25 + i * 0.08, 0.01); }
  } else {
    const tg = geo('torso' + b + (o.female ? 'f' : ''), () => { const pts = (o.female ? [[0.13, 0], [0.13, 0.12], [0.16, 0.28], [0.2, 0.42], [0.19, 0.55], [0.09, 0.64]] : [[0.14, 0], [0.17, 0.12], [0.2, 0.3], [0.23, 0.45], [0.21, 0.56], [0.09, 0.64]]).map(([x, y]) => new THREE.Vector2(x * b, y)); const g = new THREE.LatheGeometry(pts, 10); g.scale(1, 1, 0.72); return g; });
    mk(tg, o.chestMetal ? metalM : clothM, spine);
    mk(geo('belt' + b, () => new THREE.TorusGeometry(0.165 * b, 0.03, 5, 12).rotateX(Math.PI / 2).scale(1, 1, 0.74)), leatherM, spine, 0, 0.03, 0);
  }
  const neck = new THREE.Group(); neck.position.y = 0.6; spine.add(neck); rig.neck = neck;
  mk(geo('neck' + sk, () => limb(sk ? 0.025 : 0.055, sk ? 0.03 : 0.065, 0.12).translate(0, 0.12, 0)), sk ? boneM : skinM, neck);
  const head = new THREE.Group(); head.position.y = 0.19; neck.add(head); rig.head = head;
  const hm = sk ? boneM : skinM;
  mk(geo('head', () => new THREE.SphereGeometry(0.12, 12, 10).scale(1, 1.12, 1.05)), hm, head);
  mk(geo('jaw', () => new THREE.SphereGeometry(0.085, 8, 6).scale(1, 0.7, 1.12)), hm, head, 0, -0.07, 0.025);
  if (sk || o.sockets) { const dk = M('sock', { color: '#050303' }); mk(geo('socket', () => new THREE.SphereGeometry(0.03, 6, 5)), dk, head, 0.042, 0.015, 0.1); mk(GEO.socket, dk, head, -0.042, 0.015, 0.1); }
  if (o.eyes) { const em = M('eye' + o.eyes, { color: o.eyes, emissive: o.eyes, ei: 3 }); mk(geo('eye', () => new THREE.SphereGeometry(0.016, 5, 4)), em, head, 0.042, 0.015, 0.112); mk(GEO.eye, em, head, -0.042, 0.015, 0.112); }
  // headgear
  const hg = o.head;
  if (hg === 'hood' || hg === 'cowl') {
    const hoodM = M('hood', { tex: 'cloth', color: o.hoodc || o.cloth || '#333', side: true });
    mk(geo('hood', () => new THREE.SphereGeometry(0.165, 14, 10, Math.PI / 2 + 0.75, TAU - 1.5, 0, Math.PI * 0.68).scale(1, 1.15, 1.1)), hoodM, head, 0, 0.02, -0.015);
    if (hg === 'hood') { const c = mk(geo('hoodtip', () => new THREE.ConeGeometry(0.08, 0.22, 6)), hoodM, head, 0, 0.1, -0.16); c.rotation.x = -1.1; }
  } else if (hg === 'helm' || hg === 'horned') {
    mk(geo('helm', () => new THREE.SphereGeometry(0.14, 12, 8, 0, TAU, 0, Math.PI * 0.55).scale(1, 1.1, 1.08)), metalM, head, 0, 0.02, 0);
    mk(geo('nasal', () => new THREE.BoxGeometry(0.025, 0.1, 0.02)), metalM, head, 0, -0.02, 0.145);
    if (hg === 'horned') { const hornM = M('horn', { tex: 'bone', color: '#d8cfb8' }); for (const s of [-1, 1]) { const h = mk(geo('horn', () => { const g = new THREE.ConeGeometry(0.035, 0.26, 6, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.13; p.setZ(i, p.getZ(i) - y * y * 1.4); } g.computeVertexNormals(); return g; }), hornM, head, s * 0.13, 0.08, 0); h.rotation.z = -s * 1.0; } }
  } else if (hg === 'horns') { const hornM = M('horn2', { tex: 'bone', color: '#3a2a20' }); for (const s of [-1, 1]) { const h = mk(geo('hornS', () => new THREE.ConeGeometry(0.03, 0.16, 5)), hornM, head, s * 0.07, 0.12, -0.02); h.rotation.z = -s * 0.5; h.rotation.x = -0.4; } }
  else if (hg === 'circlet') { mk(geo('circ', () => new THREE.TorusGeometry(0.125, 0.012, 4, 16).rotateX(Math.PI / 2)), M('gold', { tex: 'metal', color: '#c9a040', metal: .9, rough: .3 }), head, 0, 0.05, 0); const gm = M('gem', { color: o.gem || '#ff5a20', emissive: o.gem || '#ff4a10', ei: 2 }); mk(geo('cgem', () => new THREE.OctahedronGeometry(0.022)), gm, head, 0, 0.06, 0.125); }
  else if (hg === 'crown') { const tm = M('thorn', { tex: 'wood', color: '#2a3a1a' }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const c = mk(geo('thornc', () => new THREE.ConeGeometry(0.025, 0.2, 4)), tm, head, Math.cos(a) * 0.12, 0.13, Math.sin(a) * 0.12); c.rotation.z = -Math.cos(a) * 0.4; c.rotation.x = Math.sin(a) * 0.4; } }
  else if (hg === 'hair') { mk(geo('hair', () => new THREE.SphereGeometry(0.13, 10, 8, 0, TAU, 0, Math.PI * 0.6).scale(1.02, 1.1, 1.1)), M('hairM', { tex: 'fur', color: o.hairc || '#3a2a1c' }), head, 0, 0.02, -0.01); }
  else if (hg === 'apron') { }
  // arms
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.24 * b, 0.52, 0); spine.add(sh);
    mk(geo('uarm' + b + al + sk, () => limb((sk ? 0.025 : 0.06) * b, (sk ? 0.02 : 0.05) * b, 0.3 * al)), sk ? boneM : (o.bareArms ? skinM : clothM), sh);
    const el = new THREE.Group(); el.position.y = -0.3 * al; sh.add(el);
    mk(geo('farm' + b + al + sk, () => limb((sk ? 0.02 : 0.05) * b, (sk ? 0.018 : 0.04) * b, 0.28 * al)), sk ? boneM : (o.gloves ? metalM : skinM), el);
    const hand = new THREE.Group(); hand.position.y = -0.29 * al; el.add(hand);
    mk(geo('hand' + sk, () => new THREE.SphereGeometry(sk ? 0.035 : 0.048, 6, 5).scale(1, 1.2, 0.8)), sk ? boneM : skinM, hand);
    if (o.claws) for (let i = 0; i < 3; i++) { const c = mk(geo('claw', () => new THREE.ConeGeometry(0.012, 0.1, 4)), M('clawM', { tex: 'bone', color: '#d7d0bb' }), hand, (i - 1) * 0.02, -0.07, 0.02); c.rotation.x = Math.PI; }
    if (s < 0) { rig.shL = sh; rig.elL = el; rig.handL = hand; } else { rig.shR = sh; rig.elR = el; rig.handR = hand; }
    if (o.pauldrons) {
      const pm = o.pauldrons === 'fur' ? M('furP', { tex: 'fur', color: '#7a5a3a' }) : o.pauldrons === 'bone' ? boneM : metalM;
      const p = mk(geo('paul' + b, () => new THREE.SphereGeometry(0.1 * b, 10, 6, 0, TAU, 0, Math.PI / 2).scale(1.1, 0.8, 1)), pm, sh, s * 0.02, 0.02, 0); p.rotation.z = -s * 0.35;
      if (o.pauldrons === 'bone') { const sk2 = mk(geo('pskull', () => new THREE.SphereGeometry(0.06, 8, 6).scale(1, 1.1, 1.1)), boneM, sh, s * 0.04, 0.08, 0.02); }
    }
  }
  // legs
  if (!o.float) for (const s of [-1, 1]) {
    const th = new THREE.Group(); th.position.set(s * 0.09 * b, -0.02, 0); hips.add(th);
    mk(geo('thigh' + b + sk, () => limb((sk ? 0.03 : 0.075) * b, (sk ? 0.025 : 0.06) * b, 0.46)), sk ? boneM : leatherM, th);
    const kn = new THREE.Group(); kn.position.y = -0.46; th.add(kn);
    mk(geo('shin' + b + sk, () => limb((sk ? 0.024 : 0.058) * b, (sk ? 0.02 : 0.045) * b, 0.44)), sk ? boneM : (o.greaves ? metalM : leatherM), kn);
    mk(geo('foot' + sk, () => new THREE.BoxGeometry(sk ? 0.06 : 0.1, 0.07, 0.22).translate(0, -0.035, 0.05)), sk ? boneM : leatherM, kn, 0, -0.44, 0);
    if (s < 0) { rig.thL = th; rig.knL = kn; } else { rig.thR = th; rig.knR = kn; }
  }
  if (o.robe || o.float) {
    const rm = M('robe', { tex: 'cloth', color: o.robec || o.cloth || '#332', side: true });
    const rg = geo('robe' + b + (o.float ? 'f' : ''), () => { const pts = o.float ? [[0.17, 0.05], [0.22, -0.2], [0.28, -0.55], [0.18, -0.85], [0.02, -0.95]] : [[0.17, 0.06], [0.2, -0.1], [0.26, -0.45], [0.33, -0.85], [0.34, -0.9]]; const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x * b, y)), 12); return jitterGeo(g, 0.03, 4); });
    rig.robe = mk(rg, rm, hips, 0, 0, 0);
  }
  if (o.cape) {
    const cm = M('cape', { tex: 'cloth', color: o.cape, side: true });
    const cg = geo('cape' + b, () => { const g = new THREE.PlaneGeometry(0.46 * b, 1.0, 4, 6); g.translate(0, -0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + -y * 0.5)); } g.computeVertexNormals(); return g; });
    const cape = mk(cg, cm, spine, 0, 0.58, -0.15 * b); cape.rotation.x = 0.12; rig.cape = cape;
  }
  if (o.apron) mk(geo('apron', () => new THREE.PlaneGeometry(0.3, 0.6).translate(0, -0.3, 0)), M('apronM', { tex: 'leather', color: '#3a2210', side: true }), spine, 0, 0.4, 0.15);
  if (o.weapon) { const w = buildWeapon(o.weapon, o.wtint); rig.handR.add(w); w.rotation.x = Math.PI / 2; rig.weapon = w; if (o.weapon === 'staff' || o.weapon === 'polearm' || o.weapon === 'scythe') { w.rotation.x = 0.25; w.position.y = -0.02; w.position.z = 0.02; } }
  if (o.shield) { const sh = buildShield(o.shield, o.shieldTint); rig.elL.add(sh); sh.position.set(-0.07, -0.18, 0.05); sh.rotation.y = -Math.PI / 2 + 0.2; rig.shieldMesh = sh; }
  if (o.lantern) { const l = new THREE.Group(); rig.handL.add(l); l.position.y = -0.12; mk(geo('lant', () => new THREE.CylinderGeometry(0.05, 0.06, 0.12, 6)), M('lantM', { color: '#bdf', emissive: '#7cf', ei: 2.5 }), l); glowSprite(0x77ccff, 0.8, l); }
  if (o.extraLimbs) { // thorn-limbs on the back
    const tm = M('thornL', { tex: 'wood', color: o.limbc || '#2d3b1c' });
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, up = i < 2 ? 1 : 0; const j = new THREE.Group(); j.position.set(s * 0.12, 0.4 + up * 0.12, -0.14); spine.add(j);
      mk(geo('tl1', () => limb(0.05, 0.035, 0.7)), tm, j); const j2 = new THREE.Group(); j2.position.y = -0.7; j.add(j2); mk(geo('tl2', () => new THREE.ConeGeometry(0.035, 0.8, 5).translate(0, -0.4, 0)), tm, j2);
      j.rotation.z = s * (2.0 - up * 0.4); j.rotation.x = 0.6; j2.rotation.z = -s * 0.9; rig.extra.push({ j, j2, s, up, ph: i * 1.3 }); }
  }
  // ---- detail pass: belts, pouches, bracers, boot cuffs, tabards, trinkets ----
  if (!sk && !o.float) {
    const gold = M('gold', { tex: 'metal', color: '#c9a040', metal: .9, rough: .3 });
    mk(geo('buckle', () => new THREE.BoxGeometry(0.07, 0.055, 0.025)), gold, spine, 0, 0.03, 0.125 * b);
    for (const s of [-1, 1]) { const pc = mk(geo('pouch', () => new THREE.BoxGeometry(0.075, 0.085, 0.05).translate(0, -0.03, 0)), leatherM, spine, s * 0.13 * b, 0.02, 0.07 * b); pc.rotation.y = s * 0.6; }
    for (const kn of [rig.knL, rig.knR]) mk(geo('cuff' + b, () => new THREE.CylinderGeometry(0.064 * b, 0.058 * b, 0.08, 9)), o.greaves ? metalM : leatherM, kn, 0, -0.34, 0);
    for (const th of [rig.thL, rig.thR]) mk(geo('knee' + b, () => new THREE.SphereGeometry(0.05 * b, 8, 6).scale(1, 0.9, 0.7)), o.greaves ? metalM : leatherM, th, 0, -0.45, 0.035 * b);
  }
  if (!sk) for (const el of [rig.elL, rig.elR]) mk(geo('bracer' + b, () => new THREE.CylinderGeometry(0.05 * b, 0.046 * b, 0.11, 9).translate(0, -0.2, 0)), o.gloves || o.greaves ? metalM : leatherM, el);
  if (o.tabard) { const tm = M('tabard', { tex: 'cloth', color: o.tabard, side: true }); const tg = geo('tabard' + b, () => { const g = new THREE.PlaneGeometry(0.2 * b, 0.55, 2, 4).translate(0, -0.27, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -y * y * 0.12); p.setX(i, p.getX(i) * (1 - y * 0.25)); } g.computeVertexNormals(); return g; });
    rig.tabard = mk(tg, tm, hips, 0, 0.06, 0.16 * b); mk(geo('tabemb', () => new THREE.CircleGeometry(0.045, 12)), M('tabemb' + (o.emblem || '#c9a040'), { color: o.emblem || '#c9a040', emissive: o.emblem || '#c9a040', ei: 0.25, side: true }), rig.tabard, 0, -0.12, 0.012); }
  if (o.trinkets) { const bm = M('bone', { tex: 'bone', color: o.boneTint || '#ffffff' }); for (let i = 0; i < 3; i++) { const t = mk(geo('trink', () => new THREE.SphereGeometry(0.035, 7, 5).scale(1, 1.15, 1)), bm, spine, (i - 1) * 0.09 * b, -0.04, 0.15 * b); t.rotation.x = 0.3; } }
  if (o.scabbard) { const sc = mk(geo('scab', () => new THREE.CylinderGeometry(0.03, 0.02, 0.62, 6).translate(0, -0.31, 0)), leatherM, hips, -0.18 * b, 0.05, -0.04); sc.rotation.z = -0.35; sc.rotation.x = 0.25; }
  if (o.quiver) { const q = mk(geo('quiver', () => new THREE.CylinderGeometry(0.06, 0.05, 0.42, 8).translate(0, 0.21, 0)), leatherM, spine, 0.09, 0.12, -0.17 * b); q.rotation.z = -0.5; for (let i = 0; i < 4; i++) mk(geo('qarrow', () => new THREE.CylinderGeometry(0.006, 0.006, 0.18, 3).translate(0, 0.5, 0)), M('wood', { tex: 'wood', color: '#8a6a4a' }), q, (i - 1.5) * 0.02, 0, 0); }
  if (o.crystals) { const cm = M('crys' + o.crystals, { color: o.crystals, emissive: o.crystals, ei: 1.2, rough: 0.1, metal: 0.2 }); for (let i = 0; i < 5; i++) { const c = mk(geo('crys', () => new THREE.OctahedronGeometry(0.06, 0).scale(0.6, 1.8, 0.6)), cm, spine, (i - 2) * 0.07, 0.5 + Math.abs(i - 2) * -0.05, -0.12); c.rotation.z = (i - 2) * 0.35; c.rotation.x = -0.4; } }
  if (o.salt) { const sm = M('saltc', { tex: 'rock', color: '#f0ece2', rough: 0.95 }); for (let i = 0; i < 6; i++) { const c = mk(geo('saltc', () => jitterGeo(new THREE.DodecahedronGeometry(0.05, 0), 0.015, 9)), sm, i < 3 ? spine : rig.shL, rnd(-0.1, 0.1), rnd(0.1, 0.5), rnd(-0.08, 0.1)); c.scale.setScalar(rnd(0.6, 1.4)); } }
  root.scale.setScalar(o.scale || 1);
  return rig;
}
function buildQuadruped(o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const rig = { root, body, kind: 'q', legs: [] };
  const hide = M('hide' + (o.color || ''), { tex: 'leather', color: o.color || '#5a4030' }), spineM = M('spines', { tex: 'bone', color: '#d8d0b0' });
  const torso = new THREE.Group(); torso.position.y = 0.42; body.add(torso); rig.torso = torso;
  mk(geo('q_body', () => new THREE.SphereGeometry(0.3, 12, 9).scale(1, 0.8, 1.5)), hide, torso);
  const head = new THREE.Group(); head.position.set(0, 0.05, 0.45); torso.add(head); rig.head = head;
  mk(geo('q_head', () => new THREE.SphereGeometry(0.16, 10, 8).scale(1, 0.9, 1.2)), hide, head);
  const sn = mk(geo('q_snout', () => new THREE.ConeGeometry(0.08, 0.22, 7).rotateX(Math.PI / 2)), hide, head, 0, -0.03, 0.2);
  const em = M('eyeR', { color: '#ff3020', emissive: '#ff2010', ei: 3 }); mk(geo('eye', () => new THREE.SphereGeometry(0.016, 5, 4)), em, head, 0.07, 0.05, 0.13); mk(GEO.eye, em, head, -0.07, 0.05, 0.13);
  for (const s of [-1, 1]) { const t = mk(geo('q_tusk', () => new THREE.ConeGeometry(0.015, 0.1, 4)), spineM, head, s * 0.05, -0.07, 0.25); t.rotation.x = -2.4; }
  const sg = geo('q_spines', () => { const arr = []; const r = RNG(12); for (let i = 0; i < 40; i++) { const g = new THREE.ConeGeometry(0.018, 0.3 + r() * 0.15, 4); g.translate(0, 0.15, 0); const a = r() * Math.PI - Math.PI / 2, zz = (r() - 0.5) * 0.8; g.rotateZ(a * 0.9); g.rotateX(-0.5 - r() * 0.4); g.translate(Math.sin(a) * 0.22, Math.cos(a) * 0.16, zz); arr.push(g); } return mergeGeometries(arr); });
  if (o.spines !== false) mk(sg, spineM, torso);
  for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, f = i < 2 ? 1 : -1; const l = new THREE.Group(); l.position.set(s * 0.17, -0.1, f * 0.26); torso.add(l); mk(geo('q_leg', () => limb(0.05, 0.035, 0.34)), hide, l); rig.legs.push({ l, ph: (i === 0 || i === 3) ? 0 : Math.PI }); }
  root.scale.setScalar(o.scale || 1); return rig;
}

// ---- procedural animation ----
function animRig(rig, st, dt) {
  // st: {state,t,phase,atk,cast,hurt,dead,deadT,speed}
  const t = st.t;
  if (rig.kind === 'q') {
    const mv = st.state === 'walk' ? 1 : 0; st.phase += dt * (st.speed || 3) * 2.6 * mv;
    rig.legs.forEach(L => L.l.rotation.x = Math.sin(st.phase + L.ph) * 0.7 * mv);
    rig.torso.position.y = 0.42 + Math.abs(Math.sin(st.phase)) * 0.04 * mv;
    rig.head.rotation.x = st.state === 'attack' ? -Math.sin(clamp(st.atk, 0, 1) * Math.PI) * 0.8 : Math.sin(t * 2) * 0.05;
    if (st.dead) { rig.body.rotation.z = lerp(rig.body.rotation.z, Math.PI / 2, Math.min(1, dt * 8)); rig.body.position.y = lerp(rig.body.position.y, 0.1, dt * 6); } else { rig.body.rotation.z = 0; rig.body.position.y = 0; }
    return;
  }
  const isWalk = st.state === 'walk' || st.state === 'run';
  const spd = st.state === 'run' ? 1.5 : 1;
  if (isWalk) st.phase += dt * (st.speed || 3) * 2.4; else st.phase = lerp(st.phase, Math.round(st.phase / Math.PI) * Math.PI, Math.min(1, dt * 6));
  const ph = st.phase, sw = isWalk ? 0.55 * spd : 0;
  const h = rig.hunch || 0;
  // legs
  if (rig.thL) {
    rig.thL.rotation.x = Math.sin(ph) * sw; rig.thR.rotation.x = -Math.sin(ph) * sw;
    rig.knL.rotation.x = Math.max(0, Math.sin(ph - 1.3)) * sw * 1.4 + h * 0.3; rig.knR.rotation.x = Math.max(0, -Math.sin(ph - 1.3)) * sw * 1.4 + h * 0.3;
    if (h) { rig.thL.rotation.x -= h * 0.3; rig.thR.rotation.x -= h * 0.3; }
  }
  const bob = isWalk ? Math.abs(Math.cos(ph)) * 0.05 * spd : Math.sin(t * 1.8) * 0.008;
  rig.hips.position.y = 0.95 - h * 0.12 + bob + (rig.float ? 0.25 + Math.sin(t * 2) * 0.08 : 0);
  rig.spine.rotation.x = h * 0.6 + (isWalk ? 0.08 * spd : 0) + Math.sin(t * 1.8) * 0.015;
  rig.spine.rotation.y = 0; rig.spine.rotation.z = 0;
  // arms default
  let lx = -Math.sin(ph) * sw * 0.8, rx = Math.sin(ph) * sw * 0.8, lz = 0.12, rz = -0.12, lel = -0.25, rel = -0.3;
  if (rig.shieldMesh) { lx = -0.5; lel = -1.1; }
  if (rig.float) { lx = -0.6 + Math.sin(t * 1.3) * 0.1; rx = -0.6 + Math.cos(t * 1.1) * 0.1; lel = -0.6; rel = -0.6; }
  if (st.state === 'attack') {
    const a = clamp(st.atk, 0, 1), e = a < 0.45 ? a / 0.45 : 1 - (a - 0.45) / 0.55;
    if (st.style === 'thrust') { rx = lerp(-0.3, -1.5, e); rel = lerp(-1.2, 0, e); rig.spine.rotation.y = -0.4 * e; }
    else if (st.style === 'claw') { rx = lerp(0.2, -1.6, Math.sin(a * Math.PI)); lx = lerp(0.2, -1.6, Math.sin(Math.min(1, a * 1.3) * Math.PI)); rel = -0.5; lel = -0.5; rig.spine.rotation.x += 0.3 * Math.sin(a * Math.PI); }
    else if (st.style === 'bow') { lx = -1.5; lel = 0; rx = -1.4; rel = -1.5 + a; rig.spine.rotation.y = 0.5; }
    else { // overhead slash
      if (a < 0.4) { const k = a / 0.4; rx = lerp(0, -2.7, k); rel = lerp(-0.3, -0.9, k); rig.spine.rotation.y = lerp(0, 0.5, k); }
      else { const k = Math.min(1, (a - 0.4) / 0.3); rx = lerp(-2.7, 0.3, k * k); rel = lerp(-0.9, -0.1, k); rig.spine.rotation.y = lerp(0.5, -0.4, k); }
      rz = -0.2;
    }
  } else if (st.state === 'cast') {
    const a = clamp(st.cast, 0, 1), e = Math.sin(a * Math.PI);
    rx = lerp(rx, -1.6, e); lx = lerp(lx, -1.4, e); rel = lerp(rel, -0.2, e); lel = lerp(lel, -0.2, e); rz = -0.25 * e; lz = 0.25 * e;
    rig.spine.rotation.x -= 0.15 * e;
  } else if (st.state === 'spin') {
    rx = -1.5; lx = -1.3; rz = -1.1; lz = 1.1; rel = -0.1; lel = -0.2;
  } else if (st.state === 'channel') { rx = -2.6; lx = -2.6; rz = -0.3; lz = 0.3; rel = -0.2; lel = -0.2; }
  if (st.hurt > 0) { rig.spine.rotation.x -= st.hurt * 0.6; rig.neck.rotation.x = -st.hurt * 0.5; } else rig.neck.rotation.x = Math.sin(t * 0.7) * 0.04;
  rig.shL.rotation.set(lx, 0, lz); rig.shR.rotation.set(rx, 0, rz); rig.elL.rotation.x = lel; rig.elR.rotation.x = rel;
  if (rig.cape) rig.cape.rotation.x = 0.12 + (isWalk ? 0.35 * spd : 0.03) + Math.sin(t * 3) * 0.04;
  if (rig.robe && isWalk) rig.robe.rotation.z = Math.sin(ph) * 0.04; else if (rig.robe) rig.robe.rotation.z = 0;
  rig.extra.forEach(E => { E.j.rotation.x = 0.6 + Math.sin(t * 1.6 + E.ph) * 0.25 + (st.state === 'attack' ? -Math.sin(clamp(st.atk, 0, 1) * Math.PI) * 0.9 : 0); E.j2.rotation.z = -E.s * (0.9 + Math.sin(t * 2.1 + E.ph) * 0.2); });
  // death
  if (st.dead) {
    const k = Math.min(1, (st.deadT || 0) / 0.55); rig.body.rotation.x = -k * k * 1.5; rig.body.position.y = k * 0.1; rig.body.position.z = -k * 0.5;
    rig.shL.rotation.x = -2.2 * k; rig.shR.rotation.x = -2.2 * k;
  } else { rig.body.rotation.x = 0; rig.body.position.y = 0; rig.body.position.z = 0; }
}

// ---- class / monster / npc model presets ----
const MODEL_PRESETS = {
  warden: { tabard: '#6a1a14', emblem: '#e0a040', scabbard: true, bulk: 1.18, skin: '#c89474', cloth: '#5a3424', cloth2: '#3b2618', head: 'horned', pauldrons: 'fur', cape: '#4a1814', bareArms: true, greaves: true, metalc: '#8d8a84' },
  emberwitch: { tabard: '#4a1010', emblem: '#ff6a20', bulk: 0.9, female: true, skin: '#e0b89a', cloth: '#2c1c3a', robe: true, robec: '#3a1d2a', head: 'circlet', gem: '#ff5520', hairc: '#2a120c', cape: '#5a1010' },
  bonebinder: { trinkets: true, tabard: '#18241a', emblem: '#9dffb0', bulk: 0.95, skin: '#b8b0a8', cloth: '#1e2420', robe: true, robec: '#151b17', head: 'hood', hoodc: '#1a201b', pauldrons: 'bone', eyes: '#9dffb0' },
  ashling: { scale: 0.62, bulk: 1.0, skin: '#9a3a22', head: 'horns', hunch: 0.7, eyes: '#ffcc33', weapon: 'club', bareArms: true, cloth: '#2a1a10', cloth2: '#2a1a10', armLen: 1.2 },
  hexer: { scale: 0.66, bulk: 0.95, skin: '#7a2a40', head: 'horns', hunch: 0.5, eyes: '#66ccff', weapon: 'staff', wtint: '#ff4020', robe: true, robec: '#2a1030', bareArms: true },
  mirelurch: { scale: 1.08, bulk: 1.35, skin: '#5e6a4a', cloth: '#3a3528', cloth2: '#2c2a20', hunch: 0.4, eyes: '#c8ff60', bareArms: true, armLen: 1.25, claws: true },
  gravebound: { skeleton: true, eyes: '#ff5a30', weapon: 'sword', shield: 'buckler', shieldTint: '#3a2a1a', boneTint: '#e8dcc0' },
  thrall: { skeleton: true, eyes: '#66ff99', weapon: 'sword', shield: 'buckler', shieldTint: '#1f3a2a', boneTint: '#cfe8d4' },
  wraith: { float: true, cloth: '#202a36', robec: '#1a2430', head: 'cowl', hoodc: '#18202c', skin: '#9aa8b8', eyes: '#88ddff', lantern: true, armLen: 1.2, claws: true },
  matriarch: { scale: 2.05, bulk: 1.0, female: true, skin: '#a593a8', cloth: '#2a3320', robe: true, robec: '#1d2a16', head: 'crown', eyes: '#aaff44', claws: true, armLen: 1.35, extraLimbs: true, limbc: '#2a3a18' },
  bloat: { scale: 0.95, bulk: 1.85, skin: '#7a8a4a', cloth: '#3a3a22', cloth2: '#2a2a18', hunch: 0.35, eyes: '#ffee40', bareArms: true, armLen: 1.1, claws: true },
  golem: { scale: 1.45, bulk: 1.7, skin: '#6a5a44', cloth: '#4a3e30', cloth2: '#3a3024', hunch: 0.25, eyes: '#66ff99', bareArms: true, armLen: 1.3, claws: true, head: 'horns' },
  smith: { bulk: 1.3, skin: '#b88464', cloth: '#5a4636', head: 'hair', hairc: '#2a2a2a', apron: true, bareArms: true, weapon: 'hammer' },
  healer: { bulk: 0.9, female: true, skin: '#d8b090', cloth: '#d8d0b8', robe: true, robec: '#c8bfa0', head: 'hood', hoodc: '#9a8c6a', weapon: 'staff', wtint: '#88ffcc' },
  elder: { bulk: 1.0, skin: '#c8a080', cloth: '#3a3a50', robe: true, robec: '#2c2c40', head: 'hair', hairc: '#bbbbbb', weapon: 'staff', wtint: '#ffd080', hunch: 0.25 },
  saltwight: { skeleton: true, salt: true, eyes: '#9ad8ff', weapon: 'polearm', boneTint: '#f4f0e4' },
  glassling: { scale: 0.78, bulk: 0.8, skin: '#a8d8f0', skinTex: 'rock', cloth: '#5a8aa8', cloth2: '#3a6a88', hunch: 0.3, eyes: '#ffffff', bareArms: true, claws: true, crystals: '#9ad8ff', head: 'horns' },
  regent: { scale: 2.0, bulk: 1.05, skin: '#b8d8e8', skinTex: 'rock', cloth: '#d8e4ec', robe: true, robec: '#a8c4d8', head: 'circlet', gem: '#7ad8ff', eyes: '#7ad8ff', crystals: '#bfe8ff', weapon: 'staff', wtint: '#9ad8ff', cape: '#4a7a9a', tabard: '#e8f0f4', emblem: '#7ad8ff' },
  merc_archer: { bulk: 1.0, skin: '#c89474', cloth: '#5a3424', cloth2: '#3b2618', head: 'hood', hoodc: '#4a2a1a', weapon: 'bow', quiver: true, tabard: '#7a2a14', emblem: '#ff8a30', eyes: null },
  merc_guard: { bulk: 1.15, skin: '#b88464', cloth: '#4a2018', head: 'helm', chestMetal: true, weapon: 'polearm', greaves: true, cape: '#5a1c14', tabard: '#7a2a14', emblem: '#e0a040' },
  captain: { bulk: 1.1, skin: '#c8a080', cloth: '#3a2a20', head: 'hair', hairc: '#6a4a30', chestMetal: true, cape: '#7a2a14', scabbard: true, tabard: '#7a2a14', emblem: '#e0a040', greaves: true, female: true },
  guard: { tabard: '#7a1a14', bulk: 1.1, skin: '#c09070', cloth: '#5a1c18', head: 'helm', chestMetal: true, weapon: 'polearm', greaves: true, cape: '#4a1410' }
};
function buildModel(key) { if (key === 'basilisk') return buildQuadruped({ color: '#6a6e5e', scale: 1.45, spines: true }); if (key === 'spinehog') return buildQuadruped({ color: '#5a3a28', scale: 1.0 }); if (key === 'stalker') return buildQuadruped({ color: '#2e3a26', scale: 1.25, spines: false }); if (key === 'scuttler') return buildQuadruped({ color: '#c8b898', scale: 0.95, spines: true }); return buildHumanoid(MODEL_PRESETS[key] || MODEL_PRESETS.ashling); }
function setRigWeapon(rig, vis, tint, shield) {
  if (rig.weapon) { rig.weapon.parent.remove(rig.weapon); rig.weapon = null; }
  if (rig.shieldMesh) { rig.shieldMesh.parent.remove(rig.shieldMesh); rig.shieldMesh = null; }
  if (rig.bowMesh) { rig.bowMesh.parent.remove(rig.bowMesh); rig.bowMesh = null; }
  if (vis === 'bow') { const w = buildWeapon('bow'); rig.handL.add(w); w.rotation.set(0, 0, 0); rig.bowMesh = w; }
  else if (vis) { const w = buildWeapon(vis, tint); rig.handR.add(w); if (vis === 'staff' || vis === 'polearm') { w.rotation.x = 0.25; } else w.rotation.x = Math.PI / 2; rig.weapon = w; }
  if (shield) { const sh = buildShield(shield); rig.elL.add(sh); sh.position.set(-0.07, -0.18, 0.05); sh.rotation.y = -Math.PI / 2 + 0.2; rig.shieldMesh = sh; }
  rig.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
}

// ---- props ----
function buildProp(kind, opt = {}) {
  const g = new THREE.Group();
  const wood = M('wood', { tex: 'wood', color: '#8a6a4a', occ: true }), metal = M('metalP', { tex: 'metal', color: '#6a6a6a', metal: .6, rough: .5, occ: true }), stone = M('stoneP', { tex: 'brick', color: '#a09a90', occ: true }), rock = M('rockP', { tex: 'rock', color: '#9a948a', occ: true });
  switch (kind) {
    case 'torch': { mk(geo('tb', () => new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5).rotateX(-0.6)), metal, g, 0, 1.9, 0.12); mk(geo('tcup', () => new THREE.CylinderGeometry(0.09, 0.05, 0.14, 6)), metal, g, 0, 2.12, 0.25); g.userData.flame = flameSprite(g, 0, 2.38, 0.25, 0.9); g.userData.lightY = 2.4; break; }
    case 'torchpole': { mk(geo('tp', () => new THREE.CylinderGeometry(0.05, 0.07, 2.2, 6).translate(0, 1.1, 0)), wood, g); mk(GEO.tcup || geo('tcup', () => new THREE.CylinderGeometry(0.09, 0.05, 0.14, 6)), metal, g, 0, 2.25, 0); g.userData.flame = flameSprite(g, 0, 2.5, 0, 1); g.userData.lightY = 2.5; break; }
    case 'brazier': { for (let i = 0; i < 3; i++) { const l = mk(geo('bl', () => new THREE.CylinderGeometry(0.03, 0.03, 1.0, 4).translate(0, 0.5, 0)), metal, g); const a = i / 3 * TAU; l.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); l.rotation.z = Math.cos(a) * 0.25; l.rotation.x = -Math.sin(a) * 0.25; }
      mk(geo('bbowl', () => new THREE.LatheGeometry([[0.05, 0], [0.32, 0.1], [0.38, 0.25], [0.34, 0.27]].map(([x, y]) => new THREE.Vector2(x, y)), 10)), metal, g, 0, 0.95, 0); g.userData.flame = flameSprite(g, 0, 1.45, 0, 1.4); g.userData.lightY = 1.6; break; }
    case 'barrel': { const bg = geo('barrel', () => new THREE.LatheGeometry([[0.0, 0], [0.3, 0], [0.36, 0.25], [0.38, 0.45], [0.36, 0.65], [0.3, 0.9], [0, 0.9]].map(([x, y]) => new THREE.Vector2(x, y)), 12)); mk(bg, M('barrelW', { tex: 'wood', color: '#7a5a3a', occ: true }), g);
      for (const y of [0.2, 0.7]) mk(geo('bband', () => new THREE.TorusGeometry(0.37, 0.02, 4, 14).rotateX(Math.PI / 2)), metal, g, 0, y, 0); break; }
    case 'chest': case 'stash': {
      const big = kind === 'stash', s = big ? 1.35 : 1; const wm = M('chestW', { tex: 'wood', color: big ? '#5a3a24' : '#6a4a2a', occ: true }), tm = big ? M('goldP', { tex: 'metal', color: '#b08a3a', metal: .8, rough: .35, occ: true }) : metal;
      mk(geo('cbase' + s, () => new THREE.BoxGeometry(0.9 * s, 0.5 * s, 0.6 * s).translate(0, 0.25 * s, 0)), wm, g);
      const lid = new THREE.Group(); lid.position.set(0, 0.5 * s, -0.3 * s); g.add(lid);
      mk(geo('clid' + s, () => new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.9 * s, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, 0, 0.3 * s)), wm, lid);
      for (const x of [-0.35, 0.35]) mk(geo('ctrim' + s, () => new THREE.BoxGeometry(0.06 * s, 0.52 * s, 0.62 * s).translate(0, 0.25 * s, 0)), tm, g, x * s, 0, 0);
      if (opt.locked) mk(geo('lock', () => new THREE.BoxGeometry(0.12, 0.14, 0.05)), M('goldP', { tex: 'metal', color: '#b08a3a', metal: .8, rough: .35, occ: true }), g, 0, 0.42 * s, 0.32 * s);
      g.userData.lid = lid; break;
    }
    case 'shrine': {
      const c = opt.color || '#66aaff';
      mk(geo('shb', () => new THREE.CylinderGeometry(0.7, 0.85, 0.3, 8).translate(0, 0.15, 0)), stone, g);
      mk(geo('sho', () => new THREE.CylinderGeometry(0.18, 0.32, 1.6, 4).translate(0, 1.1, 0)), stone, g).rotation.y = Math.PI / 4;
      const cr = mk(geo('shc', () => new THREE.OctahedronGeometry(0.2)), M('shg' + c, { color: c, emissive: c, ei: 2.5 }), g, 0, 2.25, 0); g.userData.crystal = cr; g.userData.glow = glowSprite(new THREE.Color(c), 1.6, g, 2.25); break;
    }
    case 'wayshrine': {
      mk(geo('wpb', () => new THREE.CylinderGeometry(1.6, 1.75, 0.22, 16).translate(0, 0.11, 0)), M('wps', { tex: 'flag', color: '#8a8a90' }), g);
      const rm = new THREE.MeshBasicMaterial({ map: TEX.ring, color: 0x5a9aff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      const ring = new THREE.Mesh(geo('wpr', () => new THREE.PlaneGeometry(2.8, 2.8).rotateX(-Math.PI / 2)), rm); ring.position.y = 0.24; g.add(ring); g.userData.ring = ring;
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; const p = mk(geo('wpp', () => new THREE.CylinderGeometry(0.12, 0.16, 1.4, 6).translate(0, 0.7, 0)), stone, g, Math.cos(a) * 1.45, 0.2, Math.sin(a) * 1.45); mk(geo('wpg', () => new THREE.OctahedronGeometry(0.1)), M('wpgm', { color: '#8ab8ff', emissive: '#4a8aff', ei: 2 }), p, 0, 1.55, 0); }
      break;
    }
    case 'tent': {
      const cm = M('tentC', { tex: 'cloth', color: opt.color || '#7a6a50', side: true, occ: true });
      mk(geo('tent', () => new THREE.CylinderGeometry(1.6, 1.6, 3.4, 3, 1, true).rotateZ(Math.PI / 2).rotateX(Math.PI / 6).translate(0, 0.8, 0)), cm, g);
      mk(geo('tpole', () => new THREE.CylinderGeometry(0.05, 0.05, 2.6, 5).translate(0, 1.3, 0)), wood, g, 1.75, 0, 0); mk(GEO.tpole, wood, g, -1.75, 0, 0); break;
    }
    case 'campfire': {
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mk(geo('cfs', () => jitterGeo(new THREE.DodecahedronGeometry(0.16, 0), 0.05, 2)), rock, g, Math.cos(a) * 0.75, 0.08, Math.sin(a) * 0.75); }
      for (let i = 0; i < 4; i++) { const l = mk(geo('cfl', () => new THREE.CylinderGeometry(0.07, 0.08, 1.1, 6).rotateZ(Math.PI / 2)), M('charW', { tex: 'wood', color: '#3a2618' }), g, 0, 0.12, 0); l.rotation.y = i * Math.PI / 4; }
      g.userData.flame = flameSprite(g, 0, 0.6, 0, 2.0); flameSprite(g, 0.2, 0.45, 0.1, 1.2); flameSprite(g, -0.2, 0.42, -0.1, 1.1); g.userData.lightY = 1.2; break;
    }
    case 'palisade': { mk(geo('pal', () => { const a = []; for (let i = 0; i < 3; i++) { const h = 2.6 + (i % 2) * 0.4; const c = new THREE.CylinderGeometry(0.2, 0.22, h, 6).translate((i - 1) * 0.42, h / 2, 0); const tip = new THREE.ConeGeometry(0.2, 0.45, 6).translate((i - 1) * 0.42, h + 0.22, 0); a.push(c, tip); } return mergeGeometries(a); }), wood, g); break; }
    case 'pillar': { mk(geo('pil', () => new THREE.CylinderGeometry(0.36, 0.4, 3.4, 8).translate(0, 1.7, 0)), stone, g); mk(geo('pilb', () => new THREE.BoxGeometry(1.0, 0.3, 1.0).translate(0, 0.15, 0)), stone, g); mk(geo('pilc', () => new THREE.BoxGeometry(0.95, 0.25, 0.95).translate(0, 3.45, 0)), stone, g); break; }
    case 'brokenpillar': { mk(geo('bpil', () => jitterGeo(new THREE.CylinderGeometry(0.36, 0.4, 1.6, 8, 2).translate(0, 0.8, 0), 0.08, 8)), stone, g); mk(GEO.pilb || geo('pilb', () => new THREE.BoxGeometry(1.0, 0.3, 1.0).translate(0, 0.15, 0)), stone, g); const f = mk(geo('bpf', () => new THREE.CylinderGeometry(0.36, 0.36, 1.2, 8)), stone, g, 0.9, 0.36, 0.3); f.rotation.z = Math.PI / 2; f.rotation.y = 0.6; break; }
    case 'arch': { for (const x of [-1.4, 1.4]) mk(geo('archp', () => new THREE.BoxGeometry(0.6, 3.4, 0.6).translate(0, 1.7, 0)), stone, g, x, 0, 0); mk(geo('archt', () => new THREE.BoxGeometry(3.6, 0.6, 0.7).translate(0, 3.6, 0)), stone, g); break; }
    case 'grave': { mk(geo('grave', () => { const s = new THREE.Shape(); s.moveTo(-0.32, 0); s.lineTo(0.32, 0); s.lineTo(0.32, 0.7); s.quadraticCurveTo(0, 1.05, -0.32, 0.7); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }); }), rock, g); g.rotation.z = (Math.random() - 0.5) * 0.25; break; }
    case 'bones': { const bm = M('boneP', { tex: 'bone', color: '#d8cdb0' }); for (let i = 0; i < 5; i++) { const b = mk(geo('bonep', () => new THREE.CylinderGeometry(0.03, 0.03, 0.45, 5)), bm, g, rnd(-0.4, 0.4), 0.04, rnd(-0.4, 0.4)); b.rotation.set(Math.PI / 2, rnd(0, TAU), 0); } mk(geo('skullp', () => new THREE.SphereGeometry(0.11, 8, 6).scale(1, 1.1, 1.15)), bm, g, 0.1, 0.1, 0); break; }
    case 'stairsdown': {
      for (let i = 0; i < 5; i++) mk(geo('step' + i, () => new THREE.BoxGeometry(2.4, 0.2, 0.5).translate(0, -0.1 - i * 0.22, -i * 0.45 + 0.6)), M('stepS', { tex: 'flag', color: '#7a7570' }), g);
      mk(geo('pit', () => new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: 0x000000 }), g, 0, -1.2, -0.6);
      for (const x of [-1.5, 1.5]) mk(GEO.archp || geo('archp', () => new THREE.BoxGeometry(0.6, 3.4, 0.6).translate(0, 1.7, 0)), stone, g, x, 0, -1.2);
      mk(GEO.archt || geo('archt', () => new THREE.BoxGeometry(3.6, 0.6, 0.7).translate(0, 3.6, 0)), stone, g, 0, 0, -1.2); break;
    }
    case 'stairsup': { for (let i = 0; i < 5; i++) mk(geo('ustep' + i, () => new THREE.BoxGeometry(2.2, 0.2 + i * 0.22, 0.45).translate(0, (0.2 + i * 0.22) / 2, -i * 0.45)), M('stepS', { tex: 'flag', color: '#7a7570' }), g); mk(geo('ulight', () => new THREE.PlaneGeometry(2.0, 2.4)), new THREE.MeshBasicMaterial({ color: 0x40382c }), g, 0, 1.6, -2.2); break; }
    case 'gate': { for (const x of [-2.2, 2.2]) mk(geo('gtow', () => new THREE.CylinderGeometry(0.5, 0.6, 4, 6).translate(0, 2, 0)), wood, g, x, 0, 0); mk(geo('gbeam', () => new THREE.BoxGeometry(5, 0.4, 0.4).translate(0, 3.6, 0)), wood, g); break; }
    case 'anvil': { mk(geo('anv', () => { const s = new THREE.Shape(); s.moveTo(-0.4, 0); s.lineTo(0.3, 0); s.lineTo(0.5, 0.08); s.lineTo(0.3, 0.16); s.lineTo(-0.4, 0.16); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false }).translate(0, 0.55, -0.11); }), metal, g); mk(geo('anvb', () => new THREE.CylinderGeometry(0.16, 0.24, 0.55, 6).translate(0, 0.27, 0)), wood, g); break; }
    case 'forge': { mk(geo('forge', () => new THREE.BoxGeometry(1.4, 0.9, 1.0).translate(0, 0.45, 0)), stone, g); mk(geo('coals', () => new THREE.PlaneGeometry(1.1, 0.7).rotateX(-Math.PI / 2)), M('coal', { color: '#ff4a10', emissive: '#ff3a00', ei: 2 }), g, 0, 0.91, 0); g.userData.flame = flameSprite(g, 0, 1.15, 0, 0.9); g.userData.lightY = 1.3; mk(geo('chim', () => new THREE.CylinderGeometry(0.25, 0.35, 2.2, 6).translate(0, 2.0, 0)), stone, g, 0, 0, -0.3); break; }
    case 'thorns': { const tm = M('thornP', { tex: 'wood', color: '#2a3a1a', occ: true }); for (let i = 0; i < 7; i++) { const c = mk(geo('thornb', () => { const gg = new THREE.ConeGeometry(0.12, 1.8, 5, 4); const p = gg.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) + 0.9; p.setX(k, p.getX(k) + Math.sin(y * 3) * 0.12); } gg.computeVertexNormals(); return gg.translate(0, 0.9, 0); }), tm, g, rnd(-0.5, 0.5), 0, rnd(-0.5, 0.5)); c.rotation.set(rnd(-0.6, 0.6), rnd(0, TAU), rnd(-0.6, 0.6)); c.scale.setScalar(rnd(0.6, 1.3)); } break; }
    case 'crate': { mk(geo('crate', () => new THREE.BoxGeometry(0.8, 0.8, 0.8).translate(0, 0.4, 0)), M('crateW', { tex: 'wood', color: '#7a5a3a', occ: true }), g); break; }
    case 'cart': { mk(geo('cartb', () => new THREE.BoxGeometry(1.6, 0.5, 1.0).translate(0, 0.75, 0)), wood, g); for (const z of [-0.55, 0.55]) mk(geo('wheel', () => new THREE.CylinderGeometry(0.45, 0.45, 0.1, 10).rotateX(Math.PI / 2)), wood, g, 0.2, 0.45, z); break; }
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
