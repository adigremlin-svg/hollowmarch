
// ===================== SIMULATION: PLAYER, MONSTERS, ALLIES, ZONES =====================
const WALK = 4.0, RUN = 6.2;
function weaponTiming(p) { const w = p.S.weapon; const v = w ? BASES[w.base].vis : null; const base = { axe: 0.62, sword: 0.56, mace: 0.64, polearm: 0.74, staff: 0.7, wand: 0.55, bow: 0.66 }[v] || 0.58; return base / (1 + p.S.ias / 100); }
function meleeRange(p) { const w = p.S.weapon; return w && BASES[w.base].vis === 'polearm' ? 2.3 : 1.5; }
function faceTo(e, x, z) { e.rot = Math.atan2(x - e.x, z - e.z); }
function startAttack(p, target, skill, px, pz) {
  if (skill === 'cleave' && !canUseSkill(p, 'cleave', true)) skill = 'attack'; if (skill === 'cleave') p.mana -= skillMana('cleave', p);
  const tx = target ? target.x : px, tz = target ? target.z : pz; faceTo(p, tx, tz);
  const dur = weaponTiming(p); p.busy = dur; p.busyMax = dur; p.fired = false; p.fireAt = 0.5; p.anim.state = 'attack'; p.anim.atk = 0;
  p.anim.style = p.S.ranged ? 'bow' : (p.S.weapon && BASES[p.S.weapon.base].vis === 'polearm') ? 'thrust' : 'slash';
  AudioSys.play(p.S.ranged ? 'arrow' : 'swing', 0.6);
  p.onFire = () => {
    if (p.S.ranged) { const d = Math.hypot(tx - p.x, tz - p.z) || 1; const L = skillLvl(p, skill); const mult = skill === 'cleave' ? 1 + (50 + 15 * L) / 100 : 1; spawnProjectile({ kind: 'arrow', team: 'p', owner: p, x: p.x, z: p.z, dx: (tx - p.x) / d, dz: (tz - p.z) / d, speed: 22, life: 1.2, pkt: playerPacket(mult) }); return; }
    let t = target;
    if (!t) { const fx = p.x + Math.sin(p.rot) * 1.2, fz = p.z + Math.cos(p.rot) * 1.2; let best = null, bd = 1.6; for (const m of G.zone.monsters) { if (m.dead) continue; const d = Math.hypot(m.x - fx, m.z - fz) - m.rad; if (d < bd) { bd = d; best = m; } } for (const o of G.zone.objects) if (o.breakable && !o.used && Math.hypot(o.x - fx, o.z - fz) < 1.2) best = best || o; t = best; }
    if (t && !t.dead && Math.hypot(t.x - p.x, t.z - p.z) <= meleeRange(p) + (t.rad || 0.4) + 0.7) playerMeleeHit(t, skill);
  };
}
function startCast(p, skill, x, z, target) {
  if (!canUseSkill(p, skill)) return false;
  if (skill === 'tempest') { p.mana -= skillMana(skill, p); faceTo(p, x, z); castSkillEffect(p, skill, x, z, target); return true; }
  if (skill === 'attack' || skill === 'cleave') { startAttack(p, target, skill, x, z); return true; }
  if (skill === 'corpseburst') { const any = G.zone.monsters.some(m => m.dead && !m.raised && !m.boss && Math.hypot(m.x - x, m.z - z) < 4); if (!any) { toast('Corpse Burst needs a corpse near the cursor.', '#9be39d'); AudioSys.play('error'); return false; } }
  
  p.mana -= skillMana(skill, p); faceTo(p, x, z);
  const dur = 0.55 / (1 + p.S.fcr / 100); p.busy = dur; p.busyMax = dur; p.fired = false; p.fireAt = 0.45; p.anim.state = 'cast'; p.anim.cast = 0; if (skill === 'shatter') { p.anim.state = 'attack'; p.anim.atk = 0; p.anim.style = 'slash'; p.busy = p.busyMax = weaponTiming(p) * 1.15; p.fireAt = 0.55; AudioSys.play('swing', 0.7); }
  for (let i = 0; i < 10; i++) FX.add.emit(p.x + rnd(-.4, .4), rnd(0.3, 1.8), p.z + rnd(-.4, .4), 0, 1.5, 0, { cinder: 0xff8a30, rime: 0x9ad8ff, veilstep: 0xa080ff, marrowlance: 0xe8f0d0, gravecall: 0x66ff99, hexrot: 0xff3040, warhymn: 0xffd060, shatter: 0xffa040, dreadroar: 0xff5030, bloodrage: 0xff2020, emberrain: 0xff6a20, glacial: 0xbfe8ff, arclattice: 0xfff0a0, corpseburst: 0xe8dcc0, gravegolem: 0x66ff99, withering: 0x9a40ff }[skill] || 0xffffff, 0.3, 0.5);
  p.onFire = () => castSkillEffect(p, skill, x, z, target); return true;
}
function pathTo(p, x, z) { if (losClear(p.x, p.z, x, z, p.rad)) return [[x, z]]; return findPath(p.x, p.z, x, z) || [[x, z]]; }
function stepAlong(e, path, spd, dt) {
  if (!path || !path.length) return true; const [tx, tz] = path[0]; const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz);
  if (d < 0.15) { path.shift(); return !path.length; }
  const s = Math.min(d, spd * dt); const moved = moveCircle(e, dx / d * s, dz / d * s); e.rot = angleLerp(e.rot, Math.atan2(dx, dz), Math.min(1, dt * 14));
  if (!moved) { e.stuck = (e.stuck || 0) + dt; if (e.stuck > 0.35) { e.stuck = 0; path.length = 0; return true; } } else e.stuck = 0;
  return false;
}
function updatePlayer(dt) {
  const p = G.player, S = p.S; const A = p.anim; A.t += dt; if (A.hurt > 0) A.hurt -= dt * 2.5;
  if (p.dead) { A.dead = true; A.deadT += dt; return; }
  let changed = false; for (const k in p.buffs) if (p.buffs[k].until < G.time) { delete p.buffs[k]; changed = true; } if (changed) recalc(p);
  p.life = Math.min(S.maxLife, p.life + S.regen * dt); p.mana = Math.min(S.maxMana, p.mana + S.maxMana * 0.02 * S.manaRegen * dt);
  for (let i = p.hot.length - 1; i >= 0; i--) { const h = p.hot[i]; const k = Math.min(dt, h.t); p.life = Math.min(S.maxLife, p.life + h.life * k / h.dur); p.mana = Math.min(S.maxMana, p.mana + h.mana * k / h.dur); h.t -= dt; if (h.t <= 0) p.hot.splice(i, 1); }
  if (p.pois) { p.life -= p.pois.dps * dt; p.pois.t -= dt; if (p.pois.t <= 0) p.pois = null; if (p.life <= 0) { playerDie(); return; } }
  if (p.chill > 0) p.chill -= dt;
  const slow = p.chill > 0 ? 0.5 : 1; let moving = false;
  const runSpd = (G.run && p.stam > 1 ? RUN : WALK) * (1 + S.frw / 100) * slow;
  if (p.spin) {
    const P = p.spin; P.t += dt; P.tick -= dt; A.state = 'spin'; p.rot += dt * 18; const dx = P.tx - p.x, dz = P.tz - p.z, d = Math.hypot(dx, dz);
    if (d > 0.3) moveCircle(p, dx / d * Math.min(d, 6.5 * dt), dz / d * Math.min(d, 6.5 * dt));
    if (P.tick <= 0) { P.tick = 0.24; const L = skillLvl(p, 'tempest'); AudioSys.play('swing', 0.5); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU; FX.add.emit(p.x + Math.cos(a) * 1.8, rnd(0.8, 1.4), p.z + Math.sin(a) * 1.8, -Math.sin(a) * 6, 0, Math.cos(a) * 6, 0xdde4ff, 0.3, 0.25); }
      for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - p.x, m.z - p.z) < 2.4 + m.rad) { const hc = hitChance(S.ar, m.def, p.level, m.lvl); if (Math.random() * 100 < hc) damageMonster(m, playerPacket((80 + 10 * L) / 100), p); }
      for (const o of G.zone.objects) if (o.breakable && !o.used && Math.hypot(o.x - p.x, o.z - p.z) < 2.2) breakBarrel(o); }
    if (d < 0.4 || P.t > P.max) { p.spin = null; A.state = 'idle'; if (S.fx.tempestShatter) castSkillEffect(p, 'shatter', p.x + Math.sin(p.rot) * 1.5, p.z + Math.cos(p.rot) * 1.5, null); }
    moving = true;
  } else if (p.busy > 0) {
    p.busy -= dt; const k = 1 - p.busy / p.busyMax; if (A.state === 'attack') A.atk = k; else A.cast = k;
    if (!p.fired && k >= p.fireAt) { p.fired = true; p.onFire && p.onFire(); }
    if (p.busy <= 0) { A.state = 'idle'; p.busy = 0; }
  } else if (p.cmd) {
    const c = p.cmd;
    if (c.type === 'move') { if (!c.path) c.path = pathTo(p, c.x, c.z); if (stepAlong(p, c.path, runSpd, dt)) p.cmd = null; else moving = true; }
    else if (c.type === 'attack' || c.type === 'interact' || c.type === 'pickup' || c.type === 'talk') {
      const t = c.target; if (!t || t.dead || (t.used && c.type !== 'interact') || (c.type === 'pickup' && !G.zone.loot.includes(t))) { p.cmd = null; }
      else {
        const range = c.type === 'attack' ? (p.S.ranged ? 14 : meleeRange(p)) + (t.rad || 0.4) : c.type === 'pickup' ? 1.1 : 1.3 + (t.rad || 0.5);
        const d = Math.hypot(t.x - p.x, t.z - p.z);
        if (d <= range && (c.type !== 'attack' || !p.S.ranged || losClear(p.x, p.z, t.x, t.z, 0.15))) {
          if (c.type === 'attack') { startAttack(p, t, c.skill); if (!c.hold) p.cmd = null; }
          else if (c.type === 'pickup') { pickupLoot(t); p.cmd = null; }
          else if (c.type === 'talk') { faceTo(p, t.x, t.z); UI.dialog(t); p.cmd = null; }
          else { useObject(t); p.cmd = null; }
        } else { c.rp = (c.rp || 0) - dt; if (!c.path || c.rp <= 0) { c.path = pathTo(p, t.x, t.z); c.rp = 0.3; } if (stepAlong(p, c.path, runSpd, dt) && d > range) c.path = null; moving = true; }
      }
    }
  }
  if (moving && !p.spin) { p.stepT = (p.stepT || 0) - dt; if (p.stepT <= 0) { p.stepT = G.run && p.stam > 1 ? 0.36 : 0.44; AudioSys.play(G.zone.id === 'wild' ? 'step_mud' : ['town', 'saltreach', 'barrens'].includes(G.zone.id) ? 'step_dirt' : 'step_stone', 0.4); } }
  if (!p.spin && p.busy <= 0) A.state = moving ? (G.run && p.stam > 1 ? 'run' : 'walk') : 'idle'; A.speed = runSpd;
  const safe = ZONES[G.zone.id].safe;
  p.stam = Math.min(S.maxStam, p.stam + (moving ? 2 : 6) * dt);
  // auto gold pickup & edge exits
  for (const L of G.zone.loot) if (L.gold && L.t > L.flight && Math.hypot(L.x - p.x, L.z - p.z) < 1.0) { pickupLoot(L); break; }
  for (const o of G.zone.objects) if (o.k === 'exit' && o.edge && Math.hypot(o.x - p.x, o.z - p.z) < 1.4) { useObject(o); break; }
  p.mesh.position.set(p.x, 0, p.z); p.mesh.rotation.y = p.rot;
  animRig(p.rig, A, dt);
}
// ---- monsters ----
function pickTarget(m) {
  const p = G.player; let best = p.dead ? null : p, bd = p.dead ? 1e9 : Math.hypot(p.x - m.x, p.z - m.z);
  for (const s of G.summons) { if (s.dead) continue; const d = Math.hypot(s.x - m.x, s.z - m.z); if (d < bd - 1 || (s.golem && d < 9 && !(best && best.golem))) { bd = d; best = s; } }
  return [best, bd];
}
function monsterStrike(m, t) {
  if (!t || t.dead) return; const p = G.player; const D = m.D;
  if (Math.hypot(t.x - m.x, t.z - m.z) > D.range + (t.rad || 0.4) + m.rad + 0.8) return;
  const tdef = t === p ? p.S.def : t.def, tl = t === p ? p.level : t.lvl;
  if (Math.random() * 100 > hitChance(m.ar, tdef, m.lvl, tl)) { if (t === p) UI.floatText(p.x, 2.2, p.z, 'dodge', '#999'); return; }
  if (t === p && Math.random() * 100 < p.S.block) { AudioSys.play('block', 0.8); UI.floatText(p.x, 2.2, p.z, 'block', '#ccc'); p.anim.hurt = 0.1; return; }
  const pkt = { phys: irnd(m.dmg[0], m.dmg[1]), melee: true };
  if (D.cold) { pkt.cold = irnd(D.cold[0], D.cold[1]) * (1 + 0.15 * (m.lvl - 1)); pkt.chill = 1.5; }
  if (m.mods.includes('cinderbrand')) pkt.fire = irnd(m.lvl, m.lvl * 3); if (m.mods.includes('stormwrought')) pkt.light = irnd(1, m.lvl * 4); if (m.mods.includes('rimebound')) { pkt.cold = (pkt.cold || 0) + irnd(m.lvl, m.lvl * 2); pkt.chill = 2; }
  if (m.kind === 'mirelurch' && chance(0.3)) pkt.pois = m.lvl * 4;
  AudioSys.play('hit', 0.5, m.x, m.z); hitTarget(t, pkt, m); if (t === p) wearItem(pick([p.equip.torso, p.equip.head, p.equip.lh, p.equip.boots].filter(Boolean).concat([null])), 0.05);
}
function updateMonster(m, dt) {
  const A = m.anim, p = G.player; A.t += dt; if (A.hurt > 0) A.hurt -= dt * 2.5;
  const dp = Math.hypot(p.x - m.x, p.z - m.z); const vis = dp < 36; m.mesh.visible = vis && !(m.dead && G.time - m.deathT > 100); m.mesh.matrixWorldAutoUpdate = m.mesh.visible;
  if (m.dead) { if (vis && A.deadT < 1) { A.deadT += dt; animRig(m.rig, A, dt); } return; }
  if (dp > 48 && m.state === 'idle') return;
  const st = m.status; if (st.chill > 0) st.chill -= dt; if (st.hex > 0) st.hex -= dt; if (st.pois) { m.life -= st.pois.dps * dt; st.pois.t -= dt; if (st.pois.t <= 0) st.pois = null; if (m.life <= 0) { killMonster(m, p); return; } }
  if (st.weak > 0) st.weak -= dt; if (st.wither > 0) { st.wither -= dt; m.life -= (2 + 2 * st.witherL) * dt; if (Math.random() < dt * 4) FX.norm.emit(m.x + rnd(-.3, .3), rnd(0.6, 1.6), m.z + rnd(-.3, .3), 0, -0.4, 0, 0x6a2a9a, 0.25, 0.8); if (m.life <= 0) { killMonster(m, p); return; } }
  if (st.stun > 0) { st.stun -= dt; m.busy = 0; m.onFire = null; A.state = 'idle'; if (Math.random() < dt * 6) { const a = G.time * 6; FX.add.emit(m.x + Math.cos(a) * 0.4, 2.0 * (m.boss ? 2 : 1), m.z + Math.sin(a) * 0.4, 0, 0, 0, 0xffe080, 0.22, 0.3); } if (vis) { m.mesh.position.set(m.x, 0, m.z); animRig(m.rig, A, dt * 0.3); } return; }
  const slow = (st.chill > 0 ? 0.5 : 1) * (st.wither > 0 ? 0.65 : 1); const D = m.D; let enr = 1; m.cd -= dt * slow;
  if (m.boss && m.state !== 'idle' && m.busy <= 0) enr = (BOSS_AI[m.kind] || bossLogic)(m, dt);
  if ((m.tag === 'abbess' || m.tag === 'guardian') && m.state !== 'idle' && m.busy <= 0) abbessLogic(m, dt);
  const [t, dt2] = pickTarget(m);
  if (m.state === 'idle' && t && dt2 < m.aggro && (dt2 < 4 || losClear(m.x, m.z, t.x, t.z, 0.2))) { m.state = 'chase'; if (m.boss) { const BI = BOSS_INTRO[m.kind]; toast(BI ? BI[0] : m.kind === 'regent' ? 'The Prism Throne rings. Ozrael rises...' : 'Vharra stirs among the thorns...', BI ? BI[1] : m.kind === 'regent' ? '#9ad8ff' : '#aaff44'); AudioSys.play('roar'); } }
  // hexer revive
  if (D.revive && m.state !== 'idle') { m.revT = (m.revT ?? 3) - dt; if (m.revT <= 0) { m.revT = 6; const c = G.zone.monsters.find(o => o.dead && !o.raised && o.kind === 'ashling' && !o.revived && G.time - o.deathT > 1.5 && Math.hypot(o.x - m.x, o.z - m.z) < 9); if (c) { c.dead = false; c.revived = true; c.life = c.maxLife; c.anim = newAnim(); c.state = 'chase'; c.mesh.visible = true; m.busy = 0.6; m.busyMax = 0.6; A.state = 'cast'; A.cast = 0; FX.burst(c.x, 0.5, c.z, 0xff5a20, 40, 3, { up: 2, size: 0.4 }); AudioSys.play('fire', 0.6, c.x, c.z); } } }
  let moving = false;
  if (m.busy > 0) { m.busy -= dt * slow * enr; const k = 1 - m.busy / m.busyMax; if (A.state === 'attack') A.atk = k; else A.cast = k; if (!m.fired && k > 0.5) { m.fired = true; m.onFire && m.onFire(); } if (m.busy <= 0) { A.state = 'idle'; m.onFire = null; } }
  else if (m.state === 'idle') { m.wander -= dt; if (m.wander <= 0) { m.wander = rnd(2, 6); const a = Math.random() * TAU; m.wp = [m.home[0] + Math.cos(a) * 2.5, m.home[1] + Math.sin(a) * 2.5]; } if (m.wp) { const dx = m.wp[0] - m.x, dz = m.wp[1] - m.z, d = Math.hypot(dx, dz); if (d > 0.3) { moveCircle(m, dx / d * dt * m.spd * 0.35, dz / d * dt * m.spd * 0.35); m.rot = angleLerp(m.rot, Math.atan2(dx, dz), dt * 6); moving = true; } else m.wp = null; } }
  else if (t) {
    const d = dt2; const spd = m.spd * slow * (m.mods.includes('swift') ? 1 : 1) * enr;
    const wantRange = D.ai === 'caster' ? 6 : D.ai === 'skirm' ? 5 : D.range + (t.rad || 0.4) + m.rad;
    const los = d < 3 || losClear(m.x, m.z, t.x, t.z, 0.25);
    if (D.ai === 'caster' || D.ai === 'skirm') {
      if (d < 3.2 && D.ai === 'caster') { const dx = m.x - t.x, dz = m.z - t.z; moveCircle(m, dx / d * spd * dt, dz / d * spd * dt); m.rot = Math.atan2(t.x - m.x, t.z - m.z); moving = true; }
      else if (d > D.range || !los) { moving = chaseStep(m, t, spd, dt, los); }
      else if (m.cd <= 0) { m.cd = D.cd * rnd(0.8, 1.3); faceTo(m, t.x, t.z); m.busy = 0.6; m.busyMax = 0.6; m.fired = false; A.state = D.ai === 'caster' ? 'cast' : 'attack'; A.cast = 0; A.atk = 0;
        const tx = t.x, tz = t.z; m.onFire = () => { const dd = Math.hypot(tx - m.x, tz - m.z) || 1; if (D.proj === 'blight') { spawnProjectile({ kind: 'blight', team: 'm', owner: m, x: m.x, z: m.z, dx: (tx - m.x) / dd, dz: (tz - m.z) / dd, speed: 9, life: 1.5, pkt: { pois: (m.dmg[0] + m.dmg[1]) * 2, magic: irnd(m.dmg[0], m.dmg[1]) } }); AudioSys.play('poison', 0.35, m.x, m.z); } else if (D.proj === 'shard') { spawnProjectile({ kind: 'iceshard', team: 'm', owner: m, x: m.x, z: m.z, dx: (tx - m.x) / dd, dz: (tz - m.z) / dd, speed: 13, life: 1.2, pkt: { magic: irnd(m.dmg[0], m.dmg[1]), cold: m.lvl, chill: 1 } }); AudioSys.play('frost', 0.35, m.x, m.z); } else if (D.proj === 'firebolt') { spawnProjectile({ kind: 'firebolt', team: 'm', owner: m, x: m.x, z: m.z, dx: (tx - m.x) / dd, dz: (tz - m.z) / dd, speed: 10, life: 1.4, pkt: { fire: irnd(m.dmg[0], m.dmg[1]) + m.lvl } }); AudioSys.play('fire', 0.4, m.x, m.z); } else { spawnProjectile({ kind: 'spine', team: 'm', owner: m, x: m.x, z: m.z, dx: (tx - m.x) / dd, dz: (tz - m.z) / dd, speed: 13, life: 0.8, y: 0.6, pkt: { phys: irnd(m.dmg[0], m.dmg[1]) } }); AudioSys.play('arrow', 0.4, m.x, m.z); } }; }
      else m.rot = angleLerp(m.rot, Math.atan2(t.x - m.x, t.z - m.z), dt * 8);
    } else {
      if (d > wantRange) moving = chaseStep(m, t, spd, dt, los);
      else if (m.cd <= 0) { m.cd = D.cd * rnd(0.85, 1.2) / (m.mods.includes('swift') ? 1.3 : 1); faceTo(m, t.x, t.z); m.busy = 0.7; m.busyMax = 0.7; m.fired = false; A.state = 'attack'; A.atk = 0; m.onFire = () => monsterStrike(m, t); }
      else m.rot = angleLerp(m.rot, Math.atan2(t.x - m.x, t.z - m.z), dt * 8);
    }
  }
  // separation
  for (const o of G.zone.monsters) { if (o === m || o.dead) continue; const dx = m.x - o.x, dz = m.z - o.z, d = dx * dx + dz * dz, r = m.rad + o.rad; if (d < r * r && d > 0.0001) { const k = (r - Math.sqrt(d)) * 0.5; moveCircle(m, dx * k, dz * k); } }
  { const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz), r = m.rad + p.rad; if (d < r && d > 0.001) moveCircle(m, dx / d * (r - d), dz / d * (r - d)); }
  if (m.busy <= 0) A.state = moving ? 'walk' : 'idle'; A.speed = m.spd * slow;
  if (vis) { m.mesh.position.set(m.x, 0, m.z); m.mesh.rotation.y = m.rot; animRig(m.rig, A, dt * (slow < 1 ? 0.6 : 1)); }
}
function chaseStep(m, t, spd, dt, los) {
  if (los) { m.path = null; const dx = t.x - m.x, dz = t.z - m.z, d = Math.hypot(dx, dz) || 1; moveCircle(m, dx / d * spd * dt, dz / d * spd * dt); m.rot = angleLerp(m.rot, Math.atan2(dx, dz), Math.min(1, dt * 10)); return true; }
  m.pathT -= dt; if (!m.path || m.pathT <= 0) { m.path = findPath(m.x, m.z, t.x, t.z, 1600); m.pathT = rnd(0.8, 1.4); }
  if (m.path && m.path.length) { stepAlong(m, m.path, spd, dt); return true; } return false;
}
// ---- allies (thralls) ----
function updateSummons(dt) {
  const p = G.player;
  for (let i = G.summons.length - 1; i >= 0; i--) {
    const a = G.summons[i], A = a.anim; A.t += dt; if (A.hurt > 0) A.hurt -= dt * 2.5;
    if (a.dead) { A.dead = true; A.deadT += dt; animRig(a.rig, A, dt); if (G.time - a.deathT > 2.5) { scene.remove(a.mesh); G.summons.splice(i, 1); } continue; }
    const dp = Math.hypot(p.x - a.x, p.z - a.z); if (dp > 22) { a.x = p.x + rnd(-1, 1); a.z = p.z + rnd(-1, 1); a.target = null; }
    if (!a.target || a.target.dead || Math.hypot(a.target.x - p.x, a.target.z - p.z) > 15) { a.target = null; let bd = a.aggro || 9; for (const m of G.zone.monsters) { if (m.dead) continue; const d = Math.hypot(m.x - a.x, m.z - a.z); if (d < bd && Math.hypot(m.x - p.x, m.z - p.z) < (a.aggro ? a.aggro + 5 : 14)) { bd = d; a.target = m; } } }
    let moving = false; a.cd -= dt; if (a.merc) { a.life = Math.min(a.maxLife, a.life + a.maxLife * 0.01 * dt); if (a.hymn > G.time) a.life = Math.min(a.maxLife, a.life + 2 * dt); }
    if (a.ranged && a.busy <= 0 && a.target && !a.target.dead) { const t = a.target, d = Math.hypot(t.x - a.x, t.z - a.z); if (d < 10 && a.cd <= 0 && losClear(a.x, a.z, t.x, t.z, 0.15)) { a.cd = 1.0; a.busy = 0.6; a.fired = false; A.state = 'attack'; A.atk = 0; faceTo(a, t.x, t.z); a.shot = t; } }
    if (a.busy > 0) { a.busy -= dt; A.atk = 1 - a.busy / (a.atkBusy || 0.6); if (!a.fired && A.atk > 0.5 && a.ranged && a.shot) { a.fired = true; const t = a.shot, dd = Math.hypot(t.x - a.x, t.z - a.z) || 1; spawnProjectile({ kind: 'arrow', team: 'p', owner: a, x: a.x, z: a.z, dx: (t.x - a.x) / dd, dz: (t.z - a.z) / dd, speed: 22, life: 1, pkt: { phys: irnd(a.dmg[0], a.dmg[1]) * (a.hymn > G.time ? 1.3 : 1), fire: irnd(1, 2 + a.lvl) } }); AudioSys.play('arrow', 0.35, a.x, a.z); a.shot = null; }
      if (!a.fired && A.atk > 0.5) { a.fired = true; const t = a.target; if (t && !t.dead && Math.hypot(t.x - a.x, t.z - a.z) < 2.4) { if (Math.random() * 100 < hitChance(a.ar, t.def, a.lvl, t.lvl)) { const hy = a.hymn > G.time ? 1.3 : 1; damageMonster(t, { phys: irnd(a.dmg[0], a.dmg[1]) * hy }, a); AudioSys.play('hit', 0.3, a.x, a.z); } } } if (a.busy <= 0) A.state = 'idle'; }
    else if (a.target && a.ranged && Math.hypot(a.target.x - a.x, a.target.z - a.z) < 10 && losClear(a.x, a.z, a.target.x, a.target.z, 0.15)) { a.rot = angleLerp(a.rot, Math.atan2(a.target.x - a.x, a.target.z - a.z), dt * 8); }
    else if (a.target) { const t = a.target, d = Math.hypot(t.x - a.x, t.z - a.z); if (d > 1.4 + t.rad + (a.golem ? 0.3 : 0) + (a.merc && !a.ranged ? 0.6 : 0)) moving = chaseStep(a, t, a.mvSpd = a.spd || (a.golem ? 3.8 : 4.2), dt, d < 3 || losClear(a.x, a.z, t.x, t.z, 0.2)); else if (a.cd <= 0) { a.cd = a.atkCd || 0.9; a.busy = a.atkBusy || 0.6; a.fired = false; A.state = 'attack'; A.atk = 0; faceTo(a, t.x, t.z); } }
    else if (dp > 3.5) { a.mvSpd = dp > 14 ? Math.max(a.spd || 0, 7) : dp > 8 ? 5.4 : 3.6; moving = chaseStep(a, { x: p.x, z: p.z }, a.mvSpd, dt, dp < 3 || losClear(a.x, a.z, p.x, p.z, 0.2)); }
    if (a.busy <= 0) A.state = moving ? 'walk' : 'idle'; A.speed = a.mvSpd || a.spd || 4.2;
    a.mesh.position.set(a.x, 0, a.z); a.mesh.rotation.y = a.rot; animRig(a.rig, A, dt);
  }
}
// ---- objects, npcs, loot ----
function updateWorldBits(dt) {
  const z = G.zone, p = G.player;
  for (const L of z.loot) { if (L.t < L.flight) { L.t += dt; const k = Math.min(1, L.t / L.flight); L.mesh.position.set(lerp(L.sx, L.x, k), Math.sin(k * Math.PI) * 1.2 + (1 - k) * 0.4, lerp(L.sz, L.z, k)); L.mesh.rotation.x = (1 - k) * 6; if (k >= 1) { L.mesh.rotation.x = 0; L.mesh.position.y = 0; } } }
  for (const n of z.npcs) { n.anim.t += dt; const d = Math.hypot(p.x - n.x, p.z - n.z); const want = d < 6 ? Math.atan2(p.x - n.x, p.z - n.z) : n.baseRot; n.mesh.rotation.y = angleLerp(n.mesh.rotation.y, want, dt * 3); if (Math.hypot(p.x - n.x, p.z - n.z) < 0.9) moveCircle(p, (p.x - n.x) * 0.1, (p.z - n.z) * 0.1); animRig(n.rig, n.anim, dt); }
  for (const o of z.objects) {
    if (o.k === 'waypoint' && o.mesh.userData.ring) { o.mesh.userData.ring.rotation.y += dt * 0.4; o.mesh.userData.ring.material.opacity = p.wps.includes(z.id) ? 0.9 : 0.25; }
    if (o.k === 'shrine' && o.mesh.userData.crystal && !o.used) { o.mesh.userData.crystal.rotation.y += dt * 1.5; o.mesh.userData.crystal.position.y = 2.25 + Math.sin(G.time * 2) * 0.08; }
    if (o.k === 'rift') { o.mesh.userData.mat.uniforms.t.value = G.time; if (p.quests.matriarch < 2) o.mesh.children[0].visible = false; else o.mesh.children[0].visible = true; }
    if (o.k === 'portal') { o.mesh.userData.mat.uniforms.t.value = G.time; if (Math.random() < 0.6) { const a = Math.random() * TAU; FX.add.emit(o.x + Math.cos(a) * 0.9, rnd(0.3, 2.6), o.z + Math.sin(a) * 0.9, -Math.cos(a) * 0.8, rnd(-.2, .4), -Math.sin(a) * 0.8, 0x6aa8ff, 0.3, 0.8); } }
    if (o.lidOpen !== undefined && o.mesh.userData.lid) o.mesh.userData.lid.rotation.x = lerp(o.mesh.userData.lid.rotation.x, -1.7, dt * 6);
    if (o.breakable && !o.used && Math.hypot(p.x - o.x, p.z - o.z) < o.rad + p.rad) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 1; moveCircle(p, dx / d * 0.05, dz / d * 0.05); }
  }
  // flames flicker
  if (z.flameSprites) for (const s of z.flameSprites) { const ph = s.userData.ph + G.time * 9; const f = 1 + Math.sin(ph) * 0.08 + Math.sin(ph * 2.3) * 0.06; if (s.userData.flame) s.scale.set(0.45 * s.userData.flame * f, 0.9 * s.userData.flame * (2 - f), 1); else s.material.opacity = 0.3 + Math.sin(ph * 1.3) * 0.06; }
  // ambient embers near fires
  for (const f of z.flames) if (Math.random() < (f.big ? 0.5 : 0.06) && Math.abs(f.x - p.x) < 25 && Math.abs(f.z - p.z) < 25) FX.add.emit(f.x + rnd(-.2, .2), f.y - 0.2, f.z + rnd(-.2, .2), rnd(-.3, .3), rnd(1, 2.2), rnd(-.3, .3), 0xff7a20, 0.12, rnd(1, 2.5), -0.3, 0.3);
}
function assignTorchLights() {
  const p = G.player, fl = G.zone.flames.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
  torchLights.forEach((L, i) => { const f = fl[i]; if (f && Math.hypot(f.x - p.x, f.z - p.z) < 30) { L.visible = true; L.position.set(f.x, f.y, f.z); L.userData.f = f; L.userData.base = f.big ? 16 : 9; L.distance = f.big ? 16 : 11; } else { L.intensity = 0; L.userData.f = null; } });
}
function flickerLights() { torchLights.forEach(L => { const f = L.userData.f; if (!f || L.userData.off) { L.intensity = 0; return; } const ph = f.ph + G.time * 7; L.intensity = L.userData.base * (0.82 + Math.sin(ph) * 0.08 + Math.sin(ph * 2.7) * 0.06 + Math.random() * 0.05); }); }
// ---- interactions ----
function addToBelt(it) { const B = BASES[it.base]; if (B.slot !== 'potion') return false; const p = G.player; for (const s of p.belt) if (s.length && s[0].base === it.base && s.length < 4) { s.push(it); return true; } for (const s of p.belt) if (!s.length) { s.push(it); return true; } return false; }
function pickupLoot(L) {
  const p = G.player;
  if (L.gold) { p.gold += L.gold; AudioSys.play('gold'); UI.floatText(L.x, 1, L.z, `+${L.gold} gold`, '#e0c060'); }
  else { const it = L.it; if (!addToBelt(it) && !p.inv.autoAdd(it)) { toast('Your pack is full.', '#d2423a'); AudioSys.play('error'); return; } AudioSys.play(it.rarity === 'rune' ? 'rune' : 'pickup'); UI.dirty = true; }
  G.zone.group.remove(L.mesh); G.zone.loot = G.zone.loot.filter(x => x !== L);
}
function drinkBelt(i) {
  const p = G.player; const s = p.belt[i]; if (!s || !s.length || p.dead) return; const it = s.shift(); drinkPotion(it);
  const idx = p.inv.items.findIndex(e => e.it.base === it.base); if (idx >= 0) { const e = p.inv.items[idx]; p.inv.items.splice(idx, 1); s.push(e.it); } UI.dirty = true;
}
function drinkPotion(it) { const B = BASES[it.base], p = G.player; if (B.rejuv) { p.life = Math.min(p.S.maxLife, p.life + p.S.maxLife * B.rejuv); p.mana = Math.min(p.S.maxMana, p.mana + p.S.maxMana * B.rejuv); } else p.hot.push({ life: B.heal || 0, mana: B.mana || 0, t: 2, dur: 2 }); AudioSys.play('potion'); FX.burst(p.x, 1.2, p.z, B.liquid ? parseInt(B.liquid.slice(1), 16) : 0xff0000, 14, 1.5, { up: 1.5, size: 0.25, grav: -0.5 }); }
function useScroll() {
  const p = G.player; if (ZONES[G.zone.id].safe) { toast('The rift will not open within the camp.', '#9a968e'); return false; }
  const e = p.inv.items.find(e => e.it.base === 'scroll'); if (!e) { toast('You have no Rift Scrolls. Sister Oriel sells them.', '#9a968e'); AudioSys.play('error'); return false; }
  p.inv.remove(e.it); UI.dirty = true; closePortals();
  const a = p.rot; const x = p.x + Math.sin(a) * 1.6, z = p.z + Math.cos(a) * 1.6; const X = circleFree(x, z, 0.5) ? x : p.x, Z = circleFree(x, z, 0.5) ? z : p.z;
  const home = homeOf(G.zone.id); const o = makeObject(G.zone, { k: 'portal', x: X, z: Z, to: home, label: 'Rift to ' + ZONES[home].name }); G.portal = { zone: G.zone.id, home, x: X, z: Z, obj: o }; AudioSys.play('portal'); FX.ring(X, Z, 0x4a8aff, 2, 0.6); return true;
}
function closePortals() { if (!G.portal) return; const P = G.portal; const zf = G.zones[P.zone]; if (zf && P.obj) { zf.group.remove(P.obj.mesh); zf.objects = zf.objects.filter(o => o !== P.obj); } const zt = G.zones[P.home || 'town']; if (zt && P.tobj) { zt.group.remove(P.tobj.mesh); zt.objects = zt.objects.filter(o => o !== P.tobj); } G.portal = null; }
function useObject(o) {
  const p = G.player;
  switch (o.k) {
    case 'stash': UI.open('stash'); UI.open('inv', true); AudioSys.play('chest', 0.5); break;
    case 'rift': if ((p.quests.matriarch || 0) < 2) { toast('The rift is sealed. It will open once Vharra is slain.', '#9a968e'); AudioSys.play('error'); break; } UI.wayMode = 'rift'; UI.open('way'); AudioSys.play('portal', 0.5); break;
    case 'waypoint': UI.wayMode = 'way'; if (!p.wps.includes(G.zone.id)) { p.wps.push(G.zone.id); toast('Wayshrine attuned.', '#8ab8ff'); AudioSys.play('shrine'); FX.ring(o.x, o.z, 0x5a9aff, 3, 0.8); saveGame(); } UI.open('way'); break;
    case 'shrine': if (o.used) { toast('The shrine is spent.', '#9a968e'); break; } o.used = true; const st = o.stype || o.type, S = SHRINE[st]; AudioSys.play('shrine'); toast(S.name + ': ' + S.msg + '.', S.col); FX.burst(o.x, 2.2, o.z, parseInt(S.col.slice(1), 16), 60, 4, { size: 0.4 });
      if (st === 'exp') p.buffs.expshrine = { until: G.time + 120 }; if (st === 'refill') { p.life = p.S.maxLife; p.mana = p.S.maxMana; } if (st === 'skill') p.buffs.skillshrine = { until: G.time + 90 }; recalc(p);
      if (o.mesh.userData.crystal) { o.mesh.userData.crystal.material = M('spent', { color: '#333' }); o.mesh.userData.glow.visible = false; } break;
    case 'chest': if (o.used) break; if (o.locked) { const k = p.inv.items.find(e => e.it.base === 'key'); if (!k) { toast('It is locked. You need an Iron Key.', '#9a968e'); AudioSys.play('error'); break; } p.inv.remove(k.it); UI.dirty = true; }
      o.used = true; o.lidOpen = true; AudioSys.play('chest'); const lv = (ZONES[G.zone.id].mlvl || [1])[0] + 1 + (DIFFS[p.difficulty || 0] || DIFFS[0]).lvl; const n = irnd(2, o.locked ? 5 : 3); for (let i = 0; i < n; i++) { const d = chance(0.45) ? { it: genGear(lv, p.S.mf + (o.locked ? 50 : 0)) } : rollDrop(lv, p.S.mf, p.S.gf); if (d) setTimeout(() => spawnLoot(d.it || null, o.x, o.z, d.gold || 0, 0.8), i * 120); } break;
    case 'barrel': breakBarrel(o); break;
    case 'exit': changeZone(o.to, o.entry); break;
    case 'portal': if (o.to && o.secret) { changeZone(o.to, 'from_up'); break; } if (ZONES[G.zone.id].safe && G.portal && !o.permanent) { const P = G.portal; changeZone(P.zone, 'xy', { x: P.x + 1.2, z: P.z + 1.2 }); closePortals(); } else changeZone(homeOf(G.zone.id), 'portal'); break;
    case 'crucible': UI.open('cube'); UI.open('inv', true); AudioSys.play('fire', 0.5); break;
    default: if (OBJ_USE[o.k]) OBJ_USE[o.k](o);
  }
}
function setDifficulty(d) {
  const p = G.player; if (d === (p.difficulty || 0)) return; p.difficulty = d; closePortals(); G.portal = null; G.rift = null;
  for (const k in G.zones) { const z = G.zones[k]; if (z.group) scene.remove(z.group); } G.zones = {}; G.zone = null; G.summons.forEach(s => { s.dead = true; scene.remove(s.mesh); }); G.summons = [];
  recalc(p); const home = homeOf(p.zone); changeZone(home, 'waypoint'); spawnMerc(); toast(`The march burns at ${DIFFS[d].name}. Foes are stronger and your resistances suffer.`, DIFFS[d].col); AudioSys.play('roar', 0.6);
}
function changeZone(id, entry, opt = {}) {
  const p = G.player;
  if (G.zone) scene.remove(G.zone.group);
  G.projectiles.forEach(P => scene.remove(P.mesh)); G.projectiles = []; FX.clearZoneFX(); G.timers = []; p.cmd = null; p.spin = null; p.busy = 0;
  let z = G.zones[id]; if (!z) { z = generateZone(id); G.zones[id] = z; buildZone(z); populateZone(z); }
  G.zone = z; scene.add(z.group); applyZoneLighting(id);
  const e = entry === 'xy' ? [opt.x, opt.z] : (z.entries[entry] || z.entries.start || z.entries.from_up || z.entries.from_town);
  p.x = e[0]; p.z = e[1]; if (!circleFree(p.x, p.z, p.rad)) { const s = nearestFree(p.x, p.z); p.x = s[0]; p.z = s[1]; }
  p.zone = id;
  G.summons.forEach(s => { s.x = p.x + rnd(-1.5, 1.5); s.z = p.z + rnd(-1.5, 1.5); if (!circleFree(s.x, s.z, s.rad)) { s.x = p.x; s.z = p.z; } s.target = null; s.path = null; });
  if (G.portal && id === (G.portal.home || 'town') && !G.portal.tobj) { G.portal.tobj = makeObject(z, { k: 'portal', x: z.portalSpot[0], z: z.portalSpot[1], label: 'Rift to ' + ZONES[G.portal.zone].name }); }
  if (id === 'oss2' && p.quests.choir === 1) { p.quests.choir = 2; toast('Quest updated: you hear the Bone Choir.', '#c9a463'); AudioSys.play('quest'); }
  onZoneEnter(z); AudioSys.setMood(ZONES[id].mood); UI.zoneTitle(id); assignTorchLights(); G.camSnap = true; UI.dirty = true; saveGame();
}
function nearestFree(x, z) { for (let r = 0.5; r < 12; r += 0.5) for (let a = 0; a < TAU; a += 0.4) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (circleFree(X, Z, 0.45)) return [X, Z]; } return [x, z]; }
function playerDie() { const p = G.player; if (p.dead) return; p.dead = true; p.anim.dead = true; p.anim.deadT = 0; p.cmd = null; p.spin = null; AudioSys.play('roar', 0.4); if (p.hardcore) { hardcoreDeath(p); return; } setTimeout(() => { $('#death').hidden = false; }, 1600); }
function respawn() { const p = G.player; $('#death').hidden = true; const lost = Math.floor(p.gold * 0.1); p.gold -= lost; p.dead = false; p.anim = newAnim(); p.pois = null; p.chill = 0; recalc(p); p.life = p.S.maxLife; p.mana = p.S.maxMana; p.stam = p.S.maxStam; changeZone(homeOf(p.zone || 'town'), 'start'); if (lost) toast(`You lost ${lost} gold.`, '#d2423a'); }
