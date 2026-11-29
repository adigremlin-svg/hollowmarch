// ===================== v14: nine new Bonebinder skills (rows 3-5 of each branch) =====================
Object.assign(SKILLS, {
  // Bone
  ossuaryward: { name: 'Ossuary Ward', cls: 'bonebinder', branch: 0, row: 3, req: 10, pre: 'corpseburst', type: 'active', mana: l => 10 + l, desc: l => `Wrap yourself in orbiting bone for 40s. It absorbs the next ${30 + 18 * l} damage (more with bone damage bonuses).` },
  marrowrot: { name: 'Marrow Rot', cls: 'bonebinder', branch: 0, row: 4, req: 14, pre: 'ossuaryward', type: 'passive', desc: l => `Passive: Marrow Lance and Corpse Burst leave rot that deals ${6 + 6 * l} poison damage over 3 seconds.` },
  ribcage: { name: 'Rib Cage', cls: 'bonebinder', branch: 0, row: 5, req: 18, pre: 'marrowrot', type: 'active', mana: l => 14 + l, desc: l => `Raise a cage of ribs around foes within ${(1.6 + 0.1 * l).toFixed(1)} yards of the cursor. They cannot move or attack for ${(2 + 0.25 * l).toFixed(1)}s (bosses a third as long).` },
  // Graves
  gravechanter: { name: 'Grave Chanter', cls: 'bonebinder', branch: 1, row: 3, req: 10, pre: 'gravegolem', type: 'active', mana: l => 12 + l, desc: l => `Raise a skeletal chanter at the cursor, no corpse needed. It hurls fire, frost or rot from range for ${3 + 3 * l}-${6 + 5 * l} damage. Up to ${1 + Math.floor(l / 3)} chanters.` },
  golemforge: { name: 'Golem Forging', cls: 'bonebinder', branch: 1, row: 4, req: 14, pre: 'gravechanter', type: 'passive', desc: l => `Passive: choose your golem's make in the Skills panel. Bone: its blows splash ${30 + 5 * l}% to nearby foes. Blood: it heals itself and you for ${10 + 3 * l}% of its damage. Iron: double defense and it returns ${40 + 10 * l}% of melee damage.` },
  borrowedgrave: { name: 'Borrowed Grave', cls: 'bonebinder', branch: 1, row: 5, req: 18, pre: 'golemforge', type: 'active', mana: l => 20 + l, desc: l => `Raise a slain foe (champions too, never bosses) to fight for you for ${20 + 2 * l}s with ${60 + 5 * l}% of its life and ${70 + 5 * l}% of its damage. ${1} at a time, 2 from level 10.` },
  // Hexes
  hexdread: { name: 'Hex of Dread', cls: 'bonebinder', branch: 2, row: 3, req: 10, pre: 'withering', type: 'active', mana: () => 9, desc: l => `Curse foes in a ${(3 + 0.3 * l).toFixed(1)}-yard radius. They flee in terror for ${(3 + 0.3 * l).toFixed(1)}s (unique foes half as long, bosses are immune).` },
  hexleech: { name: 'Hex of the Leech', cls: 'bonebinder', branch: 2, row: 4, req: 14, pre: 'hexdread', type: 'active', mana: () => 8, desc: l => `Curse foes in a ${(3 + 0.3 * l).toFixed(1)}-yard radius for ${8 + l}s. Every hit on them, yours or your minions', heals the attacker for ${3 + l}% of the damage.` },
  nightofgraves: { name: 'Night of Graves', cls: 'bonebinder', branch: 2, row: 5, req: 24, pre: 'hexleech', type: 'active', mana: l => 30 + l, desc: l => `Ultimate, 45s cooldown. Skeletal hands claw up around you for 3 seconds in a ${(7 + 0.2 * l).toFixed(1)}-yard ring, dealing ${8 + 6 * l}-${14 + 9 * l} physical and magic damage per wave and holding foes in place.` },
});
Object.assign(SKILL_ICON_BODY, {
  ossuaryward: `<circle cx="24" cy="24" r="15" fill="none" stroke="#eadfc0" stroke-width="3" stroke-dasharray="6 4"/><circle cx="24" cy="24" r="7" fill="#9fffc0" opacity=".7"/><path d="M24 4 L27 10 L21 10Z M24 44 L27 38 L21 38Z M4 24 L10 21 L10 27Z M44 24 L38 21 L38 27Z" fill="#eadfc0"/>`,
  marrowrot: `<path d="M8 40 L36 12" stroke="#eadfc0" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="12" r="5" fill="#eadfc0"/><circle cx="16" cy="22" r="4" fill="#7aff40" opacity=".8"/><circle cx="26" cy="34" r="5" fill="#5ad020" opacity=".8"/><circle cx="34" cy="26" r="3" fill="#9aff60" opacity=".8"/>`,
  ribcage: `<path d="M10 42 Q6 24 14 8 M18 42 Q15 24 20 6 M30 42 Q33 24 28 6 M38 42 Q42 24 34 8" stroke="#eadfc0" stroke-width="3" fill="none"/><path d="M8 42 H40" stroke="#eadfc0" stroke-width="3"/><circle cx="24" cy="28" r="5" fill="#ff5040"/>`,
  gravechanter: `<circle cx="24" cy="16" r="8" fill="#eadfc0"/><circle cx="21" cy="15" r="2" fill="#ff7020"/><circle cx="27" cy="15" r="2" fill="#ff7020"/><path d="M14 44 L18 26 H30 L34 44Z" fill="#2a3a2a"/><circle cx="38" cy="22" r="5" fill="#ff8a30"/><circle cx="10" cy="24" r="4" fill="#9ad8ff"/>`,
  golemforge: `<rect x="12" y="10" width="24" height="26" rx="4" fill="#7a6a54"/><circle cx="19" cy="20" r="3" fill="#66ff99"/><circle cx="29" cy="20" r="3" fill="#66ff99"/><path d="M6 42 H42 L36 36 H12Z" fill="#9a9aa4"/><path d="M24 2 L28 10 H20Z" fill="#c02020"/>`,
  borrowedgrave: `<path d="M12 44 V20 Q12 8 24 8 Q36 8 36 20 V44Z" fill="#4a4a52"/><path d="M18 30 Q24 18 30 30" stroke="#66ff99" stroke-width="3" fill="none"/><circle cx="24" cy="18" r="4" fill="#66ff99"/><path d="M10 44 H38" stroke="#2a2a30" stroke-width="3"/>`,
  hexdread: `<path d="M4 24 Q24 4 44 24 Q24 44 4 24Z" fill="#1a0a2a" stroke="#a050ff" stroke-width="2"/><path d="M16 18 L22 24 M32 18 L26 24" stroke="#e0c0ff" stroke-width="2"/><ellipse cx="24" cy="31" rx="5" ry="6" fill="#000" stroke="#e0c0ff"/>`,
  hexleech: `<path d="M8 30 Q16 10 26 18 Q36 26 40 14" stroke="#c02030" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="40" cy="14" r="4" fill="#ff4050"/><path d="M14 40 Q24 34 34 40" stroke="#ff4050" stroke-width="3" fill="none"/>`,
  nightofgraves: `<rect width="48" height="48" fill="#06080a"/><circle cx="36" cy="10" r="5" fill="#e8e0c0"/><path d="M8 44 V30 M8 30 L5 26 M8 30 L11 25 M20 44 V26 M20 26 L17 21 M20 26 L23 20 M32 44 V32 M32 32 L29 28 M32 32 L35 27 M42 44 V34" stroke="#eadfc0" stroke-width="3" stroke-linecap="round"/>`,
});

