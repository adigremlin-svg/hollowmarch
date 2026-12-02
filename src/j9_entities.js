
// ===================== ENTITIES, COMBAT & SKILLS =====================
function newAnim() { return { state: 'idle', t: 0, phase: 0, atk: 0, cast: 0, hurt: 0, dead: false, deadT: 0, speed: 3, style: 'slash' }; }
function xpNeed(l) { return Math.round(90 * Math.pow(l, 1.75)); }
// ---- player ----
function createPlayer(cls, name) {
  const C = CLASSES[cls];
  const p = { type: 'player', team: 'p', cls, name, level: 1, xp: 0, attr: { ...C.base }, statPts: 0, skillPts: 1, skills: { [C.first]: 1 }, inv: new Grid(INV_W, INV_H), stash: new Grid(STASH_W, STASH_H), equip: {}, swap: { rh: null, lh: null }, swapSet: 0,
    crucible: new Grid(4, 4), merc: null, riftBest: {}, belt: [[], [], [], []], gold: 120, wps: ['town'], quests: { embers: 1, choir: 0, matriarch: 0, vespers: 0, salthag: 0, regent: 0, shepherd: 0, king: 0 }, lore: {}, petOn: true, atlas: 0, binds: { L: 'attack', R: C.first, F: { 1: 'attack', 2: C.first } }, buffs: {}, rad: 0.42, x: 0, z: 0, rot: 0, hot: [], kills: 0, zone: 'town', difficulty: 0, maxDiff: 0, riftMax: 0 };
  for (const b of C.start) { const it = newItem(b); const B = BASES[b]; if (B.slot === 'weapon') p.equip.rh = it; else if (B.slot === 'shield') p.equip.lh = it; else if (B.slot === 'torso') p.equip.torso = it; }
  for (let i = 0; i < 4; i++) p.belt[0].push(newItem('hpot1')); for (let i = 0; i < 2; i++) p.belt[1].push(newItem(cls === 'warden' ? 'hpot1' : 'mpot1')); p.belt[2].push(newItem('mpot1'));
  p.inv.autoAdd(newItem('scroll')); p.inv.autoAdd(newItem('scroll')); p.inv.autoAdd(newItem('key')); p.inv.autoAdd(makeRune('ashe'));
  return p;
}
function playerFromSave(d) { const p = createPlayer(d.cls, d.name); const q0 = p.quests; Object.assign(p, d); p.quests = { ...q0, ...(d.quests || {}) }; p.inv = new Grid(INV_W, INV_H); d.inv.forEach(e => p.inv.add(e.it, e.x, e.y)); p.stash = new Grid(STASH_W, STASH_H); (d.stash || []).forEach(e => p.stash.add(e.it, e.x, e.y)); p.stashTabs = d.stashTabs || []; ensureStash(p); p.crucible = new Grid(4, 4); (Array.isArray(d.crucible) ? d.crucible : []).forEach(e => p.crucible.add(e.it, e.x, e.y)); p.riftBest = d.riftBest || {}; p.lore = d.lore || {}; p.petOn = d.petOn !== false; p.buffs = {}; p.hot = []; p.life = undefined; return p; }
function savePlayer(p) { const keys = ['cls', 'name', 'level', 'xp', 'attr', 'statPts', 'skillPts', 'skills', 'equip', 'swap', 'swapSet', 'belt', 'gold', 'wps', 'quests', 'binds', 'kills', 'zone', 'lastPos', 'look', 'difficulty', 'maxDiff', 'riftMax', 'merc', 'crucible', 'riftBest', 'lore', 'petOn', 'atlas', 'unwept', 'tut', 'ach', 'hardcore', 'evDone', 'bounty', 'bountiesDone', 'gambleWin', 'aspect', 'pxp', 'paragon', 'ppa', 'powers', 'powerSel', 'mats', 'smithLvl', 'season', 'sj', 'sjDone', 'torment', 'riftKeys', 'gobs', 'petSkin', 'golemKind', 'story']; const o = {}; keys.forEach(k => o[k] = p[k]); o.inv = p.inv.toJSON(); ensureStash(p); o.stash = p.stashTabs[0].toJSON(); o.stashTabs = p.stashTabs.slice(1).map(g => g.toJSON()); return o; }
function attachPlayerModel(p) {
  const rig = buildHumanoid(MODEL_PRESETS[p.cls]); p.rig = rig; p.mesh = rig.root; p.anim = newAnim(); scene.add(rig.root); refreshPlayerGear(p);
}
function refreshPlayerGear(p) {
  if (!p.rig) return; const w = p.equip.rh, s = p.equip.lh; const wb = w ? BASES[w.base] : null, sb = s ? BASES[s.base] : null;
  setRigWeapon(p.rig, wb ? wb.vis : null, wb && wb.tint, sb && sb.slot === 'shield' ? sb.shieldVis : null);
}
// ---- monsters ----
function monsterStats(kind, lvl) {
  const D = MONSTERS[kind], k = lvl - 1;
  return { life: Math.round(D.life * (1 + 0.34 * k) * (D.boss ? 1 : rnd(0.85, 1.15))), dmg: [Math.round(D.dmg[0] * (1 + 0.17 * k)), Math.round(D.dmg[1] * (1 + 0.17 * k))], ar: D.ar + 14 * k, def: D.def + 7 * k, xp: Math.round(D.xp * (1 + 0.38 * k)) };
}
function spawnMonster(z, kind, x, y, lvl, o = {}) {
  const D = MONSTERS[kind], s = monsterStats(kind, lvl); const rig = buildModel(D.model);
  const m = { type: 'monster', team: 'm', kind, D, lvl, name: o.name || D.name, rig, mesh: rig.root, x, z: y, rot: Math.random() * TAU, rad: D.rad * (o.champ || o.unique ? 1.15 : 1), life: s.life, maxLife: s.life, dmg: s.dmg, ar: s.ar, def: s.def, xp: s.xp,
    res: { phys: 0, fire: 0, cold: 0, light: 0, pois: 0, ...(D.res || {}) }, spd: D.spd, anim: newAnim(), status: { chill: 0, pois: null, hex: 0, hexL: 0, stun: 0, weak: 0, weakP: 0, wither: 0, witherL: 0 }, state: 'idle', cd: rnd(0.2, 1.5), home: [x, y], busy: 0, mods: o.mods || [], champ: !!o.champ, unique: !!o.unique, boss: !!D.boss, minionOf: o.minionOf, tag: o.tag, wander: rnd(1, 4), pathT: 0, aggro: D.boss ? 14 : 11 };
  const DF = DIFFS[(G.player && G.player.difficulty) || 0] || DIFFS[0]; if (DF.life !== 1) { m.life = m.maxLife = Math.round(m.maxLife * DF.life); m.dmg = m.dmg.map(v => Math.round(v * DF.dmg)); m.xp = Math.round(m.xp * DF.xp); }
  if (z.id === 'rift' && G.rift) { const RM = G.rift.mods; if (RM.includes('hardened')) m.life = m.maxLife = Math.round(m.maxLife * 1.5); if (RM.includes('volatile') && !o.mods) o.mods = ['cinderbrand']; if (RM.includes('frenzied')) o.mods = [...(o.mods || []), 'swift']; if (RM.includes('rimed')) o.mods = [...(o.mods || []), 'rimebound']; m.mods = o.mods || []; m.xp = Math.round(m.xp * (1 + 0.1 * G.rift.tier)); }
  if (o.champ) { m.life = m.maxLife = Math.round(m.maxLife * 2.5); m.xp *= 3; m.dmg = m.dmg.map(v => Math.round(v * 1.3)); }
  if (o.unique) { m.life = m.maxLife = Math.round(m.maxLife * 4); m.xp *= 5; m.dmg = m.dmg.map(v => Math.round(v * 1.5)); m.ar = Math.round(m.ar * 1.3); }
  for (const md of m.mods) { if (md === 'brutish') m.dmg = m.dmg.map(v => v * 2); if (md === 'stoneflesh') { m.def *= 2; m.res.phys += 40; } if (md === 'swift') m.spd *= 1.45; if (md === 'cinderbrand') m.res.fire = 75; if (md === 'stormwrought') m.res.light = 75; if (md === 'rimebound') m.res.cold = 75; }
  if (o.champ || o.unique) { const sc = o.unique ? 1.22 : 1.12; rig.root.scale.multiplyScalar(sc); const c = o.unique ? 0xd8a040 : 0x4a6aff; const gs = glowSprite(new THREE.Color(c), 1.8, rig.root, 0.9); gs.material.opacity = 0.18; }
  if (kind === 'hexer') m.anim.style = 'cast'; if (D.style) m.anim.style = D.style;
  rig.root.position.set(x, 0, y); rig.root.rotation.y = m.rot; z.group.add(rig.root); z.monsters.push(m); return m;
}
function spawnPack(z, P) {
  const dl = (DIFFS[G.player.difficulty || 0] || DIFFS[0]).lvl; if (dl) P = { ...P, lvl: P.lvl + dl };
  const champMods = Object.keys(CHAMP_MODS);
  if (P.boss) { const b = spawnMonster(z, P.kind, P.x, P.z, P.lvl, { tag: 'boss' }); b.mods = []; return; }
  if (P.salthag) { const s = spawnMonster(z, 'glassling', P.x, P.z, P.lvl + 1, { name: 'Sorrel the Salt-Hag', unique: true, mods: ['rimebound', 'stoneflesh'], tag: 'salthag' }); s.rig.root.scale.multiplyScalar(1.3);
    for (let i = 0; i < P.n; i++) spawnMonster(z, i % 2 ? 'saltwight' : 'scuttler', P.x + rnd(-2.5, 2.5), P.z + rnd(-2.5, 2.5), P.lvl, { minionOf: s }); return; }
  if (P.abbess) {
    const a = spawnMonster(z, 'wraith', P.x, P.z, P.lvl + 1, { name: 'Abbess Morwen, the Drowned Voice', unique: true, mods: ['rimebound', 'swift'], tag: 'abbess' }); a.rig.root.scale.multiplyScalar(1.25); a.life = a.maxLife = Math.round(a.maxLife * 1.6); a.aggro = 13;
    for (let i = 0; i < P.n; i++) spawnMonster(z, i % 2 ? 'wraith' : 'bloat', P.x + rnd(-2.5, 2.5), P.z + rnd(-2.5, 2.5), P.lvl, { minionOf: a }); return;
  }
  if (P.special) { spawnSpecialPack(z, P); return; }
  if (P.skarrow) {
    const s = spawnMonster(z, 'hexer', P.x, P.z, P.lvl + 1, { name: 'Skarrow the Kindler', unique: true, mods: ['cinderbrand', 'swift'], tag: 'skarrow' });
    for (let i = 0; i < P.n; i++) spawnMonster(z, 'ashling', P.x + rnd(-2, 2), P.z + rnd(-2, 2), P.lvl, { minionOf: s }); return;
  }
  let count = P.n; const opts = {};
  if (P.unique) { const mods = [pick(champMods)]; let m2 = pick(champMods); if (m2 !== mods[0]) mods.push(m2); const name = pick(UNIQUE_NAMES_A) + ' ' + pick(UNIQUE_NAMES_B); const u = spawnMonster(z, P.kind, P.x, P.z, P.lvl + 1, { name, unique: true, mods }); for (let i = 0; i < 3; i++) spawnMonster(z, P.kind, P.x + rnd(-2, 2), P.z + rnd(-2, 2), P.lvl, { minionOf: u, mods: [mods[0]] }); return; }
  if (P.champ) { const md = pick(champMods); for (let i = 0; i < 3; i++) spawnMonster(z, P.kind, P.x + rnd(-1.6, 1.6), P.z + rnd(-1.6, 1.6), P.lvl, { champ: true, mods: [md] }); return; }
  for (let i = 0; i < count; i++) { let x = P.x + rnd(-2.2, 2.2), y = P.z + rnd(-2.2, 2.2); if (!isWalk(z, wt(x), wt(y))) { x = P.x; y = P.z; } spawnMonster(z, P.kind, x, y, P.lvl); }
  if (P.hexer) spawnMonster(z, 'hexer', P.x + rnd(-1, 1), P.z + rnd(-1, 1), P.lvl);
}
// ---- npcs & objects ----
function makeNPC(z, s) { const rig = buildModel(s.k); const n = { type: 'npc', ...s, rig, mesh: rig.root, anim: newAnim(), rad: 0.5, baseRot: s.rot || 0 }; rig.root.position.set(s.x, 0, s.z); rig.root.rotation.y = s.rot || 0; z.group.add(rig.root); z.npcs.push(n); return n; }
const SHRINE_POOL = ['exp', 'refill', 'skill', 'frenzy', 'fortune', 'protect', 'fleet'];
const SHRINE = { frenzy: { name: 'Shrine of Fury', col: '#ff6a20', msg: 'Attack and cast speed +25% for 2 minutes' }, fortune: { name: 'Shrine of Fortune', col: '#40e070', msg: '+100% gold and magic find for 2 minutes' }, protect: { name: 'Shrine of Warding', col: '#5ab0ff', msg: 'Defense doubled and +20 to all resistances for 2 minutes' }, fleet: { name: 'Shrine of Swiftness', col: '#e8f0ff', msg: '+30% movement speed for 2 minutes' }, exp: { name: 'Shrine of Hunger', col: '#e0b040', msg: 'Experience +50% for 2 minutes' }, refill: { name: 'Shrine of Mercy', col: '#e03030', msg: 'Life and mana restored' }, skill: { name: 'Shrine of Echoes', col: '#7a6aff', msg: '+2 to all skills for 90 seconds' } };
function makeObject(z, s) {
  const o = { type: 'obj', ...s, rad: 0.7, used: false };
  let mesh;
  switch (s.k) {
    case 'stash': mesh = buildProp('stash'); o.label = 'Stash'; o.rad = 0.8; break;
    case 'waypoint': mesh = buildProp('wayshrine'); o.label = 'Wayshrine'; o.rad = 1.5; break;
    case 'shrine': mesh = buildProp('shrine', { color: SHRINE[s.type].col }); o.label = SHRINE[s.type].name; o.rad = 0.9; o.stype = s.type; o.type = 'obj'; break;
    case 'chest': mesh = buildProp('chest', { locked: s.locked }); o.label = s.locked ? 'Locked Chest' : 'Chest'; o.rad = 0.6; break;
    case 'barrel': mesh = buildProp('barrel'); o.label = 'Barrel'; o.rad = 0.45; o.breakable = true; break;
    case 'exit': mesh = s.prop ? buildProp(s.prop) : new THREE.Group(); o.label = s.label; o.rad = s.prop ? 1.4 : 1.8; o.edge = !s.prop; break;
    case 'rift': mesh = new THREE.Group(); { const pr = buildPortal(0x9a40ff); mesh.add(pr); const ar = buildProp('arch'); ar.scale.setScalar(0.9); mesh.add(ar); mesh.userData.mat = pr.userData.mat; } o.label = 'Hollow Rift'; o.rad = 1.2; break;
    case 'crucible': { mesh = new THREE.Group(); const iron = M('crucM', { tex: 'metal', color: '#3a3430', metal: 0.6, rough: 0.6 }); mk(geo('cruc', () => new THREE.LatheGeometry([[0.05, 0], [0.45, 0.05], [0.62, 0.35], [0.6, 0.7], [0.52, 0.78], [0.56, 0.82]].map(([x, y]) => new THREE.Vector2(x, y)), 18)), iron, mesh, 0, 0.12, 0);
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const l = mk(geo('crucleg', () => new THREE.CylinderGeometry(0.05, 0.04, 0.3, 6)), iron, mesh, Math.cos(a) * 0.4, 0.1, Math.sin(a) * 0.4); }
      mk(geo('crucliq', () => new THREE.CircleGeometry(0.5, 18).rotateX(-Math.PI / 2)), M('crucL', { color: '#ff8a30', emissive: '#ff5a10', ei: 2 }), mesh, 0, 0.82, 0); glowSprite(0xff6a20, 1.8, mesh, 1.1).material.opacity = 0.5; mesh.userData.flame = true; o.label = 'Ashen Crucible'; o.rad = 0.8; break; }
    case 'portal': mesh = buildPortal(); o.label = s.label || 'Rift to Cinderwatch'; o.rad = 0.9; break;
    default: mesh = extraObject(o, s);
  }
  mesh.position.set(s.x, 0, s.z); mesh.rotation.y = s.rot || 0; z.group.add(mesh); o.mesh = mesh; z.objects.push(o); return o;
}
function populateZone(z) {
  for (const s of z.spec.objects) makeObject(z, s);
  for (const s of z.spec.npcs) makeNPC(z, s);
  for (const P of z.spec.packs) spawnPack(z, P);
  z.populated = true;
}
// ---- loot ----
function dropPos(x, z) { for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, r = 0.4 + Math.random() * 1.6, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (circleFree(X, Z, 0.2)) return [X, Z]; } return [x, z]; }
function lootMesh(it, gold) {
  const g = new THREE.Group();
  if (gold) { for (let i = 0; i < 6; i++) mk(geo('coin', () => new THREE.CylinderGeometry(0.08, 0.08, 0.025, 10)), M('goldP2', { tex: 'metal', color: '#e0b040', metal: .9, rough: .3 }), g, rnd(-0.15, 0.15), 0.02 + i * 0.02, rnd(-0.15, 0.15)); return g; }
  const B = BASES[it.base];
  if (B.slot === 'weapon') { const w = buildWeapon(B.vis, B.tint); w.rotation.z = Math.PI / 2; w.position.y = 0.06; w.scale.setScalar(0.8); g.add(w); }
  else if (B.slot === 'potion') { mk(geo('flask', () => new THREE.LatheGeometry([[0, 0], [0.12, 0.02], [0.14, 0.12], [0.06, 0.24], [0.05, 0.32], [0, 0.32]].map(([x, y]) => new THREE.Vector2(x, y)), 8)), M('flask' + B.liquid, { color: B.liquid, emissive: B.liquid, ei: 0.6, rough: 0.2 }), g); }
  else if (B.slot === 'rune' || B.slot === 'shard') { const col = it.shard ? SHARDS[it.shard].color : '#ff8a20'; mk(geo('runeS', () => new THREE.DodecahedronGeometry(0.13, 0).scale(1, 0.6, 1)), M('runeM' + col, { tex: 'rock', color: it.shard ? col : '#5a5650', emissive: col, ei: it.shard ? 1.2 : 0.5 }), g, 0, 0.08, 0); }
  else if (B.slot === 'shield') { const s = buildShield(B.shieldVis); s.rotation.x = -Math.PI / 2; s.position.y = 0.08; g.add(s); }
  else if (B.slot === 'scroll' || B.slot === 'key') { mk(geo('scrollL', () => new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6).rotateZ(Math.PI / 2)), M('parch', { color: '#d8c8a0' }), g, 0, 0.05, 0); }
  else { const col = it.rarity === 'unique' ? '#a08040' : it.rarity === 'rare' ? '#8a8040' : it.rarity === 'magic' ? '#4a5aa0' : '#6a5a4a'; mk(geo('bundle', () => jitterGeo(new THREE.DodecahedronGeometry(0.2, 0).scale(1.3, 0.5, 1), 0.04, 5)), M('bundleM' + col, { tex: B.slot === 'torso' || B.slot === 'head' ? 'metal' : 'leather', color: col, metal: 0.3 }), g, 0, 0.1, 0); }
  if (it.rarity === 'set') g.add(FX.beam(0, 0, 0x4ee04e)); else if (it.rarity === 'unique' || it.rw) g.add(FX.beam(0, 0, 0xffc060)); else if (it.rarity === 'rare') { const b = FX.beam(0, 0, 0xfff060); b.scale.set(0.6, 0.5, 0.6); g.add(b); } else if (it.rarity === 'rune') { const b = FX.beam(0, 0, 0xff8a20); b.scale.set(0.5, 0.4, 0.5); g.add(b); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function spawnLoot(it, x, z, gold = 0, fromY = 1) {
  const [X, Z] = dropPos(x, z); const mesh = lootMesh(it, gold); mesh.position.set(x, fromY, z); mesh.rotation.y = Math.random() * TAU; G.zone.group.add(mesh);
  const L = { it, gold, x: X, z: Z, sx: x, sz: z, mesh, t: 0, flight: 0.45 }; G.zone.loot.push(L); if (lootHidden(it)) { L.hidden = true; mesh.visible = false; }
  if (it && (it.rarity === 'unique' || it.rarity === 'set' || it.rarity === 'rune' || it.rw)) AudioSys.play(it.rarity === 'rune' ? 'rune' : 'drop', 0.8, x, z); else AudioSys.play('drop', 0.4, x, z);
  return L;
}
function rollDrop(lvl, mf, gf) {
  const r = Math.random();
  if (r < 0.36) return null;
  if (r < 0.58) return { gold: Math.max(1, Math.round(lvl * irnd(4, 14) * (1 + gf / 100))) };
  if (r < 0.74) { const q = Math.random(); return { it: newItem(q < 0.05 ? 'rpot' : q < 0.4 ? (lvl >= 5 ? 'mpot2' : 'mpot1') : (lvl >= 5 ? 'hpot2' : 'hpot1')) }; }
  if (r < 0.775) return { it: newItem('scroll') }; if (r < 0.79) return { it: newItem('key') };
  if (r < 0.83) { const ks = Object.keys(RUNES).filter(k => RUNES[k].lvl <= lvl + 2); const w = ks.map(k => 1 / (1 + RUNES[k].lvl)); let s = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while ((s -= w[i]) > 0) i++; return { it: makeRune(ks[Math.min(i, ks.length - 1)]) }; }
  if (r < 0.86) return { it: makeShard(pick(Object.keys(SHARDS)), lvl >= 18 && chance(0.25) ? 3 : lvl >= 9 && chance(0.35) ? 2 : 1) };
  return { it: genGear(lvl, mf) };
}
function dropFrom(m) {
  const p = G.player, rolls = m.boss ? 0 : m.unique ? 4 : m.champ ? 2 : 1; const lvl = m.lvl; const gild = G.zone.id === 'rift' && G.rift && G.rift.mods.includes('gilded');
  for (let i = 0; i < rolls; i++) { const d = rollDrop(lvl, p.S.mf + (gild ? 80 : 0), p.S.gf + (gild ? 100 : 0)); if (!d) continue; spawnLoot(d.it || null, m.x, m.z, d.gold || 0); }
  if (m.unique || m.champ) { const it = genGear(lvl + 1, p.S.mf + 60, chance(0.35) ? 'rare' : null); spawnLoot(it, m.x, m.z); }
  extraDrops(m);
  if (m.tag === 'guardian') { const T = G.rift.tier; [genGear(lvl + 2, 250, 'unique'), genGear(lvl + 2, 250, 'set'), genGear(lvl + 1, 250, 'rare'), genGear(lvl + 1, 250, 'rare'), makeRune(pick(['quel', 'morr', 'skarn'])), makeRune(pick(['vyrn', 'skarn'])), newItem('rpot'), newItem('rpot')].concat(T >= 5 ? [genGear(lvl + 2, 300, chance(0.5) ? 'set' : 'unique')] : []).forEach((it, i) => later(i * 0.09, () => { if (G.zone && G.zone.id === 'rift') spawnLoot(it, m.x, m.z, 0, 2.5); })); for (let i = 0; i < 4; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(30, 70) * (1 + T * 0.1)), 2.5); }
  if (m.tag === 'abbess') { [genGear(lvl + 2, 200, 'unique'), genGear(lvl + 1, 200, 'rare'), makeRune(pick(['morr', 'skarn'])), newItem('rpot')].forEach(it => spawnLoot(it, m.x, m.z, 0, 2)); spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(30, 60)), 2); }
  if (m.boss) { // guaranteed loot explosion
    const list = [genGear(lvl + 2, 200, 'unique'), genGear(lvl + 2, 200, 'rare'), genGear(lvl + 2, 200, 'rare'), genGear(lvl + 1, 200, 'rare'), genGear(lvl + 1, 150), genGear(lvl + 1, 150), makeRune('quel'), makeRune('morr'), makeRune(pick(['skarn', 'vyrn'])), newItem('rpot'), newItem('hpot2'), newItem('mpot2')];
    const bz = G.zone; if (m.kind === 'regent') list.push(genGear(lvl + 2, 300, 'set'), genGear(lvl + 2, 300, 'unique'), makeRune(pick(['velk', 'drath']))); list.forEach((it, i) => later(i * 0.09, () => { if (G.zone === bz) spawnLoot(it, m.x, m.z, 0, 2.5); }));
    for (let i = 0; i < 5; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(30, 80)), 2.5);
  }
}
// ---- damage ----
function monsterRes(m, k) { let r = m.res[k] || 0; if (m.status.hex > 0) r -= m.status.hexL * 5; return clamp(r, -100, 95) / 100; }
function dmgText(x, y, z, v, col) { UI.floatText(x, y, z, v, col); }
function damageMonster(m, pkt, src) {
  if (m.dead) return 0; const p = G.player;
  if (m.immune) { if (!m._imT || G.time - m._imT > 0.6) { m._imT = G.time; dmgText(m.x, 4.2, m.z, 'immune', '#aab'); } return 0; }
  let phys = pkt.phys || 0; if (m.status.hex > 0) phys *= 2;
  let total = phys * (1 - monsterRes(m, 'phys')) + (pkt.fire || 0) * (1 - monsterRes(m, 'fire')) + (pkt.cold || 0) * (1 - monsterRes(m, 'cold')) + (pkt.light || 0) * (1 - monsterRes(m, 'light')) + (pkt.magic || 0);
  if (m.drownUntil > G.time) total *= 1 + m.drownP / 100;
  total = Math.max(1, Math.round(total)); m.life -= total; m.anim.hurt = 0.35; if (m.state === 'idle') m.state = 'chase';
  if (pkt.pois) m.status.pois = { dps: pkt.pois * (1 - monsterRes(m, 'pois')) / 3, t: 3 };
  if (pkt.cold || pkt.chill) m.status.chill = Math.max(m.status.chill, (pkt.chill || 2) * (m.boss ? 0.5 : 1));
  const col = pkt.fire ? '#ff9a4a' : pkt.cold ? '#9ad8ff' : pkt.magic ? '#e8e0ff' : pkt.light ? '#ffee66' : '#f0e6d0';
  dmgText(m.x, 2.1 * (m.boss ? 2 : 1), m.z, total, col);
  if (src === p) { if (p.S.leech && phys > 0) p.life = Math.min(p.S.maxLife, p.life + phys * p.S.leech / 100); if (p.S.manaLeech && phys > 0) p.mana = Math.min(p.S.maxMana, p.mana + phys * p.S.manaLeech / 100); }
  if (m.D.type === 'Undead' && m.kind === 'gravebound' || m.kind === 'wraith') FX.bone(m.x, m.z, 6); else FX.blood(m.x, m.z, 8, m.kind === 'mirelurch' ? 0x3a5a1a : 0x7a0a0a);
  if (m.mods.includes('stormwrought') && chance(0.5)) for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; spawnProjectile({ kind: 'spark', owner: m, team: 'm', x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: 9, life: 1.2, pkt: { light: irnd(1, m.lvl * 3) } }); }
  if (m.life <= 0) killMonster(m, src);
  return total;
}
function killMonster(m, src) {
  m.dead = true; m.life = 0; m.anim.dead = true; m.anim.deadT = 0; m.deathT = G.time; AudioSys.play(m.boss ? 'roar' : 'mdie', 0.8, m.x, m.z);
  const p = G.player;
  if (!m.thrall) {
    let xp = m.xp; const diff = p.level - m.lvl; if (diff > 5) xp *= Math.max(0.05, 1 - (diff - 5) * 0.2); if (p.buffs.expshrine && p.buffs.expshrine.until > G.time) xp *= 1.5;
    gainXP(Math.round(xp)); p.kills++; dropFrom(m);
  }
  if (m.mods.includes('cinderbrand')) setTimeout(() => { if (!G.zone) return; FX.burst(m.x, 1, m.z, 0xff6a20, 50, 7, { size: 0.5 }); AudioSys.play('boom', 0.6, m.x, m.z); if (Math.hypot(p.x - m.x, p.z - m.z) < 3) damagePlayer({ fire: m.lvl * 3 }, m); }, 350);
  if (m.D.burst && !m.thrall) { const X = m.x, Z = m.z, lv = m.lvl; FX.burst(X, 0.8, Z, 0x9acc30, 30, 2, { size: 0.5, life: 0.5 }); later(0.45, () => { FX.burst(X, 0.6, Z, 0x8aff30, 70, 6, { size: 0.6, life: 0.9, grav: -0.5 }); FX.burst(X, 0.5, Z, 0x4a6a1a, 25, 3, { normal: true, size: 0.9, grav: -0.8, life: 1.3 }); FX.ring(X, Z, 0x8aff30, 2.8, 0.5); FX.decal(X, Z, 'ichor'); AudioSys.play('poison', 0.7, X, Z); if (Math.hypot(p.x - X, p.z - Z) < 2.8) damagePlayer({ pois: lv * 7 }, null); G.summons.forEach(s => { if (Math.hypot(s.x - X, s.z - Z) < 2.8) damageAlly(s, { phys: lv * 3 }); }); }); }
  if (G.zone.id === 'rift' && G.rift && !m.thrall && !G.rift.done) { const R = G.rift;
    if (m.tag === 'guardian') { R.done = true; R.secs = G.time - R.t0; p.riftMax = Math.max(p.riftMax || 0, R.tier); p.riftBest = p.riftBest || {}; const pb = p.riftBest[R.tier]; const rec = !pb || R.secs < pb; if (rec) p.riftBest[R.tier] = Math.round(R.secs); recordRift(p, R); toast(`Rift Tier ${R.tier} sealed in ${fmtTime(R.secs)}${rec ? ' · personal best!' : ''}. The next tier is open to you.`, '#d070ff'); AudioSys.play('quest'); FX.burst(m.x, 2, m.z, 0xc070ff, 160, 9, { size: 0.55, life: 1.4 }); FX.ring(m.x, m.z, 0xd070ff, 10, 1.2); const X = m.x, Z = m.z; later(1.2, () => { if (G.zone && G.zone.id === 'rift') makeObject(G.zone, { k: 'portal', x: X + 1.5, z: Z + 1.5, label: 'Rift to Cinderwatch', permanent: true }); }); saveGame(); }
    else if (!R.guardian) { R.kills++; if (R.kills >= R.need) spawnGuardian(); } }
  if (m.tag === 'abbess' && (p.quests.vespers || 0) <= 1) { p.quests.vespers = 2; toast('Quest updated: Abbess Morwen is silent at last.', '#c9a463'); AudioSys.play('quest'); saveGame(); }
  if (m.tag === 'salthag' && (p.quests.salthag || 0) <= 1) { p.quests.salthag = 2; toast('Quest updated: Sorrel the Salt-Hag is dead.', '#c9a463'); AudioSys.play('quest'); }
  if (m.tag === 'skarrow' && p.quests.embers === 1) { p.quests.embers = 2; toast('Quest updated: Skarrow the Kindler is dead.', '#c9a463'); AudioSys.play('quest'); }
  if (m.tag && TAG_KILL[m.tag]) TAG_KILL[m.tag](m);
  if (m.boss && BOSS_KILL[m.kind]) { BOSS_KILL[m.kind](m); }
  else if (m.boss) { const isR = m.kind === 'regent', zone = G.zone;
    if (!isR) { if (p.quests.matriarch <= 1) p.quests.matriarch = 2; if (!p.wps.includes('saltreach')) { p.wps.push('saltreach'); later(2.5, () => toast('The Hollow Rift has opened in Cinderwatch, and a caravan now runs east to Saltreach. Use any wayshrine.', '#c9a463')); } }
    else { if ((p.quests.regent || 0) <= 1) p.quests.regent = 2; if (!p.wps.includes('stillhold')) { p.wps.push('stillhold'); later(2.5, () => toast('Pilgrims speak of Stillhold, a monastery beyond the salt, at the edge of a forest turned to stone. Use any wayshrine.', '#c9a463')); } }
    toast(isR ? 'Ozrael, the Glass Regent, shatters!' : 'Vharra, the Thorn Matriarch, has fallen!', '#c9a463'); AudioSys.play('quest'); const bc = isR ? 0x9ad8ff : 0x88ff44; FX.burst(m.x, 2, m.z, bc, 200, 10, { size: 0.6, life: 1.5 }); FX.ring(m.x, m.z, bc, 14, 1.4);
    later(1.5, () => { if (G.zone === zone) makeObject(zone, { k: 'portal', x: zone.bossCenter[0], z: zone.bossCenter[1] + 4, label: 'Rift to ' + ZONES[homeOf(zone.id)].name, permanent: true }); }); saveGame(); }
}
function monOut(src, pkt) { if (!src || src.type !== 'monster' || !src.status) return pkt; const st = src.status; let k = 1; if (st.weak > 0) k *= 1 - st.weakP / 100; if (st.wither > 0) k *= 1 - Math.min(50, 15 + 3 * st.witherL) / 100; if (k === 1) return pkt; const o = { ...pkt }; for (const key of ['phys', 'fire', 'cold', 'light', 'pois', 'magic']) if (o[key]) o[key] *= k; return o; }
function damagePlayer(pkt, src) {
  const p = G.player; if (p.dead) return 0; const R = p.S.res; pkt = monOut(src, pkt);
  let total = (pkt.phys || 0) + (pkt.fire || 0) * (1 - R.fire / 100) + (pkt.cold || 0) * (1 - R.cold / 100) + (pkt.light || 0) * (1 - R.light / 100) + (pkt.magic || 0);
  total = Math.max(1, Math.round(total)); p.life -= total; p.anim.hurt = 0.25; UI.floatText(p.x, 2.2, p.z, total, '#ff5040');
  if (pkt.pois) { const d = pkt.pois * (1 - R.pois / 100); p.pois = { dps: d / 3, t: 3 }; }
  if (pkt.cold || pkt.chill) p.chill = Math.max(p.chill || 0, (pkt.chill || 1.5) * (1 - R.cold / 100));
  if (total > p.S.maxLife * 0.08) AudioSys.play('phurt', 0.7);
  FX.blood(p.x, p.z, 6);
  if (p.S.thorns && src && src.type === 'monster' && pkt.melee) damageMonster(src, { phys: p.S.thorns }, null);
  if (p.life <= 0) playerDie();
  return total;
}
function damageAlly(a, pkt, src) { if (a.dead) return; pkt = monOut(src, pkt); if (a.merc) { pkt = { ...pkt }; for (const k of ['fire', 'cold', 'light', 'pois']) if (pkt[k]) pkt[k] *= 0.6; } const t = Math.max(1, Math.round((pkt.phys || 0) + (pkt.fire || 0) * 0.8 + (pkt.cold || 0) * 0.8 + (pkt.light || 0) * 0.8 + (pkt.magic || 0))); a.life -= t; a.anim.hurt = 0.3; FX.bone(a.x, a.z, 5); if (a.life <= 0) { a.dead = true; a.anim.dead = true; a.anim.deadT = 0; a.deathT = G.time; AudioSys.play(a.merc ? 'phurt' : 'bone', 0.6, a.x, a.z); if (a.merc && G.player.merc) { G.player.merc.dead = true; toast(`${a.name} has fallen. The captain can raise them again for a price.`, '#d2423a'); } } }
function hitTarget(t, pkt, src) { if (t.type === 'monster') return damageMonster(t, pkt, src); if (t.type === 'player') return damagePlayer(pkt, src); if (t.type === 'ally') return damageAlly(t, pkt, src); }
function gainXP(v) {
  const p = G.player; if (p.level >= 30) return; p.xp += v;
  while (p.level < 30 && p.xp >= xpNeed(p.level)) { p.xp -= xpNeed(p.level); p.level++; p.statPts += 5; p.skillPts += 1; recalc(p); p.life = p.S.maxLife; p.mana = p.S.maxMana; { const mm = G.summons.find(s => s.merc && !s.dead); if (mm) { const k = mm.life / mm.maxLife; scene.remove(mm.mesh); G.summons.splice(G.summons.indexOf(mm), 1); const n = spawnMerc(); if (n) { n.x = mm.x; n.z = mm.z; n.life = n.maxLife * k; } } } toast(`You have reached level ${p.level}. 5 attribute points and 1 skill point to spend.`, '#f1d36b'); AudioSys.play('level'); FX.burst(p.x, 1, p.z, 0xffd060, 80, 5, { up: 1.5, size: 0.4, life: 1.2, grav: -1 }); FX.ring(p.x, p.z, 0xffd060, 4, 0.9); saveGame(); }
}
function rollPhys(S, mult = 1) { return irnd(S.dmg[0], S.dmg[1]) * mult; }
function playerPacket(mult = 1, extraFire = 0) { const S = G.player.S; return { phys: rollPhys(S, mult), fire: irnd(S.fire[0], S.fire[1]) + extraFire, cold: irnd(S.cold[0], S.cold[1]), light: irnd(S.light[0], S.light[1]), pois: S.pois, melee: true }; }
function playerMeleeHit(t, skill) {
  const p = G.player, S = p.S; let mult = 1, arB = 0; const L = skillLvl(p, skill);
  if (skill === 'cleave') { mult = 1 + (60 + 18 * L) / 100; arB = (20 + 10 * L) / 100; }
  if (t.type === 'obj') { breakBarrel(t); return; }
  let dr = t.def; if (t.status && t.status.hex > 0) dr *= Math.max(0.2, 1 - (10 + 5 * t.status.hexL) / 100); if (t.status && t.status.weak > 0) dr *= 1 - t.weakDef / 100;
  const hc = hitChance(S.ar * (1 + arB), dr, p.level, t.lvl);
  if (Math.random() * 100 > hc) { UI.floatText(t.x, 2, t.z, 'miss', '#888'); AudioSys.play('miss', 0.5); return; }
  AudioSys.play('hit', 0.7); damageMonster(t, playerPacket(mult), p); meleeExtra(t); wearItem(p.equip.rh, 0.04);
}
function wearItem(it, ch) { if (it && it.maxDur && chance(ch)) { it.dur = Math.max(0, it.dur - 1); if (it.dur === 0) { toast(`${itemName(it)} has broken! Visit Bram to repair it.`, '#d2423a'); recalc(G.player); } } }
function breakBarrel(o) { if (o.used) return; o.used = true; AudioSys.play('barrel', 0.8, o.x, o.z); FX.burst(o.x, 0.6, o.z, 0x6a4a2a, 30, 5, { normal: true, size: 0.25, grav: 10 }); G.zone.group.remove(o.mesh); G.zone.objects = G.zone.objects.filter(x => x !== o); const d = rollDrop(ZONES[G.zone.id].mlvl ? ZONES[G.zone.id].mlvl[0] : 1, G.player.S.mf, G.player.S.gf); if (d && chance(0.7)) spawnLoot(d.it || null, o.x, o.z, d.gold || 0, 0.5); }
// ---- projectiles ----
function spawnProjectile(o) {
  const P = { y: 1.1, hit: new Set(), t: 0, ...o }; let mesh;
  switch (o.kind) {
    case 'fireball': case 'firebolt': { mesh = new THREE.Group(); mk(geo('fbcore', () => new THREE.IcosahedronGeometry(0.16, 1)), M('fbM', { color: '#ffd080', emissive: '#ff8a20', ei: 3 }), mesh); glowSprite(0xff6a10, o.kind === 'fireball' ? 1.6 : 1.0, mesh).material.opacity = 0.9; P.trail = 0xff7a20; break; }
    case 'spark': { mesh = new THREE.Group(); glowSprite(0xffee66, 0.7, mesh); P.trail = 0xfff0a0; break; }
    case 'bonelance': { mesh = new THREE.Group(); const b = mk(geo('lance', () => new THREE.ConeGeometry(0.09, 1.4, 6).rotateX(Math.PI / 2)), M('lanceM', { tex: 'bone', color: '#f0e8d0', emissive: '#606050', ei: 0.4 }), mesh); glowSprite(0xd0ffd0, 0.8, mesh).material.opacity = 0.4; P.trail = 0xe8f0d0; break; }
    case 'spine': { mesh = new THREE.Group(); mk(geo('spineP', () => new THREE.ConeGeometry(0.03, 0.5, 4).rotateX(Math.PI / 2)), M('spines', { tex: 'bone', color: '#d8d0b0' }), mesh); break; }
    case 'arrow': { mesh = new THREE.Group(); mk(geo('arrowP', () => new THREE.CylinderGeometry(0.015, 0.015, 0.8, 4).rotateX(Math.PI / 2)), M('wood', { tex: 'wood', color: '#8a6a4a' }), mesh); P.trail = 0xffffff; break; }
    case 'iceshard': { mesh = new THREE.Group(); mk(geo('iceS', () => new THREE.OctahedronGeometry(0.14, 0).scale(0.7, 0.7, 2.4)), M('iceM', { color: '#d8f4ff', emissive: '#5ab8ff', ei: 1.6, rough: 0.1 }), mesh); glowSprite(0x7ad0ff, 0.9, mesh).material.opacity = 0.6; P.trail = 0xbfe8ff; break; }
    case 'blight': { mesh = new THREE.Group(); glowSprite(0x77ff33, 1.3, mesh); mk(geo('fbcore', () => new THREE.IcosahedronGeometry(0.16, 1)), M('blM', { color: '#aaff66', emissive: '#44cc11', ei: 2.5 }), mesh); P.trail = 0x66ff22; break; }
    default: mesh = extraProjMesh(P);
  }
  mesh.position.set(P.x, P.y, P.z); mesh.lookAt(P.x + P.dx, P.y, P.z + P.dz); scene.add(mesh); P.mesh = mesh; G.projectiles.push(P); return P;
}
function explode(P) {
  const r = P.explode; FX.burst(P.x, 1, P.z, 0xff7a20, 60, 7, { size: 0.5, life: 0.7 }); FX.burst(P.x, 1, P.z, 0xffe0a0, 25, 3, { size: 0.7, life: 0.4 }); FX.burst(P.x, 0.8, P.z, 0x2a2420, 20, 2, { normal: true, size: 0.8, grav: -1.5, life: 1.2 });
  FX.ring(P.x, P.z, 0xff6a20, r, 0.35); AudioSys.play('boom', 0.8, P.x, P.z); FX.decal(P.x, P.z, 'scorch');
  for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - P.x, m.z - P.z) < r + m.rad) damageMonster(m, P.pkt, G.player);
}
function updateProjectiles(dt) {
  const list = G.projectiles;
  for (let i = list.length - 1; i >= 0; i--) {
    const P = list[i]; P.t += dt; const step = P.speed * dt; P.x += P.dx * step; P.z += P.dz * step; P.mesh.position.set(P.x, P.y, P.z);
    if (P.trail && Math.random() < 0.9) FX.add.emit(P.x + rnd(-.1, .1), P.y + rnd(-.1, .1), P.z + rnd(-.1, .1), rnd(-.3, .3), rnd(0, .6), rnd(-.3, .3), P.trail, P.kind === 'fireball' ? 0.55 : 0.3, 0.35);
    let dead = P.t > P.life;
    if (!flyW(P.x, P.z)) { dead = true; if (P.explode) explode(P); }
    if (!dead) {
      if (P.team === 'p') { for (const m of G.zone.monsters) { if (m.dead || P.hit.has(m)) continue; if (Math.hypot(m.x - P.x, m.z - P.z) < m.rad + 0.35) { P.hit.add(m); if (P.explode) { explode(P); dead = true; break; } damageMonster(m, P.pkt, P.owner && P.owner.type === 'ally' ? P.owner : G.player); if (!P.pierce) { dead = true; break; } } }
        if (!dead && P.kind === 'arrow') for (const o of G.zone.objects) if (o.breakable && !o.used && Math.hypot(o.x - P.x, o.z - P.z) < 0.6) { breakBarrel(o); dead = true; break; } }
      else { const targets = [G.player, ...G.summons]; for (const t of targets) { if (t.dead || P.hit.has(t)) continue; if (Math.hypot(t.x - P.x, t.z - P.z) < (t.rad || 0.4) + 0.3) { P.hit.add(t); if (t === G.player && chance(G.player.S.block / 100 * 0.8)) { AudioSys.play('block', 0.7); UI.floatText(t.x, 2, t.z, 'block', '#ccc'); } else hitTarget(t, P.pkt, P.owner); if (P.kind === 'fireball' || P.kind === 'firebolt' || P.kind === 'blight') FX.burst(P.x, 1, P.z, P.trail, 25, 4, { size: 0.35 }); dead = true; break; } } }
    }
    if (dead) { scene.remove(P.mesh); list.splice(i, 1); }
  }
}
// ---- skills ----
function skillMana(id, p) { const S = SKILLS[id]; return Math.ceil(S.mana(Math.max(1, skillLvl(p, id)))); }
function canUseSkill(p, id, quiet) {
  if (id === 'attack') return true; if (!p.skills[id]) return false; if (SKILLS[id].type !== 'active') return false;
  if (p.mana < skillMana(id, p)) { if (!quiet && (!p._nmT || G.time - p._nmT > 1.2)) { toast(`Not enough ${resInfo(p).name.toLowerCase()}.`, resInfo(p).col[0]); AudioSys.play('error'); p._nmT = G.time; } return false; }
  return true;
}
function castSkillEffect(p, id, tx, tz, target) {
  const L = skillLvl(p, id), S = p.S; const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d;
  switch (id) {
    case 'cinder': { const k = 1 + S.fireDmgPct / 100; const ba = Math.atan2(nz, nx); for (const off of S.fx.cinderSplit ? [-0.28, 0, 0.28] : [0]) spawnProjectile({ kind: 'fireball', team: 'p', owner: p, x: p.x + Math.cos(ba + off) * 0.6, z: p.z + Math.sin(ba + off) * 0.6, dx: Math.cos(ba + off), dz: Math.sin(ba + off), speed: 15, life: 1.6, explode: 2.2, pkt: { fire: Math.round(irnd(2 + 4 * L, 5 + 7 * L) * k) } }); AudioSys.play('fire'); break; }
    case 'rime': { const k = 1 + S.coldDmgPct / 100, chill = 3 + 0.5 * L + 0.4 * skillLvl(p, 'winterheart'); FX.ring(p.x, p.z, 0x9ad8ff, 7, 0.55, { y: 0.4 }); FX.ring(p.x, p.z, 0x3a80d0, 6.2, 0.75, { y: 0.2 }); for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; FX.add.emit(p.x, 0.6, p.z, Math.cos(a) * 12, rnd(0, 1), Math.sin(a) * 12, 0xbfe8ff, 0.45, 0.55, 0, 0.8); } AudioSys.play('frost');
      for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - p.x, m.z - p.z) < 7) damageMonster(m, { cold: Math.round(irnd(3 + 4 * L, 6 + 6 * L) * k), chill }, p); break; }
    case 'veilstep': { let X = tx, Z = tz; const max = 22; if (d > max) { X = p.x + nx * max; Z = p.z + nz * max; } let ok = circleFree(X, Z, p.rad); for (let s = 0; s < 20 && !ok; s++) { X -= nx * 0.6; Z -= nz * 0.6; ok = circleFree(X, Z, p.rad); } if (!ok) return;
      FX.burst(p.x, 1, p.z, 0xa080ff, 40, 5, { size: 0.4 }); p.x = X; p.z = Z; FX.burst(p.x, 1, p.z, 0xc0a0ff, 40, 5, { size: 0.4 }); FX.ring(p.x, p.z, 0xa080ff, 2, 0.4); AudioSys.play('tele'); p.cmd = null; break; }
    case 'marrowlance': { const k = 1 + S.boneDmgPct / 100; const ba = Math.atan2(nz, nx); for (const off of S.fx.lanceFan ? [-0.3, 0, 0.3] : [0]) spawnProjectile({ kind: 'bonelance', team: 'p', owner: p, x: p.x + Math.cos(ba + off) * 0.5, z: p.z + Math.sin(ba + off) * 0.5, dx: Math.cos(ba + off), dz: Math.sin(ba + off), speed: 19, life: 1.3, pierce: true, pkt: { magic: Math.round(irnd(5 + 5 * L, 9 + 7 * L) * k) } }); AudioSys.play('bone'); break; }
    case 'gravecall': {
      const corpses = G.zone.monsters.filter(m => m.dead && !m.raised && !m.boss && Math.hypot(m.x - tx, m.z - tz) < 4).sort((a, b) => Math.hypot(a.x - tx, a.z - tz) - Math.hypot(b.x - tx, b.z - tz));
      // no corpse needed: the squad claws out of the ground at the cursor (a corpse there adds one more skeleton)
      let c = corpses[0]; if (c) { c.raised = true; G.zone.group.remove(c.mesh); } else { const r = Math.min(d, 7); let X = p.x + nx * r, Z = p.z + nz * r; if (!circleFree(X, Z, 0.4)) { X = p.x + nx; Z = p.z + nz; if (!circleFree(X, Z, 0.4)) { X = p.x; Z = p.z; } } c = { x: X, z: Z }; FX.decal(X, Z, 'scorch'); FX.burst(X, 0.2, Z, 0x4a3a2a, 30, 4, { normal: true, size: 0.4, grav: 12, up: 1.5 }); }
      const maxT = Math.min(12, 3 + L + Math.floor(skillLvl(p, 'gravelore') / 2)), want = 2 + Math.floor(L / 5) + (corpses.length ? 1 : 0);
      // a squad of small skeletons climbs out of each corpse; they stay until they are killed (a full squad is healed instead)
      const alive = G.summons.filter(s => !s.dead && s.small), n = Math.max(0, Math.min(want, maxT - alive.length)); if (!n) { alive.forEach(s => { s.life = s.maxLife; FX.ring(s.x, s.z, 0x66ff99, 0.8, 0.4); }); toast(`Squad full (${alive.length}/${maxT}): your skeletons are healed.`, '#66ff99'); }
      for (let i = 0; i < n; i++) { const a0 = i / n * TAU + Math.random(), r = i ? 0.7 : 0, X = c.x + Math.cos(a0) * r, Z = c.z + Math.sin(a0) * r; const t = spawnThrall(circleFree(X, Z, 0.3) ? X : c.x, circleFree(X, Z, 0.3) ? Z : c.z, L); t.small = true; t.rad = 0.3; t.spd = 8.6; t.atkCd = 0.42; t.atkBusy = 0.3; t.aggro = 12; t.life = t.maxLife = Math.round(t.maxLife * 0.65); t.dmg = t.dmg.map(v => Math.max(1, Math.round(v * 0.45))); t.rig.root.scale.multiplyScalar(0.8); t.cd = Math.random() * 0.6; }
      FX.burst(c.x, 0.4, c.z, 0x66ff99, 40 + 15 * n, 3, { up: 2, size: 0.35, grav: -1 }); FX.ring(c.x, c.z, 0x66ff99, 1.4, 0.5); AudioSys.play('raise'); AudioSys.play('bone', 0.6); break; }
    case 'hexrot': { const rad = (2 + 0.4 * L) * (1 + 0.1 * skillLvl(p, 'dreadlore')); FX.ring(tx, tz, 0xff2030, rad, 0.6, { r0: rad * 0.2 }); FX.burst(tx, 0.5, tz, 0xff3040, 30, 3, { size: 0.4 }); AudioSys.play('hex');
      for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - tx, m.z - tz) < rad + m.rad) { m.status.hex = 6 + 2 * L; m.status.hexL = skillLvl(p, 'dreadlore'); if (m.state === 'idle') m.state = 'chase'; } break; }
    case 'warhymn': { const pct = 20 + 5 * L, dur = 30 + 10 * L; p.buffs.warhymn = { until: G.time + dur, pct }; recalc(p); FX.ring(p.x, p.z, 0xffd060, 6, 0.8); FX.burst(p.x, 1.5, p.z, 0xffd060, 60, 4, { up: 1.2, size: 0.35 }); AudioSys.play('hymn'); G.summons.forEach(s => s.hymn = G.time + dur); break; }
    case 'tempest': { p.spin = { tx, tz, t: 0, tick: 0, max: 1.6 }; AudioSys.play('swing'); break; }
    case 'shatter': { const reach = Math.min(d, 1.8), cx = p.x + nx * reach, cz = p.z + nz * reach, rad = 2.6 + 0.15 * L, stun = 1 + 0.15 * L;
      FX.ring(cx, cz, 0xffa040, rad, 0.4); FX.ring(cx, cz, 0x8a5a2a, rad * 0.8, 0.6, { y: 0.1 }); FX.burst(cx, 0.3, cz, 0x5a4026, 50, 6, { normal: true, size: 0.45, grav: 14, up: 1.4 }); FX.burst(cx, 0.4, cz, 0xffc070, 40, 5, { size: 0.35 }); FX.decal(cx, cz, 'scorch'); AudioSys.play('slam', 0.9); G.shake = 0.35;
      for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - cx, m.z - cz) < rad + m.rad) { damageMonster(m, playerPacket((120 + 15 * L) / 100), p); if (!m.dead) m.status.stun = Math.max(m.status.stun, stun * (m.boss ? 0.35 : 1)); }
      for (const o of G.zone.objects) if (o.breakable && !o.used && Math.hypot(o.x - cx, o.z - cz) < rad) breakBarrel(o); break; }
    case 'dreadroar': { const dur = 8 + L, wp = Math.min(60, 20 + 3 * L), dp = 25 + 3 * L; FX.ring(p.x, p.z, 0xff5030, 8, 0.7, { y: 1.2 }); FX.ring(p.x, p.z, 0xaa2010, 7, 0.9, { y: 0.3 }); FX.burst(p.x, 1.8, p.z, 0xff6a40, 40, 5, { size: 0.35 }); AudioSys.play('roar', 0.8);
      for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - p.x, m.z - p.z) < 8 + m.rad) { m.status.weak = dur; m.status.weakP = wp; m.weakDef = dp; if (m.state === 'idle') m.state = 'chase'; } break; }
    case 'bloodrage': { const cost = Math.floor(p.life * 0.1); p.life = Math.max(1, p.life - cost); UI.floatText(p.x, 2.2, p.z, cost, '#ff5040'); p.buffs.bloodrage = { until: G.time + 16 + 4 * L, dmg: 30 + 6 * L, ias: 15 + 3 * L, leech: 3 + Math.floor(L / 2) }; recalc(p); FX.blood(p.x, p.z, 14); FX.burst(p.x, 1.2, p.z, 0xff2020, 50, 3, { up: 1.4, size: 0.4 }); FX.ring(p.x, p.z, 0xff2020, 3, 0.5); AudioSys.play('hymn', 0.6); break; }
    case 'emberrain': { const k = 1 + S.fireDmgPct / 100, rad = 3.5; let cx = tx, cz = tz; if (d > 18) { cx = p.x + nx * 18; cz = p.z + nz * 18; } const zid = G.zone.id;
      FX.telegraph(cx, cz, rad, 0.5, 0xff5a10); AudioSys.play('fire', 0.7);
      for (let w = 0; w < 5; w++) later(0.45 + w * 0.32, () => { if (!G.zone || G.zone.id !== zid) return; for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * rad, X = cx + Math.cos(a) * r, Z = cz + Math.sin(a) * r; FX.add.emit(X + 1.5, 7, Z - 1.5, -6, -20, 6, 0xff8a30, 0.6, 0.32, 0, 0); FX.burst(X, 0.3, Z, 0xff7020, 6, 3, { size: 0.35, life: 0.35 }); }
        FX.ring(cx, cz, 0xff6a20, rad, 0.3); AudioSys.play('boom', 0.35, cx, cz); for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - cx, m.z - cz) < rad + m.rad) damageMonster(m, { fire: Math.round(irnd(2 + 2 * L, 4 + 3 * L) * k) }, p); });
      break; }
    case 'glacial': { const k = 1 + S.coldDmgPct / 100, chill = 2 + 0.3 * L + 0.4 * skillLvl(p, 'winterheart'); const base = Math.atan2(nz, nx);
      for (const off of [-0.22, 0, 0.22]) { const a = base + off; spawnProjectile({ kind: 'iceshard', team: 'p', owner: p, x: p.x + Math.cos(a) * 0.6, z: p.z + Math.sin(a) * 0.6, dx: Math.cos(a), dz: Math.sin(a), speed: 20, life: 1.1, pierce: true, pkt: { cold: Math.round(irnd(4 + 4 * L, 8 + 6 * L) * k), chill } }); } AudioSys.play('frost', 0.8); break; }
    case 'arclattice': { const hops = 4 + Math.floor(L / 2), hit = new Set(); let fx = p.x, fz = p.z, from = null;
      let first = target && target.type === 'monster' && !target.dead ? target : null; if (!first) { let bd = 6; for (const m of G.zone.monsters) { if (m.dead) continue; const dd = Math.hypot(m.x - tx, m.z - tz); if (dd < bd && Math.hypot(m.x - p.x, m.z - p.z) < 16) { bd = dd; first = m; } } }
      if (!first) { const ex = p.x + nx * Math.min(d, 10), ez = p.z + nz * Math.min(d, 10); FX.bolt(p.x, 1.3, p.z, ex, 0.3, ez, 0xbfd8ff); AudioSys.play('zap', 0.6); break; }
      let cur = first; for (let i = 0; i < hops && cur; i++) { hit.add(cur); FX.bolt(fx, from ? 1.2 : 1.4, fz, cur.x, 1.2, cur.z, 0xc8e0ff); FX.burst(cur.x, 1.2, cur.z, 0xfff0a0, 12, 4, { size: 0.25, life: 0.3 }); damageMonster(cur, { light: irnd(1, 16 + 9 * L) }, p); fx = cur.x; fz = cur.z; from = cur;
        let nb = null, bd = 6; for (const m of G.zone.monsters) { if (m.dead || hit.has(m)) continue; const dd = Math.hypot(m.x - fx, m.z - fz); if (dd < bd) { bd = dd; nb = m; } } cur = nb; }
      AudioSys.play('zap', 0.8); break; }
    case 'corpseburst': { const c = G.zone.monsters.filter(m => m.dead && !m.raised && !m.boss && Math.hypot(m.x - tx, m.z - tz) < 4).sort((a, b) => Math.hypot(a.x - tx, a.z - tz) - Math.hypot(b.x - tx, b.z - tz))[0];
      if (!c) { p.mana += skillMana(id, p); return; } c.raised = true; G.zone.group.remove(c.mesh); const rad = 3 + 0.15 * L, k = 1 + S.boneDmgPct / 100, v = c.maxLife * irnd(30 + 4 * L, 50 + 5 * L) / 100 * k;
      FX.bone(c.x, c.z, 30); FX.blood(c.x, c.z, 20); FX.burst(c.x, 1, c.z, 0xff6a20, 50, 7, { size: 0.5 }); FX.ring(c.x, c.z, 0xe8dcc0, rad, 0.4); AudioSys.play('boom', 0.9, c.x, c.z);
      for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - c.x, m.z - c.z) < rad + m.rad) damageMonster(m, { phys: v / 2, fire: v / 2 }, p); break; }
    case 'gravegolem': { let X = tx, Z = tz; if (d > 12 || !circleFree(X, Z, 0.6)) { X = p.x + nx * 1.5; Z = p.z + nz * 1.5; if (!circleFree(X, Z, 0.6)) { X = p.x; Z = p.z; } }
      G.summons.filter(s => s.golem && !s.dead).forEach(s => { s.dead = true; s.anim.dead = true; s.deathT = G.time - 50; }); spawnGolem(X, Z, L); FX.burst(X, 0.4, Z, 0x8a7a5a, 60, 4, { normal: true, up: 2, size: 0.5, grav: 6 }); FX.ring(X, Z, 0x66ff99, 2.5, 0.6); AudioSys.play('raise'); AudioSys.play('slam', 0.5); break; }
    case 'withering': { const rad = (3 + 0.3 * L) * (1 + 0.1 * skillLvl(p, 'dreadlore')); FX.ring(tx, tz, 0x9a40ff, rad, 0.6, { r0: rad * 0.2 }); FX.burst(tx, 0.5, tz, 0x7a30c0, 40, 3, { size: 0.45, normal: true, grav: -1 }); AudioSys.play('hex');
      for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - tx, m.z - tz) < rad + m.rad) { m.status.wither = 8 + L; m.status.witherL = L; if (m.state === 'idle') m.state = 'chase'; } break; }
    default: if (EXTRA_SKILLS[id]) EXTRA_SKILLS[id](p, L, S, tx, tz, target, d, nx, nz);
  }
}
function spawnThrall(x, z, L) {
  const rig = buildModel('thrall'); const gl = skillLvl(G.player, 'gravelore');
  const a = { type: 'ally', team: 'p', rig, mesh: rig.root, x, z, rot: 0, rad: 0.38, life: Math.round((22 + 12 * L) * (1 + 0.15 * gl)), maxLife: 0, dmg: [2 + L + 2 * gl, 5 + 2 * L + 2 * gl], ar: 40 + 22 * L, def: 15 + 6 * L, lvl: G.player.level, anim: newAnim(), cd: 0, busy: 0, target: null };
  a.maxLife = a.life; rig.root.position.set(x, 0, z); scene.add(rig.root); G.summons.push(a); return a;
}
function spawnMerc() {
  const p = G.player; if (!p.merc || p.merc.dead) return null; const T = p.merc.type, lv = p.level, ar = T === 'archer';
  const rig = buildModel(ar ? 'merc_archer' : 'merc_guard'); const x = p.x + rnd(-1.5, 1.5), z = p.z + rnd(-1.5, 1.5);
  const a = { type: 'ally', merc: true, ranged: ar, name: p.merc.name, team: 'p', rig, mesh: rig.root, x: circleFree(x, z, 0.4) ? x : p.x, z: circleFree(x, z, 0.4) ? z : p.z, rot: 0, rad: 0.4, life: 0, maxLife: Math.round((ar ? 45 : 70) + lv * (ar ? 11 : 16)), dmg: ar ? [2 + lv, 5 + Math.round(lv * 2.2)] : [3 + lv, 7 + Math.round(lv * 2.6)], ar: 60 + lv * 18, def: 20 + lv * (ar ? 6 : 10), lvl: lv, anim: newAnim(), cd: 0, busy: 0, target: null };
  a.life = a.maxLife; if (ar) a.anim.style = 'bow'; else a.anim.style = 'thrust'; rig.root.position.set(a.x, 0, a.z); scene.add(rig.root); G.summons.push(a); return a;
}
function spawnGolem(x, z, L) {
  const rig = buildModel('golem'); const gl = skillLvl(G.player, 'gravelore');
  const a = { type: 'ally', golem: true, name: 'Grave Golem', team: 'p', rig, mesh: rig.root, x, z, rot: 0, rad: 0.6, life: Math.round((90 + 35 * L) * (1 + 0.1 * gl)), maxLife: 0, dmg: [6 + 3 * L, 12 + 5 * L], ar: 70 + 30 * L, def: 40 + 14 * L, lvl: G.player.level, anim: newAnim(), cd: 0, busy: 0, target: null };
  a.maxLife = a.life; rig.root.position.set(x, 0, z); scene.add(rig.root); G.summons.push(a); return a;
}
function abbessLogic(m, dt) {
  const p = G.player, zone = G.zone, gd = m.tag === 'guardian', col = gd ? 0xc070ff : 0x5ab0ff; m.novaT = (m.novaT ?? 3) - dt; if (m.novaT > 0) return; m.novaT = gd ? 4.5 : 5.5; const X = m.x, Z = m.z; m.busy = 0.7; m.busyMax = 0.7; m.fired = true; m.anim.state = 'cast'; m.anim.cast = 0; AudioSys.play('frost', 0.7, X, Z);
  FX.telegraph(X, Z, 5.5, 0.85, col, () => { if (G.zone !== zone || m.dead) return; FX.ring(X, Z, gd ? 0xe0a0ff : 0x9ad8ff, 5.5, 0.5, { y: 0.4 }); for (let i = 0; i < 70; i++) { const a = i / 70 * TAU; FX.add.emit(X, 0.6, Z, Math.cos(a) * 10, rnd(0, 1), Math.sin(a) * 10, gd ? 0xd0a0ff : 0xbfe8ff, 0.45, 0.55, 0, 0.8); }
    if (Math.hypot(p.x - X, p.z - Z) < 5.5) damagePlayer(gd ? { magic: irnd(m.lvl * 2, m.lvl * 4) } : { cold: irnd(m.lvl * 2, m.lvl * 4), chill: 2.5 }, m); G.summons.forEach(s => { if (Math.hypot(s.x - X, s.z - Z) < 5.5) damageAlly(s, { cold: m.lvl * 3 }, m); }); });
}
function fmtTime(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function riftBoard() { try { return JSON.parse(lsGet('hollowmarch_riftboard') || '[]'); } catch (e) { return []; } }
function recordRift(p, R) { const b = riftBoard(); b.push({ n: p.name, c: CLASSES[p.cls].name, l: p.level, t: R.tier, s: Math.round(R.secs), d: p.difficulty || 0, at: Date.now() }); b.sort((x, y) => y.d - x.d || y.t - x.t || x.s - y.s); lsSet('hollowmarch_riftboard', JSON.stringify(b.slice(0, 15))); }
function spawnGuardian() {
  const R = G.rift, p = G.player, z = G.zone; R.guardian = true; let x = p.x, y = p.z;
  for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, d = rnd(6, 10), X = p.x + Math.cos(a) * d, Y = p.z + Math.sin(a) * d; if (circleFree(X, Y, 1) && losClear(p.x, p.z, X, Y, 0.3)) { x = X; y = Y; break; } }
  const kind = R.theme ? pick(RIFT_THEMES[R.theme].kinds) : pick(['gravebound', 'wraith', 'mirelurch', 'bloat', 'hexer']); const mods = [pick(Object.keys(CHAMP_MODS))];
  const lv = 8 + 2 * R.tier + (DIFFS[p.difficulty || 0] || DIFFS[0]).lvl + 2;
  const g = spawnMonster(z, kind, x, y, lv, { name: pick(UNIQUE_NAMES_A) + ', Rift Guardian', unique: true, mods, tag: 'guardian' }); g.life = g.maxLife = Math.round(g.maxLife * 3); g.rig.root.scale.multiplyScalar(1.35); g.rad *= 1.3; g.state = 'chase'; g.aggro = 40;
  FX.ring(x, y, 0xc070ff, 5, 1); FX.burst(x, 1, y, 0xc070ff, 120, 6, { size: 0.5 }); AudioSys.play('roar'); AudioSys.play('portal'); toast('A Rift Guardian tears through the veil!', '#d070ff'); return g;
}
function startRift(tier, opt = {}) {
  const p = G.player; if (G.zones.rift) { if (G.zones.rift.group) scene.remove(G.zones.rift.group); delete G.zones.rift; }
  if (G.portal && G.portal.zone === 'rift') closePortals();
  const pool = Object.keys(RIFT_MODS), mods = opt.mods ? [...opt.mods] : []; const nm = tier >= 6 ? 3 : tier >= 3 ? 2 : 1; while (!opt.mods && mods.length < nm) { const k = pick(pool); if (!mods.includes(k)) mods.push(k); }
  G.rift = { tier, mods, kills: 0, need: 0, guardian: false, done: false, t0: G.time, theme: opt.theme || null, map: !!opt.theme }; ZONES.rift.sub = `${opt.theme ? RIFT_THEMES[opt.theme].name + ' · ' : ''}Tier ${tier} · ${mods.map(k => RIFT_MODS[k].name).join(', ')}`; ZONES.rift.mlvl = [8 + 2 * tier, 9 + 2 * tier];
  changeZone('rift', 'from_up'); G.rift.need = clamp(Math.ceil(G.zone.monsters.length * 0.45), 10, 40); AudioSys.play('portal');
}
function bossLogic(m, dt) {
  const p = G.player, zone = G.zone, R = m.kind === 'regent'; m.bossT = (m.bossT || 0) + dt; m.slamT = (m.slamT ?? 4) - dt; m.novaT = (m.novaT ?? 8) - dt;
  const enr = m.life < m.maxLife * 0.25 ? 1.5 : 1;
  if (!m.summoned && m.life < m.maxLife * 0.5) { m.summoned = true; toast(R ? 'Ozrael sings, and the glass choir answers!' : 'Vharra shrieks, and the thorns give up their dead!', R ? '#9ad8ff' : '#aaff44'); AudioSys.play('roar'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; spawnMonster(zone, R ? (i % 2 ? 'saltwight' : 'glassling') : (i % 2 ? 'gravebound' : 'ashling'), m.x + Math.cos(a) * 3, m.z + Math.sin(a) * 3, m.lvl - 1).state = 'chase'; } }
  if (m.slamT <= 0) { m.slamT = 6 / enr; const tx = p.x, tz = p.z; m.busy = 1.0; m.anim.state = 'attack'; m.anim.atk = 0; m.anim.style = 'claw';
    FX.telegraph(tx, tz, 3, 1.1, R ? 0x7ad8ff : 0xff3a10, () => { if (G.zone !== zone || m.dead) return; FX.burst(tx, 0.5, tz, R ? 0xbfe8ff : 0xff6a20, 80, 8, { size: 0.5 }); FX.burst(tx, 0.3, tz, 0x3a2a1a, 40, 5, { normal: true, size: 0.4, grav: 12 }); FX.ring(tx, tz, 0xff4a10, 3.2, 0.4); AudioSys.play('slam'); if (Math.hypot(p.x - tx, p.z - tz) < 3) damagePlayer(R ? { phys: irnd(m.dmg[0], m.dmg[1]), cold: irnd(m.lvl * 2, m.lvl * 4), chill: 2 } : { phys: irnd(m.dmg[0], m.dmg[1]), fire: irnd(m.lvl * 2, m.lvl * 4) }, m); }); AudioSys.play('roar', 0.5); }
  if (m.novaT <= 0) { m.novaT = 9 / enr; m.busy = 0.8; m.anim.state = 'cast'; m.anim.cast = 0; AudioSys.play(R ? 'frost' : 'poison'); const nc = R ? 0x9ad8ff : 0x66ff22;
    FX.telegraph(m.x, m.z, 9, 0.9, R ? 0x5ab0ff : 0x55ff22, () => { if (G.zone !== zone || m.dead) return; FX.ring(m.x, m.z, nc, 9, 0.6); for (let i = 0; i < 120; i++) { const a = i / 120 * TAU; FX.add.emit(m.x, 0.6, m.z, Math.cos(a) * 14, rnd(0, 1), Math.sin(a) * 14, nc, 0.6, 0.65, 0, 0.6); } if (Math.hypot(p.x - m.x, p.z - m.z) < 9) damagePlayer(R ? { magic: m.lvl * 5, cold: m.lvl * 3, chill: 2.5 } : { pois: m.lvl * 14, phys: m.lvl }, m); G.summons.forEach(s => { if (Math.hypot(s.x - m.x, s.z - m.z) < 9) damageAlly(s, { phys: m.lvl * 4 }); }); });
    for (let i = 0; i < (R ? 10 : 6); i++) { const a = i / (R ? 10 : 6) * TAU + m.bossT; spawnProjectile(R ? { kind: 'iceshard', team: 'm', owner: m, x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: 11, life: 2, y: 1.4, pkt: { cold: m.lvl * 3, chill: 1.5 } } : { kind: 'blight', team: 'm', owner: m, x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: 7, life: 2.5, y: 1.4, pkt: { pois: m.lvl * 6 } }); } }
  return enr;
}
