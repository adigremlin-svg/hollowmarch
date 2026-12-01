// ===================== v65: boss phases and telegraphed attacks =====================
// Vharra and Ozrael get three phases of their own (a short pause and a roar at each change). The Hollow King, the
// Unwept Crown and the Ashen Sovereign keep their phases and learn new telegraphed moves. The five quest foes get two
// phases, and every named foe and Rift Guardian gets one telegraphed move. Every move shows where it lands before it hits.
const BMX = {
  lines: [],
  // a strip on the ground from (x1,z1) to (x2,z2), w wide, that fills from the caster outward, then strikes
  line(x1, z1, x2, z2, w, dur, col, onDone) {
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz) || 0.01, g = geo('bmxLine', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0));
    const mk = op => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x1, 0.07, z1); m.rotation.y = -Math.atan2(dz, dx); scene.add(m); return m; };
    const base = mk(0.14), fill = mk(0.3); base.scale.set(L, 1, w); fill.scale.set(0.01, 1, w);
    this.lines.push({ base, fill, L, t: 0, dur, onDone });
  },
  update(dt) { for (let i = this.lines.length - 1; i >= 0; i--) { const E = this.lines[i]; E.t += dt; const k = Math.min(1, E.t / E.dur); E.fill.scale.x = Math.max(0.01, E.L * k); E.fill.material.opacity = 0.16 + k * 0.26; E.base.material.opacity = 0.1 + 0.08 * Math.sin(E.t * 18);
      if (k >= 1) { this.drop(E); this.lines.splice(i, 1); try { E.onDone && E.onDone(); } catch (e) { console.warn('bmx', e); } } } },
  drop(E) { scene.remove(E.base); scene.remove(E.fill); E.base.material.dispose(); E.fill.material.dispose(); },
  clear() { this.lines.forEach(E => this.drop(E)); this.lines = []; },
  seg(px, pz, x1, z1, x2, z2) { const dx = x2 - x1, dz = z2 - z1, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / l2)); return Math.hypot(px - (x1 + dx * t), pz - (z1 + dz * t)); },
  pkt(m, el, k = 1) { const lv = m.lvl; return () => { const o = { phys: Math.round(irnd(m.dmg[0], m.dmg[1]) * (k < 1 ? 0.85 : 1)) }; o[el] = Math.round(irnd(lv * 2, lv * 4) * k); if (el === 'cold') o.chill = 1.5; return o; }; },
  cast(m, t, style) { m.busy = t; m.busyMax = t; m.fired = true; if (style) { m.anim.state = 'attack'; m.anim.atk = 0; m.anim.style = style; } else { m.anim.state = 'cast'; m.anim.cast = 0; } },
  // fan of strips aimed at the player
  fan(m, n, spread, len, col, pktF, w = 1.6, dur = 1.0) { const p = G.player, zone = G.zone, a0 = Math.atan2(p.z - m.z, p.x - m.x), X = m.x, Z = m.z; this.cast(m, 0.8);
    AudioSys.play('roar', 0.35);
    for (let i = 0; i < n; i++) { const a = a0 + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), x2 = X + Math.cos(a) * len, z2 = Z + Math.sin(a) * len;
      this.line(X, Z, x2, z2, w, dur, col, () => { if (G.zone !== zone || m.dead) return; for (let s = 0; s <= 6; s++) { const k = s / 6; FX.burst(lerp(X, x2, k), 0.4, lerp(Z, z2, k), col, 8, 4, { size: 0.35 }); } AudioSys.play('slam', 0.5);
        if (this.seg(p.x, p.z, X, Z, x2, z2) < w / 2 + 0.3) damagePlayer(pktF(), m); G.summons.forEach(s => { if (!s.dead && this.seg(s.x, s.z, X, Z, x2, z2) < w / 2 + 0.3) damageAlly(s, pktF(), m); }); }); } },
  // strips in every direction around the caster (rotating between casts)
  star(m, n, len, col, pktF, w = 1.4, dur = 1.1) { const zone = G.zone, X = m.x, Z = m.z, p = G.player; m._starA = (m._starA || 0) + Math.PI / n; this.cast(m, 0.9); AudioSys.play('frost', 0.6);
    for (let i = 0; i < n; i++) { const a = m._starA + i / n * TAU, x2 = X + Math.cos(a) * len, z2 = Z + Math.sin(a) * len;
      this.line(X, Z, x2, z2, w, dur, col, () => { if (G.zone !== zone || m.dead) return; for (let s = 1; s <= 5; s++) { const k = s / 5; FX.burst(lerp(X, x2, k), 0.5, lerp(Z, z2, k), col, 6, 4, { size: 0.3 }); }
        if (this.seg(p.x, p.z, X, Z, x2, z2) < w / 2 + 0.3) damagePlayer(pktF(), m); }); } },
  // a ring of blasts around the player with one opening: get out through the gap
  cage(m, col, pktF, dur = 1.6) { const p = G.player, cx = p.x, cz = p.z, n = 9, R = 3.2, r = 1.55, gap = Math.floor(Math.random() * n); this.cast(m, 0.8); AudioSys.play('poison', 0.6);
    meteor(m, cx, cz, col, pktF, r, dur); for (let i = 0; i < n; i++) { if (i === gap || i === (gap + 1) % n) continue; const a = i / n * TAU; meteor(m, cx + Math.cos(a) * R, cz + Math.sin(a) * R, col, pktF, r, dur); } },
  // crouch, leap at where the player stands, and crash down
  leap(m, col, pktF, r = 3) { const p = G.player, zone = G.zone, tx = p.x, tz = p.z; if (!circleFree(tx, tz, m.rad || 0.6)) return false; this.cast(m, 1.4, 'claw'); AudioSys.play('roar', 0.5);
    FX.telegraph(tx, tz, r, 1.15, col, () => { if (G.zone !== zone || m.dead) return; FX.burst(tx, 0.5, tz, col, 70, 8, { size: 0.5 }); FX.burst(tx, 0.3, tz, 0x3a2a1a, 40, 6, { normal: true, size: 0.4, grav: 12 }); FX.ring(tx, tz, col, r + 0.3, 0.45); FX.decal && FX.decal(tx, tz, 'scorch'); AudioSys.play('slam'); G.shake = 0.45;
      if (Math.hypot(p.x - tx, p.z - tz) < r) damagePlayer(pktF(), m); G.summons.forEach(s => { if (!s.dead && Math.hypot(s.x - tx, s.z - tz) < r) damageAlly(s, pktF(), m); }); });
    later(0.55, () => { if (G.zone !== zone || m.dead) return; m._leap = { x0: m.x, z0: m.z, x1: tx, z1: tz, t: 0, dur: 0.6 }; m.rot = Math.atan2(tx - m.x, tz - m.z); }); return true; },
  // short pause, roar and shock ring between phases; the foe can't be hurt meanwhile
  phase(m, text, col) { m.immune = true; m._bmxIm = true; this.cast(m, 1.6); m.anim.state = 'cast'; AudioSys.play('roar'); G.shake = 0.55; FX.burst(m.x, 1.6, m.z, col, 110, 7, { size: 0.55 }); FX.ring(m.x, m.z, col, 7, 0.9); if (text) toast(text, '#' + col.toString(16).padStart(6, '0'));
    later(1.6, () => { if (m._bmxIm) { m.immune = false; m._bmxIm = false; } }); },
  summon(m, kinds, n = 5) { const zone = G.zone; for (let i = 0; i < n; i++) { const a = i / n * TAU, X = m.x + Math.cos(a) * 3, Z = m.z + Math.sin(a) * 3; if (!circleFree(X, Z, 0.5)) continue; spawnMonster(zone, kinds[i % kinds.length], X, Z, m.lvl - 1).state = 'chase'; } },
};

