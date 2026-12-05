// ===================== v96: ACT V, the Rimefold (a short epilogue act) =====================
// Opens after the Ashen Sovereign. A lighthouse outpost on a frozen coast (Lastlight), a wild of ice and wind (the
// Rimefold), one cavern level (the Frostbound Hollow) and the lair of the source of the rifts, the Rift-Mother, who
// fights in three phases. Zones reuse the Act II generators under an alias (new seed), then are re-labelled.
Object.assign(ZONES, {
  lastlight: { name: 'Lastlight', sub: 'A lighthouse at the edge of the frozen sea', mood: 'town', safe: true, size: 44, act: 5 },
  rimefold: { name: 'The Rimefold', sub: 'Ice, wind and old wreckage', mood: 'wild', size: 96, mlvl: [38, 40], act: 5 },
  rimedeep: { name: 'The Frostbound Hollow', sub: 'Where the rifts are born', mood: 'dungeon', size: 72, mlvl: [41, 42], act: 5 },
  riftheart: { name: 'The Cradle of Rifts', sub: 'Lair of the Rift-Mother', mood: 'boss', size: 46, mlvl: [43, 44], act: 5 },
});
WAYPOINTS.push('lastlight', 'rimefold', 'rimedeep');
Object.assign(ZONE_TINT, { lastlight: { floor: '#aab2ba' }, rimefold: { floor: '#9aa6b0' }, rimedeep: { floor: '#8c9cac', wall: '#6a7a8c' }, riftheart: { floor: '#8a8aa8', wall: '#5a5a7a' } });
Object.assign(ZONE_LIGHT, {
  lastlight: { hemi: [0xa8b8d0, 0x283040, 1.45], sun: [0xd8e8ff, 1.45], fog: [0x0a0e16, 0.016], plight: [0xffc890, 6, 14], bg: 0x05070c },
  rimefold: { hemi: [0x98a8c8, 0x202838, 1.4], sun: [0xd0e0ff, 1.5], fog: [0x0c1220, 0.019], plight: [0xc8e0ff, 9, 15], bg: 0x04060a },
  rimedeep: { hemi: [0x5a6a8a, 0x080c18, 0.6], sun: [0x8ab0ff, 0.25], fog: [0x04060c, 0.026], plight: [0xa8d0ff, 26, 17], bg: 0x020306 },
  riftheart: { hemi: [0x7a6aa8, 0x100818, 1.0], sun: [0xb8a0ff, 0.9], fog: [0x080410, 0.022], plight: [0xc8a8ff, 24, 17], bg: 0x040208 },
});
try { OUTDOOR.add('lastlight'); OUTDOOR.add('rimefold'); } catch (e) { }
try { WAYGATE_COL.lastlight = 0xa8d8ff; } catch (e) { }
try { GTEX.Z.lastlight = ['dry_ground_01', '#a8b0ba']; GTEX.Z.rimefold = ['dry_ground_01', '#aab6c6']; } catch (e) { }
try { HOUSES.TOWN.lastlight = ['blue', '#8a9098']; } catch (e) { }
try { Object.assign(FMUS.Z, { lastlight: 'town_theme', rimefold: 'overworld_theme', rimedeep: 'cave_theme', riftheart: 'magical_theme' }); } catch (e) { }
homeOf = wrap(homeOf, function (orig, id) { return ZONES[id] && ZONES[id].act === 5 ? 'lastlight' : orig(id); });
// ---------- monsters ----------
Object.assign(MONSTERS, {
  frostraider: { name: 'Rimebound Raider', type: 'Humanoid', model: 'frostraider', life: 34, dmg: [8, 15], cold: [4, 8], ar: 115, def: 34, spd: 3.6, xp: 72, range: 1.5, cd: 1.1, style: 'slash', res: { cold: 60, fire: -20, pois: 20 }, ai: 'melee', rad: 0.45, trick: 'charge' },
  rimefang: { name: 'Rimefang Stalker', type: 'Beast', model: 'rimefang', life: 30, dmg: [7, 13], cold: [3, 7], ar: 120, def: 26, spd: 5.0, xp: 68, range: 1.4, cd: 0.85, style: 'claw', res: { cold: 70, fire: -25 }, ai: 'melee', rad: 0.45, trick: 'pounce' },
  riftmother: { name: 'The Rift-Mother', type: 'Spirit', model: 'riftmother', life: 720, dmg: [26, 46], cold: [10, 20], ar: 460, def: 140, spd: 2.9, xp: 30000, range: 3.6, cd: 1.4, style: 'slash', res: { cold: 75, fire: 20, light: 40, pois: 60, phys: 10 }, ai: 'boss', rad: 1.4, boss: true },
});
Object.assign(MODEL_PRESETS, {
  frostraider: { bulk: 1.3, skin: '#6a7a8a', cloth: '#2a3440', head: 'helm', eyes: '#9fe8ff', weapon: 'axe', pauldrons: 'bone' },
  rimefang: { bulk: 1.2, skin: '#8a98a8', cloth: '#3a4450', claws: true, eyes: '#9fe8ff', hunch: 0.4 },
  riftmother: { scale: 2.4, bulk: 1.7, skin: '#8a80b8', cloth: '#3a3060', crystals: '#d0b0ff', eyes: '#e0c0ff', claws: true },
});
Object.assign(KK.MAP, {
  frostraider: { src: 'OrcRaider', h: 2.05, keep: '*', slim: true, tint: '#a8bcd0', eyes: 0x9fe8ff, weapon: 'axe' },
  rimefang: { src: 'Werewolf_Man', h: 2.15, keep: '*', slim: true, tint: '#b8c8dc', eyes: 0x9fe8ff },
  riftmother: { src: 'FrostGolem', h: 6.2, keep: '*', slim: true, tint: '#b8a8e0', eyes: 0xe0c0ff, headS: 1 },
});
KK.byPreset = null;
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o) {
  const m = orig(z, kind, x, y, lvl, o);
  try { if (kind === 'riftmother' && m.rig && m.rig.root) { const s = glowSprite(0xb08aff, 5, m.rig.root, 0); s.position.set(0, 2.4, 0.1); s.material.opacity = 0.35; } } catch (e) { }
  return m;
});
const A5_KINDS = {
  rimefold: [['frostraider', 0.34], ['rimefang', 0.64], ['rimegolem', 0.8], ['prismshade', 1]],
  rimedeep: [['rimegolem', 0.28], ['rimefang', 0.52], ['prismshade', 0.76], ['frostraider', 1]],
};
const a5Kind = id => { const t = Math.random(); return A5_KINDS[id].find(k => t <= k[1])[0]; };
evKinds = wrap(evKinds, function (orig) { const id = G.zone && G.zone.id; return A5_KINDS[id] ? ['frostraider', 'rimefang', 'rimegolem'] : orig(); });
RIFT_THEMES.rime = { name: 'Rime Rift', kinds: ['frostraider', 'rimefang', 'rimegolem', 'prismshade'] };
try { WARBAND.ZONE.rimefold = ['rimegolem', 'frostraider']; WARBAND.ZONE.rimedeep = ['rimegolem'];
  WARBAND.BAND.rimefold = { kind: 'frostraider', name: 'Jarl Hrimvald the Unthawed', mods: ['frostcaller', 'brutish'], escort: ['frostraider', 'frostraider', 'frostraider', 'rimefang', 'rimefang'], scale: 1.35, col: 0x9fe8ff };
  WARBAND.n.frostraider = [3, 5]; WARBAND.n.rimefang = [2, 3]; } catch (e) { console.warn('act5 warband', e); }
