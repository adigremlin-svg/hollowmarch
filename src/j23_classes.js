// ===================== v19: nine new skills each for Warden, Emberwitch and Tidecaller (rows 3-5 of each branch) =====================
Object.assign(SKILLS, {
  // ---- Warden: Steel ----
  skyfall: { name: 'Skyfall Leap', cls: 'warden', branch: 0, row: 3, req: 10, pre: 'shatter', type: 'active', mana: l => 9 + l * 0.5, desc: l => `Leap up to 9 yards and crash down. Foes within ${(2.4 + 0.1 * l).toFixed(1)} yards of the landing take ${150 + 15 * l}% weapon damage and are knocked back.` },
  rendingedge: { name: 'Rending Edge', cls: 'warden', branch: 0, row: 4, req: 14, pre: 'skyfall', type: 'passive', desc: l => `Passive: your weapon blows open wounds that bleed for ${20 + 5 * l}% of the physical damage over 3 seconds.` },
  earthsplitter: { name: 'Earthsplitter', cls: 'warden', branch: 0, row: 5, req: 18, pre: 'rendingedge', type: 'active', mana: l => 18 + l, desc: l => `Tear the ground open in a 10-yard line. The rift erupts in a chain for ${180 + 18 * l}% weapon damage and stuns for ${(0.8 + 0.1 * l).toFixed(1)}s.` },
  // ---- Warden: Oath ----
  rallybanner: { name: 'Rallying Banner', cls: 'warden', branch: 1, row: 3, req: 10, pre: 'dreadroar', type: 'active', mana: l => 14 + l, desc: l => `Plant a war banner for 20s. You and your allies within 6 yards deal +${15 + 4 * l}% damage and regenerate ${2 + l} life per second.` },
  oathguard: { name: 'Oathguard', cls: 'warden', branch: 1, row: 4, req: 14, pre: 'rallybanner', type: 'passive', desc: l => `Passive: take ${Math.min(30, 4 + 2 * l)}% less damage, and melee attackers suffer ${10 + 4 * l}% of their blow back.` },
  ironchallenge: { name: 'Iron Challenge', cls: 'warden', branch: 1, row: 5, req: 18, pre: 'oathguard', type: 'active', mana: l => 16 + l, desc: l => `Bellow a challenge: foes within ${7 + 0.3 * l} yards are dragged toward you, and for ${4 + 0.3 * l}s you take ${Math.min(60, 35 + 2 * l)}% less damage.` },
  // ---- Warden: Fury ----
  executioner: { name: 'Executioner', cls: 'warden', branch: 2, row: 3, req: 10, pre: 'bloodrage', type: 'passive', desc: l => `Passive: +${20 + 8 * l}% damage to foes below 35% life. Each kill restores ${1 + Math.floor(l / 3)}% of your life.` },
  bladeflurry: { name: 'Blade Flurry', cls: 'warden', branch: 2, row: 4, req: 14, pre: 'executioner', type: 'active', mana: l => 12 + l * 0.5, desc: l => `Unleash ${5 + Math.floor(l / 4)} lightning-fast strikes on foes within 3 yards of the target, each for ${70 + 8 * l}% weapon damage.` },
  emberavatar: { name: 'Avatar of the Ember', cls: 'warden', branch: 2, row: 5, req: 24, pre: 'bladeflurry', type: 'active', mana: l => 30 + l, desc: l => `Ultimate, 45s cooldown. Burn as a living ember for ${12 + l}s: +${40 + 4 * l}% damage, 30% less damage taken, and a fire aura that scorches foes within 3.5 yards for ${10 + 8 * l} per second.` },
  // ---- Emberwitch: Fire ----
  flamewall: { name: 'Wall of Flame', cls: 'emberwitch', branch: 0, row: 3, req: 10, pre: 'emberrain', type: 'active', mana: l => 15 + l, desc: l => `Raise an 8-yard wall of fire across the target for 5s. Foes in it burn for ${8 + 7 * l} fire damage per second.` },
  kindling: { name: 'Kindling', cls: 'emberwitch', branch: 0, row: 4, req: 14, pre: 'flamewall', type: 'passive', desc: l => `Passive: your fire spells set foes ablaze for ${25 + 6 * l}% of the hit as burning over 3 seconds.` },
  meteor: { name: 'Meteor', cls: 'emberwitch', branch: 0, row: 5, req: 18, pre: 'kindling', type: 'active', mana: l => 22 + l, desc: l => `After a moment a meteor slams into the target for ${24 + 16 * l}-${40 + 24 * l} fire damage in 3 yards, leaving burning ground for 3s.` },
  // ---- Emberwitch: Frost ----
  rimeguard: { name: 'Rimeguard', cls: 'emberwitch', branch: 1, row: 3, req: 10, pre: 'glacial', type: 'active', mana: l => 12 + l * 0.5, desc: l => `Armour of ice for 60s: +${30 + 8 * l}% defense, and foes that strike you in melee are chilled and take ${6 + 5 * l} cold damage.` },
  shatterpoint: { name: 'Shatterpoint', cls: 'emberwitch', branch: 1, row: 4, req: 14, pre: 'rimeguard', type: 'passive', desc: l => `Passive: chilled foes take +${10 + 4 * l}% damage from you. A chilled foe that dies bursts into shards for ${10 + 8 * l} cold damage around it.` },
  blizzard: { name: 'Blizzard', cls: 'emberwitch', branch: 1, row: 5, req: 18, pre: 'shatterpoint', type: 'active', mana: l => 24 + l, desc: l => `Call a blizzard on a 4-yard circle for 4s. Ice falls for ${6 + 4 * l} cold damage every half second and chills.` },
  // ---- Emberwitch: Veil ----
  starmote: { name: 'Starmote', cls: 'emberwitch', branch: 2, row: 3, req: 10, pre: 'arclattice', type: 'active', mana: l => 13 + l, desc: l => `Release a slow mote of starlight that drifts through foes, burning them for ${10 + 8 * l} magic damage each half second it touches them, then bursts.` },
  veilward: { name: 'Veil Ward', cls: 'emberwitch', branch: 2, row: 4, req: 14, pre: 'starmote', type: 'active', mana: () => 10, desc: l => `For 60s, ${Math.min(80, 40 + 4 * l)}% of the damage you take drains your mana instead of your life.` },
  cometstorm: { name: 'Comet Storm', cls: 'emberwitch', branch: 2, row: 5, req: 24, pre: 'veilward', type: 'active', mana: l => 34 + l, desc: l => `Ultimate, 45s cooldown. Ten comets of fire, frost and lightning rain on foes within 9 yards over 3 seconds, each for ${12 + 8 * l}-${20 + 12 * l} damage in 2 yards.` },
  // ---- Tidecaller: Waves ----
  geyser: { name: 'Geyser', cls: 'tidecaller', branch: 0, row: 3, req: 10, pre: 'maelstrom', type: 'active', mana: l => 12 + l, desc: l => `A geyser bursts under the target, tossing foes within 2.5 yards into the air for ${10 + 8 * l}-${16 + 12 * l} tide damage and a ${(1 + 0.1 * l).toFixed(1)}s stun.` },
  undertow: { name: 'Undertow', cls: 'tidecaller', branch: 0, row: 4, req: 14, pre: 'geyser', type: 'passive', desc: l => `Passive: your tide skills deal +${10 + 4 * l}% damage to chilled foes and drag them 1 yard toward you.` },
  tsunami: { name: 'Tsunami', cls: 'tidecaller', branch: 0, row: 5, req: 18, pre: 'undertow', type: 'active', mana: l => 24 + l, desc: l => `A great wave rolls 14 yards forward, 5 yards wide, for ${20 + 14 * l}-${32 + 20 * l} tide damage, sweeping foes along with it.` },
  // ---- Tidecaller: Depths ----
  brinebarrier: { name: 'Brine Barrier', cls: 'tidecaller', branch: 1, row: 3, req: 10, pre: 'leviathanform', type: 'active', mana: l => 12 + l, desc: l => `Wrap yourself in churning water for 40s. It absorbs the next ${40 + 20 * l} damage.` },
  crushingdepths: { name: 'Crushing Depths', cls: 'tidecaller', branch: 1, row: 4, req: 14, pre: 'brinebarrier', type: 'passive', desc: l => `Passive: foes under Drowning Mark are crushed for ${6 + 5 * l} damage every second. When one dies, the mark spreads to foes within 3 yards.` },
  abyssalwrath: { name: 'Wrath of the Abyss', cls: 'tidecaller', branch: 1, row: 5, req: 24, pre: 'crushingdepths', type: 'active', mana: l => 32 + l, desc: l => `Ultimate, 45s cooldown. Kraken arms burst up under foes within 9 yards three times, each for ${30 + 20 * l}-${50 + 28 * l} tide damage and a 1s stun.` },
  // ---- Tidecaller: Deep ----
  sirensong: { name: 'Siren Song', cls: 'tidecaller', branch: 2, row: 3, req: 10, pre: 'deepcall', type: 'active', mana: l => 12 + l, desc: l => `A drowned melody lures foes within ${4 + 0.3 * l} yards of the target into a tight knot and holds them spellbound for ${(1.5 + 0.15 * l).toFixed(1)}s.` },
  tidalbond: { name: 'Tidal Bond', cls: 'tidecaller', branch: 2, row: 4, req: 14, pre: 'sirensong', type: 'passive', desc: l => `Passive: your Deepspawn and deeplings gain +${15 + 6 * l}% life and damage, and each of their blows heals you for ${1 + Math.floor(l / 2)}.` },
  brood: { name: 'Brood of the Deep', cls: 'tidecaller', branch: 2, row: 5, req: 18, pre: 'tidalbond', type: 'active', mana: l => 22 + l, desc: l => `Call ${3 + Math.floor(l / 6)} fast deeplings from the water for 25s. They hunt anything nearby.` },
});
Object.assign(SKILL_HUE, { skyfall: '#ffb060', rendingedge: '#ff5a5a', earthsplitter: '#e0a060', rallybanner: '#ffd070', oathguard: '#c6ced8', ironchallenge: '#ffd070', executioner: '#ff6060', bladeflurry: '#e4e8ee', emberavatar: '#ff8a30',
  flamewall: '#ffa040', kindling: '#ff8a30', meteor: '#ff7a20', rimeguard: '#a8e2ff', shatterpoint: '#bfefff', blizzard: '#a8e2ff', starmote: '#d6b0ff', veilward: '#9cb4ff', cometstorm: '#ffe27a',
  geyser: '#6ae0e8', undertow: '#6ae0e8', tsunami: '#6ae0e8', brinebarrier: '#7ae8ff', crushingdepths: '#4ab0c8', abyssalwrath: '#5fd8b0', sirensong: '#b0f0ff', tidalbond: '#6ae0e8', brood: '#5fd8b0' });