// ---- Bone ----
EXTRA_SKILLS.ossuaryward = (p, L, S) => { p.ward = { hp: Math.round((30 + 18 * L) * (1 + (S.boneDmgPct || 0) / 200)), until: G.time + 40 }; p.wardMax = p.ward.hp; FX.ring(p.x, p.z, 0xeadfc0, 2.2, 0.5); FX.burst(p.x, 1.2, p.z, 0xeadfc0, 40, 3, { size: 0.35 }); AudioSys.play('bone'); };
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) {
  const p = G.player, W = p && p.ward; if (!W || W.until < G.time || W.hp <= 0 || p.dead) return orig(pkt, src);
  const raw = (pkt.phys || 0) + (pkt.fire || 0) + (pkt.cold || 0) + (pkt.light || 0) + (pkt.magic || 0); if (raw <= 0) return orig(pkt, src);
  const take = Math.min(W.hp, raw), k = (raw - take) / raw; W.hp -= take; FX.bone(p.x, p.z, 4); if (W.hp <= 0) { p.ward = null; FX.burst(p.x, 1.2, p.z, 0xeadfc0, 30, 5, { size: 0.3 }); AudioSys.play('bone', 0.7); }
  if (k <= 0.001) { UI.floatText(p.x, 2.2, p.z, 'warded', '#eadfc0'); return 0; }
  const q = { ...pkt }; for (const key of ['phys', 'fire', 'cold', 'light', 'magic']) if (q[key]) q[key] *= k; return orig(q, src);
});
// Marrow Rot: bone lances and corpse bursts carry poison
spawnProjectile = wrap(spawnProjectile, function (orig, o) { const p = G.player; if (p && o.owner === p && o.kind === 'bonelance') { const R = skillLvl(p, 'marrowrot'); if (R) o = { ...o, pkt: { ...o.pkt, pois: 6 + 6 * R } }; }
  if (o.owner && o.owner.chanter) { const e = o.owner.chanter, dmg = irnd(o.owner.dmg[0], o.owner.dmg[1]); o = { ...o, kind: e === 'fire' ? 'firebolt' : e === 'cold' ? 'iceshard' : 'blight', speed: 16, pkt: e === 'fire' ? { fire: dmg } : e === 'cold' ? { cold: dmg, chill: 1.5 } : { pois: dmg * 2, magic: Math.round(dmg / 2) } }; }
  return orig(o); });