// ---- Vharra, the Thorn Matriarch ----
function matriarchLogic(m, dt) {
  const p = G.player, hp = m.life / m.maxLife, lv = m.lvl, col = 0x88ff33; m.bossT = (m.bossT || 0) + dt; m.phase = m.phase || 1;
  const thornF = () => ({ phys: irnd(m.dmg[0], m.dmg[1]), pois: irnd(lv * 3, lv * 6) });
  if (m.phase === 1 && hp < 0.66) { m.phase = 2; m.summoned = true; BMX.phase(m, 'Vharra shrieks, and the thorns give up their dead!', 0xaaff44); BMX.summon(m, ['ashling', 'gravebound']); return 1; }
  if (m.phase === 2 && hp < 0.33) { m.phase = 3; m.spd *= 1.2; BMX.phase(m, 'Vharra tears free of her roots. She is coming for you!', 0xaaff44); m.leapT = 1.5; return 1; }
  const enr = m.phase === 3 ? 1.45 : m.phase === 2 ? 1.15 : 1;
  m.slamT = (m.slamT ?? 4) - dt; m.lineT = (m.lineT ?? 2.5) - dt; m.novaT = (m.novaT ?? 8) - dt; m.cageT = (m.cageT ?? 3) - dt; m.leapT = (m.leapT ?? 99) - dt;
  if (m.phase === 3 && m.leapT <= 0) { m.leapT = 7; if (BMX.leap(m, col, thornF, 3.2)) return enr; }
  if (m.phase >= 2 && m.cageT <= 0) { m.cageT = 9 / enr; BMX.cage(m, col, thornF); return enr; }
  if (m.lineT <= 0) { m.lineT = 6.5 / enr; BMX.fan(m, m.phase === 3 ? 5 : 3, 0.9, 11, col, thornF); return enr; }
  if (m.slamT <= 0) { m.slamT = 6 / enr; bossSlam(m, 0xff3a10, () => ({ phys: irnd(m.dmg[0], m.dmg[1]), fire: irnd(lv, lv * 2) }), 3); return enr; }
  if (m.novaT <= 0) { m.novaT = 10 / enr; AudioSys.play('poison'); bossNova(m, 0x66ff22, 8.5, () => ({ pois: lv * 14, phys: lv }), { n: m.phase === 3 ? 10 : 6, kind: 'blight', speed: 7, pkt: () => ({ pois: lv * 6 }) }); return enr; }
  return enr;
}
// ---- Ozrael, the Glass Regent ----
function regentLogic(m, dt) {
  const p = G.player, hp = m.life / m.maxLife, lv = m.lvl, col = 0x8ad8ff; m.bossT = (m.bossT || 0) + dt; m.phase = m.phase || 1;
  const glassF = () => ({ phys: irnd(m.dmg[0], m.dmg[1]), cold: irnd(lv * 2, lv * 4), chill: 2 });
  if (m.phase === 1 && hp < 0.66) { m.phase = 2; m.summoned = true; BMX.phase(m, 'Ozrael sings, and the glass choir answers!', 0x9ad8ff); BMX.summon(m, ['glassling', 'saltwight']); return 1; }
  if (m.phase === 2 && hp < 0.33) { m.phase = 3; m.spd *= 1.15; BMX.phase(m, 'The Prism Throne shatters around Ozrael. The shards are his now!', 0xbfefff); return 1; }
  const enr = m.phase === 3 ? 1.4 : m.phase === 2 ? 1.15 : 1;
  m.slamT = (m.slamT ?? 4) - dt; m.starT = (m.starT ?? 2.5) - dt; m.novaT = (m.novaT ?? 8) - dt; m.rainT = (m.rainT ?? 3) - dt; m.blinkT = (m.blinkT ?? 6) - dt;
  if (m.phase === 3 && m.blinkT <= 0) { m.blinkT = 9; for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, d = rnd(4, 6), X = p.x + Math.cos(a) * d, Z = p.z + Math.sin(a) * d; if (circleFree(X, Z, m.rad)) { FX.burst(m.x, 2, m.z, 0xbfefff, 60, 5); m.x = X; m.z = Z; FX.burst(X, 2, Z, 0xbfefff, 60, 5); AudioSys.play('tele'); BMX.star(m, 8, 9, col, glassF); return enr; } } }
  if (m.starT <= 0) { m.starT = 7 / enr; BMX.star(m, m.phase === 1 ? 4 : 6, 10, col, glassF); return enr; }
  if (m.phase >= 2 && m.rainT <= 0) { m.rainT = 6 / enr; BMX.cast(m, 0.7); AudioSys.play('frost', 0.7); for (let i = 0; i < 5; i++) meteor(m, p.x + rnd(-3, 3), p.z + rnd(-3, 3), 0xbfefff, glassF, 1.9, 1.1 + i * 0.18); return enr; }
  if (m.slamT <= 0) { m.slamT = 6 / enr; bossSlam(m, 0x7ad8ff, glassF, 3); return enr; }
  if (m.novaT <= 0) { m.novaT = 9.5 / enr; AudioSys.play('frost'); bossNova(m, 0x9ad8ff, 8.5, () => ({ magic: lv * 5, cold: lv * 3, chill: 2.5 }), { n: m.phase === 3 ? 14 : 10, kind: 'iceshard', speed: 11, pkt: () => ({ cold: lv * 3, chill: 1.5 }) }); return enr; }
  return enr;
}
BOSS_AI.matriarch = matriarchLogic; BOSS_AI.regent = regentLogic;
// ---- new moves for the three bosses that already had phases ----
BOSS_AI.hollowking = wrap(BOSS_AI.hollowking, function (orig, m, dt) { const r = orig(m, dt); if (m.phase === 2 || m.busy > 0) return r; const F = BMX.pkt(m, 'fire');
  m.fisT = (m.fisT ?? 4) - dt; m.leapT = (m.leapT ?? 6) - dt;
  if (m.phase === 3 && m.leapT <= 0) { m.leapT = 9; BMX.leap(m, 0xff9a3a, F, 3.4); }
  else if (m.fisT <= 0) { m.fisT = m.phase === 3 ? 5.5 : 8; BMX.fan(m, m.phase === 3 ? 3 : 1, 0.7, 12, 0xff9a3a, F, 1.8); }
  return r; });
