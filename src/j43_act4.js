// ===================== v41: ACT IV, the First Fire =====================
// Opens after the Hollow King. A camp at the foot of a dead volcano (Emberfall), a wild of black glass and ash
// (the Scorched Steppe), a two-level dungeon (the Molten Undercroft) and the lair of the final boss, the Ashen Sovereign,
// who fights in four phases. Four new monsters, three named foes, two story quests, three side quests and new uniques.
// The zones reuse the Act III generators under an alias (with a different seed) and are then re-labelled.
Object.assign(ZONES, {
  emberfall: { name: 'Emberfall', sub: 'The last camp below the First Fire', mood: 'town', safe: true, size: 44, act: 4 },
  steppe: { name: 'The Scorched Steppe', sub: 'Black glass and falling ash', mood: 'wild', size: 96, mlvl: [29, 31], act: 4 },
  forge1: { name: 'The Molten Undercroft', sub: 'Upper forge', mood: 'dungeon', size: 72, mlvl: [32, 33], act: 4 },
  forge2: { name: 'The Molten Undercroft', sub: 'Lower forge', mood: 'dungeon', size: 72, mlvl: [34, 35], act: 4 },
  pyre: { name: 'The Heart of the First Fire', sub: 'Throne of the Ashen Sovereign', mood: 'boss', size: 46, mlvl: [36, 37], act: 4 },
});
WAYPOINTS.push('emberfall', 'steppe', 'forge2');
Object.assign(ZONE_TINT, { emberfall: { floor: '#9a8a80' }, steppe: { floor: '#6e5e58' }, forge1: { floor: '#7a6a64', wall: '#5e4238' }, forge2: { floor: '#6a5a54', wall: '#4e3228' }, pyre: { floor: '#7e5e52', wall: '#5e3a30' } });
Object.assign(ZONE_LIGHT, {
  emberfall: { hemi: [0xb89888, 0x402018, 1.45], sun: [0xffc8a0, 1.5], fog: [0x140a06, 0.016], plight: [0xffb070, 6, 14], bg: 0x0a0504 },
  steppe: { hemi: [0xa88878, 0x301410, 1.4], sun: [0xffb080, 1.5], fog: [0x1a0a06, 0.019], plight: [0xffb070, 9, 15], bg: 0x0a0403 },
  forge1: { hemi: [0x7a4a38, 0x140604, 0.6], sun: [0xff8a50, 0.22], fog: [0x0a0302, 0.026], plight: [0xffa060, 26, 17], bg: 0x040101 },
  forge2: { hemi: [0x6a4030, 0x120404, 0.55], sun: [0xff7a40, 0.2], fog: [0x080202, 0.028], plight: [0xffa060, 26, 17], bg: 0x040101 },
  pyre: { hemi: [0xb06a50, 0x200808, 1.0], sun: [0xff8a50, 0.95], fog: [0x0c0402, 0.022], plight: [0xffa060, 24, 17], bg: 0x060202 },
});
// ---------- monsters ----------
Object.assign(MONSTERS, {
  ashwalker: { name: 'Ashwalker', type: 'Undead', model: 'ashwalker', life: 30, dmg: [6, 13], fireHit: [3, 7], ar: 100, def: 30, spd: 3.2, xp: 58, range: 1.6, cd: 1.3, style: 'slash', res: { fire: 75, pois: 50, cold: -25 }, ai: 'melee', rad: 0.5, trick: 'charge' },
  pyrehound: { name: 'Pyrehound', type: 'Beast', model: 'pyrehound', life: 22, dmg: [5, 11], fireHit: [4, 8], ar: 95, def: 20, spd: 5.4, xp: 52, range: 1.4, cd: 0.9, style: 'claw', res: { fire: 80, cold: -30 }, ai: 'melee', rad: 0.5, trick: 'pounce' },
  magmaborn: { name: 'Magmaborn', type: 'Construct', model: 'magmaborn', life: 42, dmg: [8, 16], fireHit: [5, 10], ar: 90, def: 45, spd: 2.2, xp: 66, range: 1.8, cd: 1.7, style: 'slash', res: { fire: 90, phys: 25, pois: 75, cold: -20 }, ai: 'melee', rad: 0.65 },
  cinderwitch: { name: 'Cinder Witch', type: 'Undead', model: 'cinderwitch', life: 20, dmg: [5, 11], ar: 70, def: 18, spd: 3.0, xp: 60, range: 9, cd: 2.1, ai: 'caster', proj: 'firebolt', res: { fire: 75, light: 25 }, rad: 0.38, trick: 'blink' },
  sovereign: { name: 'The Ashen Sovereign', type: 'Fallen Warden', model: 'sovereign', life: 640, dmg: [24, 42], ar: 420, def: 130, spd: 3.1, xp: 24000, range: 3.3, cd: 1.35, style: 'slash', res: { fire: 75, cold: 30, light: 40, pois: 50, phys: 10 }, ai: 'boss', rad: 1.25, boss: true },
});
Object.assign(MODEL_PRESETS, {
  ashwalker: { skeleton: true, skin: '#5a4a44', cloth: '#2a1a14', eyes: '#ff7a20', weapon: 'axe', pauldrons: 'bone', head: 'helm' },
  magmaborn: { scale: 1.3, bulk: 1.7, skin: '#2e1e18', skinTex: 'rock', cloth: '#1a0e0a', cloth2: '#140a08', hunch: 0.35, eyes: '#ffa030', bareArms: true, armLen: 1.25, claws: true, head: 'horns', crystals: '#ff6a10' },
  cinderwitch: { bulk: 0.85, female: true, skin: '#7a5a4a', cloth: '#3a1208', robe: true, robec: '#2a0c06', head: 'hood', hoodc: '#40140a', eyes: '#ffb020', weapon: 'staff', wtint: '#ff6a20', trinkets: true },
  sovereign: { scale: 2.35, bulk: 1.2, skin: '#3a2a24', skinTex: 'rock', cloth: '#3a0e08', robe: true, robec: '#280806', head: 'crown', gem: '#ffcc40', eyes: '#ffb020', crystals: '#ff6a10', weapon: 'axe', cape: '#5a1408', tabard: '#2a0806', emblem: '#ffb020', pauldrons: 'bone' },
});
Object.assign(KK.MAP, { ashwalker: { src: 'Skeleton_Warrior', h: 2.0, keep: ['Skeleton_Warrior_Helmet'], tint: '#6a5650', eyes: 0xff7a20, skel: true } });
KK.byPreset = null;
buildModel = wrap(buildModel, function (orig, key) { if (key === 'pyrehound') return buildQuadruped({ color: '#2a1410', scale: 1.35, spines: true }); return orig(key); });
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o) {
  const m = orig(z, kind, x, y, lvl, o);
  try { const col = { pyrehound: 0xff5a10, magmaborn: 0xff7a20, sovereign: 0xff9a30 }[kind]; if (col && m.rig && m.rig.root) { const s = glowSprite(col, kind === 'sovereign' ? 4 : 1.3, m.rig.root, 0); s.position.set(0, kind === 'sovereign' ? 2 : 0.8, 0.1); s.material.opacity = 0.4; } } catch (e) { }
  return m;
});
const A4_KINDS = { steppe: [['ashwalker', 0.32], ['pyrehound', 0.6], ['cinderwitch', 0.8], ['magmaborn', 1]], forge1: [['magmaborn', 0.34], ['ashwalker', 0.62], ['cinderwitch', 0.84], ['pyrehound', 1]], forge2: [['magmaborn', 0.38], ['cinderwitch', 0.62], ['ashwalker', 0.86], ['pyrehound', 1]], pyre: [['ashwalker', 0.5], ['magmaborn', 1]] };
const a4Kind = id => { const t = Math.random(); return A4_KINDS[id].find(k => t <= k[1])[0]; };
evKinds = wrap(evKinds, function (orig) { const id = G.zone && G.zone.id; return A4_KINDS[id] ? ['ashwalker', 'pyrehound', 'cinderwitch', 'magmaborn'] : orig(); });
RIFT_THEMES.forge = { name: 'Forge Rift', kinds: ['ashwalker', 'pyrehound', 'magmaborn', 'cinderwitch'] };
// ---------- zones: borrow the Act III generators, then re-label ----------
const A4_ALIAS = { emberfall: 'stillhold', steppe: 'weald', forge1: 'cloister1', forge2: 'cloister2', pyre: 'apex' };
const A4_TO = { stillhold: 'emberfall', weald: 'steppe', cloister1: 'forge1', cloister2: 'forge2', apex: 'pyre' };
const A4_ENTRY = { from_weald: 'from_steppe', from_cloister1: 'from_forge1' };
const A4_LABEL = { 'To the Petrified Weald': 'To the Scorched Steppe', 'To Stillhold': 'To Emberfall', 'The Lichen Cloister': 'The Molten Undercroft', 'Up to the Petrified Weald': 'Up to the Scorched Steppe',
  'Down to the Lower Cloister': 'Down to the Lower Forge', 'Up to the Upper Cloister': 'Up to the Upper Forge', 'Climb to the Hollow Apex': 'Descend to the First Fire', 'Back to the Lower Cloister': 'Back to the Lower Forge' };