const ULTS = { nightofgraves: 1, emberavatar: 1, cometstorm: 1, abyssalwrath: 1 };
canUseSkill = wrap(canUseSkill, function (orig, p, id, quiet) {
  if (ULTS[id] && id !== 'nightofgraves') { const t = (p.ultCDs || {})[id] || 0; if (t > G.time) { if (!quiet && (!p._ucT || G.time - p._ucT > 1)) { p._ucT = G.time; toast(`${SKILLS[id].name} returns in ${Math.ceil(t - G.time)}s.`, '#ffd080'); } return false; } }
  return orig(p, id, quiet);
});
const setUlt = (p, id) => { (p.ultCDs = p.ultCDs || {})[id] = G.time + 45; };
const foesNear = (x, z, r) => G.zone.monsters.filter(m => !m.dead && Math.hypot(m.x - x, m.z - z) < r + m.rad);
const sameZone = zid => G.zone && G.zone.id === zid && G.player && !G.player.dead;
// ground effects (fire walls, blizzards, banners, burning ground)
G.fields = [];
function addField(f) { f.zone = G.zone; f.t0 = G.time; f.next = G.time; G.fields.push(f); return f; }
function updateFields(dt) {
  for (let i = G.fields.length - 1; i >= 0; i--) { const f = G.fields[i]; if (f.zone !== G.zone || G.time > f.until) { if (f.mesh) f.zone.group.remove(f.mesh); G.fields.splice(i, 1); continue; }
    if (f.fx) f.fx(dt); if (f.tick && G.time >= f.next) { f.next = G.time + (f.every || 0.5); f.tick(); } }
}
// rising spikes / tentacles / geysers
G.spikes = [];
function spike(x, z, col, h, life, rad = 0.25) {
  const mat = M('spk' + col, { color: '#' + new THREE.Color(col).getHexString(), emissive: '#' + new THREE.Color(col).multiplyScalar(0.3).getHexString(), ei: 0.6 });
  const m = mk(geo('spikeG', () => new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0)), mat, null, x, 0, z); m.scale.set(rad, 0.01, rad); m.rotation.set(rnd(-0.25, 0.25), Math.random() * TAU, rnd(-0.25, 0.25)); G.zone.group.add(m);
  G.spikes.push({ m, h, life, t: 0, zone: G.zone });
}
function updateSpikes(dt) { for (let i = G.spikes.length - 1; i >= 0; i--) { const s = G.spikes[i]; s.t += dt; const k = s.t / s.life; if (k >= 1 || s.zone !== G.zone) { s.zone.group.remove(s.m); G.spikes.splice(i, 1); continue; } s.m.scale.y = s.h * (k < 0.2 ? k / 0.2 : k > 0.7 ? (1 - k) / 0.3 : 1) + 0.01; } }