BOSS_AI.unwept = wrap(BOSS_AI.unwept, function (orig, m, dt) { const r = orig(m, dt); if (m.busy > 0) return r; const F = BMX.pkt(m, 'cold');
  m.crossT = (m.crossT ?? 5) - dt; if (m.crossT <= 0) { m.crossT = m.p3 ? 5.5 : 8; BMX.star(m, m.p3 ? 8 : 4, 11, 0x8ad8ff, F); }
  return r; });
BOSS_AI.sovereign = wrap(BOSS_AI.sovereign, function (orig, m, dt) { const r = orig(m, dt); if (m.phase === 2 || m.busy > 0) return r; const F = BMX.pkt(m, 'fire');
  m.fisT = (m.fisT ?? 3.5) - dt; m.leapT = (m.leapT ?? 5) - dt;
  if (m.phase >= 3 && m.leapT <= 0) { m.leapT = m.phase === 4 ? 7 : 10; BMX.leap(m, 0xff5a10, F, 3.6); }
  else if (m.fisT <= 0) { m.fisT = m.phase === 4 ? 5 : 7; BMX.fan(m, m.phase === 1 ? 2 : m.phase === 3 ? 3 : 5, 0.8, 12, 0xff7a20, F, 1.7); }
  return r; });
// ---- quest foes (two phases) and named foes / Rift Guardians (one telegraphed move) ----
BMX.FOES = {
  salthag: { el: 'cold', col: 0xe8f4ff, moves: ['cage', 'fan'], half: 'Sorrel howls, and the salt rises in a ring!' },
  abbess: { el: 'cold', col: 0x9ad8ff, moves: ['star', 'cage'], half: 'Abbess Morwen\'s voice breaks into a drowning hymn!' },
  skarrow: { el: 'fire', col: 0xff7a20, moves: ['fan', 'leap'], half: 'Skarrow kindles himself. The ground smoulders!' },
  shepherd: { el: 'pois', col: 0xaaff66, moves: ['leap', 'cage'], half: 'Thessaly calls the stone to her!' },
  herald: { el: 'fire', col: 0xff5a10, moves: ['fan', 'cage', 'leap'], half: 'Varok tears open the Scorch. The Herald burns brighter!' },
};
BMX.foe = function (m, dt) {
  let F = this.FOES[m.tag]; const quest = !!F;
  if (!F) { const els = ['fire', 'cold', 'pois', 'light'], h = [...(m.name || m.kind)].reduce((a, c) => a + c.charCodeAt(0), 0); m._bmxMove = m._bmxMove || ['leap', 'fan', 'cage'][h % 3]; F = { el: els[h % 4], col: [0xff7a20, 0x9ad8ff, 0x88ff33, 0xffe060][h % 4], moves: [m._bmxMove] }; }
  const hp = m.life / m.maxLife; if (quest && !m._half && hp < 0.5) { m._half = true; m.spd *= 1.12; this.phase(m, F.half, F.col); return; }
  if (m._bmxT > 0) return; const pk = this.pkt(m, F.el, quest ? 0.75 : 0.6), p = G.player; if (Math.hypot(p.x - m.x, p.z - m.z) > 13) { m._bmxT = 1; return; }
  const mv = F.moves[(m._bmxI = (m._bmxI || 0) + 1) % F.moves.length]; m._bmxT = quest ? (m._half ? 4.5 : 6.5) : 7.5;
  if (mv === 'leap') { if (!this.leap(m, F.col, pk, 2.8)) this.fan(m, 1, 0, 10, F.col, pk); }
  else if (mv === 'cage') this.cage(m, F.col, pk, 1.7);
  else if (mv === 'star') this.star(m, m._half ? 6 : 4, 9, F.col, pk);
  else this.fan(m, quest && m._half ? 3 : quest ? 2 : 1, 0.6, 10, F.col, pk);
};
BMX.TAGS = new Set(['salthag', 'abbess', 'skarrow', 'shepherd', 'herald', 'mini', 'guardian']);
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  const L = m._leap; if (L && !m.dead) { L.t += dt; const k = Math.min(1, L.t / L.dur); m.x = lerp(L.x0, L.x1, k); m.z = lerp(L.z0, L.z1, k); if (k >= 1) m._leap = null; }
  const r = orig(m, dt);
  try { if (L && m.mesh && m.mesh.visible) m.mesh.position.y = m._leap ? Math.sin(Math.PI * Math.min(1, L.t / L.dur)) * 2.6 : 0;
    if (!m.dead && !m.puppet && BMX.TAGS.has(m.tag) && m.state !== 'idle') { m._bmxT = (m._bmxT ?? (BMX.FOES[m.tag] ? 3 : 4)) - dt; if (m.busy <= 0 && !(m.status && m.status.stun > 0)) BMX.foe(m, dt); } } catch (e) { console.warn('bmx', e); }
  return r; });
FX.update = wrap(FX.update, function (orig, dt) { orig.call(this, dt); BMX.update(dt); });
FX.clearZoneFX = wrap(FX.clearZoneFX, function (orig) { orig.call(this); BMX.clear(); });
window.__BMX = BMX;