const A4_NPC = { 'Brother Anselm': 'Forgemaster Ulla', 'Mother Verity': 'Sister Cendra', 'Abbot Ravel': 'Keeper Aldous', 'Brother Kel': 'Warden Pell', 'Sister Maud': 'Warden Isk', 'Warden-Captain Oriane': 'Marshal Brannoc' };
genSanctum = wrap(genSanctum, function (orig, z) {
  const alias = A4_ALIAS[z.id]; if (!alias) return orig(z);
  const real = z.id, seed = G.seed; z.id = alias; G.seed = seed + 7919;
  try { if (alias === 'stillhold') genTown(z); else if (alias === 'weald') genWild(z); else if (alias === 'cloister1') genDungeon(z, 7); else if (alias === 'cloister2') genDungeon(z, 8); else orig(z); }
  finally { z.id = real; G.seed = seed; }
  const S = z.spec;
  for (const o of S.objects) { if (o.to && A4_TO[o.to]) o.to = A4_TO[o.to]; if (o.entry && A4_ENTRY[o.entry]) o.entry = A4_ENTRY[o.entry]; if (o.label && A4_LABEL[o.label]) o.label = A4_LABEL[o.label]; if (o.act) o.act = 4; }
  for (const k of Object.keys(z.entries)) if (A4_ENTRY[k]) z.entries[A4_ENTRY[k]] = z.entries[k];
  for (const n of S.npcs) { n.act = 4; if (A4_NPC[n.name]) n.name = A4_NPC[n.name]; }
  if (real === 'emberfall') S.decor.forEach(d => { if (d.k === 'tent') d.color = ['#5a3a2e', '#4a2a22', '#6a4a3a', '#3a2a26', '#7a4a32'][Math.round(d.x) % 5]; });
  for (const P of S.packs) {
    P.lvl = (P.lvl || 0) + 9;
    if (P.boss) { P.kind = 'sovereign'; continue; }
    if (P.special === 'shepherd') { P.special = 'herald'; P.kind = 'cinderwitch'; continue; }
    if (A4_KINDS[real]) P.kind = a4Kind(real);
  }
  return z;
});
spawnSpecialPack = wrap(spawnSpecialPack, function (orig, z, P) {
  if (P.special !== 'herald') return orig(z, P);
  const s = spawnMonster(z, 'cinderwitch', P.x, P.z, P.lvl + 1, { name: 'Varok, the Ember Herald', unique: true, mods: ['cinderbrand', 'swift'], tag: 'herald' }); s.rig.root.scale.multiplyScalar(1.3); s.life = s.maxLife = Math.round(s.maxLife * 1.8);
  for (let i = 0; i < P.n; i++) spawnMonster(z, i % 3 === 2 ? 'ashwalker' : 'pyrehound', P.x + rnd(-2.5, 2.5), P.z + rnd(-2.5, 2.5), P.lvl, { minionOf: s });
});
Object.assign(MINIBOSS, {
  steppe: { name: 'Vorn, Master of the Hounds', kind: 'pyrehound', mods: ['swift', 'cinderthrower'], col: 0xff6a20 },
  forge1: { name: 'Mother Slag', kind: 'magmaborn', mods: ['thornwarded', 'bloodbound'], col: 0xff8a30 },
  forge2: { name: 'The Bellows-Choir', kind: 'cinderwitch', mods: ['veilstep', 'warded'], col: 0xffb040 },
});
// ---------- the Ashen Sovereign: four phases ----------
BOSS_INTRO.sovereign = ["The Ashen Sovereign rises from the First Fire, wearing the Wardens' own crown...", '#ff7a20'];
function sovereignLogic(m, dt) {
  const p = G.player, zone = G.zone, hp = m.life / m.maxLife, lv = m.lvl; m.bossT = (m.bossT || 0) + dt; m.phase = m.phase || 1;
  const fireF = () => ({ phys: irnd(m.dmg[0], m.dmg[1]), fire: irnd(lv * 2, lv * 4) });
  const spiral = (n, waves) => { m.busy = 0.6; m.busyMax = 0.6; m.fired = true; m.anim.state = 'cast'; m.anim.cast = 0; AudioSys.play('fire', 0.8);
    for (let w = 0; w < waves; w++) later(w * 0.3, () => { if (G.zone !== zone || m.dead) return; for (let i = 0; i < n; i++) { const a = i / n * TAU + m.bossT * 0.8 + w * 0.22; spawnProjectile({ kind: 'ash', team: 'm', owner: m, x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: 9, life: 2.4, y: 1.6, pkt: { fire: lv * 4, phys: lv } }); } }); };
  // phase 2: the Sovereign withdraws into the flame and four Flamekeepers must fall
  if (m.phase === 1 && hp < 0.7) { m.phase = 2; m.immune = true; const [cx, cz] = zone.bossCenter; FX.burst(m.x, 1.5, m.z, 0xff7a20, 90, 6); m.x = cx; m.z = cz - 2; FX.ring(m.x, m.z, 0xff7a20, 9, 1); AudioSys.play('roar'); G.shake = 0.5;
    toast('The Ashen Sovereign withdraws into the First Fire. Douse his four Flamekeepers!', '#ff7a20'); m.keepers = [];
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4, X = cx + Math.cos(a) * 7.5, Z = cz + Math.sin(a) * 7.5; const k = spawnMonster(zone, 'magmaborn', X, Z, lv - 1, { name: 'Flamekeeper', champ: true, mods: ['cinderbrand'], tag: 'flamekeeper' }); k.state = 'chase'; k.aggro = 40; m.keepers.push(k); FX.burst(X, 1, Z, 0xff7a20, 40, 4, { size: 0.5 }); }
    m.shieldFx = glowSprite(0xff7a20, 8, m.rig.root, 2.4); m.shieldFx.material.opacity = 0.4; }
  if (m.phase === 2) {
    m.busy = 0.35; m.busyMax = 0.35; m.fired = true; m.anim.state = 'cast'; m.anim.cast = m.bossT % 1;
    m.meteorT = (m.meteorT ?? 1) - 0.35; if (m.meteorT <= 0) { m.meteorT = 2.2; meteor(m, p.x + rnd(-1, 1), p.z + rnd(-1, 1), 0xff7a20, fireF); }
    m.ringT = (m.ringT ?? 3) - 0.35; if (m.ringT <= 0) { m.ringT = 4.5; const base = m.bossT; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + base, d = 4 + (i % 2) * 3; meteor(m, m.x + Math.cos(a) * d, m.z + Math.sin(a) * d, 0xff5a10, fireF, 2, 1.3); } }
    if (m.keepers.every(k => k.dead)) { m.phase = 3; m.immune = false; if (m.shieldFx) { m.shieldFx.parent.remove(m.shieldFx); m.shieldFx = null; } m.spd *= 1.2; m.busy = 0; FX.burst(m.x, 2, m.z, 0xff5a10, 140, 9, { size: 0.6 }); FX.ring(m.x, m.z, 0xff5a10, 10, 1); AudioSys.play('roar'); G.shake = 0.6; toast('The Flamekeepers are cold. The Sovereign steps out of the fire to finish you himself!', '#ff5a3a'); }
    return 1;
  }
  // phase 4: the last flame, below 30%
  if (m.phase === 3 && hp < 0.3) { m.phase = 4; m.spd *= 1.15; m.rig.root.scale.multiplyScalar(1.08); toast('The Ashen Sovereign burns down to his last flame. He will take the march with him!', '#ff3a1a'); AudioSys.play('roar'); G.shake = 0.7; FX.ring(m.x, m.z, 0xff3a1a, 12, 1.2); }
  const enr = m.phase === 4 ? 1.5 : m.phase === 3 ? 1.25 : 1;
  m.slamT = (m.slamT ?? 3) - dt; m.novaT = (m.novaT ?? 7) - dt; m.spiralT = (m.spiralT ?? 5) - dt; m.callT = (m.callT ?? 12) - dt; m.rainT = (m.rainT ?? 4) - dt; m.blinkT = (m.blinkT ?? 6) - dt;
  if (m.callT <= 0 && m.phase !== 4) { m.callT = 20; const alive = zone.monsters.filter(o => !o.dead && o.tag === 'ashcall').length; for (let i = alive; i < 3; i++) { const a = Math.random() * TAU, X = m.x + Math.cos(a) * 4.5, Z = m.z + Math.sin(a) * 4.5; if (!circleFree(X, Z, 0.5)) continue; const w = spawnMonster(zone, 'ashwalker', X, Z, lv - 3, { tag: 'ashcall' }); w.state = 'chase'; w.aggro = 40; FX.burst(X, 1, Z, 0xff7a20, 30, 3); } toast('The Sovereign calls the ash to stand.', '#ff9a4a'); }
  if (m.phase === 4 && m.blinkT <= 0) { m.blinkT = 8; for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, d = rnd(3, 5), X = p.x + Math.cos(a) * d, Z = p.z + Math.sin(a) * d; if (circleFree(X, Z, m.rad)) { FX.burst(m.x, 2, m.z, 0xff7a20, 60, 5); m.x = X; m.z = Z; FX.burst(X, 2, Z, 0xff7a20, 60, 5); AudioSys.play('tele'); break; } } }
  if (m.phase === 4 && m.rainT <= 0) { m.rainT = 3; for (let i = 0; i < 4; i++) meteor(m, p.x + rnd(-3.5, 3.5), p.z + rnd(-3.5, 3.5), 0xff3a1a, fireF, 2, 1.2 + i * 0.15); }
  if (m.slamT <= 0) { m.slamT = 5.5 / enr; bossSlam(m, 0xff7a20, fireF, 3.3); return enr; }
  if (m.phase >= 3 && m.spiralT <= 0) { m.spiralT = 4.2 / enr; spiral(m.phase === 4 ? 16 : 12, m.phase === 4 ? 3 : 2); return enr; }
  if (m.novaT <= 0) { m.novaT = 9 / enr; AudioSys.play('fire'); bossNova(m, 0xff7a20, 8.5, () => ({ fire: lv * 6, phys: lv * 2 }), { n: 10, kind: 'ash', speed: 9, pkt: () => ({ fire: lv * 4, phys: lv }) }); return enr; }
  return enr;
}
BOSS_AI.sovereign = sovereignLogic;
BOSS_KILL.sovereign = function (m) {
  const p = G.player, zone = G.zone, lvl = m.lvl; if ((p.quests.sovereign || 0) <= 1) p.quests.sovereign = 2; p.quests['sovereign#'] = (p.quests['sovereign#'] || 0) + 1;
  zone.monsters.forEach(o => { if (!o.dead && (o.tag === 'ashcall' || o.tag === 'flamekeeper')) killMonster(o, p); });
  toast('The Ashen Sovereign gutters out. The First Fire burns clean again!', '#ff9a3a'); AudioSys.play('quest'); FX.burst(m.x, 2, m.z, 0xffb060, 260, 11, { size: 0.65, life: 1.6 }); FX.ring(m.x, m.z, 0xff9a3a, 15, 1.5); G.shake = 0.8;
  [genGear(lvl + 2, 350, 'unique'), genGear(lvl + 2, 350, 'unique'), genGear(lvl + 2, 300, 'set'), makeRune('drath'), makeRune(pick(['velk', 'drath'])), makeCharm(3, lvl)].forEach((it, i) => later(1.1 + i * 0.1, () => { if (G.zone === zone) spawnLoot(it, m.x, m.z, 0, 2.5); }));
  for (let i = 0; i < 5; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(60, 110)), 2.5);
  later(1.5, () => { if (G.zone === zone) makeObject(zone, { k: 'portal', x: zone.bossCenter[0], z: zone.bossCenter[1] + 4, label: 'Rift to Emberfall', permanent: true }); }); saveGame();
};
TAG_KILL.herald = () => { const p = G.player; if ((p.quests.herald || 0) <= 1) { p.quests.herald = 2; toast('Quest updated: Varok, the Ember Herald, is dead.', '#c9a463'); AudioSys.play('quest'); } };
// ---------- the way opens after the Hollow King (also for heroes who beat him before this update) ----------
function a4Unlock(p, quiet) { if (!p || (p.quests.king || 0) < 2 || p.wps.includes('emberfall')) return; p.wps.push('emberfall'); if (!quiet) later(3, () => toast('Ash falls from a clear sky in the east. The Ember Wardens\' last camp, Emberfall, calls for help. Use any wayshrine.', '#ff9a4a')); }
BOSS_KILL.hollowking = wrap(BOSS_KILL.hollowking, function (orig, m) { const r = orig(m); try { a4Unlock(G.player); } catch (e) { } return r; });
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); try { a4Unlock(G.player); } catch (e) { console.warn('act4 unlock', e); } return r; });
// ---------- quests ----------
QUESTS.push(
  { id: 'herald', act: 4, name: 'The Ember Herald', giver: 'Keeper Aldous', desc: ['Keeper Aldous says a cinder witch named Varok walks the Scorched Steppe with a pack of pyrehounds, lighting the old beacons one by one. Every beacon she lights calls something up from below. Put her out.', 'Varok is dead. Return to Keeper Aldous in Emberfall.', 'The beacons on the steppe have gone dark.'], reward: '3000 gold and a Grand Charm' },
  { id: 'sovereign', act: 4, name: 'The First Fire', giver: 'Keeper Aldous', desc: ["Beneath the steppe lies the Molten Undercroft, and beneath that the First Fire, the flame the Ember Wardens swore to keep. Something sits on it now and calls itself the Ashen Sovereign. It wears the Wardens' own crown. Take it back.", 'The Ashen Sovereign is ash. Bring word to Emberfall.', 'The First Fire burns clean again. The march is yours.'], reward: 'Two skill points, five attribute points and the Crown of the First Fire' },
);
UNIQUES.push(
  { id: 'firstcrown', name: 'Crown of the First Fire', base: 'hollowhelm', lvl: 36, noDrop: true, mods: { allSkills: 2, life: 100, resAll: 30, fireDmgPct: 40, defPct: 150 }, lore: 'The Wardens forged it to be worn by whoever kept the fire. For a while, that was the wrong person.' },
  { id: 'sovereignedge', name: 'Edge of the Ashen Court', base: 'ashenblade', lvl: 32, mods: { ed: 220, fireMin: 12, fireMax: 30, ias: 20, life: 40 }, lore: 'Every courtier carried one. None of them carried it for long.' },
  { id: 'slagheart', name: 'Slagheart Bulwark', base: 'aegis', lvl: 31, mods: { defPct: 180, block: 15, resFire: 45, life: 70, thorns: 30 }, lore: 'Poured, not forged. It is still cooling.' },
  { id: 'emberwake', name: 'Emberwake Treads', base: 'marchboots', lvl: 30, mods: { frw: 35, resFire: 40, life: 50, dex: 15 }, lore: 'They leave footprints that smoulder for a day.' },
  { id: 'bellowsong', name: 'Bellowsong', base: 'starstaff', lvl: 33, mods: { allSkills: 2, fireDmgPct: 45, fcr: 25, mana: 90 }, lore: 'Blow across the top and the whole forge answers.' },
);
questReward = wrap(questReward, function (orig, id) {
  const r = orig(id); const p = G.player;
  if (id === 'herald') { p.gold += 3000; const c = makeCharm(3, 32); if (!p.inv.autoAdd(c)) spawnLoot(c, p.x, p.z); }
  if (id === 'sovereign') { p.skillPts += 2; p.statPts += 5; const u = UNIQUES.find(x => x.id === 'firstcrown'); const it = newItem(u.base, { ilvl: 38 }); makeUnique(it, u); if (!p.inv.autoAdd(it)) spawnLoot(it, p.x, p.z); recalc(p); }
  return r;
});
for (const Q of [
  { id: 'ashroad', act: 4, name: 'The Ash Road', giver: 'Keeper Aldous', kinds: ['ashwalker'], need: 40, what: 'ashwalkers', where: 'in the Scorched Steppe', reward: '3000 gold and a legendary item', give: p => { p.gold += 3000; return [genGear(p.level + 1, 250, 'unique')]; } },
  { id: 'quench', act: 4, name: 'Quench the Forge', giver: 'Keeper Aldous', kinds: ['magmaborn'], need: 25, what: 'magmaborn', where: 'in the Molten Undercroft', reward: 'a set item and one skill point', give: p => { p.skillPts += 1; return [genGear(p.level + 1, 250, 'set')]; } },
  { id: 'kennels', act: 4, name: 'Empty Kennels', giver: 'Keeper Aldous', kinds: ['pyrehound'], need: 30, what: 'pyrehounds', where: 'in the Scorched Steppe', reward: 'a Grand Charm and 2000 gold', give: p => { p.gold += 2000; return [makeCharm(3, p.level)]; } },
]) { SIDEQ.push(Q); const q = { id: Q.id, act: 4, name: Q.name, giver: Q.giver, desc: ['', `Done. Return to ${Q.giver}.`, `${Q.name}: finished.`], reward: Q.reward, side: true };
  Object.defineProperty(q.desc, 0, { get() { const p = G.player, n = p ? Math.min(Q.need, qCount(p, Q.id)) : 0; return `Slay ${Q.need} ${Q.what} ${Q.where}. (${n} of ${Q.need})`; } }); QUESTS.push(q); }