// ====================== WARDEN ======================
EXTRA_SKILLS.skyfall = (p, L, S, tx, tz, t, d, nx, nz) => {
  const max = Math.min(9, d); let X = p.x, Z = p.z; for (let s = 0.5; s <= max; s += 0.5) { const x = p.x + nx * s, z = p.z + nz * s; if (circleFree(x, z, p.rad)) { X = x; Z = z; } }
  const sx = p.x, sz = p.z; p.cmd = null; p.busy = 0.45; AudioSys.play('swing'); p.leap = { sx, sz, X, Z, t: 0, dur: 0.4 };
  const rad = 2.4 + 0.1 * L, zid = G.zone.id;
  later(0.4, () => { if (!sameZone(zid)) return; p.x = X; p.z = Z; p.leap = null; G.shake = 0.3; AudioSys.play('slam', 0.9); FX.ring(X, Z, 0xffb060, rad, 0.4); FX.burst(X, 0.3, Z, 0x5a4026, 40, 6, { normal: true, size: 0.4, grav: 14, up: 1.4 }); FX.decal(X, Z, 'scorch');
    for (const m of foesNear(X, Z, rad)) damageMonster(m, { ...playerPacket((150 + 15 * L) / 100), knock: 2.5 }, p); });
};
EXTRA_SKILLS.earthsplitter = (p, L, S, tx, tz, t, d, nx, nz) => {
  const zid = G.zone.id, stun = 0.8 + 0.1 * L, hit = new Set(), ox = p.x, oz = p.z; AudioSys.play('slam', 0.8); G.shake = 0.2;
  for (let i = 1; i <= 10; i++) later(i * 0.05, () => { if (!sameZone(zid)) return; const x = ox + nx * i, z = oz + nz * i;
    FX.burst(x, 0.2, z, 0x6a4a2a, 10, 5, { normal: true, size: 0.35, grav: 14, up: 2 }); FX.burst(x, 0.3, z, 0xffa040, 6, 3, { size: 0.3 }); spike(x, z, 0x6a5038, 1.4, 0.6, 0.35); if (i % 3 === 0) AudioSys.play('slam', 0.3);
    for (const m of foesNear(x, z, 1.3)) if (!hit.has(m)) { hit.add(m); damageMonster(m, playerPacket((180 + 18 * L) / 100), G.player); if (!m.dead) m.status.stun = Math.max(m.status.stun, m.boss ? stun / 3 : stun); } });
};
EXTRA_SKILLS.rallybanner = (p, L) => {
  G.fields = G.fields.filter(f => { if (f.banner) { f.zone.group.remove(f.mesh); return false; } return true; });
  const g = new THREE.Group(); mk(geo('bpole', () => new THREE.CylinderGeometry(0.04, 0.05, 3, 6).translate(0, 1.5, 0)), M('bpoleM', { color: '#5a4026' }), g);
  const fl = mk(geo('bflag', () => new THREE.PlaneGeometry(0.9, 1.2).translate(0.45, 0, 0)), M('bflagM', { color: '#b02818', emissive: '#401008', ei: 0.5, side: 1 }), g, 0.05, 2.3, 0);
  glowSprite(0xffd070, 1.4, g, 2.9).material.opacity = 0.6; g.position.set(p.x, 0, p.z); G.zone.group.add(g);
  const f = addField({ banner: true, x: p.x, z: p.z, rad: 6, until: G.time + 20, L, mesh: g, every: 1, fx: () => { fl.rotation.y = Math.sin(G.time * 3) * 0.3; if (Math.random() < 0.3) FX.add.emit(f.x + rnd(-6, 6) * 0.7, 0.2, f.z + rnd(-6, 6) * 0.7, 0, 1, 0, 0xffd070, 0.25, 0.8); },
    tick: () => { const P = G.player; if (Math.hypot(P.x - f.x, P.z - f.z) < 6) P.life = Math.min(P.S.maxLife, P.life + 2 + L); for (const a of G.summons) if (!a.dead && Math.hypot(a.x - f.x, a.z - f.z) < 6) a.life = Math.min(a.maxLife, a.life + 2 + L); } });
  FX.ring(p.x, p.z, 0xffd070, 6, 0.8); AudioSys.play('hymn', 0.7);
};
EXTRA_SKILLS.ironchallenge = (p, L) => {
  const r = 7 + 0.3 * L; FX.ring(p.x, p.z, 0xc6ced8, r, 0.6, { y: 1 }); AudioSys.play('roar', 0.8); G.shake = 0.2;
  for (const m of foesNear(p.x, p.z, r)) { if (m.boss) continue; const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz) || 1; for (let i = 0; i < 8 && Math.hypot(p.x - m.x, p.z - m.z) > 1.6; i++) moveCircle(m, dx / d * 0.5, dz / d * 0.5); m.state = 'chase'; m.busy = 0; }
  p.guard = { until: G.time + 4 + 0.3 * L, pct: Math.min(60, 35 + 2 * L) };
};
EXTRA_SKILLS.bladeflurry = (p, L, S, tx, tz, t, d, nx, nz) => {
  const n = 5 + Math.floor(L / 4), cx = d > 3.5 ? p.x + nx * 2 : tx, cz = d > 3.5 ? p.z + nz * 2 : tz, zid = G.zone.id;
  for (let i = 0; i < n; i++) later(i * 0.09, () => { if (!sameZone(zid)) return; const fs = foesNear(cx, cz, 3); AudioSys.play('swing', 0.4); if (!fs.length) return; const m = pick(fs);
    FX.burst(m.x, 1.1, m.z, 0xffffff, 6, 5, { size: 0.2, life: 0.2 }); FX.ring(m.x, m.z, 0xe4e8ee, 0.8, 0.15, { y: 1 }); damageMonster(m, playerPacket((70 + 8 * L) / 100), p); AudioSys.play('hit', 0.3); });
  p.busy = Math.max(p.busy || 0, 0.2);
};
EXTRA_SKILLS.emberavatar = (p, L) => { setUlt(p, 'emberavatar'); p.avatar = { until: G.time + 12 + L, L }; FX.burst(p.x, 1.2, p.z, 0xff8a30, 80, 5, { up: 2, size: 0.45 }); FX.ring(p.x, p.z, 0xff6a10, 4, 0.7); AudioSys.play('fire'); AudioSys.play('roar', 0.6); G.shake = 0.25; if (!p.avGlow) { p.avGlow = glowSprite(0xff7a20, 2.6, p.mesh, 1.2); } p.avGlow.visible = true; };