let rotPkt = 0;
castSkillEffect = wrap(castSkillEffect, function (orig, p, id, ...a) { if (id === 'corpseburst') rotPkt = skillLvl(p, 'marrowrot') ? 6 + 6 * skillLvl(p, 'marrowrot') : 0; try { return orig(p, id, ...a); } finally { rotPkt = 0; } });
EXTRA_SKILLS.ribcage = (p, L, S, tx, tz) => {
  const rad = 1.6 + 0.1 * L, dur = 2 + 0.25 * L; let n = 0; AudioSys.play('bone'); AudioSys.play('slam', 0.4);
  for (const m of G.zone.monsters) { if (m.dead || Math.hypot(m.x - tx, m.z - tz) > rad + m.rad) continue; const t = m.boss ? dur / 3 : dur; m.status.stun = Math.max(m.status.stun, t); m.busy = 0; if (m.state === 'idle') m.state = 'chase'; buildCage(m, t); n++; }
  if (!n) { FX.ring(tx, tz, 0xeadfc0, rad, 0.4); buildCage({ x: tx, z: tz, rad: 0.6, boss: false }, 1.2); }
};
function buildCage(m, t) {
  const g = new THREE.Group(), r = Math.max(0.55, m.rad * 1.3), h = m.boss ? 3.6 : 2.0, mat = M('cageBone', { tex: 'bone', color: '#e8dcc0' });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = mk(geo('rib', () => new THREE.CylinderGeometry(0.035, 0.06, 1, 5)), mat, g, Math.cos(a) * r, h / 2, Math.sin(a) * r); b.scale.y = h; b.rotation.z = Math.cos(a) * 0.12; b.rotation.x = -Math.sin(a) * 0.12; }
  const top = mk(geo('ribTop', () => new THREE.TorusGeometry(1, 0.05, 5, 16).rotateX(Math.PI / 2)), mat, g, 0, h, 0); top.scale.setScalar(r * 0.75);
  g.position.set(m.x, 0, m.z); g.scale.y = 0.01; const zone = G.zone; zone.group.add(g); FX.burst(m.x, 0.3, m.z, 0xeadfc0, 16, 3, { size: 0.3 });
  const t0 = G.time; (G.cages = G.cages || []).push({ g, t0, t, zone, m });
}
function updateCages() { if (!G.cages) return; for (let i = G.cages.length - 1; i >= 0; i--) { const C = G.cages[i], age = G.time - C.t0; if (C.zone !== G.zone || age > C.t || (C.m.dead && C.m.type === 'monster')) { C.zone.group.remove(C.g); G.cages.splice(i, 1); continue; } C.g.scale.y = Math.min(1, age * 6); if (C.m.x !== undefined) C.g.position.set(C.m.x, 0, C.m.z); } }