Object.assign(MINIBOSS, {
  rimefold: { name: 'Skadi Coldwake', kind: 'rimefang', mods: ['swift', 'rimebound'], col: 0x9fe8ff },
  rimedeep: { name: 'The Glacier Abbot', kind: 'rimegolem', mods: ['warded', 'frostcaller'], col: 0xb8d8ff },
});
// ---------- zones: borrow the Act II generators, then re-label ----------
const A5_ALIAS = { lastlight: 'saltreach', rimefold: 'barrens', rimedeep: 'glass2', riftheart: 'throne' };
const A5_LABEL = { 'To the Salt Barrens': 'To the Rimefold', 'To Saltreach': 'To Lastlight', 'Vaults of the Glass Choir': 'The Frostbound Hollow', 'Up to the Upper Vault': 'Up to the Rimefold',
  'Approach the Prism Throne': 'Into the Cradle of Rifts', 'Back to the Lower Vault': 'Back to the Frostbound Hollow' };
const A5_NPC = { 'Tamsin Glassburn': 'Smith Haldor', 'Mother Ilke': 'Sister Wynn', 'Harbour-Reeve Odo': 'Lampwarden Edda', 'Ser Coll': 'Watchman Brisk', 'Ser Wren': 'Watchman Tove', 'Captain Ysra Vane': 'Captain Rhosk' };
const A5_LVL = { rimefold: 26, rimedeep: 24, riftheart: 25 };
genSanctum = wrap(genSanctum, function (orig, z) {
  const alias = A5_ALIAS[z.id]; if (!alias) return orig(z);
  const real = z.id, seed = G.seed; z.id = alias; G.seed = seed + 15485;
  try { if (alias === 'saltreach') genTown(z); else if (alias === 'barrens') genWild(z); else if (alias === 'glass2') genDungeon(z, 6); else orig(z); }
  finally { z.id = real; G.seed = seed; }
  const S = z.spec;
  for (const o of S.objects) {
    if (o.to === 'saltreach') o.to = 'lastlight'; else if (o.to === 'barrens') o.to = 'rimefold'; else if (o.to === 'throne') o.to = 'riftheart';
    else if (o.to === 'glass2') o.to = 'rimedeep';
    else if (o.to === 'glass1') { if (real === 'rimedeep') { o.to = 'rimefold'; o.entry = 'from_glass1'; } else o.to = 'rimedeep'; }
    if (o.label && A5_LABEL[o.label]) o.label = A5_LABEL[o.label]; if (o.act) o.act = 5;
  }
  S.objects = S.objects.filter(o => !/^(lore|sigil|quest)/.test(o.k || ''));
  for (const n of S.npcs) { n.act = 5; if (A5_NPC[n.name]) n.name = A5_NPC[n.name]; }
  const KEEP = ['kind', 'x', 'z', 'lvl', 'n', 'champ', 'unique', 'boss'];
  S.packs = S.packs.filter(P => !P.mini).map(P => P.boss ? P : Object.keys(P).every(k => KEEP.includes(k)) ? P : { kind: P.kind, x: P.x, z: P.z, lvl: P.lvl, n: P.n || 3 });
  for (const P of S.packs) {
    P.lvl = (P.lvl || 0) + (A5_LVL[real] || 0);
    if (P.boss) { P.kind = 'riftmother'; continue; }
    P.kind = a5Kind(A5_KINDS[real] ? real : 'rimedeep');
  }
  if (real === 'rimefold' && S.packs.length > 6) { // the Pale Huntress waits far from the entrance
    const st = S.packs[0], far = S.packs.filter(P => !P.boss).sort((a, b) => Math.hypot(b.x - st.x, b.z - st.z) - Math.hypot(a.x - st.x, a.z - st.z))[1];
    if (far) { far.special = 'huntress'; far.n = far.n || 4; }
  }
  return z;
});
spawnSpecialPack = wrap(spawnSpecialPack, function (orig, z, P) {
  if (P.special !== 'huntress') return orig(z, P);
  const s = spawnMonster(z, 'rimefang', P.x, P.z, P.lvl + 1, { name: 'Hroda, the Pale Huntress', unique: true, mods: ['swift', 'rimebound'], tag: 'huntress' }); s.rig.root.scale.multiplyScalar(1.3); s.life = s.maxLife = Math.round(s.maxLife * 1.8);
  for (let i = 0; i < (P.n || 4); i++) spawnMonster(z, i % 2 ? 'frostraider' : 'rimefang', P.x + rnd(-2.5, 2.5), P.z + rnd(-2.5, 2.5), P.lvl, { minionOf: s });
});
TAG_KILL.huntress = () => { const p = G.player; if ((p.quests.huntress || 0) <= 1) { p.quests.huntress = 2; toast('Quest updated: Hroda, the Pale Huntress, is dead.', '#c9a463'); AudioSys.play('quest'); } };
// ---------- the Rift-Mother: three phases ----------
BOSS_INTRO.riftmother = ['The Rift-Mother uncoils from the ice. Every rift you ever sealed was one of her children...', '#c8a8ff'];
function riftmotherLogic(m, dt) {
  const p = G.player, zone = G.zone, hp = m.life / m.maxLife, lv = m.lvl; m.bossT = (m.bossT || 0) + dt; m.phase = m.phase || 1;
  const iceF = () => ({ phys: irnd(m.dmg[0], m.dmg[1]), cold: irnd(lv * 2, lv * 4) });
  const spiral = (n, waves) => { m.busy = 0.6; m.busyMax = 0.6; m.fired = true; m.anim.state = 'cast'; m.anim.cast = 0; AudioSys.play('frost', 0.8);
    for (let w = 0; w < waves; w++) later(w * 0.3, () => { if (G.zone !== zone || m.dead) return; for (let i = 0; i < n; i++) { const a = i / n * TAU - m.bossT * 0.7 + w * 0.25; spawnProjectile({ kind: 'shard', team: 'm', owner: m, x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: 9, life: 2.4, y: 1.6, pkt: { cold: lv * 4, phys: lv } }); } }); };
  // phase 2: she folds into the ice and three Rift Wounds must be closed
  if (m.phase === 1 && hp < 0.6) { m.phase = 2; m.immune = true; const [cx, cz] = zone.bossCenter || [m.x, m.z]; FX.burst(m.x, 1.5, m.z, 0xb08aff, 90, 6); m.x = cx; m.z = cz - 2; FX.ring(m.x, m.z, 0xb08aff, 9, 1); AudioSys.play('roar'); G.shake = 0.5;
    toast('The Rift-Mother folds into the ice. Close her three Rift Wounds!', '#c8a8ff'); m.wounds = [];
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, X = cx + Math.cos(a) * 7.5, Z = cz + Math.sin(a) * 7.5; const k = spawnMonster(zone, 'rimegolem', X, Z, lv - 1, { name: 'Rift Wound', champ: true, mods: ['frostcaller'], tag: 'riftwound' }); k.state = 'chase'; k.aggro = 40; m.wounds.push(k); FX.burst(X, 1, Z, 0xb08aff, 40, 4, { size: 0.5 }); }
    m.shieldFx = glowSprite(0xb08aff, 8, m.rig.root, 2.4); m.shieldFx.material.opacity = 0.4; }
  if (m.phase === 2) {
    m.busy = 0.35; m.busyMax = 0.35; m.fired = true; m.anim.state = 'cast'; m.anim.cast = m.bossT % 1;
    m.meteorT = (m.meteorT ?? 1) - 0.35; if (m.meteorT <= 0) { m.meteorT = 2.2; meteor(m, p.x + rnd(-1, 1), p.z + rnd(-1, 1), 0x9fe8ff, iceF); }
    if (m.wounds.every(k => k.dead)) { m.phase = 3; m.immune = false; if (m.shieldFx) { m.shieldFx.parent.remove(m.shieldFx); m.shieldFx = null; } m.spd *= 1.2; m.busy = 0; FX.burst(m.x, 2, m.z, 0xb08aff, 140, 9, { size: 0.6 }); FX.ring(m.x, m.z, 0xb08aff, 10, 1); AudioSys.play('roar'); G.shake = 0.6; toast('The wounds are closed. The Rift-Mother tears free of the ice!', '#c8a8ff'); }
    return 1;
  }
  if (m.phase === 3 && hp < 0.25) { m.phase = 4; m.spd *= 1.15; toast('The Rift-Mother splits the sky. Rifts open all around you!', '#e080ff'); AudioSys.play('roar'); G.shake = 0.7; }
  const enr = m.phase === 4 ? 1.5 : m.phase === 3 ? 1.25 : 1;
  m.slamT = (m.slamT ?? 3) - dt; m.novaT = (m.novaT ?? 7) - dt; m.spiralT = (m.spiralT ?? 5) - dt; m.callT = (m.callT ?? 12) - dt; m.rainT = (m.rainT ?? 4) - dt;
  if (m.callT <= 0 && m.phase !== 4) { m.callT = 20; const alive = zone.monsters.filter(o => !o.dead && o.tag === 'riftspawn').length; for (let i = alive; i < 3; i++) { const a = Math.random() * TAU, X = m.x + Math.cos(a) * 4.5, Z = m.z + Math.sin(a) * 4.5; if (circleFree(X, Z, 0.5)) { const s = spawnMonster(zone, i % 2 ? 'rimefang' : 'prismshade', X, Z, lv - 2, { tag: 'riftspawn' }); s.state = 'chase'; s.aggro = 40; FX.burst(X, 1, Z, 0xb08aff, 30, 3); } } }
  if (m.phase === 4 && m.rainT <= 0) { m.rainT = 3; for (let i = 0; i < 4; i++) meteor(m, p.x + rnd(-3.5, 3.5), p.z + rnd(-3.5, 3.5), 0xd0a0ff, iceF, 2, 1.2 + i * 0.15); }
  if (m.slamT <= 0) { m.slamT = 5.5 / enr; bossSlam(m, 0x9fe8ff, iceF, 3.4); return enr; }
  if (m.phase >= 3 && m.spiralT <= 0) { m.spiralT = 4.2 / enr; spiral(m.phase === 4 ? 16 : 12, m.phase === 4 ? 3 : 2); return enr; }
  if (m.novaT <= 0) { m.novaT = 9 / enr; AudioSys.play('frost'); bossNova(m, 0x9fe8ff, 8.5, () => ({ cold: lv * 6, phys: lv * 2 }), { n: 10, kind: 'shard', speed: 9, pkt: () => ({ cold: lv * 4, phys: lv }) }); return enr; }
  return enr;
}
BOSS_AI.riftmother = riftmotherLogic;
BOSS_KILL.riftmother = function (m) {
  const p = G.player, zone = G.zone, lvl = m.lvl; if ((p.quests.riftmother || 0) <= 1) p.quests.riftmother = 2; p.quests['riftmother#'] = (p.quests['riftmother#'] || 0) + 1;
  zone.monsters.forEach(o => { if (!o.dead && (o.tag === 'riftspawn' || o.tag === 'riftwound')) killMonster(o, p); });
  toast('The Rift-Mother shatters. The rifts of the march fall quiet!', '#d8c0ff'); AudioSys.play('quest'); FX.burst(m.x, 2, m.z, 0xc8a8ff, 260, 11, { size: 0.65, life: 1.6 }); FX.ring(m.x, m.z, 0xb08aff, 15, 1.5); G.shake = 0.8;
  [genGear(lvl + 2, 380, 'unique'), genGear(lvl + 2, 380, 'unique'), genGear(lvl + 2, 320, 'set'), makeRune('drath'), makeRune(pick(['velk', 'drath'])), makeCharm(3, lvl)].forEach((it, i) => later(1.1 + i * 0.1, () => { if (G.zone === zone && it) spawnLoot(it, m.x, m.z, 0, 2.5); }));
  for (let i = 0; i < 5; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(70, 120)), 2.5);
  later(1.5, () => { if (G.zone === zone) makeObject(zone, { k: 'portal', x: (zone.bossCenter || [m.x])[0], z: (zone.bossCenter || [0, m.z])[1] + 4, label: 'Rift to Lastlight', permanent: true }); }); saveGame();
};
// ---------- the way opens after the Ashen Sovereign ----------
function a5Unlock(p, quiet) { if (!p || (p.quests.sovereign || 0) < 2 || p.wps.includes('lastlight')) return; p.wps.push('lastlight'); if (!quiet) later(14, () => toast('A lighthouse burns on the frozen northern coast. Lastlight sends word: the rifts are coming from the ice. Use any wayshrine.', '#a8d8ff')); }
BOSS_KILL.sovereign = wrap(BOSS_KILL.sovereign, function (orig, m) { const r = orig(m); try { a5Unlock(G.player); } catch (e) { } return r; });
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); try { a5Unlock(G.player, true); } catch (e) { console.warn('act5 unlock', e); } return r; });
// ---------- quests ----------
QUESTS.push(
  { id: 'huntress', act: 5, name: 'The Pale Huntress', giver: 'Lampwarden Edda', desc: ['Lampwarden Edda says a huntress named Hroda leads the Rimefang packs across the Rimefold, dragging survivors toward the rifts. Find her and end the hunt.', 'Hroda is dead. Return to Lampwarden Edda in Lastlight.', 'The Rimefold is quiet. The packs have scattered.'], reward: '4000 gold and a Grand Charm' },
  { id: 'riftmother', act: 5, name: 'Mother of Rifts', giver: 'Lampwarden Edda', desc: ['Below the Rimefold lies the Frostbound Hollow, and below that the Cradle of Rifts, where something old and patient gives birth to every rift in the march. Go down and close it for good.', 'The Rift-Mother is gone. Bring word to Lastlight.', 'The rifts still open, but no new ones are born. The march can breathe.'], reward: 'Two skill points, five attribute points and the Lantern of Lastlight' },
);
UNIQUES.push(
  { id: 'lastlantern', name: 'Lantern of Lastlight', base: 'hollowhelm', lvl: 42, noDrop: true, mods: { allSkills: 2, life: 120, resAll: 35, coldDmgPct: 40, defPct: 160 }, lore: 'It has burned on the tower for three hundred winters. Now it burns on you.' },
  { id: 'cradlefang', name: 'Cradle-Fang', base: 'ashenblade', lvl: 38, mods: { ed: 240, coldMin: 14, coldMax: 34, ias: 20, life: 50 }, lore: 'A splinter of the first rift, sharp on every side.' },
  { id: 'rimewall', name: 'The Rimewall', base: 'aegis', lvl: 37, mods: { defPct: 200, block: 18, resCold: 50, life: 80, thorns: 35 }, lore: 'The sea froze against it and gave up.' },
  { id: 'whitewake', name: 'Whitewake Striders', base: 'marchboots', lvl: 36, mods: { frw: 35, resCold: 45, life: 60, dex: 18 }, lore: 'They leave no tracks in snow. They leave frost on stone.' },
  { id: 'lullaby', name: 'The Rift-Mother\'s Lullaby', base: 'starstaff', lvl: 40, mods: { allSkills: 2, coldDmgPct: 50, fcr: 25, mana: 100 }, lore: 'Every rift you ever sealed was humming this tune.' },
);
questReward = wrap(questReward, function (orig, id) {
  const r = orig(id); const p = G.player;
  if (id === 'huntress') { p.gold += 4000; const c = makeCharm(3, 40); if (!p.inv.autoAdd(c)) spawnLoot(c, p.x, p.z); }
  if (id === 'riftmother') { p.skillPts += 2; p.statPts += 5; const u = UNIQUES.find(x => x.id === 'lastlantern'); const it = newItem(u.base, { ilvl: 44 }); makeUnique(it, u); if (!p.inv.autoAdd(it)) spawnLoot(it, p.x, p.z); recalc(p); }
  return r;
});
{ const Q = { id: 'thaw', act: 5, name: 'Break the Raiders', giver: 'Lampwarden Edda', kinds: ['frostraider'], need: 40, what: 'rimebound raiders', where: 'in the Rimefold', reward: '4000 gold and a legendary item', give: p => { p.gold += 4000; return [genGear(p.level + 1, 300, 'unique')]; } };
  SIDEQ.push(Q); const q = { id: Q.id, act: 5, name: Q.name, giver: Q.giver, desc: ['', `Done. Return to ${Q.giver}.`, `${Q.name}: finished.`], reward: Q.reward, side: true };
  Object.defineProperty(q.desc, 0, { get() { const p = G.player, n = p ? Math.min(Q.need, qCount(p, Q.id)) : 0; return `Slay ${Q.need} ${Q.what} ${Q.where}. (${n} of ${Q.need})`; } }); QUESTS.push(q); }