// ====================== EMBERWITCH ======================
const fireK = p => 1 + (p.S.fireDmgPct || 0) / 100, coldK = p => 1 + (p.S.coldDmgPct || 0) / 100;
EXTRA_SKILLS.flamewall = (p, L, S, tx, tz, t, d, nx, nz) => {
  let cx = tx, cz = tz; if (d > 14) { cx = p.x + nx * 14; cz = p.z + nz * 14; } const px = -nz, pz = nx, dps = (8 + 7 * L) * fireK(p);
  AudioSys.play('fire'); const f = addField({ x: cx, z: cz, until: G.time + 5, every: 0.25,
    fx: () => { for (let i = 0; i < 3; i++) { const s = rnd(-4, 4); FX.add.emit(cx + px * s, 0.2, cz + pz * s, rnd(-.2, .2), rnd(2, 4), rnd(-.2, .2), Math.random() < 0.5 ? 0xff7a20 : 0xffc040, rnd(0.4, 0.7), 0.6, -1); } },
    tick: () => { for (const m of G.zone.monsters) if (!m.dead && segDist(m.x, m.z, cx - px * 4, cz - pz * 4, cx + px * 4, cz + pz * 4) < 0.8 + m.rad) damageMonster(m, { fire: dps / 4 }, G.player); } });
  for (let s = -4; s <= 4; s += 1) FX.decal(cx + px * s, cz + pz * s, 'scorch');
};
EXTRA_SKILLS.meteor = (p, L, S, tx, tz, t, d, nx, nz) => {
  let cx = tx, cz = tz; if (d > 16) { cx = p.x + nx * 16; cz = p.z + nz * 16; } const zid = G.zone.id, k = fireK(p), lo = 24 + 16 * L, hi = 40 + 24 * L;
  FX.telegraph(cx, cz, 3, 0.9, 0xff7a20); AudioSys.play('fire', 0.5);
  for (let i = 0; i < 9; i++) later(i * 0.1, () => { if (!sameZone(zid)) return; const h = 12 - i * 1.3; FX.add.emit(cx + h * 0.4, h, cz - h * 0.2, 0, 0, 0, 0xffa040, 1.4, 0.25); FX.add.emit(cx + h * 0.4, h, cz - h * 0.2, 0, 0, 0, 0xffffff, 0.6, 0.2); });
  later(0.95, () => { if (!sameZone(zid)) return; const P = G.player; G.shake = 0.4; AudioSys.play('boom'); FX.burst(cx, 0.5, cz, 0xff7a20, 90, 8, { up: 2, size: 0.55 }); FX.burst(cx, 0.4, cz, 0x3a2a1a, 40, 6, { normal: true, size: 0.5, grav: 12, up: 1.5 }); FX.ring(cx, cz, 0xffc040, 3, 0.5); FX.decal(cx, cz, 'scorch');
    for (const m of foesNear(cx, cz, 3)) damageMonster(m, { fire: Math.round(irnd(lo, hi) * k), knock: 1.5 }, P);
    addField({ x: cx, z: cz, until: G.time + 3, every: 0.5, fx: () => { if (Math.random() < 0.6) FX.add.emit(cx + rnd(-2.5, 2.5), 0.2, cz + rnd(-2.5, 2.5), 0, rnd(1.5, 3), 0, 0xff7a20, 0.5, 0.5, -1); }, tick: () => { for (const m of foesNear(cx, cz, 2.6)) damageMonster(m, { fire: Math.round((6 + 5 * L) * k) }, G.player); } }); });
};
EXTRA_SKILLS.rimeguard = (p, L) => { p.buffs.rimeguard = { until: G.time + 60, L }; recalc(p); FX.burst(p.x, 1.2, p.z, 0xbfe8ff, 50, 3, { up: 1, size: 0.35 }); FX.ring(p.x, p.z, 0x9ad8ff, 2.5, 0.5); AudioSys.play('frost'); };
EXTRA_SKILLS.blizzard = (p, L, S, tx, tz, t, d, nx, nz) => {
  let cx = tx, cz = tz; if (d > 16) { cx = p.x + nx * 16; cz = p.z + nz * 16; } const k = coldK(p), chill = 2 + 0.4 * skillLvl(p, 'winterheart'); AudioSys.play('frost'); FX.ring(cx, cz, 0x9ad8ff, 4, 0.6);
  addField({ x: cx, z: cz, until: G.time + 4, every: 0.5, fx: () => { for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 4; FX.add.emit(cx + Math.cos(a) * r + 1.5, 7, cz + Math.sin(a) * r - 0.5, -3, -12, 1, i % 2 ? 0xdff6ff : 0x9ad8ff, 0.3, 0.6); } },
    tick: () => { AudioSys.play('frost', 0.25); for (const m of foesNear(cx, cz, 4)) damageMonster(m, { cold: Math.round((6 + 4 * L) * k), chill }, G.player); } });
};
EXTRA_SKILLS.starmote = (p, L, S, tx, tz, t, d, nx, nz) => {
  const o = { x: p.x + nx * 0.8, z: p.z + nz * 0.8 }, zid = G.zone.id, hitT = new Map(), dmg = 10 + 8 * L; AudioSys.play('zap', 0.6);
  const f = addField({ x: o.x, z: o.z, until: G.time + 2.6, every: 0.1,
    fx: dt => { o.x += nx * 5.5 * dt; o.z += nz * 5.5 * dt; for (let i = 0; i < 3; i++) FX.add.emit(o.x + rnd(-.3, .3), 1.1 + rnd(-.3, .3), o.z + rnd(-.3, .3), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), i ? 0xd6b0ff : 0xffffff, rnd(0.3, 0.6), 0.35); },
    tick: () => { for (const m of foesNear(o.x, o.z, 1.2)) { if ((hitT.get(m) || 0) > G.time) continue; hitT.set(m, G.time + 0.5); damageMonster(m, { magic: dmg }, G.player); FX.burst(m.x, 1.1, m.z, 0xd6b0ff, 6, 3, { size: 0.25, life: 0.3 }); } } });
  later(2.6, () => { if (!sameZone(zid)) return; FX.burst(o.x, 1.1, o.z, 0xd6b0ff, 50, 6, { size: 0.4 }); FX.ring(o.x, o.z, 0xd6b0ff, 2.5, 0.4); AudioSys.play('boom', 0.5); for (const m of foesNear(o.x, o.z, 2.5)) damageMonster(m, { magic: dmg * 2 }, G.player); });
};
EXTRA_SKILLS.veilward = (p, L) => { p.veilward = { until: G.time + 60, pct: Math.min(80, 40 + 4 * L) }; FX.burst(p.x, 1.2, p.z, 0x9cb4ff, 50, 3, { up: 1, size: 0.35 }); FX.ring(p.x, p.z, 0x6a80ff, 2, 0.5); AudioSys.play('tele', 0.6); };
EXTRA_SKILLS.cometstorm = (p, L) => {
  setUlt(p, 'cometstorm'); const zid = G.zone.id, lo = 12 + 8 * L, hi = 20 + 12 * L; G.shake = 0.2; AudioSys.play('bell', 0.7); FX.ring(p.x, p.z, 0xffe27a, 9, 0.8);
  const kinds = [['fire', 0xff7a20, fireK(p)], ['cold', 0x9ad8ff, coldK(p)], ['light', 0xfff27a, 1]];
  for (let i = 0; i < 10; i++) later(0.2 + i * 0.28, () => { if (!sameZone(zid)) return; const P = G.player, fs = foesNear(P.x, P.z, 9); let x, z; if (fs.length && Math.random() < 0.8) { const m = pick(fs); x = m.x; z = m.z; } else { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 9; x = P.x + Math.cos(a) * r; z = P.z + Math.sin(a) * r; }
    const [el, col, k] = kinds[i % 3]; FX.bolt(x + 3, 12, z - 2, x, 0.3, z, col); FX.burst(x, 0.5, z, col, 40, 6, { up: 1.5, size: 0.45 }); FX.ring(x, z, col, 2, 0.35); AudioSys.play(el === 'light' ? 'zap' : 'boom', 0.45);
    for (const m of foesNear(x, z, 2)) damageMonster(m, el === 'cold' ? { cold: Math.round(irnd(lo, hi) * k), chill: 2 } : { [el]: Math.round(irnd(lo, hi) * k) }, P); });
};