// ---- Graves ----
const corpseNear = (tx, tz, champ) => G.zone.monsters.filter(m => m.dead && !m.raised && !m.boss && Math.hypot(m.x - tx, m.z - tz) < 4).sort((a, b) => Math.hypot(a.x - tx, a.z - tz) - Math.hypot(b.x - tx, b.z - tz))[0];
const ELEM_COL = { fire: 0xff7a20, cold: 0x7ad0ff, rot: 0x7aff40 };
EXTRA_SKILLS.gravechanter = (p, L, S, tx, tz) => {
  let c = corpseNear(tx, tz); if (c) { c.raised = true; G.zone.group.remove(c.mesh); } else { const dd = Math.hypot(tx - p.x, tz - p.z) || 1, r = Math.min(dd, 6); let X = p.x + (tx - p.x) / dd * r, Z = p.z + (tz - p.z) / dd * r; if (!circleFree(X, Z, 0.4)) { X = p.x; Z = p.z; } c = { x: X, z: Z }; } const max = 1 + Math.floor(L / 3), alive = G.summons.filter(s => s.chanter && !s.dead); if (alive.length >= max) { const o = alive[0]; o.dead = true; o.anim.dead = true; o.deathT = G.time - 50; }
  const a = spawnThrall(c.x, c.z, L); const e = pick(['fire', 'cold', 'rot']); a.chanter = e; a.ranged = true; a.name = 'Grave Chanter'; a.life = a.maxLife = Math.round(a.maxLife * 0.7); a.dmg = [3 + 3 * L, 6 + 5 * L]; a.anim.style = 'cast';
  const gs = glowSprite(ELEM_COL[e], 0.9, a.rig.root, 1.9); gs.material.opacity = 0.7; FX.burst(c.x, 0.4, c.z, ELEM_COL[e], 40, 3, { up: 2, size: 0.35, grav: -1 }); AudioSys.play('raise');
};
const GOLEM_KINDS = { bone: { name: 'Bone', col: '#e8dcc0' }, blood: { name: 'Blood', col: '#b02828' }, iron: { name: 'Iron', col: '#9aa0aa' } };
spawnGolem = wrap(spawnGolem, function (orig, x, z, L) {
  const a = orig(x, z, L), p = G.player, F = skillLvl(p, 'golemforge'); if (!F || !a) return a; const k = p.golemKind || 'bone'; a.forge = k; a.forgeL = F; a.name = GOLEM_KINDS[k].name + ' Golem';
  if (k === 'bone') a.dmg = a.dmg.map(v => Math.round(v * 1.25)); if (k === 'iron') { a.def *= 2; a.life = a.maxLife = Math.round(a.maxLife * 1.3); }
  const tint = new THREE.Color(GOLEM_KINDS[k].col); a.rig.root.traverse(o => { if (o.isMesh && o.material && o.material.color && !o.material.transparent) { o.material = o.material.clone(); o.material.color.lerp(tint, 0.55); } }); return a;
});
let splashing = false;
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) {
  const p = G.player; if (rotPkt && src === p && !pkt.pois) pkt = { ...pkt, pois: rotPkt };
  const total = orig(m, pkt, src) || 0; if (!total || !src) return total;
  if (m.status && m.status.leech > 0 && (src === p || src.type === 'ally')) { const h = total * m.status.leechP / 100; if (src === p) p.life = Math.min(p.S.maxLife, p.life + h); else { src.life = Math.min(src.maxLife, src.life + h); p.life = Math.min(p.S.maxLife, p.life + h * 0.25); } }
  if (src.forge === 'blood') { const h = total * (10 + 3 * src.forgeL) / 100; src.life = Math.min(src.maxLife, src.life + h); p.life = Math.min(p.S.maxLife, p.life + h); }
  if (src.forge === 'bone' && !splashing) { splashing = true; try { const v = total * (30 + 5 * src.forgeL) / 100; for (const o of G.zone.monsters) if (o !== m && !o.dead && Math.hypot(o.x - m.x, o.z - m.z) < 2.2) orig(o, { phys: v }, src); } finally { splashing = false; } }
  return total;
});
damageAlly = wrap(damageAlly, function (orig, a, pkt, src) { const l0 = a.life; const r = orig(a, pkt, src); if (a.forge === 'iron' && src && src.type === 'monster' && !src.dead && pkt.melee) { const d = Math.max(0, l0 - a.life); if (d > 0) damageMonster(src, { phys: d * (40 + 10 * a.forgeL) / 100 }, a); } return r; });
EXTRA_SKILLS.borrowedgrave = (p, L, S, tx, tz) => {
  const c = corpseNear(tx, tz); if (!c) { toast('Borrowed Grave needs a corpse near the cursor.', '#9be39d'); p.mana += skillMana('borrowedgrave', p); return; }
  c.raised = true; G.zone.group.remove(c.mesh); const max = L >= 10 ? 2 : 1, alive = G.summons.filter(s => s.borrowed && !s.dead); if (alive.length >= max) { const o = alive[0]; o.dead = true; o.anim.dead = true; o.deathT = G.time - 50; }
  const rig = buildModel(c.D.model); if (c.champ || c.unique) rig.root.scale.multiplyScalar(c.unique ? 1.22 : 1.12);
  const a = { type: 'ally', borrowed: true, name: 'Borrowed ' + c.name, team: 'p', rig, mesh: rig.root, x: c.x, z: c.z, rot: c.rot, rad: c.rad, life: Math.round(c.maxLife * (0.6 + 0.05 * L)), maxLife: 0, dmg: c.dmg.map(v => Math.max(1, Math.round(v * (0.7 + 0.05 * L)))), ar: c.ar, def: c.def, lvl: c.lvl, anim: newAnim(), cd: 0, busy: 0, target: null, until: G.time + 20 + 2 * L };
  a.maxLife = a.life; a.anim.style = c.anim.style; const gs = glowSprite(0x66ff99, 1.6, rig.root, 1.0); gs.material.opacity = 0.35; rig.root.position.set(a.x, 0, a.z); scene.add(rig.root); G.summons.push(a);
  FX.burst(c.x, 0.5, c.z, 0x66ff99, 50, 4, { up: 2, size: 0.4, grav: -1 }); FX.ring(c.x, c.z, 0x66ff99, 2, 0.5); AudioSys.play('raise'); AudioSys.play('hex', 0.5);
};
updateSummons = wrap(updateSummons, function (orig, dt) { for (const a of G.summons) if (a.borrowed && !a.dead && a.until < G.time) { a.dead = true; a.anim.dead = true; a.anim.deadT = 0; a.deathT = G.time; FX.burst(a.x, 0.8, a.z, 0x66ff99, 24, 3, { size: 0.3 }); } return orig(dt); });