// ---------- what the people of Emberfall say ----------
const A4_LINES = {
  smith: ['Ulla. I forged for the Wardens before the fire went wrong. Bring me what the Undercroft spits out, and I will hammer it into something honest.', 'The steel down there was folded in the First Fire. It remembers being a crown.'],
  healer: ['Burns first, then everything else. Sit down before you fall down.', 'Breathe through the cloth. The ash here is mostly people.'],
  elder: ['The Ember Wardens did not light the First Fire. They found it, and swore to keep it. We kept it badly.', 'Every fire you have sat beside on this march was carried down from that mountain. Now something sits on the source.'],
  guard: ['Pyrehounds hunt in threes. Kill the one in front and the other two will be behind you.', 'If the ash stops falling, look up. Something big is breathing in.'],
  captain: ['Marshal Brannoc. My people have walked from Cinderwatch to here. They will walk a little further with you, for a fee.', 'We buried a lot of good soldiers to reach this camp. Try not to add to the count.'],
};
UI.dialog = wrap(UI.dialog, function (orig, n) { orig.call(this, n); try { const L = n.act === 4 && A4_LINES[n.role]; if (L) { const el = $('#pDialog .dlg > p'); if (el) el.textContent = pick(L); } } catch (e) { } });
// ---------- Romanian ----------
try {
  const RO4 = {
    'The last camp below the First Fire': 'Ultima tabără de sub Primul Foc', 'Black glass and falling ash': 'Sticlă neagră și cenușă care cade', 'Upper forge': 'Forja de sus', 'Lower forge': 'Forja de jos', 'Throne of the Ashen Sovereign': 'Tronul lui Ashen Sovereign',
    'To the Scorched Steppe': 'Spre Scorched Steppe', 'To Emberfall': 'Spre Emberfall', 'Up to the Scorched Steppe': 'Sus, în Scorched Steppe', 'Down to the Lower Forge': 'Jos, la forja de jos', 'Up to the Upper Forge': 'Sus, la forja de sus', 'Descend to the First Fire': 'Coboară la Primul Foc', 'Back to the Lower Forge': 'Înapoi la forja de jos', 'Rift to Emberfall': 'Rift spre Emberfall',
    'The Ember Herald': 'Vestitorul de Jar', 'The First Fire': 'Primul Foc', 'The Ash Road': 'Drumul de Cenușă', 'Quench the Forge': 'Stinge Forja', 'Empty Kennels': 'Cuști goale',
    'Keeper Aldous says a cinder witch named Varok walks the Scorched Steppe with a pack of pyrehounds, lighting the old beacons one by one. Every beacon she lights calls something up from below. Put her out.': 'Keeper Aldous spune că o vrăjitoare de cenușă pe nume Varok umblă prin Scorched Steppe cu o haită de pyrehounds și aprinde vechile faruri unul câte unul. Fiecare far aprins cheamă ceva de dedesubt. Stinge-o.',
    'Varok is dead. Return to Keeper Aldous in Emberfall.': 'Varok e moartă. Întoarce-te la Keeper Aldous în Emberfall.', 'The beacons on the steppe have gone dark.': 'Farurile din stepă s-au stins.',
    "Beneath the steppe lies the Molten Undercroft, and beneath that the First Fire, the flame the Ember Wardens swore to keep. Something sits on it now and calls itself the Ashen Sovereign. It wears the Wardens' own crown. Take it back.": 'Sub stepă se află Molten Undercroft, iar sub el Primul Foc, flacăra pe care Gardienii de Jar au jurat s-o păzească. Acum stă pe ea ceva care își spune Ashen Sovereign și poartă chiar coroana Gardienilor. Ia-o înapoi.',
    'The Ashen Sovereign is ash. Bring word to Emberfall.': 'Ashen Sovereign s-a făcut cenușă. Du vestea în Emberfall.', 'The First Fire burns clean again. The march is yours.': 'Primul Foc arde din nou curat. Ținutul e al tău.',
    '3000 gold and a Grand Charm': '3000 aur și un Grand Charm', 'Two skill points, five attribute points and the Crown of the First Fire': 'Două puncte de skill, cinci puncte de atribute și Crown of the First Fire',
    '3000 gold and a legendary item': '3000 aur și un item legendar', 'a set item and one skill point': 'un item de set și un punct de skill', 'a Grand Charm and 2000 gold': 'un Grand Charm și 2000 aur',
    'Speak with Keeper Aldous in Emberfall.': 'Vorbește cu Keeper Aldous în Emberfall.',
    "The Ashen Sovereign rises from the First Fire, wearing the Wardens' own crown...": 'Ashen Sovereign se ridică din Primul Foc, purtând chiar coroana Gardienilor...',
    'The Ashen Sovereign withdraws into the First Fire. Douse his four Flamekeepers!': 'Ashen Sovereign se retrage în Primul Foc. Stinge-i cei patru Flamekeepers!',
    'The Flamekeepers are cold. The Sovereign steps out of the fire to finish you himself!': 'Flamekeepers s-au răcit. Suveranul iese din foc ca să te termine el însuși!',
    'The Ashen Sovereign burns down to his last flame. He will take the march with him!': 'Ashen Sovereign a ars până la ultima flacără. Vrea să ia ținutul cu el!',
    'The Sovereign calls the ash to stand.': 'Suveranul cheamă cenușa să se ridice.', 'The Ashen Sovereign gutters out. The First Fire burns clean again!': 'Ashen Sovereign se stinge. Primul Foc arde din nou curat!',
    'Quest updated: Varok, the Ember Herald, is dead.': 'Misiune actualizată: Varok, Vestitorul de Jar, e moartă.',
    "Ash falls from a clear sky in the east. The Ember Wardens' last camp, Emberfall, calls for help. Use any wayshrine.": 'Din cerul senin de la răsărit cade cenușă. Ultima tabără a Gardienilor de Jar, Emberfall, cere ajutor. Folosește orice altar de drum.',
    'The Wardens forged it to be worn by whoever kept the fire. For a while, that was the wrong person.': 'Gardienii au făurit-o pentru cel care păzește focul. O vreme, acela a fost omul greșit.',
    'Every courtier carried one. None of them carried it for long.': 'Fiecare curtean purta una. Niciunul n-a purtat-o mult.', 'Poured, not forged. It is still cooling.': 'Turnat, nu forjat. Încă se răcește.',
    'They leave footprints that smoulder for a day.': 'Lasă urme care mocnesc o zi întreagă.', 'Blow across the top and the whole forge answers.': 'Suflă peste vârf și toată forja îți răspunde.',
    'Painted icons on': 'Iconițe pictate pornite', 'Classic icons on': 'Iconițe clasice pornite', 'Painted icons (skills and items)': 'Iconițe pictate (skill-uri și obiecte)',
  };
  Object.entries(A4_LINES).forEach(([k, L]) => L.forEach(s => s));
  const RO4L = {
    'Ulla. I forged for the Wardens before the fire went wrong. Bring me what the Undercroft spits out, and I will hammer it into something honest.': 'Ulla. Am forjat pentru Gardieni înainte ca focul să se strice. Adu-mi ce scuipă Undercroft-ul și-l bat cu ciocanul până devine ceva cinstit.',
    'The steel down there was folded in the First Fire. It remembers being a crown.': 'Oțelul de acolo a fost împăturit în Primul Foc. Își amintește că a fost coroană.',
    'Burns first, then everything else. Sit down before you fall down.': 'Întâi arsurile, apoi restul. Stai jos până nu cazi.', 'Breathe through the cloth. The ash here is mostly people.': 'Respiră prin pânză. Cenușa de aici e mai ales oameni.',
    'The Ember Wardens did not light the First Fire. They found it, and swore to keep it. We kept it badly.': 'Gardienii de Jar n-au aprins Primul Foc. L-au găsit și au jurat să-l păzească. L-am păzit prost.',
    'Every fire you have sat beside on this march was carried down from that mountain. Now something sits on the source.': 'Fiecare foc lângă care ai stat în ținutul ăsta a fost adus de pe muntele acela. Acum ceva stă chiar pe izvor.',
    'Pyrehounds hunt in threes. Kill the one in front and the other two will be behind you.': 'Pyrehounds vânează câte trei. Omori unul din față și ceilalți doi sunt deja în spatele tău.',
    'If the ash stops falling, look up. Something big is breathing in.': 'Dacă nu mai cade cenușă, uită-te în sus. Ceva mare trage aer în piept.',
    'Marshal Brannoc. My people have walked from Cinderwatch to here. They will walk a little further with you, for a fee.': 'Marshal Brannoc. Oamenii mei au mers pe jos din Cinderwatch până aici. Mai merg puțin cu tine, contra cost.',
    'We buried a lot of good soldiers to reach this camp. Try not to add to the count.': 'Am îngropat mulți soldați buni ca să ajungem în tabăra asta. Încearcă să nu te adaugi la socoteală.',
  };
  for (const [k, v] of Object.entries({ ...RO4, ...RO4L })) LANGX.map.set(k, v);
  Object.assign(RO_WHAT, { ashwalkers: 'ashwalkers', magmaborn: 'magmaborn', pyrehounds: 'pyrehounds' });
  Object.assign(RO_WHERE, { 'in the Scorched Steppe': 'în Scorched Steppe', 'in the Molten Undercroft': 'în Molten Undercroft' });
} catch (e) { console.warn('act4 ro', e); }
window.__A4 = { sovereignLogic, a4Unlock, A4_KINDS, MINIBOSS };
window.__AUDIT = { createPlayer, beginGame, playerFromSave, savePlayer, itemTipHTML, itemIconURL, itemName, CLASSES, SKILLS, ZONES, QUESTS, BASES, UNIQUES, SETS, startCast, canUseSkill, genGear, recalc, EQ_SLOTS, LANGX, LANG };