// ====================== TIDECALLER ======================
EXTRA_SKILLS.geyser = (p, L, S, tx, tz, t, d, nx, nz) => {
  let cx = tx, cz = tz; if (d > 15) { cx = p.x + nx * 15; cz = p.z + nz * 15; } const zid = G.zone.id; FX.telegraph(cx, cz, 2.5, 0.35, 0x5ad8ff); AudioSys.play('frost', 0.5);
  later(0.35, () => { if (!sameZone(zid)) return; const P = G.player; waterFX(cx, cz, 50, 6); for (let i = 0; i < 40; i++) FX.add.emit(cx + rnd(-.6, .6), 0.3, cz + rnd(-.6, .6), rnd(-1, 1), rnd(8, 14), rnd(-1, 1), i % 2 ? 0x5ad8ff : 0xdff8ff, 0.5, 0.9, 14); AudioSys.play('boom', 0.5);
    for (const m of foesNear(cx, cz, 2.5)) { damageMonster(m, tidePkt(P, 10 + 8 * L, 16 + 12 * L), P); if (!m.dead) m.status.stun = Math.max(m.status.stun, (m.boss ? 0.35 : 1) * (1 + 0.1 * L)); } });
};
EXTRA_SKILLS.tsunami = (p, L, S, tx, tz, t, d, nx, nz) => {
  const ox = p.x, oz = p.z, px = -nz, pz = nx, zid = G.zone.id, hit = new Set(); AudioSys.play('frost'); AudioSys.play('boom', 0.5); G.shake = 0.25;
  for (let i = 1; i <= 14; i++) later(i * 0.07, () => { if (!sameZone(zid)) return; const P = G.player, cx = ox + nx * i, cz = oz + nz * i;
    for (let j = 0; j < 10; j++) { const s = rnd(-2.5, 2.5); FX.add.emit(cx + px * s, rnd(0.2, 2.2), cz + pz * s, nx * 6, rnd(1, 3), nz * 6, j % 3 ? 0x3ab8e0 : 0xdff8ff, rnd(0.4, 0.7), 0.4, 6); }
    for (const m of G.zone.monsters) { if (m.dead || segDist(m.x, m.z, cx - px * 2.5, cz - pz * 2.5, cx + px * 2.5, cz + pz * 2.5) > 1 + m.rad) continue; if (!hit.has(m)) { hit.add(m); damageMonster(m, { ...tidePkt(P, 20 + 14 * L, 32 + 20 * L), chill: 2.5 }, P); } if (!m.dead && !m.boss) moveCircle(m, nx * 0.9, nz * 0.9); } });
};
EXTRA_SKILLS.brinebarrier = (p, L) => { p.ward = { hp: 40 + 20 * L, until: G.time + 40, col: 0x5ad8ff }; p.wardMax = p.ward.hp; waterFX(p.x, p.z, 40, 4); FX.ring(p.x, p.z, 0x5ad8ff, 2.2, 0.5); AudioSys.play('frost', 0.7); };
EXTRA_SKILLS.abyssalwrath = (p, L) => {
  setUlt(p, 'abyssalwrath'); const zid = G.zone.id, lo = 30 + 20 * L, hi = 50 + 28 * L; AudioSys.play('roar', 0.7); FX.ring(p.x, p.z, 0x5fd8b0, 9, 0.8); G.shake = 0.3;
  for (let w = 0; w < 3; w++) later(0.2 + w * 0.7, () => { if (!sameZone(zid)) return; const P = G.player; let fs = foesNear(P.x, P.z, 9); AudioSys.play('slam', 0.6); AudioSys.play('frost', 0.5);
    if (!fs.length) { for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, r = 2 + Math.random() * 6; spike(P.x + Math.cos(a) * r, P.z + Math.sin(a) * r, 0x2a6a60, 3, 0.9, 0.3); } return; }
    for (const m of fs.slice(0, 10)) { for (let i = 0; i < 3; i++) spike(m.x + rnd(-.6, .6), m.z + rnd(-.6, .6), 0x2a6a60, rnd(2.4, 3.6) * (m.boss ? 1.5 : 1), 0.9, rnd(0.22, 0.35)); waterFX(m.x, m.z, 20, 4); damageMonster(m, tidePkt(P, lo, hi), P); if (!m.dead) m.status.stun = Math.max(m.status.stun, m.boss ? 0.35 : 1); } });
};
EXTRA_SKILLS.sirensong = (p, L, S, tx, tz, t, d, nx, nz) => {
  let cx = tx, cz = tz; if (d > 14) { cx = p.x + nx * 14; cz = p.z + nz * 14; } const r = 4 + 0.3 * L, dur = 1.5 + 0.15 * L; FX.ring(cx, cz, 0xb0f0ff, r, 0.8, { r0: r }); AudioSys.play('bell', 0.6); AudioSys.play('hex', 0.5);
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; FX.add.emit(cx + Math.cos(a) * r, 1, cz + Math.sin(a) * r, -Math.cos(a) * r * 1.5, 0.5, -Math.sin(a) * r * 1.5, 0xb0f0ff, 0.35, 0.7); }
  for (const m of foesNear(cx, cz, r)) { if (m.boss) continue; const dx = cx - m.x, dz = cz - m.z, dd = Math.hypot(dx, dz) || 1; for (let i = 0; i < 10 && Math.hypot(cx - m.x, cz - m.z) > 1; i++) moveCircle(m, dx / dd * 0.4, dz / dd * 0.4); m.status.stun = Math.max(m.status.stun, m.unique ? dur / 2 : dur); m.busy = 0; }
};
EXTRA_SKILLS.brood = (p, L) => {
  const n = 3 + Math.floor(L / 6), TB = skillLvl(p, 'tidalbond'), k = 1 + (TB ? (15 + 6 * TB) / 100 : 0);
  G.summons.filter(s => s.brood && !s.dead).forEach(s => { s.dead = true; s.anim.dead = true; s.deathT = G.time - 50; });
  for (let i = 0; i < n; i++) { const a0 = i / n * TAU, X0 = p.x + Math.cos(a0) * 1.6, Z0 = p.z + Math.sin(a0) * 1.6, X = circleFree(X0, Z0, 0.35) ? X0 : p.x, Z = circleFree(X0, Z0, 0.35) ? Z0 : p.z;
    const rig = buildModel('deepspawn'); rig.root.scale.multiplyScalar(0.55);
    const a = { type: 'ally', deep: false, brood: true, name: 'Deepling', team: 'p', rig, mesh: rig.root, x: X, z: Z, rot: 0, rad: 0.35, life: Math.round((30 + 12 * L) * k), maxLife: 0, dmg: [Math.round((2 + L) * k), Math.round((5 + 2 * L) * k)], ar: 70 + 25 * L, def: 20 + 8 * L, lvl: p.level, anim: newAnim(), cd: Math.random() * 0.4, busy: 0, target: null, until: G.time + 25, spd: 6.8, atkCd: 0.5, atkBusy: 0.32, aggro: 12 };
    a.maxLife = a.life; a.anim.style = 'claw'; rig.root.position.set(X, 0, Z); scene.add(rig.root); G.summons.push(a); waterFX(X, Z, 30, 4); }
  AudioSys.play('raise'); AudioSys.play('frost', 0.5);
};
EXTRA_SKILLS.deepcall = wrap(EXTRA_SKILLS.deepcall, function (orig, p, L, ...a) { orig(p, L, ...a); const TB = skillLvl(p, 'tidalbond'); if (!TB) return; const s = G.summons.filter(x => x.deep && !x.dead).pop(); if (!s || s.bonded) return; const k = 1 + (15 + 6 * TB) / 100; s.bonded = true; s.life = s.maxLife = Math.round(s.maxLife * k); s.dmg = s.dmg.map(v => Math.round(v * k)); });