// ---- Hexes ----
EXTRA_SKILLS.hexdread = (p, L, S, tx, tz) => {
  const rad = (3 + 0.3 * L) * (1 + 0.1 * skillLvl(p, 'dreadlore')), dur = 3 + 0.3 * L; FX.ring(tx, tz, 0xa050ff, rad, 0.6, { r0: rad * 0.2 }); FX.burst(tx, 0.6, tz, 0x6a20c0, 40, 3, { size: 0.45, normal: true, grav: -1 }); AudioSys.play('hex'); AudioSys.play('roar', 0.3);
  for (const m of G.zone.monsters) if (!m.dead && !m.boss && Math.hypot(m.x - tx, m.z - tz) < rad + m.rad) { m.status.fear = m.unique ? dur / 2 : dur; m.busy = 0; m.onFire = null; if (m.state === 'idle') m.state = 'chase'; }
};
EXTRA_SKILLS.hexleech = (p, L, S, tx, tz) => {
  const rad = (3 + 0.3 * L) * (1 + 0.1 * skillLvl(p, 'dreadlore')); FX.ring(tx, tz, 0xc02030, rad, 0.6, { r0: rad * 0.2 }); FX.burst(tx, 0.6, tz, 0xff3040, 40, 3, { size: 0.4, grav: -1 }); AudioSys.play('hex');
  for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - tx, m.z - tz) < rad + m.rad) { m.status.leech = 8 + L; m.status.leechP = 3 + L; if (m.state === 'idle') m.state = 'chase'; }
};
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  const st = m.status; if (m.dead || !st) return orig(m, dt);
  if (st.leech > 0) { st.leech -= dt; if (Math.random() < dt * 3) FX.norm.emit(m.x + rnd(-.3, .3), rnd(0.8, 1.8), m.z + rnd(-.3, .3), 0, 0.6, 0, 0xc02030, 0.22, 0.7); }
  if (!(st.fear > 0) || st.stun > 0) return orig(m, dt);
  // terrified: run from the hero; ailments keep ticking
  st.fear -= dt; const p = G.player, A = m.anim; A.t += dt; if (A.hurt > 0) A.hurt -= dt * 2.5;
  if (st.chill > 0) st.chill -= dt; if (st.hex > 0) st.hex -= dt; if (st.weak > 0) st.weak -= dt;
  if (st.pois) { m.life -= st.pois.dps * dt; st.pois.t -= dt; if (st.pois.t <= 0) st.pois = null; } if (st.wither > 0) { st.wither -= dt; m.life -= (2 + 2 * st.witherL) * dt; }
  if (m.life <= 0) { killMonster(m, p); return; }
  m.busy = 0; m.onFire = null; const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || 1, spd = m.spd * 0.85 * (st.chill > 0 ? 0.5 : 1);
  moveCircle(m, dx / d * spd * dt, dz / d * spd * dt); m.rot = angleLerp(m.rot, Math.atan2(dx, dz), Math.min(1, dt * 10)); A.state = 'walk'; A.speed = spd;
  if (Math.random() < dt * 3) FX.norm.emit(m.x, 2.2 * (m.unique ? 1.3 : 1), m.z, 0, 0.5, 0, 0xa050ff, 0.3, 0.6);
  if (m.mesh.visible) { m.mesh.position.set(m.x, 0, m.z); m.mesh.rotation.y = m.rot; animRig(m.rig, A, dt); }
});
EXTRA_SKILLS.nightofgraves = (p, L, S) => {
  p.ultCD = G.time + 45; const rad = 7 + 0.2 * L, k = 1 + (S.boneDmgPct || 0) / 100, zid = G.zone.id; G.shake = 0.3; AudioSys.play('raise'); AudioSys.play('bell', 0.8); FX.ring(p.x, p.z, 0x66ff99, rad, 0.8); FX.telegraph(p.x, p.z, rad, 0.4, 0x66ff99);
  for (let w = 0; w < 6; w++) later(0.3 + w * 0.5, () => { if (!G.zone || G.zone.id !== zid || !G.player) return; const P = G.player;
    for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * rad, X = P.x + Math.cos(a) * r, Z = P.z + Math.sin(a) * r; FX.burst(X, 0.2, Z, 0xeadfc0, 8, 3, { up: 2.5, size: 0.3, grav: 9, normal: true }); FX.add.emit(X, 0.4, Z, 0, 5, 0, 0x66ff99, 0.5, 0.4); }
    AudioSys.play('bone', 0.6); for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - P.x, m.z - P.z) < rad + m.rad) { const v = irnd(8 + 6 * L, 14 + 9 * L) * k; damageMonster(m, { phys: v / 2, magic: v / 2 }, P); if (!m.dead) m.status.stun = Math.max(m.status.stun, m.boss ? 0.2 : 0.6); } });
};
canUseSkill = wrap(canUseSkill, function (orig, p, id, quiet) { if (id === 'nightofgraves' && p.ultCD > G.time) { if (!quiet && (!p._ucT || G.time - p._ucT > 1)) { p._ucT = G.time; toast(`Night of Graves returns in ${Math.ceil(p.ultCD - G.time)}s.`, '#9be39d'); AudioSys.play('error'); } return false; } return orig(p, id, quiet); });