// ---------- what the people of Lastlight say ----------
const A5_LINES = {
  smith: ['Haldor. Ice gets into the steel and makes it sing when it breaks. Bring me what the Hollow coughs up and I will make it quiet.', 'Every blade I sell comes back chipped. The ones that come back at all.'],
  healer: ['Frostbite first. Hold still. You will want those fingers later.', 'Warm water, slowly. Too fast and the cold rushes to the heart.'],
  elder: ['The lamp on this tower has never gone out. Ships stopped coming long ago, but the rifts come, and they hate the light.', 'Every rift you sealed in the south was born up here, under the ice. Something down there is still giving birth.'],
  guard: ['Rimefangs hunt in the whiteout. When the wind drops, they are already close.', 'If the ice sings under your feet, run. The Hollow is breathing.'],
  captain: ['Captain Rhosk. My soldiers came north for the pay and stayed for the view. Hire one before they freeze.', 'We keep the lamp burning and the gate shut. You get to do the interesting part.'],
};
UI.dialog = wrap(UI.dialog, function (orig, n) { orig.call(this, n); try { const L = n.act === 5 && A5_LINES[n.role]; if (L) { const el = $('#pDialog .dlg > p'); if (el) el.textContent = LANGX.tr(pick(L)); } } catch (e) { } });
UI.renderWay = wrap(UI.renderWay, function (orig, ...a) { const r = orig.apply(this, a); try { $('#pWay').querySelectorAll('small').forEach(s => { if (/^undefined/.test(s.textContent)) s.textContent = s.textContent.replace('undefined', 'V'); }); } catch (e) { } return r; });
// ---------- a story scene after the Rift-Mother ----------
try {
  STORY.BOSS.riftmother = 'act5'; STORY.ORDER.push('act5'); STORY.TITLE.act5 = ['Act V', 'Actul V'];
  STORY.PAGES.act5 = [{ art: 'prism', en: ['The Rift-Mother breaks apart like spring ice, and the Cradle goes dark and silent.', 'Far to the south, in Cinderwatch, a half-open rift flickers once and closes on its own.', 'The lamp of Lastlight burns on. For the first time in three hundred winters, nothing in the ice is looking back at it.'],
    ro: ['Mama Rifturilor se sparge ca gheața primăvara, iar Leagănul se face întunecat și tăcut.', 'Departe, în sud, la Cinderwatch, un rift pe jumătate deschis pâlpâie o dată și se închide singur.', 'Lampa din Lastlight arde mai departe. Pentru prima dată în trei sute de ierni, nimic din gheață nu se mai uită înapoi la ea.'] }];
} catch (e) { console.warn('act5 story', e); }
// ---------- Romanian ----------
try {
  const RO5 = {
    'A lighthouse at the edge of the frozen sea': 'Un far la marginea mării înghețate', 'Ice, wind and old wreckage': 'Gheață, vânt și epave vechi', 'Where the rifts are born': 'Unde se nasc rifturile', 'Lair of the Rift-Mother': 'Bârlogul Mamei Rifturilor',
    'To the Rimefold': 'Spre Rimefold', 'To Lastlight': 'Spre Lastlight', 'The Frostbound Hollow': 'The Frostbound Hollow', 'Up to the Rimefold': 'Sus, în Rimefold', 'Into the Cradle of Rifts': 'Intră în Leagănul Rifturilor', 'Back to the Frostbound Hollow': 'Înapoi în Frostbound Hollow', 'Rift to Lastlight': 'Rift spre Lastlight',
    'The Pale Huntress': 'Vânătoarea Palidă', 'Mother of Rifts': 'Mama Rifturilor', 'Break the Raiders': 'Zdrobește jefuitorii',
    'Lampwarden Edda says a huntress named Hroda leads the Rimefang packs across the Rimefold, dragging survivors toward the rifts. Find her and end the hunt.': 'Lampwarden Edda spune că o vânătoare pe nume Hroda conduce haitele Rimefang prin Rimefold și târăște supraviețuitorii spre rifturi. Găsește-o și pune capăt vânătorii.',
    'Hroda is dead. Return to Lampwarden Edda in Lastlight.': 'Hroda e moartă. Întoarce-te la Lampwarden Edda în Lastlight.', 'The Rimefold is quiet. The packs have scattered.': 'Rimefold e liniștit. Haitele s-au risipit.',
    'Below the Rimefold lies the Frostbound Hollow, and below that the Cradle of Rifts, where something old and patient gives birth to every rift in the march. Go down and close it for good.': 'Sub Rimefold se află Frostbound Hollow, iar sub el Leagănul Rifturilor, unde ceva vechi și răbdător naște fiecare rift din ținut. Coboară și închide-l pentru totdeauna.',
    'The Rift-Mother is gone. Bring word to Lastlight.': 'Mama Rifturilor nu mai e. Du vestea în Lastlight.', 'The rifts still open, but no new ones are born. The march can breathe.': 'Rifturile încă se deschid, dar nu se mai nasc altele noi. Ținutul poate respira.',
    '4000 gold and a Grand Charm': '4000 de aur și un Grand Charm', 'Two skill points, five attribute points and the Lantern of Lastlight': 'Două puncte de skill, cinci puncte de atribute și Lantern of Lastlight', '4000 gold and a legendary item': '4000 de aur și un item legendar',
    'Speak with Lampwarden Edda in Lastlight.': 'Vorbește cu Lampwarden Edda în Lastlight.',
    'The Rift-Mother uncoils from the ice. Every rift you ever sealed was one of her children...': 'Mama Rifturilor se desfășoară din gheață. Fiecare rift pe care l-ai sigilat vreodată a fost un copil de-al ei...',
    'The Rift-Mother folds into the ice. Close her three Rift Wounds!': 'Mama Rifturilor se strânge în gheață. Închide-i cele trei Răni de Rift!',
    'The wounds are closed. The Rift-Mother tears free of the ice!': 'Rănile s-au închis. Mama Rifturilor se smulge din gheață!',
    'The Rift-Mother splits the sky. Rifts open all around you!': 'Mama Rifturilor despică cerul. Rifturile se deschid peste tot în jurul tău!',
    'The Rift-Mother shatters. The rifts of the march fall quiet!': 'Mama Rifturilor se sparge. Rifturile ținutului tac!',
    'Quest updated: Hroda, the Pale Huntress, is dead.': 'Misiune actualizată: Hroda, Vânătoarea Palidă, e moartă.',
    'A lighthouse burns on the frozen northern coast. Lastlight sends word: the rifts are coming from the ice. Use any wayshrine.': 'Un far arde pe coasta înghețată din nord. Lastlight trimite vorbă: rifturile vin din gheață. Folosește orice altar de drum.',
    'It has burned on the tower for three hundred winters. Now it burns on you.': 'A ars pe turn trei sute de ierni. Acum arde pe tine.', 'A splinter of the first rift, sharp on every side.': 'O așchie din primul rift, ascuțită pe toate părțile.',
    'The sea froze against it and gave up.': 'Marea a înghețat lovindu-se de el și s-a dat bătută.', 'They leave no tracks in snow. They leave frost on stone.': 'Nu lasă urme în zăpadă. Lasă brumă pe piatră.', 'Every rift you ever sealed was humming this tune.': 'Fiecare rift pe care l-ai sigilat fredona melodia asta.',
    'Haldor. Ice gets into the steel and makes it sing when it breaks. Bring me what the Hollow coughs up and I will make it quiet.': 'Haldor. Gheața intră în oțel și îl face să cânte când se rupe. Adu-mi ce scuipă Hollow și îl fac să tacă.',
    'Every blade I sell comes back chipped. The ones that come back at all.': 'Fiecare lamă pe care o vând se întoarce știrbită. Cele care se mai întorc.',
    'Frostbite first. Hold still. You will want those fingers later.': 'Întâi degerăturile. Stai nemișcat. O să-ți trebuiască degetele mai târziu.', 'Warm water, slowly. Too fast and the cold rushes to the heart.': 'Apă caldă, încet. Prea repede și frigul fuge la inimă.',
    'The lamp on this tower has never gone out. Ships stopped coming long ago, but the rifts come, and they hate the light.': 'Lampa din turnul ăsta nu s-a stins niciodată. Corăbiile nu mai vin de mult, dar rifturile vin, și urăsc lumina.',
    'Every rift you sealed in the south was born up here, under the ice. Something down there is still giving birth.': 'Fiecare rift pe care l-ai sigilat în sud s-a născut aici, sub gheață. Ceva de acolo încă naște.',
    'Rimefangs hunt in the whiteout. When the wind drops, they are already close.': 'Rimefangs vânează în viscol. Când se oprește vântul, sunt deja aproape.', 'If the ice sings under your feet, run. The Hollow is breathing.': 'Dacă gheața cântă sub picioarele tale, fugi. Hollow respiră.',
    'Captain Rhosk. My soldiers came north for the pay and stayed for the view. Hire one before they freeze.': 'Căpitanul Rhosk. Soldații mei au venit în nord pentru bani și au rămas pentru priveliște. Angajează unul până nu îngheață.',
    'We keep the lamp burning and the gate shut. You get to do the interesting part.': 'Noi ținem lampa aprinsă și poarta închisă. Ție îți rămâne partea interesantă.',
    'Rime Rift': 'Rift de gheață', 'Act V': 'Actul V',
  };
  for (const [k, v] of Object.entries(RO5)) LANGX.map.set(k, v);
  Object.assign(RO_WHAT, { 'rimebound raiders': 'rimebound raiders' }); Object.assign(RO_WHERE, { 'in the Rimefold': 'în Rimefold' });
} catch (e) { console.warn('act5 ro', e); }
window.__A5 = { riftmotherLogic, a5Unlock, A5_KINDS };