// ====================== shared hooks ======================
recalc = wrap(recalc, function (orig, p, ...a) { const r = orig(p, ...a); const S = p.S; if (!S) return r;
  if (p.buffs && p.buffs.rimeguard && p.buffs.rimeguard.until > G.time) S.def = Math.floor(S.def * (1 + (30 + 8 * p.buffs.rimeguard.L) / 100)); return r; });
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) {
  const p = G.player; if (!p || p.dead) return orig(pkt, src); let k = 1;
  const O = skillLvl(p, 'oathguard'); if (O) k *= 1 - Math.min(30, 4 + 2 * O) / 100;
  if (p.guard && p.guard.until > G.time) k *= 1 - p.guard.pct / 100;
  if (p.avatar && p.avatar.until > G.time) k *= 0.7;
  if (k < 1) { pkt = { ...pkt }; for (const key of ['phys', 'fire', 'cold', 'light', 'magic']) if (pkt[key]) pkt[key] *= k; }
  const V = p.veilward; if (V && V.until > G.time && p.mana > 0) { const raw = (pkt.phys || 0) + (pkt.fire || 0) + (pkt.cold || 0) + (pkt.light || 0) + (pkt.magic || 0), want = raw * V.pct / 100, take = Math.min(p.mana, want);
    if (take > 0 && raw > 0) { p.mana -= take; const q = 1 - take / raw; pkt = { ...pkt }; for (const key of ['phys', 'fire', 'cold', 'light', 'magic']) if (pkt[key]) pkt[key] *= q; if (Math.random() < 0.5) FX.burst(p.x, 1.2, p.z, 0x6a80ff, 6, 2, { size: 0.25, life: 0.3 }); } }
  const l0 = p.life; const r = orig(pkt, src); const lost = Math.max(0, l0 - p.life);
  if (src && src.type === 'monster' && !src.dead && pkt.melee && lost > 0) {
    if (O) damageMonster(src, { phys: lost * (10 + 4 * O) / 100 }, p);
    const RG = p.buffs && p.buffs.rimeguard; if (RG && RG.until > G.time && !src.dead) { damageMonster(src, { cold: Math.round((6 + 5 * RG.L) * coldK(p)), chill: 2 }, p); FX.burst(src.x, 1, src.z, 0xbfe8ff, 8, 3, { size: 0.25 }); }
  }
  return r;
});
let inHook = false;
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) {
  const p = G.player; if (!p || !src || m.dead) return orig(m, pkt, src);
  const own = src === p, ally = src.type === 'ally'; let k = 1;
  if (own || ally) { for (const f of G.fields) if (f.banner && Math.hypot(src.x - f.x, src.z - f.z) < f.rad) { k *= 1 + (15 + 4 * f.L) / 100; break; } }
  if (own && p.avatar && p.avatar.until > G.time) k *= 1 + (40 + 4 * p.avatar.L) / 100;
  if (own) { const E = skillLvl(p, 'executioner'); if (E && m.maxLife && m.life / m.maxLife < 0.35) k *= 1 + (20 + 8 * E) / 100; }
  if (own && m.status && m.status.chill > 0) { const SP = skillLvl(p, 'shatterpoint'); if (SP) k *= 1 + (10 + 4 * SP) / 100; }
  const isTide = own && pkt.chill === 1.2 && pkt.phys && pkt.cold; // tidePkt signature
  if (isTide && m.status && m.status.chill > 0) { const U = skillLvl(p, 'undertow'); if (U) { k *= 1 + (10 + 4 * U) / 100; if (!m.boss) { const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz) || 1; if (d > 1.5) moveCircle(m, dx / d, dz / d); } } }
  if (k !== 1) { pkt = { ...pkt }; for (const key of ['phys', 'fire', 'cold', 'light', 'magic']) if (pkt[key]) pkt[key] *= k; }
  const wasChilled = m.status && m.status.chill > 0, marked = m.drownUntil > G.time;
  const total = orig(m, pkt, src) || 0;
  if (own && total > 0 && !inHook) {
    const RE = skillLvl(p, 'rendingedge'); if (RE && pkt.phys && p.cls === 'warden' && !m.dead) m.status.bleed = { dps: pkt.phys * (20 + 5 * RE) / 100 / 3, t: 3 };
    const KI = skillLvl(p, 'kindling'); if (KI && pkt.fire && !m.dead) m.status.burn = { dps: pkt.fire * (25 + 6 * KI) / 100 / 3, t: 3 };
  }
  if (ally && (src.deep || src.brood)) { const TB = skillLvl(p, 'tidalbond'); if (TB && total > 0) p.life = Math.min(p.S.maxLife, p.life + 1 + Math.floor(TB / 2)); }
  if (m.dead && !inHook) { inHook = true; try {
    if (own || ally) { const E = skillLvl(p, 'executioner'); if (E && own) p.life = Math.min(p.S.maxLife, p.life + p.S.maxLife * (1 + Math.floor(E / 3)) / 100); }
    const SP = skillLvl(p, 'shatterpoint'); if (SP && wasChilled) { FX.burst(m.x, 1, m.z, 0xbfefff, 30, 6, { size: 0.3 }); AudioSys.play('frost', 0.4); for (const o of foesNear(m.x, m.z, 3)) orig(o, { cold: Math.round((10 + 8 * SP) * coldK(p)), chill: 1.5 }, p); }
    const CD = skillLvl(p, 'crushingdepths'); if (CD && marked) for (const o of foesNear(m.x, m.z, 3)) { o.drownUntil = Math.max(o.drownUntil || 0, G.time + 6); o.drownP = Math.max(o.drownP || 0, m.drownP || 20); FX.ring(o.x, o.z, 0x3ab0d0, 1, 0.4); }
  } finally { inHook = false; } }
  return total;
});
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  const st = m.status; if (!m.dead && st) { const p = G.player;
    if (st.bleed) { st.bleed.t -= dt; m.life -= st.bleed.dps * dt; if (Math.random() < dt * 4) FX.blood(m.x, m.z, 1); if (st.bleed.t <= 0) st.bleed = null; }
    if (st.burn) { st.burn.t -= dt; m.life -= st.burn.dps * dt; if (Math.random() < dt * 8) FX.add.emit(m.x + rnd(-.3, .3), rnd(0.5, 1.6), m.z + rnd(-.3, .3), 0, 1.5, 0, 0xff7a20, 0.3, 0.4); if (st.burn.t <= 0) st.burn = null; }
    const CD = p && skillLvl(p, 'crushingdepths'); if (CD && m.drownUntil > G.time) { m._crT = (m._crT || 0) - dt; if (m._crT <= 0) { m._crT = 1; damageMonster(m, { phys: 6 + 5 * CD }, p); } }
    if (m.life <= 0 && !m.dead) { killMonster(m, p); return; } }
  return orig(m, dt);
});
updateV6 = wrap(updateV6, function (orig, dt) { orig(dt); const p = G.player; if (!p) return; updateFields(dt); updateSpikes(dt);
  if (p.leap) { const L = p.leap; L.t += dt; const k = Math.min(1, L.t / L.dur); p.x = lerp(L.sx, L.X, k); p.z = lerp(L.sz, L.Z, k); if (p.mesh) p.mesh.position.y = Math.sin(k * Math.PI) * 2.2; if (k >= 1 && p.mesh) p.mesh.position.y = 0; }
  if (p.avatar) { if (p.avatar.until < G.time) { p.avatar = null; if (p.avGlow) p.avGlow.visible = false; } else { if (Math.random() < dt * 30) FX.add.emit(p.x + rnd(-.4, .4), rnd(0.3, 2), p.z + rnd(-.4, .4), 0, 2.5, 0, Math.random() < 0.5 ? 0xff7a20 : 0xffc040, 0.4, 0.5, -1);
    p._avT = (p._avT || 0) - dt; if (p._avT <= 0) { p._avT = 0.5; for (const m of foesNear(p.x, p.z, 3.5)) damageMonster(m, { fire: Math.round((10 + 8 * p.avatar.L) / 2 * fireK(p)) }, p); } } }
  if (p.guard && p.guard.until > G.time && Math.random() < dt * 10) FX.add.emit(p.x + rnd(-.5, .5), rnd(0.5, 2), p.z + rnd(-.5, .5), 0, 0.5, 0, 0xc6ced8, 0.3, 0.4);
  if (p.veilward && p.veilward.until > G.time && Math.random() < dt * 8) { const a = Math.random() * TAU; FX.add.emit(p.x + Math.cos(a) * 0.7, rnd(0.5, 2), p.z + Math.sin(a) * 0.7, 0, 0.3, 0, 0x6a80ff, 0.25, 0.5); }
  if (p.buffs && p.buffs.rimeguard && p.buffs.rimeguard.until > G.time && Math.random() < dt * 8) FX.add.emit(p.x + rnd(-.5, .5), rnd(0.5, 2), p.z + rnd(-.5, .5), 0, -0.3, 0, 0xbfe8ff, 0.25, 0.6);
});
updateSummons = wrap(updateSummons, function (orig, dt) { for (const a of G.summons) if (a.brood && !a.dead && a.until < G.time) { a.dead = true; a.anim.dead = true; a.anim.deadT = 0; a.deathT = G.time; waterFX(a.x, a.z, 16, 3); } return orig(dt); });