// ---- per frame: ward visuals, cages ----
updateV6 = wrap(updateV6, function (orig, dt) { orig(dt); const p = G.player; if (!p) return; updateCages();
  if (p.ward) { if (p.ward.until < G.time) p.ward = null; else if (Math.random() < dt * 14) { const a = G.time * 3 + Math.random() * TAU; FX.add.emit(p.x + Math.cos(a) * 0.8, 1 + Math.sin(G.time * 5) * 0.3, p.z + Math.sin(a) * 0.8, 0, 0, 0, (p.ward.col || 0xeadfc0), 0.18, 0.35); } } });

// ---- Skills panel: golem make picker ----
UI.renderSkills = wrap(UI.renderSkills, function (orig) { orig.call(this); const p = G.player; if (!p || p.cls !== 'bonebinder' || !skillLvl(p, 'golemforge')) return; const el = $('#pSkill .tree'); if (!el) return;
  const cur = p.golemKind || 'bone'; el.insertAdjacentHTML('afterend', `<div class="golemk"><b>Golem make</b>${Object.entries(GOLEM_KINDS).map(([k, g]) => `<button class="btn${k === cur ? ' on' : ''}" data-gk="${k}" style="color:${g.col}">${g.name}</button>`).join('')}</div>`);
  $$('#pSkill [data-gk]').forEach(b => b.onclick = () => { p.golemKind = b.dataset.gk; AudioSys.play('click'); toast(`Your next golem will be ${GOLEM_KINDS[p.golemKind].name.toLowerCase()}.`, GOLEM_KINDS[p.golemKind].col); this.renderSkills(); }); });
